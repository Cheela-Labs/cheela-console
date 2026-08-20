import { AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A labelled number. The design's stat tile: eyebrow, value, sub. */
export function Stat({
	label,
	value,
	sub,
	accent = false,
}: {
	label: string;
	value: ReactNode;
	sub?: ReactNode;
	accent?: boolean;
}) {
	return (
		<div
			className={cn(
				"rounded-lg border p-5",
				accent
					? "border-accent/35 bg-accent-soft"
					: "border-border-default bg-bg-surface",
			)}
		>
			<div className="font-mono text-2xs text-fg-tertiary tracking-wide">
				{label}
			</div>
			<div className="mt-2 font-bold text-2xl tracking-tight">{value}</div>
			{sub ? <div className="mt-1 text-fg-secondary text-sm">{sub}</div> : null}
		</div>
	);
}

/** A titled section with an optional link on the right. */
export function Panel({
	title,
	action,
	children,
	className,
}: {
	title: string;
	action?: ReactNode;
	children: ReactNode;
	className?: string;
}) {
	return (
		<section
			className={cn(
				"rounded-lg border border-border-default bg-bg-surface",
				className,
			)}
		>
			<div className="flex items-center justify-between border-border-default border-b px-5 py-4">
				<h2 className="font-semibold text-base tracking-tight">{title}</h2>
				{action}
			</div>
			{children}
		</section>
	);
}

/**
 * A screen the backend cannot fill yet.
 *
 * Deliberately not a spinner, a zero, or a greyed-out chart. Each one names
 * the service that would have to exist, because the honest answer to "why is
 * this empty" is a sentence, and a console that answers it with a placeholder
 * number is worse than one that answers it with nothing.
 */
export function NotYetBuilt({
	title,
	what,
	missing,
}: {
	title: string;
	what: string;
	missing: string;
}) {
	return (
		<div className="mx-auto max-w-2xl rounded-lg border border-border-default border-dashed bg-bg-sunken/40 px-8 py-16 text-center">
			<div className="font-mono text-2xs text-fg-tertiary tracking-wide">
				NOT BUILT YET
			</div>
			<h2 className="mt-3 font-bold text-xl tracking-tight">{title}</h2>
			<p className="mx-auto mt-3 max-w-lg text-fg-secondary text-sm leading-relaxed">
				{what}
			</p>
			<p className="mx-auto mt-4 max-w-lg border-border-default border-t pt-4 font-mono text-2xs text-fg-tertiary leading-relaxed">
				{missing}
			</p>
		</div>
	);
}

/** A failed fetch, said plainly. Distinct from a screen that is empty by design. */
export function Problem({ message }: { message: string }) {
	return (
		<div className="flex items-start gap-3 rounded-lg border border-danger/35 bg-danger/5 p-5">
			<AlertTriangle className="mt-0.5 size-4 flex-none text-danger" />
			<div>
				<div className="font-medium text-sm">Could not load this screen</div>
				<p className="mt-1 font-mono text-fg-secondary text-xs">{message}</p>
			</div>
		</div>
	);
}

/** No property registered yet — the one state every screen shares. */
export function NoProperty() {
	return (
		<NotYetBuilt
			title="No property yet"
			what="Add the site you own and verify it. Everything else on this console describes a property, so there is nothing to show until there is one."
			missing="Start at 06 · Add property."
		/>
	);
}
