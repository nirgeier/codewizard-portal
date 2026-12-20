# Lab 09: Routing, Redirects and Headers

## Overview

Before a request reaches your app, Vercel's routing layer can rewrite it, redirect it or decorate it with headers. This is configured in `vercel.json` - the platform-level complement to your framework's own routing.

## Learning Objectives

- Write `redirects`, `rewrites` and `headers` rules
- Toggle `cleanUrls` and `trailingSlash`
- Know when to use the legacy `routes` form
- Test rules with `curl -I`

## Prerequisites

- Completed [Lab 08: Edge Functions and Middleware](../08-Edge-Functions-and-Middleware/README.md)

---

## Lab Instructions

### Step 1: Add routing rules

Update `vercel.json`:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "cleanUrls": true,
  "trailingSlash": false,
  "redirects": [
    { "source": "/old-blog", "destination": "/blog", "permanent": true },
    { "source": "/kb/:path*", "destination": "https://kb.example.com/:path*", "permanent": false }
  ],
  "rewrites": [
    { "source": "/campaign/:slug*", "destination": "/api/redirects?slug=:slug*" },
    { "source": "/health", "destination": "/api/hello" }
  ],
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "no-store" },
        { "key": "X-Course", "value": "vercel-labs" }
      ]
    }
  ]
}
```

What each does:

- **redirects**: the browser gets a 3xx and a new URL (`permanent: true` is 308, otherwise 307)
- **rewrites**: the URL stays, the content comes from the destination - proxy-style
- **headers**: additional response headers for matching requests
- **cleanUrls**: `/about.html` becomes `/about` (308 redirect from the extension form)
- **trailingSlash**: `false` redirects `/about/` to `/about` with a 308

### Step 2: Deploy and test

```sh
vercel deploy --prod
curl -I https://<your-domain>/old-blog
curl -I https://<your-domain>/health
curl -I https://<your-domain>/api/hello
```

Check the status codes and that `X-Course: vercel-labs` appears on the API response.

### Step 3: The routes form

`routes` is the older, lower-level form. It can also match methods, set status codes and rewrite to external origins:

```json
{
  "routes": [
    { "src": "/redirect", "status": 308, "headers": { "Location": "https://example.com/" } },
    { "src": "/users", "methods": ["POST"], "dest": "/users-api.js" },
    { "src": "/legacy", "status": 404 }
  ]
}
```

Prefer `redirects` / `rewrites` / `headers` for new projects - `routes` cannot be combined with them.

### Step 4: Ordering

Rules are evaluated in file order. A broad redirect before a specific rewrite swallows it - put specific rules first.

## Verification

- `/old-blog` returns 308 to `/blog`
- `/health` serves the function from Lab 07 without changing the URL
- API responses carry the extra headers
- `/about/` redirects to `/about` when `trailingSlash` is false

## Troubleshooting

- **Rules ignored**: `routes` and the other routing keys cannot coexist - check the file.
- **Redirect loops**: a redirect target that matches its own source.
- **Headers missing on HTML**: the source pattern did not match - test with `curl -I` against the exact path.

## What's Next

Lab 10 puts a real domain in front of the project.
