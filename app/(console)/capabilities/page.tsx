import { NoProperty, Panel, Problem, Stat } from "@/components/console/panels";
import { Screen } from "@/components/console/screen";
import { SyncCapabilities } from "@/components/console/sync-capabilities";
import { fetchOverview } from "@/lib/console";
import { resolveProperty } from "@/lib/resolve";

export const dynamic = "force-dynamic";

export default async function CapabilitiesScreen() {
	const { property, error } = await resolveProperty();
	if (error)
		return (
			<Screen property={null} title="Capabilities">
				<Problem message={error} />
			</Screen>
		);
	if (!property)
		return (
			<Screen property={null} title="Capabilities">
				<NoProperty />
			</Screen>
		);

	const overview = await fetchOverview(property.id).catch(() => null);
	const verified = property.status === "verified";

	return (
		<Screen property={property} title="Capabilities">
			<div className="grid gap-4 lg:grid-cols-[240px_1fr]">
				<Stat
					label="ACTIVE"
					value={(overview?.capabilities ?? 0).toLocaleString()}
					sub="In the registry"
					accent={(overview?.capabilities ?? 0) > 0}
				/>

				<Panel title="Manifest">
					<div className="p-5">
						<p className="text-fg-secondary text-sm leading-relaxed">
							Capabilities come only from{" "}
							<code className="font-mono text-xs">
								/.well-known/agent-discovery.json
							</code>{" "}
							on your domain. Nothing is inferred from your HTML or your OpenAPI
							spec, and no field is invented — what you publish is what is
							registered.
						</p>
						<div className="mt-4">
							<SyncCapabilities domainId={property.id} disabled={!verified} />
						</div>
						{!verified ? (
							<p className="mt-3 font-mono text-2xs text-fg-tertiary">
								VERIFY THIS PROPERTY BEFORE SYNCING.
							</p>
						) : null}
					</div>
				</Panel>
			</div>

			{/*
			  The design also shows per-capability permission switches — quote
			  passages, use images, priority recrawl, allow training — and a table
			  of the actions each capability exposes. Neither exists behind the
			  API: `capability.capabilities` stores what the manifest declared and
			  has no consent columns, and nothing reads a per-property policy at
			  answer time. Rendering them as switches would be four controls that
			  silently do nothing.
			*/}
			<div className="mt-6 rounded-lg border border-border-default border-dashed bg-bg-sunken/40 p-5">
				<div className="font-mono text-2xs text-fg-tertiary tracking-wide">
					NOT BUILT YET
				</div>
				<h3 className="mt-2 font-semibold text-base tracking-tight">
					Permissions and action listing
				</h3>
				<p className="mt-2 max-w-2xl text-fg-secondary text-sm leading-relaxed">
					Choosing whether Cheela may quote your passages, use your images, or
					recrawl on publish — and seeing every action a capability exposes —
					needs consent columns on{" "}
					<code className="font-mono text-xs">capability.capabilities</code> and
					something that reads them when an answer is built. Neither exists, so
					these are not shown as switches you could set and we would ignore.
				</p>
			</div>
		</Screen>
	);
}
