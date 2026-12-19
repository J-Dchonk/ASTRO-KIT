import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PricingCard } from "./pricing-card";

function render(currentPlan: string | null) {
  return renderToStaticMarkup(
    <PricingCard
      plan="pro"
      currentPlan={currentPlan}
      status={currentPlan ? "active" : null}
      onSubscribe={() => {}}
      onManage={() => {}}
      isPending={false}
    />,
  );
}

describe("PricingCard", () => {
  it("offers checkout when the user has no subscription", () => {
    const html = render(null);
    expect(html).toContain("19 €");
    expect(html).toContain("Commencer");
    expect(html).not.toContain("Offre actuelle");
  });

  it("sends a subscriber to the Billing Portal instead of a second checkout", () => {
    const html = render("pro");
    expect(html).toContain("Offre actuelle");
    expect(html).toContain("Gérer l’abonnement");
    expect(html).not.toContain("Commencer");
  });
});
