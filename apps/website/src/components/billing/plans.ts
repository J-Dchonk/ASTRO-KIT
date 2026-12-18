import type { BillingPlanName } from "@repo/data-ops/billing/plans";

// What the pricing page shows for each plan sold in
// packages/data-ops/src/billing/plans.ts. Stripe holds the real price:
// keep these labels in step with the Stripe dashboard.
export const planCards: Record<
  BillingPlanName,
  { title: string; price: string; interval: string; description: string; features: string[] }
> = {
  pro: {
    title: "Pro",
    price: "19 €",
    interval: "par mois",
    description: "Toutes les fonctionnalités de l’application.",
    features: ["Accès complet à l’espace connecté", "Support par e-mail", "Résiliable à tout moment"],
  },
};
