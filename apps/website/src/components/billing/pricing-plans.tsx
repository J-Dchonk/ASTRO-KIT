import { useState } from "react";
import { actions } from "astro:actions";
import { billingPlans, type BillingPlanName } from "@repo/data-ops/billing/plans";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PricingCard } from "./pricing-card";

export function PricingPlans({ subscription }: {
  subscription: { plan: string; status: string } | null;
}) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subscribe = async (plan: BillingPlanName) => {
    setIsPending(true);
    setError(null);
    const result = await actions.startCheckout({ plan });
    if (result.error) {
      setError(result.error.message);
      setIsPending(false);
      return;
    }
    window.location.href = result.data.url;
  };

  const manage = () => {
    setIsPending(true);
    window.location.href = "/app/billing/portal";
  };

  return (
    <>
      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {billingPlans.map(({ name }) => (
          <PricingCard
            key={name}
            plan={name}
            currentPlan={subscription?.plan ?? null}
            status={subscription?.status ?? null}
            onSubscribe={() => void subscribe(name)}
            onManage={manage}
            isPending={isPending}
          />
        ))}
      </div>
    </>
  );
}
