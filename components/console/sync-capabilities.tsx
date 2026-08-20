"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { SyncResult } from "@/lib/console-types";

/**
 * Re-read `/.well-known/agent-discovery.json`.
 *
 * `errors` is rendered verbatim, path and message, and that is the point of
 * the screen: `sync.ts` calls those errors "the whole value of the Console to
 * a developer whose manifest is not being picked up". Summarising them to
 * "3 problems" would delete the only thing that helps.
 */
export function SyncCapabilities({
	domainId,
	disabled,
}: {
	domainId: string;
	disabled: boolean;
}) {
	const router = useRouter();
	const [pending, startTransition] = useTransition();
	const [result, setResult] = useState<SyncResult | null>(null);
	const [failure, setFailure] = useState<string | null>(null);

	function sync() {
		setResult(null);
		setFailure(null);
		startTransition(async () => {
			const response = await fetch("/api/console/v1/capabilities/sync", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ domainId }),
			});
			const body = await response.json().catch(() => null);
			if (!response.ok) {
				setFailure(body?.detail ?? body?.error ?? "Sync failed");
				return;
			}
			setResult(body as SyncResult);
			router.refresh();
		});
	}

	return (
		<div>
			<Button onClick={sync} disabled={disabled || pending} variant="secondary">
				{pending ? "Reading manifest…" : "Sync manifest"}
			</Button>

			{failure ? (
				<p className="mt-3 font-mono text-2xs text-danger">{failure}</p>
			) : null}

			{result ? (
				<div className="mt-4 rounded-md border border-border-default bg-bg-surface p-4">
					<div className="font-mono text-2xs text-fg-tertiary tracking-wide">
						{result.status.toUpperCase()}
					</div>
					{result.reason ? (
						<p className="mt-2 text-fg-secondary text-sm">{result.reason}</p>
					) : null}
					{typeof result.indexed === "number" ? (
						<p className="mt-2 text-sm">
							{result.indexed} indexed
							{typeof result.withdrawn === "number"
								? `, ${result.withdrawn} withdrawn`
								: ""}
						</p>
					) : null}
					{result.errors && result.errors.length > 0 ? (
						<ul className="mt-3 space-y-1.5 border-border-default border-t pt-3">
							{result.errors.map((problem) => (
								<li key={`${problem.path}:${problem.message}`}>
									<code className="font-mono text-2xs text-danger">
										{problem.path}
									</code>
									<span className="ml-2 font-mono text-fg-secondary text-2xs">
										{problem.message}
									</span>
								</li>
							))}
						</ul>
					) : null}
				</div>
			) : null}
		</div>
	);
}
