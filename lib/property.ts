"use server";

import { cookies } from "next/headers";

/**
 * Which property the console is pointed at.
 *
 * A cookie, not a database column: there is no per-user preference store in
 * `apps/search-console`, and inventing one to remember a dropdown would be a
 * schema change for a UI convenience. It falls back deterministically in
 * `selectProperty`, so a cleared cookie picks the first verified domain rather
 * than nothing.
 */
const COOKIE = "cheela-console-property";

export async function readProperty(): Promise<string | undefined> {
	return (await cookies()).get(COOKIE)?.value;
}

export async function selectPropertyAction(id: string): Promise<void> {
	(await cookies()).set(COOKIE, id, {
		httpOnly: true,
		sameSite: "lax",
		path: "/",
		maxAge: 60 * 60 * 24 * 365,
	});
}
