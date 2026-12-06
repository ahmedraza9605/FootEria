# Recommendation server

Express proxy that keeps the Gemini API key and all prompt logic out of the
React Native app. The app calls this server; this server calls Gemini.

```
React Native App → Express API → Gemini API
```

## Setup

```
cd server
npm install
cp .env.example .env
```

Edit `.env` and set `GEMINI_API_KEY` to your Gemini API key. `PORT` is
optional and defaults to `3000`.

## Run

```
npm run dev    # nodemon, restarts on file changes
npm start      # plain node
```

On startup the server logs the port it's listening on.

## Endpoints

### `GET /health`

```
curl http://localhost:3000/health
```

Returns `{ "status": "ok" }` when the server is up.

### `POST /api/recommendations`

Request body:

```json
{
  "query": "something warm for winter",
  "products": [{ "id": 1, "title": "...", "category": "...", "price": 0, "description": "...", "rating": 0 }]
}
```

Response body:

```json
[{ "productId": 1, "reason": "..." }]
```

Status codes:

- `200` — recommendations returned (may be an empty array).
- `400` — `query` or `products` missing/invalid, or malformed JSON body.
- `429` — Gemini's rate limit/quota was hit.
- `500` — Gemini request failed for any other reason.

## Configuring the mobile app

The Expo app reads the server's base URL from `EXPO_PUBLIC_API_URL`. Set it in
the app's `.env` (or shell) to match how you're running the server relative
to the device:

| Environment       | `EXPO_PUBLIC_API_URL`       |
| ------------------ | ---------------------------- |
| Android Emulator   | `http://10.0.2.2:3000`       |
| iOS Simulator      | `http://localhost:3000`      |
| Physical device    | `http://<your-LAN-IP>:3000`  |

If `EXPO_PUBLIC_API_URL` isn't set, the app falls back to `10.0.2.2:3000` on
Android and `localhost:3000` everywhere else — both assume the server is
running on the same machine as the emulator.
