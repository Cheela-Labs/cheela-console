import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/session";

function isPublicRoute(pathname: string): boolean {
	return (
		pathname.startsWith("/sign-in") ||
		pathname.startsWith("/sign-up") ||
		pathname.startsWith("/auth/callback") ||
		pathname.startsWith("/auth/refresh") ||
		pathname.startsWith("/api/auth") ||
		pathname.startsWith("/api/health")
	);
}

function unauthorizedJson(): NextResponse {
	return NextResponse.json(
		{ error: { message: "Unauthorized" } },
		{ status: 401 },
	);
}

/**
 * The console has no sign-in page, and should not grow one.
 *
 * It shares a session with the dashboard through the `.cheelalabs.com` cookie
 * domain, so a second set of sign-in, sign-up, reset-password and
 * verify-email screens would be four more surfaces to keep in step for no new
 * capability. What lives here is session *verification* and *refresh*; the
 * account itself belongs to the dashboard, and an unauthenticated visitor is
 * sent there and returned.
 */
function redirectToDashboard(request: NextRequest, path: string): NextResponse {
	const dashboard =
		process.env.NEXT_PUBLIC_DASHBOARD_ORIGIN ?? "http://localhost:3001";
	const url = new URL(path, dashboard);
	url.searchParams.set("redirectTo", request.nextUrl.toString());
	return NextResponse.redirect(url);
}

/**
 * A browser navigation carries no fetch interceptor, so a 401 here is a dead
 * end: nothing on the client is listening to trade the refresh token in. Send
 * the visitor to a page that can do it and then bounce them back.
 */
function redirectToRefresh(request: NextRequest): NextResponse {
	const url = request.nextUrl.clone();
	url.pathname = "/auth/refresh";
	url.search = "";
	url.searchParams.set(
		"returnTo",
		`${request.nextUrl.pathname}${request.nextUrl.search}`,
	);
	return NextResponse.redirect(url);
}

/**
 * Verify, then route the *reason* it failed.
 *
 * This was `withPreParsedRequestResponse` around `Session.getSession`, and the
 * three-way branch below is the whole reason that existed — the comment it
 * replaces recorded that `withSession` swallowed the error before the app
 * could see it, so the error had to be caught by hand.
 *
 * `@cheela/auth-sdk` reports the reason as a value instead of a thrown class,
 * so the branch is a switch and the console no longer runs a SuperTokens
 * backend purely to read a token. It also no longer needs the core's address:
 * verifying is a signature check against a published key set.
 *
 * The claims branch changed shape but not behaviour. SuperTokens raised
 * `INVALID_CLAIMS` for an unverified address, which had to be distinguished
 * from three other error types; here an unproven email is simply a field on a
 * session that verified, and `!== true` is deliberate — a session minted before
 * the recipe existed reports `null`, and unknown is not proven.
 */
export async function middleware(request: NextRequest) {
	if (isPublicRoute(request.nextUrl.pathname)) {
		return NextResponse.next();
	}

	const isApiRoute = request.nextUrl.pathname.startsWith("/api/");
	const result = await auth.readSession(request.headers.get("cookie"));

	switch (result.status) {
		case "ok":
			break;

		case "expired":
			// The access token expired and the refresh token is very likely still
			// good, so don't drop them at /sign-in.
			return isApiRoute ? unauthorizedJson() : redirectToRefresh(request);

		default:
			return isApiRoute
				? unauthorizedJson()
				: redirectToDashboard(request, "/sign-in");
	}

	/**
	 * The session is valid; the address behind it is not proven.
	 *
	 * A 403 rather than a 401 for API callers, because retrying with a fresh
	 * token will not help — the address has to be confirmed. EmailVerification
	 * runs in REQUIRED mode on the app that issues these sessions, so in
	 * practice this is only reachable by a session older than that decision.
	 */
	if (result.user.emailVerified !== true) {
		return isApiRoute
			? NextResponse.json(
					{
						error: {
							message: "Verify your email address to continue.",
							code: "email_not_verified",
						},
					},
					{ status: 403 },
				)
			: redirectToDashboard(request, "/sign-in/verify-email");
	}

	return NextResponse.next();
}

export const config = {
	runtime: "nodejs",
	matcher: [
		// `txt` and `xml` are in this list so `/robots.txt` and `/sitemap.xml`
		// are served rather than intercepted. Without them the auth middleware
		// 307s `/robots.txt` to `/sign-in`, and a crawler asking for crawl rules
		// receives an HTML login form — which it treats as "no rules", the exact
		// opposite of what the file says.
		"/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|txt|xml)).*)",
		"/(api|trpc)(.*)",
	],
};
