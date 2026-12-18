import { createBetterAuth } from "@/auth/setup";
import type { Database } from "@/database/setup";
import {
  auth_account,
  auth_session,
  auth_subscription,
  auth_verification,
  auth_user,
} from "@/drizzle/auth-schema";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

export interface AuthServerConfig {
  secret?: Parameters<typeof createBetterAuth>[0]["secret"];
  baseURL?: string;
  socialProviders?: Parameters<typeof createBetterAuth>[0]["socialProviders"];
  stripe: Parameters<typeof createBetterAuth>[0]["stripe"];
  adapter: {
    drizzleDb: Database;
    provider: Parameters<typeof drizzleAdapter>[1]["provider"];
  };
}

export type Auth = ReturnType<typeof createBetterAuth>;

export function createAuthServer(config: AuthServerConfig): Auth {
  const { adapter, ...authConfig } = config;
  return createBetterAuth({
    database: drizzleAdapter(adapter.drizzleDb, {
      provider: adapter.provider,
      schema: {
        auth_user,
        auth_account,
        auth_session,
        auth_verification,
        auth_subscription,
      },
    }),
    ...authConfig,
  });
}

let betterAuth: Auth | undefined;

export function setAuth(config: AuthServerConfig): Auth {
  betterAuth = createAuthServer(config);
  return betterAuth;
}

export function getAuth(): Auth {
  if (!betterAuth) {
    throw new Error("Auth not initialized");
  }
  return betterAuth;
}
