import { supabase } from '@/integrations/supabase/client';

export const EXPIRY_OPTIONS: { value: string; label: string }[] = [
	{ value: '1', label: '1 Tag' },
	{ value: '7', label: '7 Tage' },
	{ value: '30', label: '30 Tage' },
	{ value: '90', label: '90 Tage' },
	{ value: 'never', label: 'Unbegrenzt' },
];

export interface SharedFile {
	name: string;
	size_bytes: number;
	mime_type: string | null;
	created_at: string;
	expires_at: string | null;
	allow_download: boolean;
	viewUrl: string | null;
	downloadUrl: string | null;
}

export class ShareError extends Error {
	passwordRequired: boolean;
	constructor(message: string, passwordRequired = false) {
		super(message);
		this.passwordRequired = passwordRequired;
	}
}

async function callShareFunction<T>(body: Record<string, unknown>): Promise<T> {
	if (!supabase) throw new ShareError('Cloud Backend ist nicht verfügbar.');
	const { data, error } = await supabase.functions.invoke('file-share', { body });
	if (error) {
		let message = 'Es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.';
		let passwordRequired = false;
		try {
			const ctx = (error as { context?: Response }).context;
			if (ctx && typeof ctx.json === 'function') {
				const parsed = (await ctx.json()) as { error?: string; passwordRequired?: boolean };
				if (parsed?.error) message = parsed.error;
				passwordRequired = !!parsed?.passwordRequired;
			}
		} catch {
			// ignore parse errors
		}
		throw new ShareError(message, passwordRequired);
	}
	return data as T;
}

export function shareUrl(token: string) {
	return `${window.location.origin}/s/${token}`;
}

export function createShare(input: { fileId: string; password?: string; expiresInDays: number | null; allowDownload: boolean }) {
	return callShareFunction<{ success: boolean }>({ action: 'create', ...input });
}

export async function resolveShare(token: string, password?: string) {
	const res = await callShareFunction<{ file: SharedFile }>({ action: 'resolve', token, password });
	return res.file;
}

export function isExpired(expiresAt: string | null) {
	return !!expiresAt && new Date(expiresAt).getTime() < Date.now();
}
