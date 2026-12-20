# Lab 13: CI/CD, Promotion and Rollback

## Overview

The last lab treats Vercel like any other delivery target: an automated pipeline builds once and deploys the artifact, and a human (or a pipeline) promotes and rolls back without rebuilding.

## Learning Objectives

- Create a Vercel access token for CI
- Build once and deploy prebuilt from GitHub Actions
- Promote a preview (or an older production deployment) to production
- Roll back by promoting the previous deployment

## Prerequisites

- Completed [Lab 12: Observability and Logs](../12-Observability-and-Logs/README.md)
- The project on GitHub with Actions enabled

---

## Lab Instructions

### Step 1: Create an access token

In the dashboard: **Account Settings -> Tokens -> Create**, scope it to your team, copy the value once.

Store it in the repository as a secret:

```sh
gh secret set VERCEL_TOKEN
gh secret set VERCEL_ORG_ID
gh secret set VERCEL_PROJECT_ID
```

`VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` are in `.vercel/project.json` (or the dashboard project settings).

### Step 2: Build and deploy prebuilt

The pattern:

```sh
vercel pull --yes --environment=production --token=$VERCEL_TOKEN
vercel build --prod --token=$VERCEL_TOKEN
vercel deploy --prebuilt --prod --token=$VERCEL_TOKEN
```

`vercel pull` fetches project settings and env vars, `vercel build` produces `.vercel/output` locally, and `vercel deploy --prebuilt` uploads exactly that - no second build in the cloud.

A GitHub Actions workflow (`.github/workflows/deploy.yml`):

```yaml
name: deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    env:
      VERCEL_ORG_ID: ${{ secrets.VERCEL_ORG_ID }}
      VERCEL_PROJECT_ID: ${{ secrets.VERCEL_PROJECT_ID }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm i -g vercel
      - run: vercel pull --yes --environment=production --token=${{ secrets.VERCEL_TOKEN }}
      - run: vercel build --prod --token=${{ secrets.VERCEL_TOKEN }}
      - run: vercel deploy --prebuilt --prod --token=${{ secrets.VERCEL_TOKEN }}
```

Note: if the project already has Git integration enabled, every push deploys too - for a CI-owned pipeline, disconnect Git deployments in the project settings or use the ignored build step.

### Step 3: Promote a preview

The deployment you tested in a preview can become production without a rebuild:

```sh
vercel list --status READY
vercel inspect <deployment-url>
vercel promote <deployment-url> --yes
vercel list --environment production
```

Promoting a preview requires confirmation and results in a new production deployment - `--yes` skips the prompt. Promote is also the rollback mechanism.

### Step 4: Roll back

Production is broken after a deploy? Find the previous production deployment and promote it:

```sh
vercel list --environment production
vercel promote <previous-production-url> --yes
```

Because deployments are immutable, this is instant and safe - the old artifact still exists exactly as it was.

### Step 5: Verify

```sh
vercel list --environment production
vercel logs --environment production --query 'level:error' --since 5m
vercel httpstat /
```

## Verification

- A push to `main` triggers the workflow and creates a production deployment
- The deployment was built locally in CI (`--prebuilt`), not in the cloud
- Promoting an older deployment changes what production serves
- Error logs after the rollback are clean

## Troubleshooting

- **`No project settings found`**: run `vercel pull` before `vercel build`, with the org/project IDs present.
- **Double deployments after each push**: Git integration and the CI workflow are both deploying - disable one.
- **Token errors**: tokens expire or are scoped to a team - recreate and update the secret.
- **Promote has no effect**: you promoted a deployment of another project - check the URL.

## Wrap-Up

You now covered the platform end to end: deploy, configure, compute, route, serve a domain, store data, observe and automate. The next step is your own project - start from the [overview](../index.md) if you want to revisit a lab.
