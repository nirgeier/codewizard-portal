# Lab 08: Edge Functions and Middleware

## Overview

Edge Functions run on a Web-standard runtime (Request in, Response out) close to the user instead of in a single region. Middleware is the special case that runs before every matching request - perfect for auth checks, redirects, A/B tests and geolocation.

## Learning Objectives

- Write an Edge Function with the Web-standard handler API
- Set regions for edge execution
- Write Next.js middleware with a matcher
- Know the Edge runtime limits

## Prerequisites

- Completed [Lab 07: Vercel Functions](../07-Vercel-Functions/README.md)

---

## Lab Instructions

### Step 1: Write an edge function

Create `api/edge.js` (or `.mjs`):

```js
export const config = {
  runtime: "edge", // required for the Edge runtime
  // run on iad1 or hnd1, based on the connecting client location
  regions: ["iad1", "hnd1"],
};

export default function handler(request) {
  return Response.json({
    text: `Hello from the Edge (executed in ${process.env.VERCEL_REGION})`,
    country: request.headers.get("x-vercel-ip-country"),
  });
}
```

Notes:

- The Edge runtime is region-less by default: it executes closest to the incoming request. `regions` pins it.
- Without a framework, add `"type": "module"` to `package.json` or use the `.mjs` extension.
- There is no Node.js `fs`, no native modules - use Web APIs only.

### Step 2: Test locally

```sh
vercel dev
curl http://localhost:3000/api/edge
```

### Step 3: Middleware

In a Next.js app create `middleware.ts` at the project root:

```ts
import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // country of the client, injected by Vercel
  const country = request.headers.get("x-vercel-ip-country") ?? "unknown";

  // redirect a legacy path
  if (request.nextUrl.pathname === "/legacy") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // pass a header to the page / function
  const response = NextResponse.next();
  response.headers.set("x-client-country", country);
  return response;
}

export const config = {
  // skip Next internals and static files
  matcher: ["/((?!_next|favicon.ico).*)"],
};
```

Middleware runs before the matching route, on the edge. Use it for cheap decisions - never for database queries with high latency.

Newer Next.js versions may name the file `proxy.ts` - the concept (Routing Middleware) is the same. In a non-framework project you can configure the entrypoint in `vercel.json`:

```json
{
  "proxy": { "entrypoint": "proxy.ts" },
  "functions": { "proxy.ts": { "maxDuration": 10 } }
}
```

### Step 4: Deploy

```sh
vercel deploy --prod
curl -I https://<your-domain>/legacy
```

### Step 5: Know the limits

- Edge Functions must begin sending a response within 25 seconds; after that they can stream for up to 300 seconds.
- No Node.js APIs, limited package compatibility.
- Middleware runs on every matched request - keep it fast.

## Verification

- `/api/edge` responds with the region it ran in
- `/legacy` redirects
- The `x-client-country` header appears on responses

## Troubleshooting

- **`fs` or other Node module errors**: you are on the Edge runtime - switch the function to the Node runtime or drop the dependency.
- **Middleware not running**: check the matcher and the file location (`middleware.ts` next to `app/` or `pages/`).
- **Redirect loop**: middleware redirects to a path that the matcher also matches - exclude it.

## What's Next

Lab 09 controls routing: rewrites, redirects and headers in `vercel.json`.
