import { describe, expect, it } from "vitest";
import { checkoutInputSchema } from "./billing-inputs";

describe("checkout input", () => {
  it("accepts a plan declared in billing/plans.ts", () => {
    expect(checkoutInputSchema.parse({ plan: "pro" })).toEqual({ plan: "pro" });
  });

  it("rejects any other plan or a raw Stripe price", () => {
    expect(checkoutInputSchema.safeParse({ plan: "enterprise" }).success).toBe(false);
    expect(checkoutInputSchema.safeParse({ plan: "price_123" }).success).toBe(false);
  });
});
