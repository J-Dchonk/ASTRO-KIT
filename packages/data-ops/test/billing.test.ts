// Offline billing checks: an in-memory Postgres (PGlite) gets the real
// migrations, and Better Auth runs with the Stripe plugin against it.
// Nothing here calls Stripe.
import { PGlite } from "@electric-sql/pglite";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, describe, expect, it } from "vitest";
import { createBetterAuth } from "../src/auth/setup";
import { billingPlans } from "../src/billing/plans";
import * as authSchema from "../src/drizzle/auth-schema";

const client = new PGlite();
const db = drizzle(client);

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "./src/drizzle" });
}, 30_000); // PGlite start and migrations can take ~10 s

const auth = createBetterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema: authSchema }),
  secret: "test-secret-with-at-least-thirty-two-characters",
  baseURL: "http://localhost:3000",
  stripe: { secretKey: "sk_test_offline", webhookSecret: "whsec_offline" },
});

describe("billing database", () => {
  it("creates the subscription table and the customer column", async () => {
    const { rows } = await client.query<{ table_name: string; column_name: string }>(
      `select table_name, column_name from information_schema.columns
       where (table_name = 'auth_subscription' and column_name in ('reference_id', 'status', 'stripe_subscription_id'))
          or (table_name = 'auth_user' and column_name = 'stripe_customer_id')`,
    );
    expect(rows).toHaveLength(4);
  });
});

describe("Stripe plugin", () => {
  it("exposes the subscription endpoints", () => {
    expect(auth.api.upgradeSubscription).toBeTypeOf("function");
    expect(auth.api.listActiveSubscriptions).toBeTypeOf("function");
    expect(auth.api.createBillingPortal).toBeTypeOf("function");
  });

  it("sells the plans declared in billing/plans.ts", () => {
    expect(billingPlans.map((plan) => plan.name)).toEqual(["pro"]);
  });

  it("rejects a webhook that Stripe did not sign", async () => {
    const response = await auth.handler(
      new Request("http://localhost:3000/api/auth/stripe/webhook", {
        method: "POST",
        headers: { "content-type": "application/json", "stripe-signature": "t=1,v1=forged" },
        body: JSON.stringify({ type: "customer.subscription.created", data: { object: {} } }),
      }),
    );
    expect(response.status).toBe(400);
    const { rows } = await client.query("select id from auth_subscription");
    expect(rows).toHaveLength(0);
  });

  it("refuses checkout without a session", async () => {
    const response = await auth.handler(
      new Request("http://localhost:3000/api/auth/subscription/upgrade", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({ plan: "pro", successUrl: "/app/billing", cancelUrl: "/app/billing" }),
      }),
    );
    expect(response.status).toBe(401);
  });
});
