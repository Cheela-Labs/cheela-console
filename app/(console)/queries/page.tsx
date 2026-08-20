import { NotYetBuilt } from "@/components/console/panels";
import { Screen } from "@/components/console/screen";
import { resolveProperty } from "@/lib/resolve";

export const dynamic = "force-dynamic";

export default async function Page() {
	const { property } = await resolveProperty();
	return (
		<Screen property={property} title="Queries">
			<NotYetBuilt
				title="Which questions surfaced your pages"
				what="This will show the queries Cheela answered using your site — how often a page was cited, how often it appeared without being cited, and the rate between them."
				missing="Needs a citation log. search.query_log records the query and the domains that answered it, but nothing records which document was cited, and search.result_clicks has no writer."
			/>
		</Screen>
	);
}
