import Link from "next/link";
import { NoProperty, Panel, Problem, Stat } from "@/components/console/panels";
import { Screen } from "@/components/console/screen";
import { fetchOverview, fetchPages } from "@/lib/console";
import { resolveProperty } from "@/lib/resolve";
import { formatRelativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
	const { property, error } = await resolveProperty();
	if (error)
		return (
			<Screen property={null} title="Overview">
				<Problem message={error} />
			</Screen>
		);
	if (!property)
		return (
			<Screen property={null} title="Overview">
				<NoProperty />
			</Screen>
		);

	const [overview, recent] = await Promise.all([
		fetchOverview(property.id).catch(() => null),
		fetchPages(property.id).catch(() => null),
	]);

	if (!overview) {
		return (
			<Screen property={property} title="Overview">
				<Problem message="The reporting endpoint did not answer." />
			</Screen>
		);
	}

	const waiting = overview.states.pending + overview.states.queued;

	return (
		<Screen property={property} title="Overview">
			<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
				<Stat
					label="PAGES INDEXED"
					value={overview.pages.toLocaleString()}
					sub={
						overview.lastIndexedAt
							? `Last ${formatRelativeTime(overview.lastIndexedAt)}`
							: "Nothing indexed yet"
					}
				/>
				<Stat
					label="CRAWLED · 24H"
					value={overview.crawledLast24h.toLocaleString()}
					sub={
						overview.lastCrawlAt
							? `Last ${formatRelativeTime(overview.lastCrawlAt)}`
							: "No crawl yet"
					}
				/>
				<Stat
					label="WAITING"
					value={waiting.toLocaleString()}
					sub="Queued or pending"
				/>
				<Stat
					label="CAPABILITIES"
					value={overview.capabilities.toLocaleString()}
					sub="Active in the registry"
					accent={overview.capabilities > 0}
				/>
			</div>

			<div className="mt-6 grid gap-4 lg:grid-cols-2">
				<Panel
					title="Crawl health"
					action={
						<Link
							href="/indexing"
							className="font-mono text-2xs text-accent-strong"
						>
							Indexing report →
						</Link>
					}
				>
					<dl className="divide-y divide-border-default">
						{Object.entries(overview.states).map(([state, count]) => (
							<div
								key={state}
								className="flex items-center justify-between px-5 py-3"
							>
								<dt className="font-mono text-2xs text-fg-secondary tracking-wide">
									{state.toUpperCase()}
								</dt>
								<dd className="font-medium text-sm">
									{count.toLocaleString()}
								</dd>
							</div>
						))}
					</dl>
				</Panel>

				<Panel
					title="Recently crawled"
					action={
						<Link
							href="/pages"
							className="font-mono text-2xs text-accent-strong"
						>
							All pages →
						</Link>
					}
				>
					{recent && recent.pages.length > 0 ? (
						<ul className="divide-y divide-border-default">
							{recent.pages.slice(0, 6).map((page) => (
								<li
									key={page.url}
									className="flex items-center gap-3 px-5 py-3"
								>
									<span className="min-w-0 flex-1 truncate font-mono text-fg-primary text-xs">
										{page.path}
									</span>
									<span className="font-mono text-2xs text-fg-tertiary">
										{page.passages} PASSAGES
									</span>
									<span className="w-16 text-right font-mono text-2xs text-fg-tertiary">
										{page.fetchedAt ? formatRelativeTime(page.fetchedAt) : "—"}
									</span>
								</li>
							))}
						</ul>
					) : (
						<p className="px-5 py-8 text-center text-fg-secondary text-sm">
							Nothing crawled yet. Verify the property, then use{" "}
							<span className="font-mono text-xs">Crawl now</span>.
						</p>
					)}
				</Panel>
			</div>
		</Screen>
	);
}
