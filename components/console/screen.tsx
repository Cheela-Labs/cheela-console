import type { ReactNode } from "react";
import { Topbar } from "@/components/console/topbar";
import type { DomainSummary } from "@/lib/console-types";

/**
 * The topbar and the scroll region, wrapped once so every screen agrees about
 * padding and about which property it is describing.
 */
export function Screen({
	property,
	title,
	children,
}: {
	property: DomainSummary | null;
	title: string;
	children: ReactNode;
}) {
	return (
		<>
			<Topbar property={property} title={title} />
			<div className="flex-1 overflow-auto px-10 pt-8 pb-14">{children}</div>
		</>
	);
}
