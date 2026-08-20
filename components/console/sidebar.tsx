"use client";

import { ChevronDown, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { DomainSummary } from "@/lib/console-types";
import { selectPropertyAction } from "@/lib/property";
import { cn } from "@/lib/utils";

/*
  The console's own chrome.
  ---------------------------------------------------------------------------
  A fixed dark rail in both themes — the design system calls for it explicitly
  ("fixed dark sidebar (220px) for the console product") and it is why
  `--console-*` exists as a sub-palette separate from the semantic tokens the
  content area uses.

  The 01–08 numbering is the design's, and it is doing real work: it makes the
  nav read as a sequence a publisher moves through — add a property, watch it
  index, then look at what it produced — rather than as eight unrelated tabs.
*/

const NAV = [
	{ href: "/", label: "Overview", num: "01" },
	{ href: "/queries", label: "Queries", num: "02" },
	{ href: "/pages", label: "Pages", num: "03" },
	{ href: "/indexing", label: "Indexing", num: "04" },
	{ href: "/capabilities", label: "Capabilities", num: "05" },
	{ href: "/add", label: "Add property", num: "06" },
	{ href: "/credits", label: "Credits", num: "07" },
	{ href: "/embed", label: "Embed", num: "08" },
] as const;

type SidebarProps = {
	domains: DomainSummary[];
	selected: DomainSummary | null;
	user: { name: string; initials: string } | null;
};

export function Sidebar({ domains, selected, user }: SidebarProps) {
	const pathname = usePathname();
	const router = useRouter();
	const [open, setOpen] = useState(false);
	const [pending, startTransition] = useTransition();

	function choose(id: string) {
		setOpen(false);
		startTransition(async () => {
			await selectPropertyAction(id);
			// Every screen is a server component reading the cookie, so the
			// switch is a refresh rather than client state. One source of truth
			// for which property is being looked at.
			router.refresh();
		});
	}

	return (
		<aside className="flex w-[230px] flex-none flex-col bg-console-bg px-3 py-5 text-console-fg">
			<div className="flex items-center gap-2.5 px-2.5 pt-1 pb-[18px]">
				<Image src="/logo-mark.svg" alt="" width={22} height={22} priority />
				<span className="font-semibold text-base tracking-tight">Cheela</span>
				<span className="font-mono text-2xs text-console-fg-muted">
					CONSOLE
				</span>
			</div>

			{/* The switcher is only a control when there is a choice to make. */}
			{domains.length > 0 && (
				<div className="relative">
					<button
						type="button"
						onClick={() => setOpen((value) => !value)}
						aria-expanded={open}
						disabled={pending}
						className="mb-4 flex w-full items-center gap-2.5 rounded-md border border-console-surface bg-console-surface px-3 py-2.5 text-left text-console-fg transition-opacity duration-fast disabled:opacity-60"
					>
						<span className="size-4 flex-none rounded-[4px] bg-accent" />
						<span className="min-w-0 flex-1 truncate font-mono text-2xs">
							{selected?.domain ?? "Select a property"}
						</span>
						<ChevronDown className="size-3 text-console-fg-muted" />
					</button>

					{open && (
						<div className="-mt-2 mb-4 flex flex-col gap-0.5 rounded-md border border-console-surface bg-console-surface p-1.5">
							{domains.map((domain) => (
								<button
									key={domain.id}
									type="button"
									onClick={() => choose(domain.id)}
									className="flex w-full items-center gap-2 rounded-sm px-2 py-[7px] text-left font-mono text-2xs text-console-fg transition-colors duration-fast hover:bg-white/5"
								>
									<span
										className={cn(
											"size-1.5 rounded-pill",
											domain.status === "verified"
												? "bg-accent"
												: "bg-console-fg-muted",
										)}
									/>
									<span className="truncate">{domain.domain}</span>
								</button>
							))}
							<Link
								href="/add"
								onClick={() => setOpen(false)}
								className="flex items-center gap-1.5 rounded-sm px-2 py-[7px] text-console-fg-muted text-sm hover:text-console-fg"
							>
								<Plus className="size-3" /> Add property
							</Link>
						</div>
					)}
				</div>
			)}

			<nav className="flex flex-col gap-0.5">
				{NAV.map((item) => {
					const active =
						item.href === "/"
							? pathname === "/"
							: pathname.startsWith(item.href);
					return (
						<Link
							key={item.href}
							href={item.href}
							aria-current={active ? "page" : undefined}
							className={cn(
								"flex items-center gap-2.5 rounded-md px-3 py-2.5 font-medium text-sm transition-colors duration-fast",
								active
									? "bg-console-surface text-white"
									: "text-console-fg-muted hover:text-console-fg",
							)}
						>
							<span className="font-mono text-2xs opacity-60">{item.num}</span>
							{item.label}
						</Link>
					);
				})}
			</nav>

			{/*
			  The design puts a credit balance under the name. There is no billing
			  service behind this console, so the line is the account's email
			  instead — a number here would have to be invented, and an invented
			  number in a console is worse than no number.
			*/}
			<div className="mt-auto flex items-center gap-2.5 border-console-surface border-t px-3 pt-3">
				<span className="flex size-6 flex-none items-center justify-center rounded-pill bg-accent font-mono text-2xs text-fg-on-accent">
					{user?.initials ?? "—"}
				</span>
				<div className="min-w-0 flex-1">
					<div className="truncate text-sm">{user?.name ?? "Signed in"}</div>
					<div className="font-mono text-2xs text-console-fg-muted">
						{domains.length} {domains.length === 1 ? "PROPERTY" : "PROPERTIES"}
					</div>
				</div>
			</div>
		</aside>
	);
}
