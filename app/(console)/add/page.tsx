import { AddProperty } from "@/components/console/add-property";
import { Panel, Problem } from "@/components/console/panels";
import { Screen } from "@/components/console/screen";
import { Badge } from "@/components/ui/badge";
import { fetchDomain } from "@/lib/console";
import { resolveProperty } from "@/lib/resolve";

export const dynamic = "force-dynamic";

export default async function AddScreen() {
	const { domains, property, error } = await resolveProperty();

	// The instructions live on the detail record, not the list, so an
	// unverified property is fetched in full to show its token.
	const unverified = domains.find((entry) => entry.status !== "verified");
	const detail = unverified
		? await fetchDomain(unverified.id).catch(() => null)
		: null;

	return (
		<Screen property={property} title="Add a property">
			{error ? <Problem message={error} /> : null}
			<AddProperty existing={detail} />

			{domains.length > 0 ? (
				<div className="mx-auto mt-10 max-w-2xl">
					<Panel title="Your properties">
						<ul className="divide-y divide-border-default">
							{domains.map((entry) => (
								<li
									key={entry.id}
									className="flex items-center gap-3 px-5 py-3"
								>
									<span className="min-w-0 flex-1 truncate font-mono text-xs">
										{entry.domain}
									</span>
									<Badge
										tone={
											entry.status === "verified"
												? "success"
												: entry.status === "failed"
													? "danger"
													: "neutral"
										}
									>
										{entry.status.toUpperCase()}
									</Badge>
								</li>
							))}
						</ul>
					</Panel>
					{/*
					  The design shows a role per property — Owner, Editor. There is
					  no sharing in `site.domains`; every row has one `owner_id` and
					  that owner is whoever is reading. A column that always says
					  "Owner" is a column that implies a feature.
					*/}
				</div>
			) : null}
		</Screen>
	);
}
