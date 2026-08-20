import { cookies } from "next/headers";
import { getConsoleApiUrl } from "./api-url";

/**
 * The server-side call into `apps/search-console`.
 *
 * Copied in shape from `apps/dashboard/lib/api.ts`, with one difference that
 * matters: search-console's errors are `{ error, detail? }`, where the other
 * backend's are `{ error: { message, code } }`. Reading the wrong shape does
 * not throw — it renders "Request failed (409)" over a message that said
 * exactly what was wrong, which for verification and manifest errors is the
 * entire point of the screen.
 */
export class ApiError extends Error {
	readonly status: number;
	readonly detail?: string;

	constructor(message: string, status: number, detail?: string) {
		super(message);
		this.name = "ApiError";
		this.status = status;
		this.detail = detail;
	}
}

async function authHeaders(): Promise<Record<string, string>> {
	const cookieStore = await cookies();
	const token = cookieStore.get("sAccessToken")?.value;
	const headers: Record<string, string> = {
		"Content-Type": "application/json",
	};
	// The gateway reads `Authorization: Bearer <supertokens access token>` and
	// resolves it with `getSessionWithoutRequestResponse`. The cookie *is* that
	// token, so no exchange is needed.
	if (token) headers.Authorization = `Bearer ${token}`;
	return headers;
}

export async function consoleFetch<T>(
	path: string,
	init?: RequestInit,
): Promise<T> {
	const response = await fetch(`${getConsoleApiUrl()}${path}`, {
		...init,
		headers: { ...(await authHeaders()), ...(init?.headers ?? {}) },
		cache: "no-store",
	});

	if (!response.ok) {
		const body = (await response.json().catch(() => null)) as {
			error?: string;
			detail?: string;
		} | null;
		throw new ApiError(
			body?.error ?? `Request failed (${response.status})`,
			response.status,
			body?.detail,
		);
	}

	return (await response.json()) as T;
}
