import "dotenv/config";

import { ApiError, GoogleGenAI } from "@google/genai";
import cors from "cors";
import crypto from "crypto";
import express from "express";
import { z } from "zod";

const RECOMMENDATION_MODEL = "gemini-2.5-flash";

const client = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const RecommendationSchema = z.array(
  z.object({
    productId: z.number(),
    reason: z.string(),
  }),
);

// Gemini's responseJsonSchema takes a JSON Schema object directly. The
// top-level "$schema" meta key zod emits isn't part of the schema subset
// Gemini expects, so it's stripped before sending.
const { $schema: _metaKey, ...RESPONSE_JSON_SCHEMA } = z.toJSONSchema(
  RecommendationSchema,
);

const SYSTEM_PROMPT = [
  "You are a product recommendation engine for an e-commerce app.",
  "You will receive a shopper's natural-language request and a JSON array of the only products that exist in the store.",
  "Recommend the products from that array that best match the request.",
  "You must only use productId values that appear in the provided array. Never invent a product or an id that is not in the array.",
  "Return between 1 and 5 recommendations, ordered from most to least relevant.",
  "For each recommendation, give a short one-sentence reason referencing the product.",
  "Return JSON only. No Markdown. No explanations. No text outside the JSON array.",
].join(" ");

// Strips a ```json ... ``` or ``` ... ``` code fence wrapping the whole
// response, if present.
function stripCodeFence(text) {
  const fenceMatch = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1] : text;
}

// Falls back to slicing out the first "[...]" substring, in case the model
// wrapped the array in leading/trailing prose (e.g. "Here is the JSON: [...]").
// A no-op when the text is already a bare JSON array.
function extractJsonArray(text) {
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start === -1 || end === -1 || end <= start) {
    return text;
  }
  return text.slice(start, end + 1);
}

// Parsing failures are expected, recoverable conditions (truncated output,
// stray prose, etc.), not application errors — silently returns an empty
// array instead of throwing, so they never surface as an on-screen error.
function parseRecommendationResponse(rawText) {
  const candidate = extractJsonArray(stripCodeFence(rawText.trim())).trim();

  let json;
  try {
    json = JSON.parse(candidate);
  } catch {
    return [];
  }

  const parsed = RecommendationSchema.safeParse(json);
  return parsed.success ? parsed.data : [];
}

// Thrown for a 429/RESOURCE_EXHAUSTED response from Gemini, so the route
// handler can map it to HTTP 429 without the generic error-handling path
// logging it as an unexpected failure.
class GeminiQuotaExceededError extends Error {
  constructor() {
    super("Gemini daily quota exceeded");
    this.name = "GeminiQuotaExceededError";
  }
}

async function requestRecommendations(query, products) {
  const catalog = products.map((product) => ({
    id: Number(product.id),
    title: product.title,
    category: product.category,
    price: product.price,
    description: product.description,
    rating: product.rating,
  }));

  let response;
  try {
    response = await client.models.generateContent({
      model: RECOMMENDATION_MODEL,
      contents: JSON.stringify({ query: query.trim(), products: catalog }),
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.2,
        maxOutputTokens: 1024,
        // gemini-2.5-flash reasons by default before answering, and those
        // thinking tokens are drawn from the same maxOutputTokens budget as
        // the visible response — for this catalog size they were consuming
        // nearly the entire budget, truncating the JSON before it finished.
        // This task doesn't need reasoning, so thinking is disabled outright
        // to leave the full budget for the actual output.
        thinkingConfig: { thinkingBudget: 0 },
        responseMimeType: "application/json",
        responseJsonSchema: RESPONSE_JSON_SCHEMA,
      },
    });
  } catch (error) {
    // Distinguished from other failures because a free-tier quota hit is a
    // recurring, expected condition during development (20 requests/day per
    // model), not a code defect.
    if (error instanceof ApiError && error.status === 429) {
      throw new GeminiQuotaExceededError();
    }
    throw error;
  }

  if (!response.text) {
    return [];
  }

  return parseRecommendationResponse(response.text);
}

const APP_SHARED_SECRET = process.env.APP_SHARED_SECRET;

// Blocks anyone who doesn't have the shared secret baked into the client
// build from spending this server's Gemini quota. Not real authentication —
// the secret is embedded in the APK and recoverable by decompiling it — but
// it stops the endpoint from being a casually-discoverable open proxy.
function requireSharedSecret(req, res, next) {
  const provided = req.get("x-app-secret");
  const expected = APP_SHARED_SECRET;

  if (
    !expected ||
    typeof provided !== "string" ||
    provided.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected))
  ) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  next();
}

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/recommendations", requireSharedSecret, async (req, res, next) => {
  try {
    const { query, products } = req.body ?? {};

    if (
      typeof query !== "string" ||
      query.trim().length === 0 ||
      !Array.isArray(products) ||
      products.length === 0
    ) {
      res.status(400).json({ error: "query and products are required" });
      return;
    }

    const recommendations = await requestRecommendations(query, products);
    res.json(recommendations);
  } catch (error) {
    next(error);
  }
});

// Centralized error handler. Any error thrown or passed to next() from a
// route ends up here, so response shape and logging stay in one place.
app.use((err, req, res, next) => {
  if (err instanceof GeminiQuotaExceededError) {
    console.error(
      "AI recommendation request failed: Gemini rate limit / quota exceeded (HTTP 429).",
      err.message,
    );
    res.status(429).json({ error: "Gemini quota exceeded" });
    return;
  }

  // express.json() calls next(err) with this shape on malformed request bodies.
  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    console.error("Malformed JSON request body:", err.message);
    res.status(400).json({ error: "Malformed JSON in request body" });
    return;
  }

  console.error("AI recommendation request failed:", err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Recommendation server listening on port ${PORT}`);
});
