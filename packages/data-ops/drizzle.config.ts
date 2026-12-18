// packages/data-ops/drizzle.config.ts
import type { Config } from "drizzle-kit";
const config: Config = {
  out: "./src/drizzle",
  // Every table file: Better Auth's tables and the application's tables.
  // A table missing from this list produces no migration.
  schema: ["./src/drizzle/auth-schema.ts", "./src/drizzle/schema.ts"],
  dialect: "postgresql",
  dbCredentials: {
    url: `postgresql://${process.env.DATABASE_USERNAME}:${process.env.DATABASE_PASSWORD}@${process.env.DATABASE_HOST}`,
  },
  // `drizzle:pull` skips Cloudflare's KV table and the auth tables,
  // which Better Auth generates into auth-schema.ts.
  tablesFilter: ["!_cf_KV", "!auth_*"],
};

export default config satisfies Config;
