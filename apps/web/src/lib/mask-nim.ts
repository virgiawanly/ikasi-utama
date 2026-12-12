/**
 * "10115042" → "••42", for logs: the audit log never holds a full NIM
 * (ADMIN-12). Authorized operators see it in full on screen (ADMIN-08).
 */
export function maskNim(nim: string) {
	return `••${nim.slice(-2)}`;
}
