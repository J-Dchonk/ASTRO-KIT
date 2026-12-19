import type { APIRoute } from "astro";
import { UnauthorizedError } from "@/server/auth";
import { createBillingPortalUrl } from "@/server/billing";

export const prerender = false;

// Opens the Stripe Billing Portal through the Better Auth Stripe plugin.
export const GET: APIRoute = async ({ request, redirect }) => {
  try {
    return redirect(await createBillingPortalUrl(request), 302);
  } catch (error) {
    if (error instanceof UnauthorizedError) return redirect("/app", 302);
    throw error;
  }
};
