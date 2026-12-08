import type { Metadata } from "next";

import "../index.css";
import Providers from "@/components/providers";

export const metadata: Metadata = {
	title: "IKASI Universitas Widyatama",
	description:
		"Ikatan Alumni Sistem Informasi Universitas Widyatama: direktori, kegiatan, karier, dan komunitas alumni.",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="id" suppressHydrationWarning>
			<body className="antialiased">
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
