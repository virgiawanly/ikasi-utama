/** A rendered email, ready for `sendEmail`. */
export type EmailMessage = {
	subject: string;
	html: string;
	/** Plain-text alternative, for clients that do not show HTML. */
	text: string;
};
