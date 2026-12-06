import { z } from "zod";

import { Product } from "@/types/product";
import { RecommendationResult } from "@/types/recommendation";

const REQUEST_TIMEOUT_MS = 20_000;

export class RecommendationConfigurationError extends Error {
  constructor(missing: string[]) {
    super(`AI recommendations are not configured. Missing: ${missing.join(", ")}.`);
    this.name = "RecommendationConfigurationError";
  }
}

function getRecommendationConfig() {
  const apiBaseUrl = process.env.EXPO_PUBLIC_API_URL;
  const appSharedSecret = process.env.EXPO_PUBLIC_APP_SHARED_SECRET;
  if (!apiBaseUrl || !appSharedSecret) {
    const missing = [
      !apiBaseUrl && "EXPO_PUBLIC_API_URL",
      !appSharedSecret && "EXPO_PUBLIC_APP_SHARED_SECRET",
    ].filter((value): value is string => value !== false);
    throw new RecommendationConfigurationError(missing);
  }

  return {
    endpoint: `${apiBaseUrl}/api/recommendations`,
    appSharedSecret,
  };
}

// Thrown only for a 429/RESOURCE_EXHAUSTED response, so the UI can tell a
// quota hit apart from a genuine "no matches" result and show a message
// specific to that case instead of the generic empty-results copy.
export class GeminiQuotaExceededError extends Error {
  constructor() {
    super("Gemini daily quota exceeded");
    this.name = "GeminiQuotaExceededError";
  }
}

const RecommendationSchema = z.array(
  z.object({
    productId: z.number(),
    reason: z.string(),
  }),
);

async function requestRecommendations(
  query: string,
  products: Product[],
): Promise<RecommendationResult[]> {
  const { endpoint, appSharedSecret } = getRecommendationConfig();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-App-Secret": appSharedSecret,
      },
      body: JSON.stringify({ query: query.trim(), products }),
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.error(
        "AI recommendation request failed: timed out after",
        REQUEST_TIMEOUT_MS,
        "ms",
      );
      throw new Error(
        "Request timed out. Please check your connection and try again.",
      );
    }
    console.error("AI recommendation request failed:", error);
    throw new Error(
      "Network error. Please check your connection and try again.",
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (response.status === 429) {
    console.error(
      "AI recommendation request failed: Gemini rate limit / quota exceeded (HTTP 429).",
    );
    throw new GeminiQuotaExceededError();
  }

  if (!response.ok) {
    console.error(
      "AI recommendation request failed:",
      response.status,
      response.statusText,
    );
    throw new Error("Something went wrong. Please try again.");
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    return [];
  }

  const parsed = RecommendationSchema.safeParse(json);
  return parsed.success ? parsed.data : [];
}

export async function getRecommendations(
  query: string,
  products: Product[],
): Promise<RecommendationResult[]> {
  if (query.trim().length === 0 || products.length === 0) {
    return [];
  }

  const results = await requestRecommendations(query, products);

  // Defense in depth: even though the model is instructed to only use ids
  // from the provided catalog and the response is schema-validated JSON,
  // never trust LLM output blindly for what gets rendered — drop anything
  // that doesn't match a real, currently-loaded product.
  const validIds = new Set(products.map((product) => product.id));
  return results.filter((result) => validIds.has(String(result.productId)));
}
