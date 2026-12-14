/**
 * Branded PIN email template.
 * Keep identical to the template inside supabase/functions/email-pin/index.ts (used for sending).
 */

export const DEFAULT_EMAIL_INTRO = 'Ihr Anmelde-Code lautet:';
export const DEFAULT_EMAIL_FOOTER = 'Sie haben sich nicht angemeldet? Dann ändern Sie bitte umgehend Ihr Passwort.';

export interface PinEmailOptions {
	brandName: string;
	primary: string;
	accent: string;
	logoUrl: string | null;
	showLogo: boolean;
	greeting: string;
	intro: string;
	pin: string;
	ttlMinutes: number;
	footer: string;
	supportEmail: string | null;
	isTest?: boolean;
}

const HEX = /^#[0-9a-fA-F]{6}$/;

export function escapeHtml(s: string): string {
	return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

function readable(hex: string): string {
	const h = hex.replace('#', '');
	const r = parseInt(h.slice(0, 2), 16) / 255;
	const g = parseInt(h.slice(2, 4), 16) / 255;
	const b = parseInt(h.slice(4, 6), 16) / 255;
	const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
	return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) > 0.45 ? '#07131a' : '#ffffff';
}

const multiline = (s: string) => escapeHtml(s).replace(/\n/g, '<br />');

export function renderPinEmail(o: PinEmailOptions): string {
	const primary = HEX.test(o.primary) ? o.primary : '#0f5c6e';
	const accent = HEX.test(o.accent) ? o.accent : '#c6f24e';
	const headerText = readable(primary);
	const logo =
		o.showLogo && o.logoUrl && o.logoUrl.startsWith('https://')
			? `<img src="${escapeHtml(o.logoUrl)}" alt="${escapeHtml(o.brandName)}" height="36" style="height:36px;max-width:160px;background:#ffffff;border-radius:6px;padding:3px;vertical-align:middle;margin-right:10px" />`
			: '';
	const testBanner = o.isTest
		? `<tr><td style="background:#fef3c7;color:#92400e;padding:10px 24px;font-size:13px">Testmail aus dem E-Mail-Branding-Center – dieser Code ist nicht gültig.</td></tr>`
		: '';
	const support = o.supportEmail
		? `<p style="margin:8px 0 0">Fragen? <a href="mailto:${escapeHtml(o.supportEmail)}" style="color:${primary}">${escapeHtml(o.supportEmail)}</a></p>`
		: '';
	const digits = o.pin
		.split('')
		.map(
			(d) =>
				`<td style="width:44px;height:54px;border:2px solid ${accent};border-radius:8px;text-align:center;font-size:26px;font-weight:bold;color:#07131a;font-family:Arial,Helvetica,sans-serif">${escapeHtml(d)}</td>`,
		)
		.join('<td style="width:6px"></td>');

	return `<!doctype html><html lang="de"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width" /></head>
<body style="margin:0;padding:0;background:#f2f6f7;font-family:Arial,Helvetica,sans-serif;color:#07131a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f6f7;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:${primary};color:${headerText};padding:18px 24px;font-size:18px;font-weight:bold">${logo}<span style="vertical-align:middle">${escapeHtml(o.brandName)}</span></td></tr>
${testBanner}
<tr><td style="padding:28px 24px 8px;font-size:15px;line-height:1.6">
<p style="margin:0 0 12px">${escapeHtml(o.greeting)}</p>
<p style="margin:0 0 18px">${multiline(o.intro)}</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr>${digits}</tr></table>
<p style="margin:18px 0 0;color:#56676e;font-size:13px">Der Code ist ${o.ttlMinutes} Minuten gültig. Geben Sie ihn niemals an Dritte weiter.</p>
</td></tr>
<tr><td style="padding:20px 24px 26px;font-size:12px;line-height:1.6;color:#56676e;border-top:1px solid #e3eef1">
<p style="margin:0">${multiline(o.footer)}</p>${support}
</td></tr>
</table></td></tr></table></body></html>`;
}

export function renderPinText(o: PinEmailOptions): string {
	return `${o.greeting}\n\n${o.intro}\n${o.pin}\n\nDer Code ist ${o.ttlMinutes} Minuten gültig.\n\n${o.footer}${o.supportEmail ? `\nFragen? ${o.supportEmail}` : ''}\n\n${o.brandName}`;
}
