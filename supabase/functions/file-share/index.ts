import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
	'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}

const TOKEN_RE = /^[A-Za-z0-9_-]{32,64}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_EXPIRY_DAYS = [1, 7, 30, 90];
const PBKDF2_ITERATIONS = 100_000;
const LINK_TTL_SECONDS = 600;
const MAX_PASSWORD_FAILS = 10;
const FAIL_WINDOW_MS = 15 * 60_000;
const failedAttempts = new Map<string, { count: number; since: number }>();
const enc = new TextEncoder();

function b64url(bytes: Uint8Array): string {
	let s = '';
	for (const b of bytes) s += String.fromCharCode(b);
	return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(s: string): Uint8Array {
	const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
	return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function pbkdf2(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
	const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
	const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
	return new Uint8Array(bits);
}

async function hashPassword(password: string): Promise<string> {
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const hash = await pbkdf2(password, salt, PBKDF2_ITERATIONS);
	return `pbkdf2$${PBKDF2_ITERATIONS}$${b64url(salt)}$${b64url(hash)}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const [scheme, iter, salt, hash] = stored.split('$');
	if (scheme !== 'pbkdf2' || !iter || !salt || !hash) return false;
	const actual = await pbkdf2(password, fromB64url(salt), Number(iter));
	const expected = fromB64url(hash);
	if (actual.length !== expected.length) return false;
	let diff = 0;
	for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i];
	return diff === 0;
}

function isPreviewable(mime: string | null): boolean {
	const m = (mime ?? '').toLowerCase();
	return m.startsWith('image/') || m.startsWith('audio/') || m === 'application/pdf' || m === 'text/plain';
}

async function handleCreate(req: Request, body: Record<string, unknown>) {
	const authHeader = req.headers.get('Authorization') ?? '';
	const token = authHeader.replace(/^Bearer\s+/i, '');
	if (!token) return json({ error: 'Nicht angemeldet.' }, 401);

	const userClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
		global: { headers: { Authorization: authHeader } },
		auth: { persistSession: false },
	});
	const {
		data: { user },
		error: userError,
	} = await userClient.auth.getUser(token);
	if (userError || !user) return json({ error: 'Bitte melden Sie sich an, um Dateien zu teilen.' }, 401);

	const fileId = typeof body.fileId === 'string' ? body.fileId : '';
	if (!UUID_RE.test(fileId)) return json({ error: 'Ungültige Datei.' }, 400);

	const password = typeof body.password === 'string' ? body.password : '';
	if (password && (password.length < 4 || password.length > 128)) return json({ error: 'Das Passwort muss 4 bis 128 Zeichen lang sein.' }, 400);

	const expiresInDays = body.expiresInDays === null || body.expiresInDays === undefined ? null : Number(body.expiresInDays);
	if (expiresInDays !== null && !ALLOWED_EXPIRY_DAYS.includes(expiresInDays)) return json({ error: 'Ungültige Gültigkeitsdauer.' }, 400);
	const allowDownload = body.allowDownload !== false;

	// RLS ensures the file belongs to the user and the session is PIN-verified
	const { data: file } = await userClient.from('files').select('id').eq('id', fileId).eq('user_id', user.id).maybeSingle();
	if (!file) return json({ error: 'Datei nicht gefunden oder Anmeldung nicht bestätigt.' }, 404);

	const shareToken = b64url(crypto.getRandomValues(new Uint8Array(24)));
	const { data: share, error: insertError } = await userClient
		.from('file_shares')
		.insert({
			user_id: user.id,
			file_id: fileId,
			token: shareToken,
			password_hash: password ? await hashPassword(password) : null,
			allow_download: allowDownload,
			expires_at: expiresInDays ? new Date(Date.now() + expiresInDays * 86_400_000).toISOString() : null,
		})
		.select('id, token, allow_download, expires_at, view_count, created_at')
		.single();
	if (insertError || !share) return json({ error: 'Freigabe konnte nicht erstellt werden.' }, 500);

	return json({ success: true, share: { ...share, has_password: !!password } });
}

async function handleResolve(body: Record<string, unknown>) {
	const token = typeof body.token === 'string' ? body.token : '';
	if (!TOKEN_RE.test(token)) return json({ error: 'Dieser Link ist ungültig oder abgelaufen.' }, 404);

	// Public access: privileged client, strictly limited to the share matching this unguessable token
	const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
	const { data: share } = await admin
		.from('file_shares')
		.select('id, file_id, password_hash, allow_download, expires_at, view_count')
		.eq('token', token)
		.maybeSingle();
	if (!share || (share.expires_at && new Date(share.expires_at).getTime() < Date.now())) {
		return json({ error: 'Dieser Link ist ungültig oder abgelaufen.' }, 404);
	}

	if (share.password_hash) {
		const password = typeof body.password === 'string' ? body.password : '';
		if (!password) return json({ error: 'Diese Datei ist passwortgeschützt.', passwordRequired: true }, 401);
		const fails = failedAttempts.get(token);
		if (fails && Date.now() - fails.since < FAIL_WINDOW_MS && fails.count >= MAX_PASSWORD_FAILS) {
			return json({ error: 'Zu viele Fehlversuche. Bitte versuchen Sie es in 15 Minuten erneut.', passwordRequired: true }, 429);
		}
		if (!(await verifyPassword(password, share.password_hash))) {
			const current = fails && Date.now() - fails.since < FAIL_WINDOW_MS ? fails : { count: 0, since: Date.now() };
			failedAttempts.set(token, { ...current, count: current.count + 1 });
			return json({ error: 'Das Passwort ist falsch.', passwordRequired: true }, 403);
		}
		failedAttempts.delete(token);
	}

	const { data: file } = await admin
		.from('files')
		.select('name, size_bytes, mime_type, storage_path, created_at')
		.eq('id', share.file_id)
		.maybeSingle();
	if (!file) return json({ error: 'Diese Datei existiert nicht mehr.' }, 404);

	const bucket = admin.storage.from('cloud-files');
	const viewUrl = isPreviewable(file.mime_type) ? (await bucket.createSignedUrl(file.storage_path, LINK_TTL_SECONDS)).data?.signedUrl ?? null : null;
	const downloadUrl = share.allow_download
		? (await bucket.createSignedUrl(file.storage_path, LINK_TTL_SECONDS, { download: file.name })).data?.signedUrl ?? null
		: null;

	await admin
		.from('file_shares')
		.update({ view_count: share.view_count + 1, last_accessed_at: new Date().toISOString() })
		.eq('id', share.id);

	return json({
		success: true,
		file: {
			name: file.name,
			size_bytes: file.size_bytes,
			mime_type: file.mime_type,
			created_at: file.created_at,
			expires_at: share.expires_at,
			allow_download: share.allow_download,
			viewUrl,
			downloadUrl,
		},
	});
}

Deno.serve(async (req: Request) => {
	if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
	if (req.method !== 'POST') return json({ error: 'Methode nicht erlaubt' }, 405);

	let body: Record<string, unknown>;
	try {
		body = await req.json();
	} catch {
		return json({ error: 'Ungültige Anfrage.' }, 400);
	}

	try {
		if (body.action === 'create') return await handleCreate(req, body);
		if (body.action === 'resolve') return await handleResolve(body);
		return json({ error: 'Unbekannte Aktion.' }, 400);
	} catch {
		return json({ error: 'Es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.' }, 500);
	}
});
