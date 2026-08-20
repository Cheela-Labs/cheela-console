import { NoProperty, Panel, Problem, Stat } from "@/components/console/panels";
import { Screen } from "@/components/console/screen";
import { Badge } from "@/components/ui/badge";
import { fetchIndexing } from "@/lib/console";
import { resolveProperty } from "@/lib/resolve";
import { formatRelativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** The extractor's refusals, in words a publisher can act on. */
const REASONS: Record<string, string> = {
	"javascript-shell":
		"The page rendered its content in JavaScript, so there was no text to read.",
	"no-main-content":
		"Readability found no article body — usually a landing or index page.",
	"too-short": "Under 200 characters of extractable text.",
	"not-html": "The response was not HTML.",
	unparseable: "The HTML could not be parsed.",
	"robots-disallowed": "Your robots.txt disallows our crawler on this path.",
};

export default async function IndexingScreen() {
	const { property, error } = await resolveProperty();
	if (error)
		return (
			<Screen property={null} title="Indexing">
				<Problem message={error} />
			</Screen>
		);
	if (!property)
		return (
			<Screen property={null} title="Indexing">
				<NoProperty />
			</Screen>
		);

	const report = await fetchIndexing(property.id).catch(() => null);
	if (!report)
		return (
			<Screen property={property} title="Indexing">
				<Problem message="The indexing endpoint did not answer." />
			</Screen>
		);

	return (
		<Screen property={property} title="Indexing">
			<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
				<Stat label="INDEXED" value={report.states.indexed.toLocaleString()} />
				<Stat label="QUEUED" value={report.states.queued.toLocaleString()} />
				<Stat label="PENDING" value={report.states.pending.toLocaleString()} />
				<Stat label="REFUSED" value={report.states.refused.toLocaleString()} />
			</div>

			<div className="mt-6 grid gap-4 lg:grid-cols-2">
				<Panel title="Sitemaps">
					{report.sitemaps.length === 0 ? (
						<p className="px-5 py-10 text-center text-fg-secondary text-sm">
							No sitemap has been read yet. We look for{" "}
							<span className="font-mono text-xs">/sitemap.xml</span>, any{" "}
							<span className="font-mono text-xs">Sitemap:</span> line in your
							robots.txt, and one level of sitemap index.
						</p>
					) : (
						<ul className="divide-y divide-border-default">
							{report.sitemaps.map((sitemap) => (
								<li
									key={sitemap.url}
									className="flex items-center gap-3 px-5 py-3"
								>
									<span className="min-w-0 flex-1 truncate font-mono text-xs">
										{sitemap.url}
									</span>
									<span className="font-mono text-2xs text-fg-tertiary">
										{sitemap.urls.toLocaleString()} URLS
									</span>
									<span className="w-16 text-right font-mono text-2xs text-fg-tertiary">
										{sitemap.fetchedAt
											? formatRelativeTime(sitemap.fetchedAt)
											: "—"}
									</span>
									<Badge tone={sitemap.status === "ok" ? "accent" : "neutral"}>
										{sitemap.status.toUpperCase()}
									</Badge>
								</li>
							))}
						</ul>
					)}
				</Panel>

				<Panel title="Why pages were skipped">
					{report.skipped.length === 0 ? (
						<p className="px-5 py-10 text-center text-fg-secondary text-sm">
							Nothing has been refused. Every page we fetched was readable.
						</p>
					) : (
						<ul className="divide-y divide-border-default">
							{report.skipped.map((skip) => (
								<li key={skip.reason} className="px-5 py-3">
									<div className="flex items-center justify-between gap-3">
										<span className="font-mono text-fg-primary text-xs">
											{skip.reason}
										</span>
										<span className="font-medium text-sm">{skip.count}</span>
									</div>
									{REASONS[skip.reason] ? (
										<p className="mt-1 text-fg-secondary text-xs leading-relaxed">
											{REASONS[skip.reason]}
										</p>
									) : null}
								</li>
							))}
						</ul>
					)}
				</Panel>
			</div>
		</Screen>
	);
}
