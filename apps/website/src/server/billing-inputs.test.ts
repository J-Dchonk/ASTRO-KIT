import { describe, expect, it } from "vitest";
import { checkoutInputSchema } from "./billing-inputs";

describe("checkout input", () => {
  it("accepts only the declared plan, never a raw Stripe price", () => {
    expect(checkoutInputSchema.parse({ plan: "pro" })).toEqual({ plan: "pro" });
    expect(checkoutInputSchema.safeParse({ plan: "enterprise" }).success).toBe(false);
    expect(checkoutInputSchema.safeParse({ plan: "price_123" }).success).toBe(false);
  });
});
