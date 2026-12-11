/** First focusable element on every page. */
export function SkipLink() {
	return (
		<a
			href="#main"
			className="bg-card text-brand-text sr-only rounded-md px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60]"
		>
			Lewati ke konten utama
		</a>
	);
}
