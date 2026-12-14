import type { SupabaseClient } from '@supabase/supabase-js';
import type { Tables } from '@/integrations/supabase/helpers';
import { validateUpload } from '@/lib/upload-security';

type FileRow = Tables<'files'>;

export type UploadResult =
	| { ok: true; row: FileRow }
	| { ok: false; reason: string; blocked?: boolean };

/** Validates, checks and stores one file – same rules as the normal file upload. */
export async function uploadSingleFile(client: SupabaseClient, userId: string, file: File): Promise<UploadResult> {
	const log = (event_type: 'upload' | 'blocked', mime: string | null, reason: string | null = null) =>
		void client.from('file_events').insert({
			user_id: userId,
			event_type,
			file_name: file.name.slice(0, 300),
			size_bytes: file.size,
			mime_type: mime,
			reason,
		});

	const check = await validateUpload(file);
	if (!check.ok) {
		const reason = (check as { reason: string }).reason;
		log('blocked', file.type || null, reason);
		return { ok: false, reason, blocked: true };
	}
	const mime = check.mime;
	const safeName = file.name.replace(/[^\w.-]+/g, '_').slice(-120);
	const path = `${userId}/${crypto.randomUUID()}-${safeName}`;

	const { data: row, error: insertError } = await client
		.from('files')
		.insert({ user_id: userId, name: file.name, storage_path: path, size_bytes: file.size, mime_type: mime })
		.select()
		.single();
	if (insertError || !row) {
		const msg = insertError?.message ?? '';
		if (msg.includes('Upload blockiert')) {
			const reason = msg.replace('Upload blockiert: ', '');
			log('blocked', mime, reason);
			return { ok: false, reason, blocked: true };
		}
		return { ok: false, reason: msg.includes('Speicherkontingent') ? 'Ihr Speicherkontingent ist erschöpft.' : 'Konnte nicht gespeichert werden.' };
	}
	const { error: uploadError } = await client.storage.from('cloud-files').upload(path, file, { contentType: mime });
	if (uploadError) {
		await client.from('files').delete().eq('id', row.id).eq('user_id', userId);
		return { ok: false, reason: 'Übertragung fehlgeschlagen. Bitte erneut versuchen.' };
	}
	log('upload', mime);
	return { ok: true, row: row as FileRow };
}
