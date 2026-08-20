/**
 * Where `apps/search-console` is.
 *
 * One upstream, unlike `apps/dashboard`, which talks to `apps/server` and now
 * also to this one. Named `CONSOLE_API_URL` rather than `API_URL` so that a
 * future variable pointing at the other backend cannot be confused for it —
 * the two are different services with different data and the same auth.
 *
 * Server-side only: the value is never sent to the browser, and every call
 * from a client component goes through `/api/console/*` instead.
 */
export function getConsoleApiUrl(): string {
	return process.env.CONSOLE_API_URL ?? "http://localhost:3007";
}
