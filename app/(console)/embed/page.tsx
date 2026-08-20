import { NotYetBuilt } from "@/components/console/panels";
import { Screen } from "@/components/console/screen";
import { resolveProperty } from "@/lib/resolve";

export const dynamic = "force-dynamic";

export default async function Page() {
	const { property } = await resolveProperty();
	return (
		<Screen property={property} title="Embed">
			<NotYetBuilt
				title="The cheela-chat widget"
				what="This will issue an API key and give you the snippet that puts an answer box on your own site, with a live preview."
				missing="Needs an API-key service. packages/web-component is the widget; nothing yet mints or scopes a publisher key for it."
			/>
		</Screen>
	);
}
