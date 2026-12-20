# Vercel Labs

## About Vercel

Vercel is a cloud platform for building, deploying and operating web applications. It takes a Git repository (or a local folder), builds it in the cloud and serves the result on a global network - with immutable deployments, automatic preview URLs for every branch, serverless and edge functions, custom domains and built-in observability.

For DevOps engineers, Vercel is interesting because it compresses the classic pipeline into a platform:

- **Build**: framework-aware builds (Next.js, Vite, Astro, SvelteKit and many more) plus custom build commands
- **Deploy**: every push produces an immutable deployment with its own URL
- **Environments**: Production, Preview and Development each have their own variables and domains
- **Compute**: Node.js functions, Edge functions and middleware in the same project
- **Operate**: logs, analytics, promotion and rollback without touching a server

## Prerequisites

- A Vercel account (the Hobby plan is enough for these labs)
- Node.js 20 or newer and npm installed
- Git and a GitHub account (Lab 04 and Lab 13 use them)
- A terminal and a code editor

## How to Use These Labs

Each lab is self-contained and includes objectives, prerequisites, step-by-step instructions, verification and troubleshooting. Follow them in order - each lab builds on the project created in the previous one.

| Lab | Topic | What you practice |
|-----|-------|-------------------|
| [01-Introduction-to-Vercel](01-Introduction-to-Vercel/README.md) | **Platform model** | Projects, deployments, environments, domains |
| [02-CLI-and-Local-Development](02-CLI-and-Local-Development/README.md) | **CLI** | Install, login, link, dev, env pull |
| [03-First-Deployment](03-First-Deployment/README.md) | **Deploy** | Preview and production deployments, inspect |
| [04-Git-Integration](04-Git-Integration/README.md) | **GitOps** | Branch previews, production branch, ignored builds |
| [05-Build-Configuration](05-Build-Configuration/README.md) | **Builds** | Framework presets, build commands, vercel.json |
| [06-Environment-Variables](06-Environment-Variables/README.md) | **Config** | Environments, secrets, env pull |
| [07-Vercel-Functions](07-Vercel-Functions/README.md) | **Serverless** | Node.js functions, regions, limits |
| [08-Edge-Functions-and-Middleware](08-Edge-Functions-and-Middleware/README.md) | **Edge** | Edge runtime, middleware, geo headers |
| [09-Routing-Redirects-Headers](09-Routing-Redirects-Headers/README.md) | **Routing** | Rewrites, redirects, headers, cleanUrls |
| [10-Custom-Domains](10-Custom-Domains/README.md) | **DNS & TLS** | Domain verification, DNS records, certificates |
| [11-Storage-and-Integrations](11-Storage-and-Integrations/README.md) | **Data** | Blob, KV, Edge Config, Postgres |
| [12-Observability-and-Logs](12-Observability-and-Logs/README.md) | **Ops** | Runtime logs, analytics, error queries |
| [13-CICD-Promotion-and-Rollback](13-CICD-Promotion-and-Rollback/README.md) | **CI/CD** | Tokens, prebuilt deploys, promote, rollback |

---

**Ready to begin?** Start with [Lab 01: Introduction to Vercel](01-Introduction-to-Vercel/README.md) to learn the platform model.
