import type { StripePlan } from "@better-auth/stripe";

// Subscription plans sold through Stripe Checkout.
// Each plan points to a Stripe price by its lookup key, set on the price in the
// Stripe dashboard, so the same code works in test and live mode.
// `name` is what the app sends to `authClient.subscription.upgrade`.
export const billingPlans = [
  { name: "pro", lookupKey: "pro_monthly" },
] as const satisfies readonly StripePlan[];

export type BillingPlanName = (typeof billingPlans)[number]["name"];
