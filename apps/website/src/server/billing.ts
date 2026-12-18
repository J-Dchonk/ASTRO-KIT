import { env } from "cloudflare:workers";
import { createRequestAuth, requireSession } from "@/server/auth";
import { checkoutInputSchema, type CheckoutInput } from "@/server/billing-inputs";
import { createPostHogClient } from "@/server/posthog";

// Billing goes through the Better Auth Stripe plugin's server API, with the
// caller's session. The plugin creates the Stripe customer and the Checkout
// session; the signed webhook stores the subscription in auth_subscription.

export interface CurrentSubscription {
  plan: string;
  status: string;
}

function appOrigin(request: Request) {
  return env.BETTER_AUTH_URL || new URL(request.url).origin;
}

export async function getSubscription(request: Request): Promise<CurrentSubscription | null> {
  const session = await requireSession(request);
  const posthog = createPostHogClient();

  try {
    const subscriptions = await createRequestAuth(request).api.listActiveSubscriptions({
      headers: request.headers,
    });
    const active =
      subscriptions.find((sub) => sub.status === "active" || sub.status === "trialing") ?? null;
    if (!active) return null;

    await posthog.captureImmediate({
      distinctId: session.user.id,
      event: "subscription_collected",
      properties: { plan: active.plan, subscription_status: active.status },
    });
    return { plan: active.plan, status: active.status };
  } catch (error) {
    await posthog.captureExceptionImmediate(error, session.user.id);
    throw error;
  }
}

export async function startCheckout(request: Request, input: CheckoutInput) {
  const { plan } = checkoutInputSchema.parse(input);
  const session = await requireSession(request);
  const posthog = createPostHogClient();

  try {
    const origin = appOrigin(request);
    const checkout = await createRequestAuth(request).api.upgradeSubscription({
      body: {
        plan,
        successUrl: `${origin}/app/billing/success`,
        cancelUrl: `${origin}/app/billing`,
        disableRedirect: true,
      },
      headers: request.headers,
    });
    if (!checkout.url) throw new Error("Stripe did not provide a checkout URL.");

    await posthog.captureImmediate({
      distinctId: session.user.id,
      event: "checkout_initiated",
      properties: { plan },
    });
    return { url: checkout.url };
  } catch (error) {
    await posthog.captureExceptionImmediate(error, session.user.id, { plan });
    throw error;
  }
}

export async function createBillingPortalUrl(request: Request) {
  const session = await requireSession(request);
  const posthog = createPostHogClient();

  try {
    const portal = await createRequestAuth(request).api.createBillingPortal({
      body: { returnUrl: `${appOrigin(request)}/app/billing`, disableRedirect: true },
      headers: request.headers,
    });
    // Never send the portal URL: it is a bearer link to the billing session.
    await posthog.captureImmediate({ distinctId: session.user.id, event: "customer_portal_opened" });
    return portal.url;
  } catch (error) {
    await posthog.captureExceptionImmediate(error, session.user.id);
    throw error;
  }
}
