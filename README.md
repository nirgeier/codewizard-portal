# CodeWizard - Unified Vercel Course Framework

One framework folder for every CodeWizard course site: a shared design
system plus one workspace per site. Every site is its own Next.js app
(static export, deployable to Vercel independently) and consumes the same
styles, components, types and brand assets from `@cw/shared`.

The design language is the Advanced GitHub Copilot course look - navy
header, light blue-grey background, pink accent - applied across all sites.

## Sites

| Workspace | Site | Content | Deploy |
|---|---|---|---|
| `sites/kubernetes-labs` | KubernetesLabs - 41 labs + 8 task tracks | `sites/kubernetes-labs/content` (from `nirgeier/KubernetesLabs`) | Vercel project rooted at the site folder |
| `sites/ai-copilot` | Advanced GitHub Copilot - EN + HE | `sites/ai-copilot/lib/course*.ts` | Vercel project rooted at the site folder |

This repository is the course portal itself (deployed to
https://devops-courses.vercel.app and to GitHub Pages at
https://nirgeier.github.io/codewizard-portal/ via `.github/workflows/deploy-pages.yml`).
The old standalone portal lives in `~/repositories/vercel2`.

## Structure

```
vercel/
├── package.json            # npm workspaces: ["shared", "sites/*"]
├── shared/                 # @cw/shared - the unified design system
│   ├── styles/
│   │   ├── index.css       # single entry point (imports the three layers)
│   │   ├── base.css        # tokens, shell, header, footer, hero, cards, buttons
│   │   ├── content.css     # lesson pages, panels, TOC, code, tables, markdown, hljs
│   │   └── tasks.css       # task lists, task tabs, pager, RTL
│   ├── components/         # SiteHeader, SiteFooter, LogoButton, CodeBlock, CodeTabs,
│   │                       #   ContentBlocks, InlineCode, LessonTasks, MarkdownBlock,
│   │                       #   Mermaid, SolutionBody, TasksPageInner
│   ├── lib/types.ts        # Lesson, Task, ContentBlock, NavLink
│   └── assets/             # brand logos (codeWizard.png, elbit.png, elbit-white.png)
├── sites/
│   ├── kubernetes-labs/    # Next.js app: app/, components/, lib/, content/, public/
│   └── ai-copilot/         # Next.js app: app/, components/, lib/, public/
└── scripts/
    └── sync-assets.sh      # copies shared brand assets into every site's public/
```

## Commands

```bash
npm install                 # once, at the framework root (links @cw/shared)
npm run dev:k8s             # http://localhost:3000 - KubernetesLabs
npm run dev:ai              # http://localhost:3000 - Advanced GitHub Copilot
npm run build:k8s           # static export -> sites/kubernetes-labs/out
npm run build:ai            # static export -> sites/ai-copilot/out (Next build output)
npm run build               # every workspace
```

## How the shared layer works

- Each site imports the design system from its `app/globals.css`:
  `@import "../../../shared/styles/index.css";`
  Site specific tweaks go below the import in the same file.
- Components are imported from the package path, for example:
  `import { SiteHeader } from "@cw/shared/components/SiteHeader";`
- `@cw/shared` is a workspace package resolved through `node_modules` -
  sites add `"@cw/shared": "*"` to their dependencies and
  `transpilePackages: ["@cw/shared"]` to `next.config`.
- Brand assets live in `shared/assets`; Next only serves files from a
  site's `public/`, so run `scripts/sync-assets.sh` after changing a logo.

## Adding a new site

1. Create `sites/<name>/` as a Next.js app (copy an existing site's config
   files: `package.json`, `tsconfig.json`, `next.config.ts`, `vercel.json`).
2. Add `"@cw/shared": "*"` to its dependencies.
3. Import the shared styles in `app/globals.css` and the shared components
   where needed.
4. Put the course markdown under `sites/<name>/content` (or keep it in
   TypeScript data files, like the Copilot course does).
5. Run `npm install` at the framework root, then `npm run build -w <site>`.
6. Add the course to the portal's `courses.json` (in `~/repositories/vercel2`).

## Deployment

Each site deploys as its own Vercel project with the project root set to
`sites/<name>` - the same model as before (separate Vercel projects per
course site), now with shared code instead of duplicated code.

## Attribution

Course content ©2021-2026 Nir Geier. Kubernetes Labs from
`nirgeier/KubernetesLabs`, the Copilot course from
`nirgeier/Advanced-GitHub-Copilot-Course`.
