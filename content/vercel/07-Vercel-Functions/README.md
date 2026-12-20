# Lab 07: Vercel Functions

## Overview

Vercel Functions are the compute layer: Node.js (or Edge) handlers that run on demand, scale to zero and are deployed together with your static site. In this lab you write Node.js functions, call them locally, configure runtime options and deploy.

## Learning Objectives

- Write a Node.js function under `api/`
- Configure `maxDuration`, memory and regions
- Test locally with `vercel dev`
- Understand cold starts, concurrency and streaming

## Prerequisites

- Completed [Lab 06: Environment Variables](../06-Environment-Variables/README.md)

---

## Lab Instructions

### Step 1: Create a function

Create `api/hello.js`:

```js
export default function handler(request, response) {
  response.status(200).json({
    message: "Hello from a Vercel Function",
    env: process.env.VERCEL_ENV,
    region: process.env.VERCEL_REGION,
  });
}
```

Any file under `api/` becomes a route: `api/hello.js` is served at `/api/hello`. In Next.js you can also use Route Handlers (`app/api/hello/route.ts`) - the platform treats them the same way.

### Step 2: Run it locally

```sh
vercel dev
curl http://localhost:3000/api/hello
```

### Step 3: Configure the function in vercel.json

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "regions": ["iad1"],
  "functions": {
    "api/hello.js": {
      "maxDuration": 10
    }
  }
}
```

Per-function `regions` override the project default - useful when different functions talk to different data sources:

```json
{
  "functions": {
    "api/eu-data.js": { "regions": ["cdg1"], "functionFailoverRegions": ["lhr1"] }
  }
}
```

For Next.js route handlers, the same knobs are exported from the route file:

```ts
export const maxDuration = 10;
```

### Step 4: Deploy and call

```sh
vercel deploy --prod
curl https://<your-production-domain>/api/hello
```

Note the `region` in the response - it tells you where the function executed.

### Step 5: Streaming

A Node function can stream a response (for LLM output or large payloads) by writing chunks to the response. Streaming keeps the connection open while data is produced - a good pattern for long-running work that would otherwise hit the duration limit.

### Step 6: Think about cold starts

A function that has not run recently starts cold: the platform creates an instance before serving the request. Keep bundles small, reuse a database client across invocations (module scope) and avoid heavy init work at import time.

## Verification

- `/api/hello` responds locally and in production
- The response shows the expected `VERCEL_ENV` and a region
- The `functions` config in `vercel.json` is applied (check deploy output or dashboard function settings)

## Troubleshooting

- **404 on `/api/hello`**: the file must be under `api/` at the project root (or be a framework route).
- **Timeout**: raise `maxDuration` within your plan's limit, or stream.
- **`require`/`import` errors**: use ESM syntax consistently or add `"type": "module"` - check how your function file is loaded.

## What's Next

Lab 08 moves compute to the edge: Edge Functions and middleware.
