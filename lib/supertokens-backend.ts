import supertokens from "supertokens-node";
import EmailVerification from "supertokens-node/recipe/emailverification";
import Session from "supertokens-node/recipe/session";

/*
  Session refresh. Nothing else, now.
  ---------------------------------------------------------------------------
  `apps/dashboard` owns the account: sign-in, sign-up, password reset, email
  verification and the emails that carry them. The console shares that account
  through the `.cheelalabs.com` cookie and never creates a session of its own,
  so initialising EmailPassword and ThirdParty here would stand up a second set
  of auth endpoints for flows that must only ever exist in one place.

  **Verification no longer happens here.** `middleware.ts`, the API proxy and
  the sidebar all read the session through `@cheela/auth-sdk`, which is a
  signature check against a published key set and needs neither this init nor
  the SuperTokens core's address. What is left is the one thing that genuinely
  needs a backend: `/api/auth/session/refresh` trades a refresh token for a new
  access token, which is a *write* to the session — and writing is exactly what
  a borrowing app should be doing as little of as possible.

  That endpoint moves to the auth service along with the rest of the auth API;
  this file is what remains until it does.

  `Session`'s config must still match the dashboard's exactly — a session is a
  shared artifact, and two apps disagreeing about its shape is a bug that
  appears as a random sign-out.

  `EmailVerification` stays for the *claim validator*. Without it the global
  validators are empty here, and a refresh the dashboard would refuse for an
  unverified address would succeed. Cheap to keep, and not cosmetic.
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
