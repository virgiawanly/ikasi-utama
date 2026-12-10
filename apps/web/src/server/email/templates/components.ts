import { assertEmailUrl, html, raw, type SafeHtml } from "./html";
import { COLOR, FONT } from "./theme";

/**
 * One piece of email content in both formats, so the plain-text alternative
 * always says the same as the HTML.
 */
export type Block = { html: SafeHtml; text: string };

export function heading(text: string): Block {
	return {
		html: html`<h1 style="margin:0 0 16px;font-family:${FONT};font-size:22px;line-height:30px;font-weight:700;color:${COLOR.foreground};">${text}</h1>`,
		text: text,
	};
}

export function paragraph(text: string): Block {
	return {
		html: html`<p style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:23px;color:${COLOR.body};">${text}</p>`,
		text,
	};
}

/** Secondary information such as expiry or what to do if unexpected. */
export function note(text: string): Block {
	return {
		html: html`<p style="margin:0 0 12px;font-family:${FONT};font-size:13px;line-height:20px;color:${COLOR.muted};">${text}</p>`,
		text,
	};
}

/**
 * The single primary action of an email. A padded table cell, not an image or
 * a styled `div`, so it renders as a button in Outlook and with images off.
 * Outlook ignores padding on links and reads `mso-padding-alt` instead.
 */
export function button(label: string, url: string): Block {
	const href = assertEmailUrl(url);
	return {
		html: html`<table role="presentation" border="0" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;border-collapse:separate;">
<tr>
<td align="center" bgcolor="${COLOR.brand}" style="border-radius:6px;background-color:${COLOR.brand};mso-padding-alt:12px 24px;">
<a href="${href}" target="_blank" rel="noopener" style="display:inline-block;padding:12px 24px;font-family:${FONT};font-size:15px;line-height:20px;font-weight:600;color:${COLOR.onBrand};text-decoration:none;border-radius:6px;">${label}</a>
</td>
</tr>
</table>`,
		text: `${label}: ${href}`,
	};
}

/**
 * The button's link written out, for clients that block or break buttons.
 * The text version already carries the link with the button.
 */
export function linkFallback(url: string): Block {
	const href = assertEmailUrl(url);
	return {
		html: html`<p style="margin:0 0 16px;font-family:${FONT};font-size:13px;line-height:20px;color:${COLOR.muted};">Jika tombol tidak berfungsi, salin tautan berikut ke browser Anda:<br><a href="${href}" target="_blank" rel="noopener" style="color:${COLOR.brand};word-break:break-all;">${href}</a></p>`,
		text: "",
	};
}

export function divider(): Block {
	return {
		html: raw(
			`<hr style="margin:8px 0 20px;border:0;border-top:1px solid ${COLOR.border};">`,
		),
		text: "",
	};
}
