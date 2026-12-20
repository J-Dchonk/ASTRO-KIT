import { describe, expect, it } from "vitest";
import { checkoutStateFrom } from "./checkout-state";

describe("checkoutStateFrom", () => {
  it("distinguishes waiting, confirmation and server failure", () => {
    expect(checkoutStateFrom({ data: null })).toBe("processing");
    expect(checkoutStateFrom({ data: { plan: "pro", status: "active" } })).toBe("success");
    expect(checkoutStateFrom({ error: { message: "Unauthorized" } })).toBe("error");
  });
});
