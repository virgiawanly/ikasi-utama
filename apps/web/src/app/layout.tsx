import type { Metadata } from "next";
import { Instrument_Sans, Inter } from "next/font/google";

import "../index.css";
import Providers from "@/components/providers";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const instrumentSans = Instrument_Sans({
	subsets: ["latin"],
	variable: "--font-instrument-sans",
});

export const metadata: Metadata = {
	title: {
		default: "IKASI Universitas Widyatama",
		template: "%s | IKASI Universitas Widyatama",
	},
	description:
		"Ikatan Alumni Sistem Informasi Universitas Widyatama: direktori, kegiatan, karier, dan komunitas alumni.",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html
			lang="id"
			className={cn(inter.variable, instrumentSans.variable)}
			suppressHydrationWarning
		>
			{/* Browser extensions (e.g. Video Speed Controller) add classes to
			    <body> before hydration. This only ignores attribute differences
			    on <body> itself, not its children. */}
			<body className="antialiased" suppressHydrationWarning>
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
