import type { ReactNode } from "react";
import { Sidebar } from "@/components/console/sidebar";
import { ThemeProvider } from "@/components/console/theme";
import { fetchDomains, selectProperty } from "@/lib/console";
import { readProperty } from "@/lib/property";
import { currentUser } from "@/lib/session";

/*
  The shell every screen renders inside.
  ---------------------------------------------------------------------------
  A server component, so the property list and the selection are resolved once
  per navigation rather than fetched again by each screen. The screens read the
  same cookie and reach the same answer — `selectProperty` is deterministic —
  which is cheaper than threading a context through and cannot drift from what
  the sidebar is showing.

  The domain list failing is not fatal: the shell still renders, the switcher
  is empty, and the screen inside says what went wrong. A console that will not
  paint because one fetch failed is a console nobody can use to find out why.
*/

export const dynamic = "force-dynamic";

export default async function ConsoleLayout({
	children,
}: {
	children: ReactNode;
}) {
	const [domains, preferred, user] = await Promise.all([
		fetchDomains().catch(() => []),
		readProperty(),
		currentUser(),
	]);

	const selected = selectProperty(domains, preferred);

	return (
		<ThemeProvider>
			<div className="flex h-screen min-h-[700px] overflow-hidden bg-bg-page">
				<Sidebar domains={domains} selected={selected} user={user} />
				<div className="flex min-w-0 flex-1 flex-col">{children}</div>
			</div>
		</ThemeProvider>
	);
}
