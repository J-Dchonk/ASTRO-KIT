export type CheckoutState = "processing" | "success" | "error";

type ActionResult<T> =
  | { data: T; error?: undefined }
  | { data?: undefined; error: { message: string } };

// After Checkout, access exists only once the signed webhook has stored the
// subscription. Until then the success page keeps waiting.
export function checkoutStateFrom(result: ActionResult<unknown | null>): CheckoutState {
  if (result.error) return "error";
  return result.data ? "success" : "processing";
}
