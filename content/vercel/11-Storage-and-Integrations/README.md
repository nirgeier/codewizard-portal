# Lab 11: Storage and Integrations

## Overview

Vercel itself is mostly compute and delivery - state comes from storage products and integrations, provisioned per project with credentials injected as environment variables. This lab connects one and uses it from a function.

## Learning Objectives

- Know the storage options: Blob, KV, Edge Config, database integrations
- Provision a store from the dashboard
- Read the injected credentials locally and in production
- Understand the integration lifecycle (create, rotate, remove)

## Prerequisites

- Completed [Lab 10: Custom Domains](../10-Custom-Domains/README.md)

---

## Background: what is available

| Product | What it stores | Typical use |
|---------|----------------|-------------|
| Blob | Files and objects | Uploads, images, exports |
| KV | Key/value (Redis-compatible) | Sessions, flags, rate limits |
| Edge Config | Small, read-optimized JSON | Feature flags, routing tables read at the edge |
| Marketplace databases | Postgres, MySQL, Redis, Mongo, ... | Application data |

Providers from the Vercel Marketplace are billed through Vercel and connected to your project with a click.

## Lab Instructions

### Step 1: Provision a store

1. In the dashboard open **Storage** (or the project's **Storage** tab).
2. Create a store - for example a Blob store - and connect it to `vercel-lab-app`.
3. Vercel injects the credentials into all environments of the project (for example `BLOB_READ_WRITE_TOKEN`).

### Step 2: Pull the credentials locally

```sh
vercel env pull .env.local
vercel env list
```

You should see the new variables. `.env.local` stays git-ignored.

### Step 3: Use it from a function

Add `api/storage.js`:

```js
export default async function handler(request, response) {
  const configured = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  response.status(200).json({
    configured,
    env: process.env.VERCEL_ENV,
    // never return the token itself
  });
}
```

Deploy and call:

```sh
vercel deploy --prod
curl https://<your-domain>/api/storage
```

`configured: true` proves the credential reached the function. To actually read and write, use the SDK the storage product documents (for example `@vercel/blob` for Blob) - the integration is the same: the library reads the environment variables Vercel injected.

### Step 4: Rotate and remove

- Rotate a credential from the store's settings, then redeploy so functions pick up the new value.
- Disconnect the store from the project to remove the variables.

### Step 5: Edge Config for edge reads

Edge Config is designed for middleware and edge functions: a tiny JSON document readable with near-zero latency. Create it, add a key (for example `maintenance: "false"`), connect it to the project, and read it in middleware instead of hitting a database.

## Verification

- `vercel env list` shows the storage variables
- `/api/storage` returns `configured: true` in production
- Removing the store removes the variables on the next `vercel env list`

## Troubleshooting

- **Variable missing locally**: re-run `vercel env pull .env.local`.
- **Works locally, fails in production**: the store was connected only to some environments - check the integration settings.
- **401 from the storage API**: a rotated token is still cached in an old deployment - redeploy.

## What's Next

Lab 12 watches the thing run: logs, metrics and error investigation.
