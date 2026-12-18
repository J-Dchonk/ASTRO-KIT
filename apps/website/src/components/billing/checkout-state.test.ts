import { describe, expect, it } from "vitest";
import { checkoutStateFrom } from "./checkout-state";

describe("checkoutStateFrom", () => {
  it("keeps waiting while the webhook has not stored the subscription", () => {
    expect(checkoutStateFrom({ data: null })).toBe("processing");
  });

  it("confirms once an active subscription exists", () => {
    expect(checkoutStateFrom({ data: { plan: "pro", status: "active" } })).toBe("success");
  });

  it("reports an error from the server", () => {
    expect(checkoutStateFrom({ error: { message: "Unauthorized" } })).toBe("error");
  });
});
