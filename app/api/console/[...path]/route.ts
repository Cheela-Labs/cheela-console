import { type NextRequest, NextResponse } from "next/server";
import { getConsoleApiUrl } from "@/lib/api-url";
import { auth } from "@/lib/session";

/**
 * Forwards a signed-in browser's request to the Console API.
 *
 * The cookie *is* the bearer token the upstream expects, so there is no
 * exchange — this verifies that the cookie is real before spending an upstream
 * call on it, then passes it straight through.
 *
 * Verifying here as well as in `middleware.ts` is deliberate rather than
 * redundant: a route handler that trusts middleware is a route handler that
 * becomes exploitable the day someone edits a matcher.
 */
async function handle(request: NextRequest) {
	const cookieHeader = request.headers.get("cookie");
	const user = await auth.getSession(cookieHeader);
	if (!user) {
		return NextResponse.json(
			{ error: { message: "Unauthorized" } },
			{ status: 401 },
		);
	}

	const token = request.cookies.get("sAccessToken")?.value;
	const requestUrl = new URL(request.url);
	const targetPath = requestUrl.pathname.replace(/^\/api\/console/, "");
	const targetUrl = `${getConsoleApiUrl()}${targetPath}${requestUrl.search}`;
	const hasBody = request.method !== "GET" && request.method !== "HEAD";

	const upstream = await fetch(targetUrl, {
		method: request.method,
		headers: {
			"Content-Type": request.headers.get("content-type") ?? "application/json",
			Authorization: `Bearer ${token}`,
		},
		body: hasBody ? await request.text() : undefined,
		cache: "no-store",
	});

	const responseBody = await upstream.text();
	return new NextResponse(responseBody, {
		status: upstream.status,
		headers: {
			"Content-Type":
				upstream.headers.get("content-type") ?? "application/json",
		},
	});
}

export {
	handle as GET,
	handle as POST,
	handle as PUT,
	handle as PATCH,
	handle as DELETE,
};
