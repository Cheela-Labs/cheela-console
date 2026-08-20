import supertokens from "supertokens-node";
import EmailVerification from "supertokens-node/recipe/emailverification";
import Session from "supertokens-node/recipe/session";

/*
  Session verification and refresh. Nothing else.
  ---------------------------------------------------------------------------
  `apps/dashboard` owns the account: sign-in, sign-up, password reset, email
  verification and the emails that carry them. The console shares that account
  through the `.cheelalabs.com` cookie and never creates a session of its own,
  so initialising EmailPassword and ThirdParty here would stand up a second set
  of auth endpoints for flows that must only ever exist in one place.

  Two recipes, and both are load-bearing:

  - `Session` so the middleware can verify and refresh the cookie. Its config
    must match the dashboard's exactly — a session is a shared artifact, and two
    apps disagreeing about its shape is a bug that appears as a random sign-out.
  - `EmailVerification` for the *claim validator* only. Without it the global
    validators are empty here, and a session the dashboard rejects for an
    unverified email would be accepted by the console. That is a real hole, not
    a cosmetic difference, and it costs one line to close.

  Deliberately no `override.functions.createNewSession`: the dashboard injects
  `email` into the access-token payload when the session is created, and this
  app only ever reads it (`lib/session.ts`).
*/

const connectionURI = process.env.SUPERTOKENS_CONNECTION_URI;
const apiDomain = process.env.SUPERTOKENS_API_DOMAIN ?? "http://localhost:3006";
const websiteDomain =
	process.env.SUPERTOKENS_WEBSITE_DOMAIN ?? "http://localhost:3006";

let initialised = false;

export function ensureSuperTokensInit(): void {
	if (initialised) return;
	initialised = true;

	if (!connectionURI) {
		throw new Error(
			"SUPERTOKENS_CONNECTION_URI is not set — the console cannot verify a session without it.",
		);
	}

	supertokens.init({
		framework: "custom",
		supertokens: {
			connectionURI,
			apiKey: process.env.SUPERTOKENS_API_KEY,
		},
		appInfo: {
			appName: "Cheela Console",
			apiDomain,
			websiteDomain,
			apiBasePath: "/api/auth",
			websiteBasePath: "/sign-in",
		},
		recipeList: [
			EmailVerification.init({ mode: "REQUIRED" }),

			/**
			 * One session across every `*.cheelalabs.com` surface.
			 *
			 * `cookieDomain` is the whole reason this works: the leading dot is
			 * what makes the dashboard's cookie readable here. It must stay
			 * identical to the dashboard's — a mismatch does not error, it just
			 * means the console never sees a session and redirects forever.
			 *
			 * Local development is left alone: `localhost` cannot carry a
			 * domain-scoped cookie, and setting one there silently breaks sign-in
			 * with no error to read.
			 */
			Session.init({
				cookieDomain: websiteDomain.includes("localhost")
					? undefined
					: ".cheelalabs.com",
			}),
		],
	});
}
