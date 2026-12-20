# Lab 01: Introduction to Vercel

## Overview

Before touching the CLI, you need the platform model in your head. Vercel is organized around a few objects that map cleanly onto DevOps concepts: a **project** is the unit of configuration, a **deployment** is an immutable build artifact, an **environment** decides which variables and domains a deployment gets, and a **domain** is how users reach it.

In this lab you create your account, look at the dashboard and prepare a small application that the rest of the course deploys.

## Learning Objectives

- Explain projects, deployments, environments and domains
- Tell a preview deployment from a production deployment
- Create a Vercel account and a local test application

## Prerequisites

- A browser, Node.js 20+ and Git installed
- Nothing deployed yet

---

## Background: the Vercel model

| Object | What it is | DevOps analogy |
|--------|------------|----------------|
| Project | One app: build settings, environment variables, domains, functions | A service in your pipeline |
| Deployment | An immutable build of one commit, with its own URL | A release artifact |
| Environment | Production, Preview or Development - selects variables and domains | Stages |
| Domain | A host name routed to a project (or a specific deployment via alias) | Ingress |
| Team / Scope | Who owns projects and what you are billed for | Tenancy |

Key rules that shape everything else:

- **Deployments are immutable.** You never edit a deployment; you create a new one. Promotion and rollback only move traffic between existing deployments.
- **Every deployment has a unique URL** like `my-app-8f2k1a.vercel.app`. Production and preview URLs are aliases on top of those.
- **Preview is the default** for CLI and Git-driven builds. Production only happens when you deploy with `--prod` or push to the production branch.

## Lab Instructions

### Step 1: Create your account

1. Open https://vercel.com and sign up with GitHub, GitLab or email.
2. Pick the Hobby plan - every lab in this course fits in it.
3. Install nothing yet - the CLI comes in the next lab.

### Step 2: Create a test application

Use any Next.js application you already have, or create one:

```sh
npx create-next-app@latest vercel-lab-app
cd vercel-lab-app
git init
git add -A
git commit -m "Initial commit"
```

Answer the prompts with your preferred options - the course works with the default Next.js app router setup.

### Step 3: Read the dashboard

In the Vercel dashboard:

1. Open **Add New... -> Project** - this is where a Git repository becomes a Vercel project.
2. Cancel the wizard - the CLI deploys this project in Lab 03.
3. Notice the environment selector in a project's settings: Production, Preview, Development.

### Step 4: Understand deployment URLs

Look at any public deployment URL, for example `https://vercel.com`. Behind it there is a deployment-specific URL of the form `<project>-<hash>.vercel.app`. The readable domain is an alias pointing at one deployment at a time - which is exactly why promote and rollback are instant.

## Verification

- You can log in to the Vercel dashboard
- `vercel-lab-app` exists locally with at least one Git commit
- You can explain the difference between a deployment URL and the production URL

## Troubleshooting

- **Sign-up does not complete**: check that pop-ups are allowed for vercel.com, or sign up with email.
- **Node.js is too old**: run `node -v`; use Node 20 or newer (`nvm install 20`).

## What's Next

In Lab 02 you install the CLI, link this directory to a Vercel project and run the app locally with Vercel's development environment.
