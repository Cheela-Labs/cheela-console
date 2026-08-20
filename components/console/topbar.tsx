"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ThemeToggle } from "@/components/console/theme";
import { Button } from "@/components/ui/button";
import type { DomainSummary } from "@/lib/console-types";

/**
 * The property, the screen, and the one action that is always available.
 *
 * "Crawl now" is here rather than on a screen because it is the answer to the
 * question every other screen raises — *why is this empty* — and burying it
 * would make the console feel like a report rather than a control.
 *
 * It is disabled until the domain is verified, because the API refuses with
 * `409 Domain not verified` and a button that always 409s is a button that
 * teaches people to ignore errors.
 */
export function Topbar({
	property,
	title,
}: {
	property: DomainSummary | null;
	title: string;
}) {
	const router = useRouter();
	const [pending, startTransition] = useTransition();
	const [result, setResult] = useState<string | null>(null);

	const verified = property?.status === "verified";

	function crawl() {
		if (!property) return;
		setResult(null);
		startTransition(async () => {
			const response = await fetch("/api/console/v1/crawl", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ domainId: property.id }),
			});
			const body = (await response.json().catch(() => null)) as {
				queued?: number;
				error?: string;
				detail?: string;
			} | null;

			setResult(
				response.ok
					? `Queued ${body?.queued ?? 0} URL${body?.queued === 1 ? "" : "s"}`
					: (body?.detail ?? body?.error ?? "Could not queue a crawl"),
			);
			router.refresh();
		});
	}

	return (
		<header className="flex items-center gap-4 border-border-default border-b bg-bg-surface px-10 py-[18px]">
			<div className="min-w-0 flex-1">
				<div className="font-mono text-2xs text-fg-tertiary tracking-wide">
					{property?.domain ?? "NO PROPERTY"}
				</div>
				<div className="mt-[3px] font-bold text-lg tracking-tight">{title}</div>
			</div>

			{result && (
				<span className="font-mono text-2xs text-fg-secondary">{result}</span>
			)}
			<ThemeToggle />
			<Button
				size="sm"
				onClick={crawl}
				disabled={!verified || pending}
				title={verified ? undefined : "Verify this property before crawling it"}
			>
				{pending ? "Queueing…" : "Crawl now"}
			</Button>
		</header>
	);
}
