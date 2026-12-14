import { createClient } from 'npm:@supabase/supabase-js@2';
import nodemailer from 'npm:nodemailer@6.9.16';
// ---- Branded PIN email template (keep identical to src/lib/email-template.ts) ----
const DEFAULT_EMAIL_INTRO = 'Ihr Anmelde-Code lautet:';
const DEFAULT_EMAIL_FOOTER = 'Sie haben sich nicht angemeldet? Dann ändern Sie bitte umgehend Ihr Passwort.';

interface PinEmailOptions {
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

function escapeHtml(s: string): string {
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

function renderPinEmail(o: PinEmailOptions): string {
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

function renderPinText(o: PinEmailOptions): string {
	return `${o.greeting}\n\n${o.intro}\n${o.pin}\n\nDer Code ist ${o.ttlMinutes} Minuten gültig.\n\n${o.footer}${o.supportEmail ? `\nFragen? ${o.supportEmail}` : ''}\n\n${o.brandName}`;
}

const corsHeaders = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
	'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const PIN_TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_SECONDS = 60;
const TEST_COOLDOWN_MS = 60_000;
const lastTestMail = new Map<string, number>();

function json(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}

async function sha256(text: string): Promise<string> {
	const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
	return Array.from(new Uint8Array(buf))
		.map((b) => b.toString(16).padStart(2, '0'))
		.join('');
}

function generatePin(): string {
	const arr = new Uint32Array(1);
	crypto.getRandomValues(arr);
	return (arr[0] % 1_000_000).toString().padStart(6, '0');
}

function sessionIdFromJwt(token: string): string | null {
	try {
		const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
		const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
		const payload = JSON.parse(atob(padded));
		return typeof payload.session_id === 'string' ? payload.session_id : null;
	} catch {
		return null;
	}
}

function safeEqual(a: string, b: string): boolean {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return diff === 0;
}

const cleanHeader = (s: string) => s.replace(/[\r\n<>"]/g, '').trim().slice(0, 60);

// ---- SMTP (Hostinger) ----
function smtpConfig() {
	const user = Deno.env.get('SMTP_USER');
	const pass = Deno.env.get('SMTP_PASS');
	if (!user || !pass) return null;
	const port = Number(Deno.env.get('SMTP_PORT') ?? '465');
	return {
		host: Deno.env.get('SMTP_HOST') || 'smtp.hostinger.com',
		port,
		user,
		pass,
		from: Deno.env.get('SMTP_FROM_EMAIL') || user,
		fromName: Deno.env.get('SMTP_FROM_NAME') || 'Cloudwerk365',
	};
}

interface MailInput {
	to: string;
	subject: string;
	html: string;
	text: string;
	senderName: string;
	replyTo: string | null;
}

async function sendMail(cfg: NonNullable<ReturnType<typeof smtpConfig>>, m: MailInput) {
	const transporter = nodemailer.createTransport({
		host: cfg.host,
		port: cfg.port,
		secure: cfg.port === 465,
		requireTLS: cfg.port !== 465,
		auth: { user: cfg.user, pass: cfg.pass },
		connectionTimeout: 15_000,
		greetingTimeout: 10_000,
	});
	await transporter.sendMail({
		from: { name: cleanHeader(m.senderName) || cfg.fromName, address: cfg.from },
		to: m.to,
		replyTo: m.replyTo ?? undefined,
		subject: m.subject,
		html: m.html,
		text: m.text,
	});
}

Deno.serve(async (req: Request) => {
	if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
	if (req.method !== 'POST') return json({ error: 'Methode nicht erlaubt' }, 405);

	const authHeader = req.headers.get('Authorization') ?? '';
	const token = authHeader.replace(/^Bearer\s+/i, '');
	if (!token) return json({ error: 'Nicht angemeldet.' }, 401);

	const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
	const userClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
		global: { headers: { Authorization: authHeader } },
		auth: { persistSession: false },
	});
	const {
		data: { user },
		error: userError,
	} = await userClient.auth.getUser(token);
	if (userError || !user) return json({ error: 'Sitzung ungültig. Bitte melden Sie sich erneut an.' }, 401);

	const sessionId = sessionIdFromJwt(token);
	if (!sessionId) return json({ error: 'Sitzung ungültig. Bitte melden Sie sich erneut an.' }, 401);

	// Privileged client: only used after the user has been verified above,
	// to read/write the PIN tables that clients can never access directly.
	const admin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

	let body: { action?: string; pin?: string };
	try {
		body = await req.json();
	} catch {
		return json({ error: 'Ungültige Anfrage.' }, 400);
	}

	async function loadBrand() {
		const { data: profile } = await admin.from('profiles').select('tenant_id, account_type, full_name').eq('id', user!.id).maybeSingle();
		const brandOwner = profile?.tenant_id ?? (profile?.account_type === 'geschaeft' ? user!.id : null);
		let brand = null;
		if (brandOwner) {
			const { data } = await admin
				.from('brandings')
				.select('brand_name, primary_color, accent_color, logo_url, support_email, email_sender_name, email_intro, email_footer, email_show_logo')
				.eq('user_id', brandOwner)
				.maybeSingle();
			brand = data;
		}
		return { profile, brand };
	}

	function buildMail(
		ctx: Awaited<ReturnType<typeof loadBrand>>,
		pin: string,
		isTest: boolean,
		fallbackName: string,
	): { options: Parameters<typeof renderPinEmail>[0]; senderName: string; replyTo: string | null; brandName: string } {
		const b = ctx.brand;
		const brandName = b?.brand_name ?? fallbackName;
		return {
			brandName,
			senderName: b?.email_sender_name || brandName,
			replyTo: b?.support_email ?? null,
			options: {
				brandName,
				primary: b?.primary_color ?? '#0f5c6e',
				accent: b?.accent_color ?? '#c6f24e',
				logoUrl: b?.logo_url ?? null,
				showLogo: b?.email_show_logo ?? false,
				greeting: ctx.profile?.full_name ? `Hallo ${ctx.profile.full_name},` : 'Hallo,',
				intro: b?.email_intro || DEFAULT_EMAIL_INTRO,
				pin,
				ttlMinutes: PIN_TTL_MINUTES,
				footer: b?.email_footer || DEFAULT_EMAIL_FOOTER,
				supportEmail: b?.support_email ?? null,
				isTest,
			},
		};
	}

	if (body.action === 'send') {
		const { data: existing } = await admin.from('mfa_pins').select('created_at').eq('user_id', user.id).eq('session_id', sessionId).maybeSingle();
		if (existing) {
			const elapsed = (Date.now() - new Date(existing.created_at).getTime()) / 1000;
			if (elapsed < RESEND_COOLDOWN_SECONDS) {
				const wait = Math.ceil(RESEND_COOLDOWN_SECONDS - elapsed);
				return json({ error: `Bitte warten Sie noch ${wait} Sekunden, bevor Sie einen neuen Code anfordern.`, retryAfter: wait }, 429);
			}
		}

		const cfg = smtpConfig();
		if (!cfg) return json({ error: 'Der E-Mail-Versand ist noch nicht eingerichtet. Bitte kontaktieren Sie den Support.' }, 503);

		const pin = generatePin();
		const pinHash = await sha256(`${user.id}:${sessionId}:${pin}`);
		const now = new Date();
		const { error: upsertError } = await admin.from('mfa_pins').upsert({
			user_id: user.id,
			session_id: sessionId,
			pin_hash: pinHash,
			attempts: 0,
			created_at: now.toISOString(),
			expires_at: new Date(now.getTime() + PIN_TTL_MINUTES * 60_000).toISOString(),
		});
		if (upsertError) return json({ error: 'Der Code konnte nicht erstellt werden.' }, 500);

		const mail = buildMail(await loadBrand(), pin, false, cfg.fromName);
		try {
			await sendMail(cfg, {
				to: user.email!,
				subject: `${pin} ist Ihr Anmelde-Code für ${mail.brandName}`,
				html: renderPinEmail(mail.options),
				text: renderPinText(mail.options),
				senderName: mail.senderName,
				replyTo: mail.replyTo,
			});
		} catch (err) {
			console.error('SMTP send failed', err instanceof Error ? err.message : err);
			await admin.from('mfa_pins').delete().eq('user_id', user.id).eq('session_id', sessionId);
			return json({ error: 'Die E-Mail konnte nicht gesendet werden. Bitte versuchen Sie es später erneut.' }, 502);
		}
		return json({ success: true, expiresInMinutes: PIN_TTL_MINUTES });
	}

	if (body.action === 'test') {
		// Only PIN-verified business customers can send a test mail of their own branding to themselves.
		const { data: verified } = await admin.from('mfa_verifications').select('id').eq('user_id', user.id).eq('session_id', sessionId).maybeSingle();
		if (!verified) return json({ error: 'Bitte bestätigen Sie zuerst Ihre Anmeldung mit dem E-Mail-Code.' }, 403);
		const ctx = await loadBrand();
		if (ctx.profile?.account_type !== 'geschaeft' || !ctx.brand) return json({ error: 'Testmails sind nur mit eingerichtetem Branding möglich.' }, 403);
		const last = lastTestMail.get(user.id) ?? 0;
		if (Date.now() - last < TEST_COOLDOWN_MS) return json({ error: 'Bitte warten Sie eine Minute bis zur nächsten Testmail.' }, 429);
		const cfg = smtpConfig();
		if (!cfg) return json({ error: 'Der Hostinger-Mailserver ist noch nicht eingerichtet (SMTP-Zugangsdaten fehlen).' }, 503);
		const mail = buildMail(ctx, '000000', true, cfg.fromName);
		try {
			await sendMail(cfg, {
				to: user.email!,
				subject: `[Test] Anmelde-E-Mail für ${mail.brandName}`,
				html: renderPinEmail(mail.options),
				text: renderPinText(mail.options),
				senderName: mail.senderName,
				replyTo: mail.replyTo,
			});
		} catch (err) {
			console.error('SMTP test failed', err instanceof Error ? err.message : err);
			return json({ error: 'Testmail fehlgeschlagen. Bitte prüfen Sie die SMTP-Zugangsdaten.' }, 502);
		}
		lastTestMail.set(user.id, Date.now());
		return json({ success: true });
	}

	if (body.action === 'verify') {
		const pin = String(body.pin ?? '');
		if (!/^\d{6}$/.test(pin)) return json({ error: 'Bitte geben Sie den 6-stelligen Code ein.' }, 400);

		const { data: row } = await admin.from('mfa_pins').select('pin_hash, attempts, expires_at').eq('user_id', user.id).eq('session_id', sessionId).maybeSingle();
		if (!row) return json({ error: 'Kein gültiger Code vorhanden. Bitte fordern Sie einen neuen Code an.' }, 400);

		if (new Date(row.expires_at).getTime() < Date.now()) {
			await admin.from('mfa_pins').delete().eq('user_id', user.id).eq('session_id', sessionId);
			return json({ error: 'Der Code ist abgelaufen. Bitte fordern Sie einen neuen Code an.' }, 400);
		}
		if (row.attempts >= MAX_ATTEMPTS) {
			await admin.from('mfa_pins').delete().eq('user_id', user.id).eq('session_id', sessionId);
			return json({ error: 'Zu viele Fehlversuche. Bitte fordern Sie einen neuen Code an.' }, 429);
		}

		const hash = await sha256(`${user.id}:${sessionId}:${pin}`);
		if (!safeEqual(hash, row.pin_hash)) {
			const attempts = row.attempts + 1;
			await admin.from('mfa_pins').update({ attempts }).eq('user_id', user.id).eq('session_id', sessionId);
			const left = MAX_ATTEMPTS - attempts;
			return json(
				{ error: left > 0 ? `Falscher Code. Noch ${left} ${left === 1 ? 'Versuch' : 'Versuche'}.` : 'Zu viele Fehlversuche. Bitte fordern Sie einen neuen Code an.' },
				400,
			);
		}

		await admin.from('mfa_pins').delete().eq('user_id', user.id).eq('session_id', sessionId);
		const { error: verifyError } = await admin.from('mfa_verifications').upsert(
			{
				user_id: user.id,
				session_id: sessionId,
				verified_at: new Date().toISOString(),
				user_agent: (req.headers.get('user-agent') ?? '').slice(0, 300) || null,
			},
			{ onConflict: 'user_id,session_id' },
		);
		if (verifyError) return json({ error: 'Die Bestätigung konnte nicht gespeichert werden.' }, 500);
		return json({ success: true });
	}

	return json({ error: 'Unbekannte Aktion.' }, 400);
});
