/*
  The wire shapes `apps/search-console` returns.
  ---------------------------------------------------------------------------
  Hand-written, mirroring `apps/search-console/src/contracts/index.ts` and the
  service types it composes. There is no generated client and no shared package:
  every app here builds standalone from its own subtree mirror, where a
  `workspace:` dependency cannot resolve. `apps/dashboard/lib/types.ts` is the
  same arrangement for the other backend.

  Keep these in step with the contracts file by hand. A drift here does not
  fail the build — it produces a screen that renders `undefined`.
*/

export type VerificationStatus = "pending" | "verified" | "failed";
export type VerificationMethod = "dns-txt" | "meta-tag" | null;

/** What a publisher has to publish for us to believe they own the domain. */
export type VerificationInstructions = {
	recommended: "dns-txt";
	dns: { type: "TXT"; name: string; value: string };
	metaTag: string;
};

export type DomainSummary = {
	id: string;
	domain: string;
	status: VerificationStatus;
	method: VerificationMethod;
	verifiedAt: string | null;
};

export type DomainDetail = DomainSummary & {
	lastFailure: string | null;
	instructions: VerificationInstructions;
};

export type DomainCreated = {
	id: string;
	domain: string;
	status: VerificationStatus;
	instructions: VerificationInstructions;
};

/** `200` either way — a refused verification is an outcome, not an error. */
export type VerifyResult =
	| {
			id: string;
			domain: string;
			status: "verified";
			method: VerificationMethod;
	  }
	| {
			id: string;
			domain: string;
			status: VerificationStatus;
			reason: string;
			instructions: VerificationInstructions;
	  };

/**
 * `errors` is the whole value of the capability screen to a developer whose
 * manifest is not being picked up, so it is carried through and rendered
 * verbatim rather than summarised. See `services/capabilities/sync.ts`.
 */
export type SyncResult = {
	domain: string;
	status: "indexed" | "unchanged" | "absent" | "invalid" | "unreachable";
	indexed?: number;
	withdrawn?: number;
	errors?: { path: string; message: string }[];
	reason?: string;
};

export type CrawlQueued = { domain: string; queued: number };

// ---------------------------------------------------------------------------
// The read endpoints added for this interface.
// ---------------------------------------------------------------------------

export type DomainOverview = {
	/** Documents in the index for this domain. */
	pages: number;
	/** Frontier rows by state — the crawl's own vocabulary, not a summary. */
	states: {
		pending: number;
		queued: number;
		fetching: number;
		indexed: number;
		duplicate: number;
		refused: number;
	};
	crawledLast24h: number;
	lastCrawlAt: string | null;
	lastIndexedAt: string | null;
	capabilities: number;
};

export type IndexedPage = {
	url: string;
	path: string;
	title: string;
	/** `cardinality(chunks)` — how much of the page is retrievable. */
	passages: number;
	indexedAt: string | null;
	fetchedAt: string | null;
};

export type PagesPage = {
	pages: IndexedPage[];
	total: number;
	nextCursor: string | null;
};

export type Sitemap = {
	url: string;
	urls: number;
	fetchedAt: string | null;
	status: string;
};

/**
 * Why pages did not make it in. The reasons are the extractor's closed set
 * plus the fetcher's refusals, counted — not free text.
 */
export type SkipReason = { reason: string; count: number };

export type IndexingReport = {
	sitemaps: Sitemap[];
	skipped: SkipReason[];
	states: DomainOverview["states"];
};
