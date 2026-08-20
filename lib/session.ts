import { cookies } from "next/headers";

/**
 * Who is signed in, for the sidebar.
 *
 * Read from the access token's own payload rather than by calling a profile
 * service. `apps/dashboard`'s `createNewSession` override injects `email` into
 * that payload precisely so a sibling app does not need a round trip to render
 * a name, and the console has no other reason to know about `apps/server`.
 *
 * The token is decoded, not verified — `middleware.ts` has already verified it
 * before any page renders, and verifying twice per request to draw a set of
 * initials is work with no reader. If that ever stops being true this becomes
 * a real session read; it is isolated here so that is one change.
 */
export type ConsoleUser = { name: string; initials: string };

function decodeClaims(token: string): Record<string, unknown> | null {
	const payload = token.split(".")[1];
	if (!payload) return null;
	try {
		const json = Buffer.from(
			payload.replace(/-/g, "+").replace(/_/g, "/"),
			"base64",
		).toString("utf8");
		return JSON.parse(json) as Record<string, unknown>;
	} catch {
		return null;
	}
}

/** "ada@redis.io" → "AK" is not derivable; "ada.kwan@…" → "AK" is. */
function initialsOf(email: string): string {
	const local = email.split("@")[0] ?? "";
	const parts = local.split(/[._-]+/).filter(Boolean);
	const letters =
		parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : local.slice(0, 2);
	return letters.toUpperCase() || "??";
}

export async function currentUser(): Promise<ConsoleUser | null> {
	const token = (await cookies()).get("sAccessToken")?.value;
	if (!token) return null;

	const claims = decodeClaims(token);
	const email = typeof claims?.email === "string" ? claims.email : null;
	if (!email) return { name: "Signed in", initials: "··" };

	return { name: email, initials: initialsOf(email) };
}
