import type { Metadata } from "next";

import {
	AdminBreadcrumbs,
	AdminPageHeader,
} from "@/components/layout/admin-page";
import { ImportForm } from "@/features/references/components/import-form";
import { requireAdminPermission } from "@/server/auth/session";
import { importablePrograms } from "@/server/references/import";

export const metadata: Metadata = { title: "Impor CSV" };

export default async function ImportReferencesPage() {
	const { roles } = await requireAdminPermission(
		"/admin/references/import",
		"program_admin",
	);
	const programs = await importablePrograms(roles);

	return (
		<>
			<AdminBreadcrumbs
				parents={[{ label: "Data referensi", href: "/admin/references" }]}
				current="Impor CSV"
			/>
			<AdminPageHeader
				title="Impor CSV"
				description="Berkas diperiksa lebih dulu. Tidak ada data yang ditambahkan sebelum Anda mengonfirmasi."
			/>
			<ImportForm programNames={programs.map(({ name }) => name)} />
		</>
	);
}
