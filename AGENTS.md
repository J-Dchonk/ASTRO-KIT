# Repository Instructions

## Branch and PR Workflow

Use `staging` as the integration branch. Start feature branches from the latest `staging`; isolated worktrees may live under `.worktrees/<branch-name>`. Keep PRs small and reviewable, target `staging`, and keep unrelated features on separate branches. After a dependency merges, update active branches from `staging`. Promote `staging` to `main` only for releases.

## Repository Architecture

This is a pnpm monorepo with two intentional boundaries:

- `apps/website`: `jd-astro-site`, the Astro website. It owns marketing pages, React islands, Astro Actions, site endpoints, authentication-facing UI, and the billing screens.
- `packages/data-ops`: `@repo/data-ops`, the reusable data layer. It owns Drizzle schemas, database clients, Better Auth setup, shared queries, and shared Zod schemas.

New pages belong in `apps/website/src/pages`; use `.astro` for pages, layouts, and composition. Hydrate React only for browser interaction or client state. Use Astro Actions for site-initiated mutations and Astro endpoints for auth, callbacks, and site-owned HTTP handlers. Marketing pages stay pre-rendered by default; opt individual routes into on-demand rendering when they need sessions, cookies, or server-only work.

Keep `packages/data-ops` framework-agnostic. It must not import `astro:*`, React, Hono, or `cloudflare:workers`. Add React Query or another global state manager only after demonstrating a project need.

Demo and example files are intentional teaching/reference material in the template. Do not remove them unless explicitly requested.

Downstream applications created from this template may remove demo UI and examples once equivalent production implementations exist.

## Billing

Stripe through its official integration: the Better Auth Stripe plugin, configured in `packages/data-ops/src/auth/setup.ts`. Never write a custom Stripe webhook or store card data. Access is granted from the subscription stored by the signed webhook, never from a Checkout redirect. Plans are linked to Stripe prices by lookup key in `packages/data-ops/src/billing/plans.ts`. See `apps/website/public/docs/stripe.md`.

## Commands

Run commands from the repository root unless stated otherwise.

```bash
pnpm run setup
pnpm run build:data-ops
pnpm run dev:website
pnpm run deploy:website

pnpm dev
pnpm build
pnpm typecheck
pnpm test

pnpm pull-drizzle-schema
pnpm generate-auth-drizzle-schema
pnpm generate-drizzle-sql-output
pnpm skills:sync
```

`pnpm test` runs the focused website tests. Add tests at public seams when risky behavior changes; do not infer broader coverage than the suites actually provide. Deployment commands are documented for users but must be run only when deployment is explicitly requested.

## Database

The default path is Neon → PostgreSQL → Drizzle ORM → `drizzle-orm/neon-http` → Better Auth PostgreSQL. Provider flexibility is intentional: documented PlanetScale, Supabase, Cloudflare D1, SQLite-compatible, and other relational paths are alternatives, not simultaneously active defaults. Never run migrations or destructive database operations without explicit authorization.

## Source Inspection

When dependency source inspection is needed, fetch only the relevant package or repository with `npx opensrc`. Do not assume `opensrc/` is populated.

```bash
npx opensrc <package>
npx opensrc pypi:<package>
npx opensrc crates:<package>
npx opensrc <owner>/<repo>
```

## Web Tooling

Use the lightest reliable tool.

- Claude Code: use `WebFetch` for straightforward public page retrieval.
- OpenCode: use `webfetch` for direct public retrieval and `websearch` for search when available.
- Codex: use native `web_search` for web research/search; Codex has no tool named `WebFetch`.
- Cross-platform: use `agent-browser` for dynamic or client-rendered sites, interaction, authentication, stateful navigation, browser workflows, or when native fetch/search is insufficient.

## Cloudflare CLI

When interacting with Cloudflare, use the `cf` CLI unless the project has a Wrangler configuration file.

While an app has a `wrangler.jsonc`, `wrangler.json`, or `wrangler.toml` and no `cloudflare.config.ts`, keep Wrangler for its `dev`, `build`, `types`, and `deploy` commands. Never run `cf dev`, `cf build`, or `cf deploy` there: in an unmigrated project they rewrite `package.json` and configuration files, without confirmation in CI. `cf` resource and account commands (DNS, zones, D1, KV, R2, observability) are fine alongside Wrangler. Run `cf migrate` only when explicitly requested.

## Documents and PDFs

Use the `convert-documents-to-markdown` skill for ordinary text extraction from supported documents (Word, PowerPoint, Excel, OpenDocument, RTF, EPUB, CSV), including text-readable PDFs. For large documents, write Markdown to disk and read only the relevant sections.

Use the `pdf-inspector` skill for PDF classification, scanned or mixed detection, OCR diagnosis, or incomplete extraction. Prefer structured classification, compact Markdown, and page selection when they reduce unnecessary context. When OCR is needed, prefer `pdf2md --ocr auto` so native text is preserved and only routed pages are OCRed.

Do not classify every PDF before ordinary `convert-documents-to-markdown` conversion. Use `pdftotext` only as a plain-text fallback when the normal document tools fail.

Use visual page inspection when the task depends on images, charts, diagrams, layout, or low-confidence OCR. Prefer local parsing and selective OCR.

## Task Delegation

Delegate only when context isolation, parallelism, or throughput materially benefit. Choose a lightweight model for mechanical work, a balanced model for scoped research or synthesis, and the strongest reasoning model for difficult tradeoffs. Avoid host-specific model names in durable instructions. The parent owns final synthesis and validation.

## Skill Architecture

`.agents/skills/` is the canonical physical source for project skills. `.claude/skills/` contains relative symlinks only. After adding or removing skills, run `pnpm skills:sync`.

Plans produced by `improve` and `improve-animations` belong in `plans/`. Internal durable knowledge belongs in `docs/`; application-rendered technical documentation belongs in `apps/website/public/docs/` and remains in English.

## CRO Routing

Use `cro-conversion` for landing-page and funnel conversion work, in the mode that matches the request's maturity:

- Undiagnosed conversion problem: `audit`.
- Approved recommendation without an implementation contract: `spec`.
- `READY` Conversion Implementation Contract: `build`, then `validate`.
- Completed implementation or QA-only request: `validate`.
- Form creation or changes to a form's data path (attribution, consent, intake, persistence, delivery, conversion): `implement-forms`, on its own or from `cro-conversion` `build`.

Resume from the latest valid artifact: a validated audit, an approved decision or a valid contract is reused, not redone. Skills are capabilities; this file owns routing. Add no skill when this section can route the work.

## Definition of Done

Run relevant executable validation: typecheck, build, real tests when they exist, and blast-radius or review checks when appropriate. Preserve existing `.env` files byte-for-byte. Do not claim success from static reasoning when executable checks exist.
