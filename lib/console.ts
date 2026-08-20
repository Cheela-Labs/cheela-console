import { consoleFetch } from "./api";
import type {
	DomainDetail,
	DomainOverview,
	DomainSummary,
	IndexingReport,
	PagesPage,
} from "./console-types";

/*
  Every read the console does, in one file.
  ---------------------------------------------------------------------------
  Server components only — `consoleFetch` reads the session cookie, which is
  not available in the browser. Client components mutate through
  `/api/console/*` instead; see `lib/use-console-api.ts`.

  Mirrors `apps/dashboard/lib/live-data.ts` in arrangement.
*/

export async function fetchDomains(): Promise<DomainSummary[]> {
	const { domains } = await consoleFetch<{ domains: DomainSummary[] }>(
		"/v1/domains",
	);
	return domains;
}

export async function fetchDomain(id: string): Promise<DomainDetail> {
	return consoleFetch<DomainDetail>(`/v1/domains/${encodeURIComponent(id)}`);
}

export async function fetchOverview(id: string): Promise<DomainOverview> {
	return consoleFetch<DomainOverview>(
		`/v1/domains/${encodeURIComponent(id)}/overview`,
	);
}

export async function fetchPages(
	id: string,
	cursor?: string,
): Promise<PagesPage> {
	const suffix = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
	return consoleFetch<PagesPage>(
		`/v1/domains/${encodeURIComponent(id)}/pages${suffix}`,
	);
}

export async function fetchIndexing(id: string): Promise<IndexingReport> {
	return consoleFetch<IndexingReport>(
		`/v1/domains/${encodeURIComponent(id)}/indexing`,
	);
}

/**
 * The property the console is currently pointed at.
 *
 * The design's switcher implies a persisted selection. There is no per-user
 * preference store, so the choice lives in a cookie read here and written by
 * the switcher — and falls back to the first verified domain, then to the
 * first domain at all. A publisher with one property never sees the switcher
 * make a decision.
 */
export function selectProperty(
	domains: DomainSummary[],
	preferred: string | undefined,
): DomainSummary | null {
	if (domains.length === 0) return null;
	const chosen = preferred && domains.find((d) => d.id === preferred);
	if (chosen) return chosen;
	return domains.find((d) => d.status === "verified") ?? domains[0];
}
