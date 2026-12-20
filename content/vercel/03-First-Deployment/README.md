# Lab 03: First Deployment

## Overview

Time to ship. In this lab you create a preview deployment, inspect it, then deploy the same code to production and watch the production alias move.

## Learning Objectives

- Deploy from the CLI: preview and production
- List and inspect deployments
- Understand deployment URLs versus aliases

## Prerequisites

- Completed [Lab 02: CLI and Local Development](../02-CLI-and-Local-Development/README.md)
- A linked project directory (`vercel link` done)

---

## Lab Instructions

### Step 1: Deploy a preview

From the project directory:

```sh
vercel
```

or explicitly:

```sh
vercel deploy
```

The CLI uploads the source, builds it on Vercel and prints the preview URL (for example `https://vercel-lab-app-abc123.vercel.app`).

Open the URL - the app is live.

### Step 2: List deployments

```sh
vercel list
```

Only ready deployments:

```sh
vercel list --status READY
```

Each row shows the deployment URL, age, target (preview or production) and status.

### Step 3: Inspect a deployment

```sh
vercel inspect <deployment-url>
```

The output shows the deployment ID, target environment, status, URL, creation time and build duration - the same metadata the dashboard shows.

### Step 4: Deploy to production

```sh
vercel deploy --prod
```

Now open the project's production domain (shown in the output and in the dashboard under **Domains**). The production alias points at this new deployment.

Note what did **not** happen: the preview deployment did not change. Every deployment is immutable; production is just an alias.

### Step 5: Compare the two URLs

- Preview URL: unique per deployment, protected by deployment protection depending on project settings
- Production URL: the stable alias your users hit

## Verification

- `vercel list --status READY` shows at least two deployments
- `vercel inspect <url>` reports `target` preview for one and production for the other
- The production domain serves the app

## Troubleshooting

- **Build fails**: run the same build locally (`npm run build`); fix the error and redeploy.
- **`vercel` asks to link again**: you are in the wrong directory - `cd vercel-lab-app`.
- **Preview URL returns an auth page**: deployment protection is on; log in to the dashboard or open the URL with your session.
- **Old content on production**: the alias still points at the previous deployment - check `vercel list --environment production`.

## What's Next

Lab 04 connects the project to GitHub, so every push produces a deployment automatically.
