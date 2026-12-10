import type { Block } from "./components";
import { html, raw } from "./html";
import { COLOR, FONT, LOGO, MAX_WIDTH } from "./theme";
import type { EmailMessage } from "./types";

const PRODUCT_NAME = "IKASI UTama";
const ORGANIZATION = "Ikatan Alumni Sistem Informasi Universitas Widyatama";

// Pads the hidden preview text so clients do not fill the inbox preview with
// the start of the body.
const PREVIEW_PADDING = raw("&#847;&zwnj;&nbsp;".repeat(60));

type LayoutInput = {
	subject: string;
	/** Inbox preview line, shown after the subject. Up to about 90 characters. */
	preview: string;
	blocks: Block[];
	/** Why this person received the email, in one sentence. */
	reason: string;
};

/** Wraps content blocks in the shared frame and renders both formats. */
export function renderEmail({
	subject,
	preview,
	blocks,
	reason,
}: LayoutInput): EmailMessage {
	const footerNote = "Email ini dikirim otomatis. Mohon tidak membalas.";

	const body = html`<!DOCTYPE html>
<html lang="id" dir="ltr" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${subject}</title>
${raw("<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->")}
<style>
body{margin:0;padding:0;width:100%;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}
table,td{mso-table-lspace:0;mso-table-rspace:0;}
@media (max-width:620px){.email-pad{padding-left:20px!important;padding-right:20px!important;}}
</style>
</head>
<body style="margin:0;padding:0;background-color:${COLOR.canvas};">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${COLOR.canvas};">${preview}${PREVIEW_PADDING}</div>
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="${COLOR.canvas}" style="background-color:${COLOR.canvas};">
<tr>
<td align="center" style="padding:24px 12px;">
${raw(`<!--[if mso]><table role="presentation" width="${MAX_WIDTH}" align="center" border="0" cellpadding="0" cellspacing="0"><tr><td><![endif]-->`)}
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width:${MAX_WIDTH}px;margin:0 auto;border-collapse:separate;">
<tr>
<td class="email-pad" bgcolor="${COLOR.brand}" style="padding:20px 32px;background-color:${COLOR.brand};border-radius:8px 8px 0 0;">
<table role="presentation" border="0" cellpadding="0" cellspacing="0">
<tr>
<td style="padding:0 12px 0 0;vertical-align:middle;">
<img src="${LOGO.src}" width="${LOGO.width}" height="${LOGO.height}" alt="${LOGO.alt}" style="display:block;width:${LOGO.width}px;max-width:${LOGO.width}px;height:auto;border:0;outline:none;text-decoration:none;font-family:${FONT};font-size:14px;line-height:20px;font-weight:700;color:${COLOR.onBrand};">
</td>
<td style="padding:0 0 0 12px;vertical-align:middle;border-left:1px solid ${COLOR.brandDivider};font-family:${FONT};font-size:13px;line-height:16px;font-weight:600;color:${COLOR.onBrand};">Alumni<br>Sistem Informasi</td>
</tr>
</table>
</td>
</tr>
<tr>
<td class="email-pad" bgcolor="${COLOR.card}" style="padding:32px;background-color:${COLOR.card};border:1px solid ${COLOR.border};border-top:3px solid ${COLOR.marker};border-radius:0 0 8px 8px;">
${blocks.map((block) => block.html)}
</td>
</tr>
<tr>
<td class="email-pad" style="padding:20px 32px 0;">
<p style="margin:0 0 8px;font-family:${FONT};font-size:12px;line-height:18px;color:${COLOR.muted};">${reason}</p>
<p style="margin:0;font-family:${FONT};font-size:12px;line-height:18px;color:${COLOR.muted};">${footerNote}<br>${PRODUCT_NAME} · ${ORGANIZATION}</p>
</td>
</tr>
</table>
${raw("<!--[if mso]></td></tr></table><![endif]-->")}
</td>
</tr>
</table>
</body>
</html>`;

	const text = [
		PRODUCT_NAME,
		...blocks.map((block) => block.text).filter(Boolean),
		"--",
		reason,
		footerNote,
		`${PRODUCT_NAME} · ${ORGANIZATION}`,
	].join("\n\n");

	return { subject, html: body.value, text };
}
