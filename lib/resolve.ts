import { fetchDomains, selectProperty } from "./console";
import type { DomainSummary } from "./console-types";
import { readProperty } from "./property";

/**
 * The property this request is about, resolved the same way the sidebar
 * resolved it.
 *
 * Both call `selectProperty` over the same list with the same cookie, so they
 * cannot disagree. The alternative — the layout deciding and passing it down —
 * is not available: an App Router layout cannot pass props to the page it
 * wraps, and threading it through a client context would make every screen a
 * client component to read a value the server already has.
 */
export async function resolveProperty(): Promise<{
	domains: DomainSummary[];
	property: DomainSummary | null;
	error: string | null;
}> {
	try {
		const domains = await fetchDomains();
		const preferred = await readProperty();
		return {
			domains,
			property: selectProperty(domains, preferred),
			error: null,
		};
	} catch (error) {
		return {
			domains: [],
			property: null,
			error: error instanceof Error ? error.message : "Could not reach the API",
		};
	}
}
