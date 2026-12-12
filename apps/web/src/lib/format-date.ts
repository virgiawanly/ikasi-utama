// Dates are stored in UTC and shown in Western Indonesia Time (PRD 8).
const TIME_ZONE = "Asia/Jakarta";

const dateFormat = new Intl.DateTimeFormat("id-ID", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: TIME_ZONE,
});
const timeFormat = new Intl.DateTimeFormat("id-ID", {
	hour: "2-digit",
	minute: "2-digit",
	timeZone: TIME_ZONE,
});

/** "2 Desember 2026" */
export function formatDate(date: Date) {
	return dateFormat.format(date);
}

/** "2 Desember 2026, 13.30 WIB" */
export function formatDateTime(date: Date) {
	return `${formatDate(date)}, ${timeFormat.format(date)} WIB`;
}
