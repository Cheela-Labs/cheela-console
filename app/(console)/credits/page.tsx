import { NotYetBuilt } from "@/components/console/panels";
import { Screen } from "@/components/console/screen";
import { resolveProperty } from "@/lib/resolve";

export const dynamic = "force-dynamic";

export default async function Page() {
	const { property } = await resolveProperty();
	return (
		<Screen property={property} title="Credits">
			<NotYetBuilt
				title="Usage and billing"
				what="This will show your balance, burn rate, and what each answer request and action call cost."
				missing="Needs a billing service. apps/server carries the metering and credit ledger for the agent platform; the search plane has no equivalent and no per-property meter."
			/>
		</Screen>
	);
}
