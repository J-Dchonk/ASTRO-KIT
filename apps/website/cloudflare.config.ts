import { bindings, defineConfig } from "cf/config";

// Worker settings for jd-astro-site. Values live outside the repository:
// `.dev.vars` locally (see .env.example), Worker secrets in production
// (`cf workers secrets update` or `cf deploy --secrets-file`).
export default defineConfig({
	worker: {
		name: "jd-astro-site",
		compatibilityDate: "2025-09-02",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "@astrojs/cloudflare/entrypoints/server",
		env: {
			// Neon Postgres
			DATABASE_HOST: bindings.secret(),
			DATABASE_USERNAME: bindings.secret(),
			DATABASE_PASSWORD: bindings.secret(),
			// Better Auth and Google sign-in
			BETTER_AUTH_SECRET: bindings.secret(),
			BETTER_AUTH_URL: bindings.secret(),
			GOOGLE_CLIENT_ID: bindings.secret(),
			GOOGLE_CLIENT_SECRET: bindings.secret(),
			// Stripe billing
			STRIPE_SECRET_KEY: bindings.secret(),
			STRIPE_WEBHOOK_SECRET: bindings.secret(),
			// PostHog analytics
			POSTHOG_API_KEY: bindings.secret(),
			POSTHOG_HOST: bindings.secret(),
		},
	},
});
