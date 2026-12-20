# Lab 12: Observability and Logs

## Overview

A deployment you cannot see inside is a black box. Vercel exposes build logs, runtime logs with a query language, deployment metadata and web analytics - enough to debug most incidents from the terminal.

## Learning Objectives

- Stream and query runtime logs from the CLI
- Read build versus runtime logs
- Measure latency with `vercel httpstat`
- Investigate a failing function end to end

## Prerequisites

- Completed [Lab 11: Storage and Integrations](../11-Storage-and-Integrations/README.md)
- A deployed project with at least one function

---

## Lab Instructions

### Step 1: Logs for the current project

```sh
vercel logs
```

This follows runtime logs of the latest deployment. Stop with Ctrl+C.

### Step 2: Logs for a specific deployment

```sh
vercel logs --deployment <deployment-url>
```

Only errors, last 50 lines:

```sh
vercel logs --deployment <deployment-url> --query 'level:error' --limit 50
```

Production, last five minutes:

```sh
vercel logs --environment production --query 'level:error' --since 5m
```

The query language filters by fields such as `level`, `statusCode`, `requestPath` and message content.

### Step 3: Inspect a deployment

```sh
vercel inspect <deployment-url>
```

Check status, target environment, build duration and the deployment ID. A deployment stuck in `BUILDING` or marked `ERROR` is a build problem, not a runtime problem - read the build logs in the dashboard.

### Step 4: Measure a request

```sh
vercel httpstat /
vercel curl /api/hello --deployment <deployment-url>
```

`httpstat` shows DNS, TLS, TTFB and total time - a quick way to separate a slow function from a slow network.

### Step 5: Debug a failing function

1. Call the failing endpoint: `curl -i https://<domain>/api/hello`
2. Query the logs: `vercel logs --environment production --query 'level:error' --since 10m`
3. Reproduce locally: `vercel dev` (with `vercel env pull` done)
4. Fix, redeploy, confirm the error disappears from the log query

### Step 6: Dashboard observability

In the project open **Logs** (runtime logs with filters), **Observability** (error rates, function latency, invocations), **Analytics** (page views) and **Speed Insights** (real user performance). Together they answer "is it broken?" and "is it slow?".

## Verification

- You can filter production errors from the CLI
- `vercel inspect` shows the deployment you are looking at
- The error investigation loop (curl -> logs -> local repro -> redeploy) is complete

## Troubleshooting

- **`vercel logs` shows nothing**: logs are per deployment and expire; check the project/environment and that traffic actually hit the endpoint.
- **Build error, not runtime error**: open the deployment in the dashboard and read the build output.
- **Cannot query logs**: older CLI versions lack flags - update with `npm i -g vercel`.

## What's Next

Lab 13 automates all of this from a CI pipeline, and covers promotion and rollback.
