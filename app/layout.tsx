import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SuperTokensProvider } from "@/components/providers/supertokens-provider";
import "./globals.css";

/*
  Ranade is the brand's variable display and body face, vendored rather than
  fetched: it is not on Google Fonts, and the design system ships it as the one
  typeface doing the whole hierarchy through weight alone. JetBrains Mono is
  everything code-adjacent — domains, DNS records, HTTP verbs — which in a
  console is most of the interesting text.
*/
const ranade = localFont({
	src: "./fonts/Ranade-Variable.ttf",
	variable: "--font-ranade",
	weight: "100 900",
	display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
	variable: "--font-jetbrains-mono",
	subsets: ["latin"],
	display: "swap",
});

export const metadata: Metadata = {
	title: "Cheela Console",
	description:
		"Register your site, verify ownership, and see what Cheela reads from it.",
	icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
	robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className={`${ranade.variable} ${jetbrainsMono.variable}`}>
				<SuperTokensProvider>{children}</SuperTokensProvider>
			</body>
		</html>
	);
}
