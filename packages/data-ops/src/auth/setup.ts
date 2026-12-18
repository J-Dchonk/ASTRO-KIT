import { stripe } from "@better-auth/stripe";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import Stripe from "stripe";
import { billingPlans } from "../billing/plans";

export const createBetterAuth = (config: {
  database: BetterAuthOptions["database"];
  secret?: BetterAuthOptions["secret"];
  socialProviders?: BetterAuthOptions["socialProviders"];
  baseURL?: string;
  stripe: {
    secretKey: string;
    webhookSecret: string;
    // Called once the signed webhook has stored a subscription bought through
    // Checkout. Use it for analytics or emails; access is already granted.
    onSubscriptionComplete?: (event: {
      userId: string;
      plan: string;
      stripeSubscriptionId: string | null;
    }) => Promise<void>;
  };
}) => {
  return betterAuth({
    database: config.database,
    secret: config.secret,
    baseURL: config.baseURL,
    emailAndPassword: {
      enabled: false,
    },
    socialProviders: config.socialProviders,
    user: {
      modelName: "auth_user",
    },
    session: {
      modelName: "auth_session",
    },
    verification: {
      modelName: "auth_verification",
    },
    account: {
      modelName: "auth_account",
    },
    plugins: [
      // Stripe billing: Checkout, Billing Portal and the webhook at
      // /api/auth/stripe/webhook. The webhook writes auth_subscription, the
      // only source of truth for access. The Stripe customer is created at the
      // first checkout, so sign-in works before Stripe is configured.
      stripe({
        stripeClient: new Stripe(config.stripe.secretKey, {
          httpClient: Stripe.createFetchHttpClient(),
        }),
        stripeWebhookSecret: config.stripe.webhookSecret,
        createCustomerOnSignUp: false,
        subscription: {
          enabled: true,
          plans: [...billingPlans],
          onSubscriptionComplete: async ({ subscription, plan }) => {
            await config.stripe.onSubscriptionComplete?.({
              userId: subscription.referenceId,
              plan: plan.name,
              stripeSubscriptionId: subscription.stripeSubscriptionId ?? null,
            });
          },
        },
        schema: {
          subscription: { modelName: "auth_subscription" },
        },
      }),
    ],
  });
};
