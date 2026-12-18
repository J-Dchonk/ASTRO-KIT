# jd-astro-kit

A reusable pnpm monorepo starter for multi-page marketing sites and landing pages on Cloudflare.

## Architecture

- `apps/website` (`jd-astro-site`): Astro pages, React islands, Actions, authentication-facing logic, and user-triggered transactions.
- `apps/data-service` (`jd-data-service`): Cloudflare Worker APIs and the home for background, queue, Durable Object, Workflow, and long-running workloads.
- `packages/data-ops` (`@repo/data-ops`): shared Drizzle schemas, Neon database access, Better Auth setup, queries, and Zod schemas.

The default database path is Neon PostgreSQL through Drizzle's `neon-http` driver. Alternative relational provider examples remain intentional reference material.

## Requirements

- Node.js 26 (Active LTS), pinned in `.nvmrc`. The supported minimum is 22.23.4 (`engines.node`), the floor required by Astro 7.4.
- pnpm through Corepack (`corepack enable`), which uses the version pinned in `packageManager`.

Node.js only runs the tooling (build, dev, tests). Deployed code runs on Cloudflare's `workerd` runtime.

## Setup

```bash
pnpm run setup
pnpm skills:sync
```

This installs all dependencies and builds required packages.

## Development

### All applications
```bash
pnpm dev
```

### Website
```bash
pnpm run dev:website
```

### Data Service
```bash
pnpm run dev:data-service
```

## Validation

```bash
pnpm typecheck
pnpm build
pnpm test
```

`pnpm test` runs the focused website tests for payment input validation, checkout polling state, and pricing card rendering.

## Database helpers

```bash
pnpm pull-drizzle-schema
pnpm generate-auth-drizzle-schema
pnpm generate-drizzle-sql-output
```

Review generated schema and SQL artifacts. Apply database migrations manually.

## Deployment

### Website (Cloudflare)
```bash
pnpm run deploy:website
```

### Data Service
```bash
pnpm run deploy:data-service
```

See [AGENTS.md](AGENTS.md) for engineering conventions and [`.agents/skills/project-setup-guide/SKILL.md`](.agents/skills/project-setup-guide/SKILL.md) for provider setup.
