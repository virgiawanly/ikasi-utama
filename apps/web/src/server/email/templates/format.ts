/** "1 jam", "2 jam" or "30 menit", for link expiry notes. */
export function formatDuration(seconds: number) {
	if (seconds >= 3600 && seconds % 3600 === 0) return `${seconds / 3600} jam`;
	return `${Math.max(1, Math.round(seconds / 60))} menit`;
}
