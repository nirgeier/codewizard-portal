# Lab 06: Environment Variables

## Overview

Every real application needs configuration: API URLs, database credentials, feature flags. Vercel stores environment variables per project and per environment (Production, Preview, Development), and the CLI is the fastest way to manage them.

## Learning Objectives

- Add, list, pull and remove environment variables with the CLI
- Target a specific environment
- Use the built-in system variables inside functions
- Understand when a redeploy is required

## Prerequisites

- Completed [Lab 05: Build Configuration](../05-Build-Configuration/README.md)

---

## Lab Instructions

### Step 1: Add variables

```sh
vercel env add MY_API_URL
```

The CLI asks for the value and which environments to apply it to (select with space, confirm with enter). Add one more:

```sh
vercel env add MY_SECRET
```

Choose **Production** only this time - the value is stored encrypted and never shown again.

### Step 2: List and inspect

```sh
vercel env list
```

You see the variable names per environment and the Git branch scoping options. Values are not displayed.

### Step 3: Pull for local development

```sh
vercel env pull .env.local
```

Now `.env.local` contains the Development variables (only those scoped to Development). Make sure it is git-ignored.

### Step 4: Run locally with the environment

```sh
vercel env run -- npm run dev
```

The Variables injected come from the project, not from your shell.

### Step 5: Remove

```sh
vercel env rm MY_API_URL
```

Choose the environment when prompted.

### Step 6: System variables

Inside a function, Vercel injects read-only system variables - do not define these yourself:

- `VERCEL_ENV` - `production`, `preview` or `development`
- `VERCEL_URL` - the deployment URL
- `VERCEL_REGION` - the region serving the request
- `VERCEL_GIT_COMMIT_SHA` - the deployed commit
- `VERCEL_GIT_COMMIT_REF` - the branch

Log them from a function (Lab 07) to see them live.

### Step 7: Redeploy

Environment variable changes apply to new deployments only:

```sh
vercel deploy --prod
```

## Verification

- `vercel env list` shows `MY_SECRET` for Production only
- `.env.local` exists and is ignored by Git
- A deployed function can read `VERCEL_ENV` and your variables

## Troubleshooting

- **Variable missing in production**: it was scoped to another environment - re-add it or update the scope.
- **Old value still served**: redeploy; running deployments keep their environment snapshot.
- **Secret leaked into Git**: remove it from the file, rotate the value in Vercel, and purge it from history.

## What's Next

Lab 07 writes the first serverless function and deploys it.
