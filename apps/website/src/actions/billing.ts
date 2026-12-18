import { ActionError, defineAction } from "astro:actions";
import { UnauthorizedError } from "@/server/auth";
import {
  getSubscription as getSubscriptionFromServer,
  startCheckout as startCheckoutFromServer,
} from "@/server/billing";
import { checkoutInputSchema } from "@/server/billing-inputs";

async function runProtected<T>(operation: () => Promise<T>) {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw new ActionError({ code: "UNAUTHORIZED", message: error.message });
    }
    throw error;
  }
}

export const getSubscription = defineAction({
  handler: async (_input, context) =>
    runProtected(() => getSubscriptionFromServer(context.request)),
});

export const startCheckout = defineAction({
  input: checkoutInputSchema,
  handler: async (input, context) =>
    runProtected(() => startCheckoutFromServer(context.request, input)),
});
