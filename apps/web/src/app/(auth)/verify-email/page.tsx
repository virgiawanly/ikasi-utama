import { CheckCircleIcon, WarningIcon } from "@phosphor-icons/react/dist/ssr";
import type { Metadata, Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { RegisterAgainButton } from "@/features/auth/components/register-again-button";
import { RegistrationSteps } from "@/features/auth/components/registration-steps";
import { ResendVerification } from "@/features/auth/components/resend-verification";
import { getAccountAccess } from "@/server/auth/access";
import { homePath, ONBOARDING_HOME } from "@/server/auth/redirect";
import { getSession, requireSession } from "@/server/auth/session";

export const metadata: Metadata = {
	title: "Verifikasi email",
	robots: { index: false },
};

const titleClass =
	"text-[22px] leading-[30px] font-bold tracking-[-0.02em] md:text-[26px] md:leading-[34px]";

/**
 * Waiting for the address to be confirmed, and where Better Auth sends the
 * browser after a verification link (`VERIFY_EMAIL_CALLBACK`). A link that
 * worked signs the person in; one that failed comes back with `?error=`. A
 * link opened again after it worked comes back with neither an error nor a
 * new session, so it counts as used.
 */
export default async function VerifyEmailPage({
	searchParams,
}: PageProps<"/verify-email">) {
	const { dari, error } = await searchParams;
	const fromLink = dari === "tautan";
	const linkFailed = error !== undefined;
	const session = await getSession();

	if (session?.user.emailVerified) {
		const access = await getAccountAccess(session.user.id);
		const home = homePath(access);
		if (!fromLink || linkFailed) redirect(home);
		return <Verified email={session.user.email} home={home} />;
	}

	if (fromLink || linkFailed) {
		return <LinkUnusable email={session?.user.email} />;
	}

	const { user } = await requireSession("/verify-email");
	return <Waiting email={user.email} />;
}

function Waiting({ email }: { email: string }) {
	return (
		<>
			<RegistrationSteps current={2} />
			<Panel accent className="px-5 py-6 md:px-8 md:py-8">
				<Image
					src="/images/illustrations/email-sent.svg"
					width={400}
					height={260}
					alt=""
					className="mx-auto mb-4 h-auto w-full max-w-64"
					unoptimized
				/>
				<h1 className={titleClass}>Verifikasi email Anda</h1>
				<p className="mt-2">
					Kami mengirim tautan verifikasi ke{" "}
					<strong className="break-words">{email}</strong>. Buka tautan itu
					untuk melanjutkan.
				</p>
				<p className="text-muted-foreground mt-2 text-sm">
					Belum ada? Periksa folder spam, atau kirim ulang. Tautan hanya berlaku
					untuk waktu terbatas.
				</p>
				<ResendVerification
					email={email}
					signedIn
					label="Kirim ulang email"
					className="mt-5"
				/>
				<p className="border-border mt-5 border-t pt-3 text-center text-sm">
					Alamat salah? <RegisterAgainButton />
				</p>
			</Panel>
		</>
	);
}

function Verified({ email, home }: { email: string; home: Route }) {
	const applicant = home === ONBOARDING_HOME;

	return (
		<>
			<RegistrationSteps current={3} />
			<Panel accent className="px-5 py-6 md:px-8 md:py-8">
				<Image
					src="/images/illustrations/success.svg"
					width={400}
					height={260}
					alt=""
					className="mx-auto mb-4 h-auto w-full max-w-64"
					unoptimized
				/>
				<h1 className={titleClass}>Email terverifikasi</h1>
				<p className="bg-success-surface text-success mt-3 flex gap-3 rounded-md px-4 py-3 text-sm">
					<CheckCircleIcon aria-hidden="true" className="size-5 shrink-0" />
					<span>
						Alamat <span className="break-words">{email}</span> sudah
						dikonfirmasi.
					</span>
				</p>
				{applicant && (
					<p className="mt-3">
						Langkah berikutnya: isi data alumni Anda untuk ditinjau pengelola.
						Ruang anggota terbuka setelah pengajuan disetujui.
					</p>
				)}
				<Link
					href={applicant ? "/onboarding/identity" : home}
					className={buttonVariants({ className: "mt-5 w-full" })}
				>
					{applicant ? "Isi data alumni" : "Lanjutkan"}
				</Link>
			</Panel>
		</>
	);
}

/** Expired, already used, or not a valid link. No illustration: bad news. */
function LinkUnusable({ email }: { email?: string }) {
	return (
		<>
			<RegistrationSteps current={2} />
			<Panel accent className="px-5 py-6 md:px-8 md:py-8">
				<h1 className={titleClass}>Tautan tidak berlaku lagi</h1>
				<p className="bg-warning-surface text-warning mt-3 flex gap-3 rounded-md px-4 py-3 text-sm">
					<WarningIcon aria-hidden="true" className="size-5 shrink-0" />
					<span>Tautan verifikasi sudah kedaluwarsa atau pernah dipakai.</span>
				</p>
				<p className="mt-3">
					{email
						? "Minta tautan baru, lalu buka email yang paling akhir Anda terima."
						: "Masukkan alamat email yang Anda daftarkan untuk meminta tautan baru, lalu buka email yang paling akhir Anda terima."}
				</p>
				<ResendVerification
					email={email}
					signedIn={email !== undefined}
					label="Kirim tautan baru"
					className="mt-5"
				/>
				<p className="border-border mt-5 border-t pt-3 text-center text-sm">
					{email ? (
						<>
							Alamat salah? <RegisterAgainButton />
						</>
					) : (
						<>
							Sudah pernah verifikasi?{" "}
							<Link
								href="/login"
								className={buttonVariants({ variant: "link" })}
							>
								Masuk
							</Link>
						</>
					)}
				</p>
			</Panel>
		</>
	);
}
