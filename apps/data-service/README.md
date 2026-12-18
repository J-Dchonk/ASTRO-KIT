# Data service

`jd-data-service` is an optional Cloudflare Worker for work that does not belong
in a user request: queues, Durable Objects, Workflows and scheduled jobs. It is
a Hono app that answers `Hello World` on `/`; nothing calls it yet.

Run workspace commands from the repository root:

```bash
pnpm run dev:data-service
pnpm --filter jd-data-service typecheck
pnpm --filter jd-data-service cf-typegen
```

`pnpm run deploy:data-service` deploys it; run it only when a deployment is
requested.

The Worker entry is `src/index.ts`, routes are in `src/hono/app.ts`, and
Cloudflare configuration is in `wrangler.jsonc`. `examples/cloudflare` holds a
Durable Object and a Workflow that are not deployed; its README explains how to
activate them.
