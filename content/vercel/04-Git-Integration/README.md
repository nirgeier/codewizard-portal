# Lab 04: Git Integration

## Overview

Manual `vercel deploy` is fine for experiments, but real projects deploy from Git. Once a Git repository is connected, every push creates a deployment: branches become previews, and the production branch becomes production.

## Learning Objectives

- Connect a GitHub repository to a Vercel project
- Map branches to preview deployments and the production branch to production
- Use the "Ignored Build Step" to skip builds
- Redeploy an old commit from the dashboard

## Prerequisites

- Completed [Lab 03: First Deployment](../03-First-Deployment/README.md)
- The project pushed to GitHub

---

## Lab Instructions

### Step 1: Push the project to GitHub

```sh
gh repo create vercel-lab-app --public --source=. --push
```

(Or create the repo in the GitHub UI and `git remote add origin ... && git push -u origin main`.)

### Step 2: Import the repository

1. In Vercel: **Add New... -> Project -> Import Git Repository**
2. Select `vercel-lab-app`
3. Keep the detected framework, root directory and build settings
4. Click **Deploy**

The import creates a deployment immediately.

### Step 3: Observe the production branch

In **Project -> Settings -> Git**:

- **Production Branch** is `main` by default - pushes to it become production deployments
- Every other branch becomes a preview deployment

### Step 4: Exercise the flow

```sh
git checkout -b feature/hello
# change some text in the app
git commit -am "Tweak the home page"
git push -u origin feature/hello
```

Open the PR on GitHub. Vercel comments the preview URL on the pull request; the deployment appears in the dashboard under the project with target `Preview`.

Merge the PR into `main` - a new production deployment starts.

### Step 5: Ignore a build

For commits that should not deploy (docs-only changes, for example), set an **Ignored Build Step** in **Settings -> Git**. The command exits `0` to skip and `1` to build, for example:

```sh
git diff --quiet HEAD^ HEAD -- . ':(exclude)*.md'
```

The exit code semantics are inverted from a normal check: non-zero means "build".

## Verification

- A push to a branch creates a preview deployment
- A merge to `main` creates a production deployment
- A commit matched by the ignored build step creates no deployment

## Troubleshooting

- **No deployment on push**: check **Settings -> Git** that the repo is connected and the production branch is right.
- **Wrong directory built**: set **Root Directory** for monorepos - an unset root directory on a monorepo builds the wrong thing (or nothing).
- **Preview has an old commit**: deployment may have been skipped by the ignored build step - open the deployment list and check.

## What's Next

Lab 05 takes control of the build: framework presets, build commands, output directories and `vercel.json`.
