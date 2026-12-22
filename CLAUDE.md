# CLAUDE.md

## Project

`@gfazioli/mantine-cover-flow`: `CoverFlow`, a shelf of covers in 3D that is a select. Built from the `mantine-base-component` template, whose structure, build and tooling it shares.

## Commands

| Command | Purpose |
|---------|---------|
| `yarn build` | Build the npm package via Rollup |
| `yarn dev` | Start the Next.js docs dev server (port 9281) |
| `yarn test` | Full test suite (syncpack + oxfmt + typecheck + lint + jest) |
| `yarn jest` | Run only Jest unit tests |
| `yarn docgen` | Generate component API docs (docgen.json) |
| `yarn docs:build` | Build the Next.js docs site for production |
| `yarn docs:deploy` | Build and deploy docs to GitHub Pages |
| `yarn lint` | Run oxlint + Stylelint |
| `yarn format:write` | Format all files with oxfmt |
| `yarn storybook` | Start Storybook dev server |
| `yarn clean` | Remove build artifacts |
| `rm -rf ./package/dist ./docs/.next ./docs/out ./node_modules ./docs/node_modules ./package/node_modules` | Remove every build folder and install, all git-ignored, once the work is merged (`.desk.json`'s `settle`) |
| `yarn release:patch` | Bump patch version and deploy docs |
| `diny yolo` | AI-assisted commit (stage all, generate message, commit + push); it needs a TTY, so from Claude Code commit with `git commit` + `git push` |

> **Important**: After changing the public API (props, types, exports), always run `yarn clean && yarn build` before `yarn test`, because `yarn docgen` needs the fresh build output.

## Architecture

### Workspace Layout

Yarn workspaces monorepo with two workspaces: `package/` (npm package) and `docs/` (Next.js 16 documentation site).

### Package Source (`package/src/`)

- `geometry.ts`: pure functions. `coverPose(distance)` is the pose of a cover as CSS strings that hold only numbers; every size stays in CSS variables, so the server, a resize and RTL need no JavaScript.
- `engine.ts`: `CoverFlowEngine`, position, motion and input. It knows nothing of React, so that a plain React twin can share it (mantine-extensions#105). Its public type is `CoverFlowController`.
- `CoverFlow.tsx`: reads the children, holds the value and calls `engine.sync` after every render. `CoverFlowItem`, `CoverFlowLabel` and `CoverFlowScrubber` are its parts.
- `CoverFlowMediaVariables.tsx`: the responsive props, as media queries.
- `use-cover-flow.ts`: the controller.

### Build Pipeline

Rollup bundles to dual ESM (`dist/esm/`) and CJS (`dist/cjs/`) with `'use client'` banner. CSS modules are hashed with `hash-css-selector` (prefix `me`). TypeScript declarations via `rollup-plugin-dts`. CSS is split into `styles.css` and `styles.layer.css` (layered version).

### Docs (`docs/`)

- `docs/data.ts` — Package metadata (name, description, repo URL, author)
- `docs/docs.mdx` — Main documentation content
- `docs/demos/` — Interactive demos using `@mantinex/demo`
- `docs/pages/index.tsx` — Assembles Shell, PageHeader, DocsTabs, and the MDX content
- `docs/styles-api/` — Styles API data for the documentation table
- `docs/docgen.json` — Auto-generated from TypeScript types (don't edit manually)

The `next.config.mjs` dynamically sets `basePath` from the repository field in `package/package.json`.

## Traps

- React must not fight the engine: a cover's pose, `data-off` and `data-active` are computed once at mount and never changed by a render.
- `onChange` fires at once for a key, a click and the controller, on landing for a gesture. Each report renders the root once more (`answer`), and that render is how the engine learns that a controlled value was refused.
- The camera (`perspective-origin`) is on the floor line. At any other height the covers leave that line and the one mask no longer fades all the reflections.
- `-webkit-box-reflect` goes on `.item`, never on `.cover`: WebKit draws no reflection on an element with `overflow: hidden`, and `@supports` does not tell.
- `overflow`, `mask` or `filter` on `.stage` would cut the focus ring, which is why it is there and not in `.scene`.
- The responsive variables are never also inline: an inline value beats the media queries.
- At rest nothing runs: a test counts the pending timers and frames.

## Testing

Jest with `jsdom`, `esbuild-jest`, CSS mocked via `identity-obj-proxy`. `CoverFlow.test.tsx` drives the shelf with fake timers: the time between two pointer moves is what makes a flick. A render caused by a timer reaches React only when its `act()` ends, so a refused value needs a second `settle()`.

## Ecosystem

This repo is part of the Mantine Extensions ecosystem. See the workspace (the parent directory) for:
- Development checklist and cross-cutting patterns (compound components, responsive CSS, GitHub sync): the workspace's `.claude/rules/component-development.md`, which loads with this repo's files
- Update packages workflow: the workspace's `fleet-maintenance` skill
- Release process: the workspace's `/release` command
