/** "10115042" → "••42". An NIM is never shown or logged in full (ADMIN-08). */
export function maskNim(nim: string) {
	return `••${nim.slice(-2)}`;
}
