# Monorepo Architecture

`jd-astro-kit` preserves two deployment and ownership boundaries.

## Website

`apps/website` is the Astro website and Cloudflare Worker named `jd-astro-site`. It owns pre-rendered marketing pages, on-demand app and auth routes, React islands, Astro Actions, site endpoints, payments, and user-triggered transactions. Request-scoped server helpers create database and auth dependencies explicitly from Cloudflare bindings.

## Background work

There is no separate Worker by default. When a project needs queues, Durable Objects, Workflows, scheduled jobs or other long-running work, add one Worker under `apps/worker` with its own Cloudflare configuration. `docs/architecture/cloudflare-runtime-examples` holds a Durable Object and a Workflow to start from.

## Shared data layer

`packages/data-ops` is published inside the workspace as `@repo/data-ops`. It contains Drizzle schemas and database clients, Better Auth setup, reusable queries, and shared Zod contracts. It remains framework-agnostic.

## Rendering and request flow

Astro pre-renders marketing and documentation pages. Routes under `/app`, Better Auth endpoints (Stripe webhook included), and billing endpoints opt into on-demand rendering. Browser mutations cross Astro Actions, which validate input and authorize the request before calling server helpers. Webhooks and small APIs are Astro `APIRoute` handlers. Queues, workflows, and background jobs go in a separate Worker (`apps/worker`, created when needed).

## Default database path

The default runtime path is Neon → PostgreSQL → Drizzle ORM → `drizzle-orm/neon-http` → Better Auth's PostgreSQL adapter. PlanetScale, Supabase, Cloudflare D1, SQLite-compatible, and other relational examples are alternative provider paths, not simultaneously active infrastructure.
