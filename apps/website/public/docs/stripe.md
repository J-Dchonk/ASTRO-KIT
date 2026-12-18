# Stripe billing

*Subscriptions with the Better Auth Stripe plugin*

## Overview

Billing uses the official [Better Auth Stripe plugin](https://better-auth.com/docs/plugins/stripe). The plugin runs inside the Better Auth instance in `packages/data-ops`, so billing shares the user's session and database:

```text
/app/billing (pricing card)
  -> startCheckout Astro Action -> plugin: Stripe customer + Checkout session
  -> Stripe hosted Checkout
  -> signed webhook at /api/auth/stripe/webhook -> plugin writes auth_subscription
  -> /app/billing/success waits until auth_subscription is active
```

Access is read from `auth_subscription`, which only the signed webhook writes. A redirect back from Checkout never grants access by itself.

| File | Role |
| --- | --- |
| `packages/data-ops/src/billing/plans.ts` | The plans sold, each linked to a Stripe price by its lookup key |
| `packages/data-ops/src/auth/setup.ts` | Better Auth with the Stripe plugin |
| `apps/website/src/server/billing.ts` | Current subscription, Checkout and Billing Portal, called by Astro Actions and pages |
| `apps/website/src/pages/app/billing/` | Pricing, success and Billing Portal routes |
| `apps/website/src/components/billing/plans.ts` | Labels and prices shown on the pricing card |

## Step 1: Create the price in Stripe

1. In the Stripe dashboard, switch to a **test** environment.
2. Create a product (for example "Pro") with a recurring price.
3. On that price, set the **lookup key** `pro_monthly`.

The lookup key is the only link between the code and Stripe. The same key works in test and live mode, so no price ID lives in the code or the environment.

To sell another plan, add it to `billingPlans` in `packages/data-ops/src/billing/plans.ts`, give its Stripe price the matching lookup key, and add its labels to `apps/website/src/components/billing/plans.ts`.

## Step 2: Configure the keys

Add the Stripe values to `apps/website/.env` (see `.env.example`):

```bash
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```

In production, set them as Worker secrets of `jd-astro-site`, with the live key and the live webhook's signing secret. Never put a Stripe secret in a `VITE_*` variable or in the repository.

## Step 3: Create the database tables

The plugin adds the `auth_subscription` table and a `stripe_customer_id` column on `auth_user`. The kit already contains the generated schema and its migration (`packages/data-ops/src/drizzle/0002_*.sql`). Review it, then apply it to your database yourself:

```bash
pnpm --filter @repo/data-ops run drizzle:migrate
```

If you change the plugin options, regenerate the schema and a new migration:

```bash
pnpm generate-auth-drizzle-schema
pnpm generate-drizzle-sql-output
```

## Step 4: Receive webhooks

In development, forward Stripe events to the local app with the [Stripe CLI](https://docs.stripe.com/stripe-cli):

```bash
stripe listen --forward-to localhost:3000/api/auth/stripe/webhook
```

The command prints a `whsec_...` signing secret: put it in `STRIPE_WEBHOOK_SECRET`.

In production, create a webhook endpoint in the Stripe dashboard:

```text
https://your-domain.com/api/auth/stripe/webhook
```

Select at least these events:

```text
checkout.session.completed
customer.subscription.created
customer.subscription.updated
customer.subscription.deleted
```

## Step 5: Configure the Billing Portal

The "Gérer l’abonnement" button opens the Stripe Billing Portal through `/app/billing/portal`. Activate and configure the portal in the Stripe dashboard (Settings → Billing → Customer portal): which plans customers can switch to, cancellation and invoices.

## Using the subscription in the app

Read the subscription on the server with the plugin API and the caller's session:

```ts
const subscriptions = await auth.api.listActiveSubscriptions({ headers: request.headers });
const active = subscriptions.find((sub) => sub.status === "active" || sub.status === "trialing");
```

`getSubscription` in `apps/website/src/server/billing.ts` already does this. Check access on the server before serving paid features; never trust a value sent by the browser.

The plugin also supports free trials, annual prices, seats and organization billing: see its documentation before adding them.

## Taxes and invoices

With Stripe you are the seller: VAT and other taxes are your responsibility. [Stripe Tax](https://docs.stripe.com/tax) can calculate and collect them (paid option); the plugin passes Checkout options through `getCheckoutSessionParams`. Check your obligations with your accountant before selling to consumers in several countries.

## Analytics

The kit sends these PostHog events: `checkout_initiated` (Checkout created), `checkout_succeeded` (subscription stored by the webhook), `subscription_collected` (active subscription read) and `customer_portal_opened`.

## Troubleshooting

- **"No price" or Checkout error:** the lookup key on the Stripe price does not match `billingPlans`, or the key belongs to another Stripe environment.
- **Payment succeeds but the success page keeps waiting:** the webhook does not reach the app. Check `stripe listen` locally, the endpoint URL and events in production, and that `STRIPE_WEBHOOK_SECRET` matches that endpoint.
- **Webhook answers 400:** the signing secret is wrong.
- **Portal error:** the Billing Portal is not activated in Stripe, or the user has never subscribed (no Stripe customer yet).
