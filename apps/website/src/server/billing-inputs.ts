import { z } from "astro/zod";
import { billingPlans, type BillingPlanName } from "@repo/data-ops/billing/plans";

const planNames = billingPlans.map((plan) => plan.name) as [BillingPlanName, ...BillingPlanName[]];

// Only the plans declared in packages/data-ops/src/billing/plans.ts can be bought.
export const checkoutInputSchema = z.object({ plan: z.enum(planNames) });

export type CheckoutInput = z.infer<typeof checkoutInputSchema>;
