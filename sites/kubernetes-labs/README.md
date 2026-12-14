# KubernetesLabs

Hands-on Kubernetes labs rendered from the markdown in `content/`
(synced from `nirgeier/KubernetesLabs`). Built as part of the CodeWizard
unified Vercel framework - it consumes styles, components, types and brand
assets from the `@cw/shared` workspace.

## Routes

| Route | Page |
|---|---|
| `/` | Home: hero, info band, learning path, start-here cards, labs by track |
| `/lessons` | All labs grouped by track, one card per page |
| `/lessons/[slug]` | Lab page: TOC panel + one panel per h2 section + prev/next |
| `/tasks` | Interactive tasks: tabs per track, checkboxes, revealable solutions |

## Content

- `content/*.md` - the labs (MkDocs markdown; admonitions, tabs and grid
  cards are converted at load time by `lib/content.ts`).
- `content/Tasks/<track>/README.md` - task tracks parsed by `lib/tasks.ts`
  (`#### NN. Title` blocks, `<details>` solutions).
- `lib/nav.ts` - the track/lesson navigation and prev/next order.

## Commands

```bash
npm run dev -w @cw/kubernetes-labs    # from the framework root
npm run build -w @cw/kubernetes-labs  # static export to out/
```
