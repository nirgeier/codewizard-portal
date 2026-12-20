# Lab 05: Build Configuration

## Overview

Vercel detects your framework and picks sensible defaults, but every serious project ends up tuning the build. In this lab you set the build command, output directory and Node version, add a `vercel.json`, and reproduce the platform build locally with `vercel build`.

## Learning Objectives

- Know where build settings live (dashboard and `vercel.json`)
- Configure a monorepo with a Root Directory
- Run a Vercel build locally and deploy it prebuilt
- Understand build cache behavior

## Prerequisites

- Completed [Lab 04: Git Integration](../04-Git-Integration/README.md)

---

## Lab Instructions

### Step 1: Find the build settings

In the dashboard: **Project -> Settings -> Build & Development Settings**:

- **Framework Preset** - Next.js, Vite, Astro, Other, ...
- **Build Command** - `npm run build` by default
- **Output Directory** - `.next` for Next.js, `dist` for Vite, ...
- **Install Command** - `npm install`
- **Root Directory** - for monorepos
- **Node.js Version**

Override only what you need; the preset fills the rest.

### Step 2: Add a vercel.json

Create `vercel.json` in the project root:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "regions": ["iad1"]
}
```

`regions` sets the default region for the project's functions. Commit the file:

```sh
git add vercel.json && git commit -m "Add vercel.json" && git push
```

### Step 3: Reproduce the build locally

```sh
vercel pull --yes
vercel build
```

`vercel build` runs the platform build in `.vercel/output` using the pulled project settings. Deploy exactly that artifact without rebuilding in the cloud:

```sh
vercel deploy --prebuilt
```

This is the core of CI pipelines: build once, deploy the artifact.

### Step 4: Monorepo layout

If the app lives in `apps/web` of a monorepo, set **Root Directory** to `apps/web` in the dashboard. Leaving it unset makes Vercel build from the repository root - often producing an empty output and 404s.

### Step 5: Build cache

Vercel caches dependencies and framework build output between deployments. When a cache goes stale, the build output can be wrong or the build can fail - clear the cache in **Settings -> Build & Development Settings** (or redeploy) and rebuild.

## Verification

- `vercel build` completes and creates `.vercel/output`
- `vercel deploy --prebuilt` publishes without a cloud build
- A monorepo project with Root Directory set builds the right app

## Troubleshooting

- **404 after deploy**: output directory mismatch, or unset Root Directory in a monorepo.
- **`vercel build` fails while the cloud build passes**: run `vercel pull` first so local settings match the project.
- **Wrong Node version**: set it in the dashboard or `engines.node` in `package.json`.

## What's Next

Lab 06 manages configuration: environment variables per environment, secrets and local development.
