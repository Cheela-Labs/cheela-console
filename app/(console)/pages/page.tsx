import { NoProperty, Panel, Problem } from "@/components/console/panels";
import { Screen } from "@/components/console/screen";
import { fetchPages } from "@/lib/console";
import { resolveProperty } from "@/lib/resolve";
import { formatRelativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PagesScreen({
	searchParams,
}: {
	searchParams: Promise<{ cursor?: string }>;
}) {
	const { property, error } = await resolveProperty();
	if (error)
		return (
			<Screen property={null} title="Pages">
				<Problem message={error} />
			</Screen>
		);
	if (!property)
		return (
			<Screen property={null} title="Pages">
				<NoProperty />
			</Screen>
		);

	const { cursor } = await searchParams;
	const result = await fetchPages(property.id, cursor).catch(() => null);

	if (!result)
		return (
			<Screen property={property} title="Pages">
				<Problem message="The pages endpoint did not answer." />
			</Screen>
		);

	return (
		<Screen property={property} title="Pages">
			<Panel
				title={`${result.total.toLocaleString()} indexed`}
				action={
					<span className="font-mono text-2xs text-fg-tertiary tracking-wide">
						PASSAGES IS HOW MUCH OF THE PAGE IS RETRIEVABLE
					</span>
				}
			>
				{result.pages.length === 0 ? (
					<p className="px-5 py-12 text-center text-fg-secondary text-sm">
						No pages yet. A verified property is crawled on a schedule, or
						immediately with{" "}
						<span className="font-mono text-xs">Crawl now</span>.
					</p>
				) : (
					<table className="w-full text-left text-sm">
						<thead>
							<tr className="border-border-default border-b font-mono text-2xs text-fg-tertiary tracking-wide">
								<th className="px-5 py-3 font-normal">URL</th>
								<th className="w-28 px-5 py-3 text-right font-normal">
									PASSAGES
								</th>
								<th className="w-32 px-5 py-3 text-right font-normal">
									CRAWLED
								</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-border-default">
							{result.pages.map((page) => (
								<tr key={page.url}>
									<td className="max-w-0 px-5 py-3">
										<div className="truncate font-mono text-xs">
											{page.path}
										</div>
										{page.title ? (
											<div className="truncate text-fg-secondary text-xs">
												{page.title}
											</div>
										) : null}
									</td>
									<td className="px-5 py-3 text-right font-mono text-xs">
										{page.passages}
									</td>
									<td className="px-5 py-3 text-right font-mono text-2xs text-fg-tertiary">
										{page.fetchedAt ? formatRelativeTime(page.fetchedAt) : "—"}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				)}
			</Panel>

			{/*
			  Keyset pagination, so a crawl running underneath the reader cannot
			  make a row repeat or vanish the way OFFSET would. There is no "prev":
			  the cursor is one-way by construction, and a fake back button that
			  re-ran the first page would be a lie about where you are.
			*/}
			{result.nextCursor ? (
				<div className="mt-4 flex justify-end">
					<a
						href={`/pages?cursor=${encodeURIComponent(result.nextCursor)}`}
						className="rounded-md border border-border-default bg-bg-surface px-4 py-2 font-mono text-2xs text-fg-secondary hover:bg-bg-sunken"
					>
						NEXT →
					</a>
				</div>
			) : null}
		</Screen>
	);
}
