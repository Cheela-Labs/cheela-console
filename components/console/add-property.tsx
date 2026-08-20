"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import type { DomainDetail, VerifyResult } from "@/lib/console-types";
import { cn } from "@/lib/utils";

/**
 * Register a domain, then prove you own it.
 *
 * Both steps are shown at once rather than as a wizard: the DNS record takes
 * minutes to propagate, so a flow that hides step 2 until step 1 "completes"
 * leaves the publisher staring at a spinner for something that is not
 * happening on our side at all.
 */
export function AddProperty({ existing }: { existing: DomainDetail | null }) {
	const router = useRouter();
	const [pending, startTransition] = useTransition();
	const [domain, setDomain] = useState("");
	const [detail, setDetail] = useState<DomainDetail | null>(existing);
	const [method, setMethod] = useState<"dns" | "meta">("dns");
	const [message, setMessage] = useState<string | null>(null);

	function register(event: React.FormEvent) {
		event.preventDefault();
		setMessage(null);
		startTransition(async () => {
			const response = await fetch("/api/console/v1/domains", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ domain: domain.trim() }),
			});
			const body = await response.json().catch(() => null);
			if (!response.ok) {
				setMessage(
					body?.detail ?? body?.error ?? "Could not register that domain",
				);
				return;
			}
			setDetail(body as DomainDetail);
			setDomain("");
			router.refresh();
		});
	}

	function verify() {
		if (!detail) return;
		setMessage(null);
		startTransition(async () => {
			const response = await fetch(
				`/api/console/v1/domains/${encodeURIComponent(detail.id)}/verify`,
				{ method: "POST" },
			);
			const body = (await response
				.json()
				.catch(() => null)) as VerifyResult | null;
			if (body && body.status === "verified") {
				setMessage("Verified.");
				router.refresh();
				return;
			}
			// A refusal is a 200 with a reason — it is an outcome, not an error,
			// and the reason is the only actionable thing on this screen.
			setMessage(
				body && "reason" in body
					? `Not yet: ${body.reason}`
					: "Could not check just now",
			);
		});
	}

	return (
		<div className="mx-auto max-w-2xl">
			<p className="text-fg-secondary text-sm leading-relaxed">
				Add the site you own. Verification takes one DNS record or one meta tag
				— after that, crawling starts and data arrives within a day.
			</p>

			<section className="mt-8">
				<div className="font-mono text-2xs text-fg-tertiary tracking-wide">
					STEP 1 · DOMAIN
				</div>
				<form onSubmit={register} className="mt-3 flex gap-2">
					<div className="flex flex-1 items-center rounded-md border border-border-default bg-bg-surface px-3">
						<span className="font-mono text-2xs text-fg-tertiary">
							https://
						</span>
						<input
							value={domain}
							onChange={(event) => setDomain(event.target.value)}
							placeholder="example.com"
							className="w-full bg-transparent px-2 py-2.5 font-mono text-sm outline-none placeholder:text-fg-tertiary"
						/>
					</div>
					<Button type="submit" disabled={pending || domain.trim().length < 3}>
						{pending ? "Adding…" : "Add"}
					</Button>
				</form>
			</section>

			{detail ? (
				<section className="mt-8">
					<div className="flex items-center justify-between">
						<div className="font-mono text-2xs text-fg-tertiary tracking-wide">
							STEP 2 · VERIFY
						</div>
						<Badge tone={detail.status === "verified" ? "success" : "neutral"}>
							{detail.status.toUpperCase()}
						</Badge>
					</div>

					<div className="mt-3 flex gap-1 rounded-md border border-border-default bg-bg-sunken p-1">
						{(["dns", "meta"] as const).map((option) => (
							<button
								key={option}
								type="button"
								onClick={() => setMethod(option)}
								className={cn(
									"flex-1 rounded-sm px-3 py-1.5 font-mono text-2xs transition-colors duration-fast",
									method === option
										? "bg-bg-surface text-fg-primary"
										: "text-fg-secondary",
								)}
							>
								{option === "dns" ? "DNS TXT" : "HTML META TAG"}
							</button>
						))}
					</div>

					<div className="mt-3 rounded-md border border-border-default bg-bg-surface p-4">
						{method === "dns" ? (
							<>
								<div className="font-mono text-2xs text-fg-tertiary tracking-wide">
									TXT RECORD ON {detail.instructions.dns.name.toUpperCase()}
								</div>
								<div className="mt-2 flex items-center gap-2">
									<code className="min-w-0 flex-1 truncate rounded-sm bg-bg-sunken px-3 py-2 font-mono text-xs">
										{detail.instructions.dns.value}
									</code>
									<CopyButton value={detail.instructions.dns.value} />
								</div>
							</>
						) : (
							<>
								<div className="font-mono text-2xs text-fg-tertiary tracking-wide">
									IN THE &lt;HEAD&gt; OF YOUR HOMEPAGE
								</div>
								<div className="mt-2 flex items-center gap-2">
									<code className="min-w-0 flex-1 truncate rounded-sm bg-bg-sunken px-3 py-2 font-mono text-xs">
										{detail.instructions.metaTag}
									</code>
									<CopyButton value={detail.instructions.metaTag} />
								</div>
							</>
						)}
						<p className="mt-3 font-mono text-2xs text-fg-tertiary">
							DNS IS RECOMMENDED — A RECORD ON THE APEX PROVES EVERY SUBDOMAIN.
							CHECKS RUN HOURLY UNTIL FOUND.
						</p>
					</div>

					<div className="mt-3 flex items-center gap-3">
						<Button variant="secondary" onClick={verify} disabled={pending}>
							{pending ? "Checking…" : "Check now"}
						</Button>
						{message ? (
							<span className="font-mono text-2xs text-fg-secondary">
								{message}
							</span>
						) : null}
					</div>
				</section>
			) : message ? (
				<p className="mt-4 font-mono text-2xs text-danger">{message}</p>
			) : null}
		</div>
	);
}
