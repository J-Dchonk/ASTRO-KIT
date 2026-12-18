// packages/data-ops/config/auth.ts
import { createBetterAuth } from "../src/auth/setup";
import { initDatabase } from "../src/database/setup";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

export const auth = createBetterAuth({
  database: drizzleAdapter(
    initDatabase({
      password: process.env.DATABASE_PASSWORD!,
      host: process.env.DATABASE_HOST!,
      username: process.env.DATABASE_USERNAME!,
    }),
    {
      provider: "pg",
    },
  ),
  // The CLI only reads the schema: Stripe is never called here.
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY ?? "sk_test_schema_generation",
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "whsec_schema_generation",
  },
});
