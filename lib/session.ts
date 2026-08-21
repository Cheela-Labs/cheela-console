import { createAuth } from "@cheela/auth-sdk";
import { cookies } from "next/headers";

/**
 * The console's view of the session it borrows.
 *
 * `apps/dashboard` owns the account — sign-in, sign-up, reset, verification —
 * and this app shares it through the `.cheelalabs.com` cookie. What lives here
 * is reading that cookie, and nothing else.
 *
 * Reading used to mean a `supertokens.init()` with two recipes and the
 * SuperTokens core's address, plus a hand-rolled base64 decode in this file
 * that skipped verification on the grounds that the middleware had already done
 * it. Both are gone: `@cheela/auth-sdk` verifies against a key set it caches in
 * process, so doing it properly costs about what decoding cost, and there is
 * one implementation instead of two that could disagree.
 */
export const auth = createAuth({
	authApiUrl: `${
		process.env.NEXT_PUBLIC_DASHBOARD_ORIGIN ?? "http://localhost:3001"
	}/api/auth`,
});

export type ConsoleUser = { name: string; initials: string };

/**
 * Who is signed in, for the sidebar.
 *
 * The email comes from the access token's own payload — the session-issuing app
 * injects it there precisely so a sibling does not need a round trip to render
 * a name, and the console has no other reason to know about `apps/server`.
 */
export async function currentUser(): Promise<ConsoleUser | null> {
	const token = (await cookies()).get("sAccessToken")?.value;
	if (!token) return null;

	const user = await auth.verifySessionToken(token);
	if (!user) return null;
	if (!user.email) return { name: "Signed in", initials: "··" };

	return { name: user.email, initials: initialsOf(user.email) };
}

/** "ada@redis.io" → "AD" is not derivable; "ada.kwan@…" → "AK" is. */
function initialsOf(email: string): string {
	const local = email.split("@")[0] ?? "";
	const parts = local.split(/[._-]+/).filter(Boolean);
	const letters =
		parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : local.slice(0, 2);
	return letters.toUpperCase() || "??";
}
