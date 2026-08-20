"use client";

import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useState,
} from "react";

/*
  Light by default, with a toggle.
  ---------------------------------------------------------------------------
  The console is the one surface in this repo that has two appearances.
  `apps/dashboard` hardcodes `color-scheme: dark` because it only ever has one,
  and `apps/search-web` is light-only for the same reason. Here the design
  ships both, so the theme is state.

  It is written to `document.documentElement` rather than to a wrapper div so
  that the `[data-theme="dark"]` block in globals.css governs everything
  including portalled dialogs, which render outside the React tree.
*/

type Theme = "light" | "dark";

const STORAGE_KEY = "cheela-console-theme";

const ThemeContext = createContext<{
	theme: Theme;
	toggle: () => void;
}>({ theme: "light", toggle: () => {} });

export function useTheme() {
	return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
	// Always starts light so the server and the first client render agree.
	// The stored preference is applied in an effect, after hydration — a
	// mismatch here is a hydration error, not a flash.
	const [theme, setTheme] = useState<Theme>("light");

	useEffect(() => {
		const stored = window.localStorage.getItem(STORAGE_KEY);
		if (stored === "dark" || stored === "light") setTheme(stored);
	}, []);

	useEffect(() => {
		document.documentElement.dataset.theme = theme;
	}, [theme]);

	const toggle = useCallback(() => {
		setTheme((current) => {
			const next = current === "dark" ? "light" : "dark";
			window.localStorage.setItem(STORAGE_KEY, next);
			return next;
		});
	}, []);

	return (
		<ThemeContext.Provider value={{ theme, toggle }}>
			{children}
		</ThemeContext.Provider>
	);
}

export function ThemeToggle() {
	const { theme, toggle } = useTheme();
	return (
		<button
			type="button"
			onClick={toggle}
			aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
			className="rounded-md border border-border-default bg-bg-surface px-3 py-2 font-mono text-2xs text-fg-secondary transition-colors duration-fast hover:bg-bg-sunken"
		>
			{theme === "dark" ? "DARK" : "LIGHT"}
		</button>
	);
}
