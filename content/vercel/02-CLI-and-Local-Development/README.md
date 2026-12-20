# Lab 02: CLI and Local Development

## Overview

The Vercel CLI is how you drive the platform from a terminal - the same way you drive kubectl or gh. In this lab you install it, log in, link the project directory from Lab 01, pull the environment variables and run the app locally.

## Learning Objectives

- Install and authenticate the Vercel CLI
- Link a local directory to a Vercel project
- Run the app with `vercel dev` and with `vercel env run`
- Pull environment variables into `.env.local`

## Prerequisites

- Completed [Lab 01: Introduction to Vercel](../01-Introduction-to-Vercel/README.md)
- The `vercel-lab-app` directory from Lab 01

---

## Lab Instructions

### Step 1: Install the CLI

```sh
npm install -g vercel
vercel --version
```

You can also run it without installing: `npx vercel --version`.

### Step 2: Log in

```sh
vercel login
```

Pick your provider or email and approve the login in the browser.

### Step 3: Link the directory

From inside `vercel-lab-app`:

```sh
vercel link
```

Answer the prompts:

- **Set up and deploy?** `N`
- **Which scope?** your personal account (or a team)
- **Link to existing project?** `N` - create a new one named `vercel-lab-app`
- **In which directory is your code located?** `./`

This creates a `.vercel/` directory with `project.json`. It is machine-specific configuration - add `.vercel` to `.gitignore`.

```sh
echo ".vercel" >> .gitignore
git add .gitignore
git commit -m "Ignore Vercel CLI metadata"
```

### Step 4: Pull environment variables

```sh
vercel env pull .env.local
```

The command downloads the Development environment variables into `.env.local`. It is empty for now - Lab 06 fills it.

### Step 5: Run locally

Two options:

```sh
# Option A: framework dev server wrapped by the CLI
vercel dev

# Option B: your framework's dev server with Vercel env vars injected
vercel env run -- npm run dev
```

Open http://localhost:3000 and confirm the app responds.

## Verification

- `vercel --version` prints a version
- `.vercel/project.json` exists and contains your project ID
- `vercel dev` serves the app on port 3000
- `.env.local` exists after `vercel env pull`

## Troubleshooting

- **`vercel login` hangs**: use `--github` / `--email` to force a method, or check your browser session.
- **Link prompts skipped**: the directory was already linked - delete `.vercel/` and run `vercel link` again.
- **Port 3000 is busy**: `vercel dev --listen 3001`.
- **Command not found after install**: make sure your npm global bin directory is in `PATH` (`npm prefix -g`).

## What's Next

Lab 03 puts this project on the platform: a preview deployment, a production deployment and an inspection of what was built.
