import type { Tables } from '@/integrations/supabase/helpers';

export type FileCategory = 'dokumente' | 'bilder' | 'musik' | 'videos' | 'archive' | 'sonstige';

export const CATEGORY_ORDER: FileCategory[] = ['dokumente', 'bilder', 'musik', 'videos', 'archive', 'sonstige'];

export const CATEGORY_LABELS: Record<FileCategory, string> = {
	dokumente: 'Dokumente',
	bilder: 'Bilder',
	musik: 'Musik',
	videos: 'Videos',
	archive: 'Archive',
	sonstige: 'Sonstige',
};

export function categoryOf(mime: string | null): FileCategory {
	const m = (mime ?? '').toLowerCase();
	if (m.startsWith('image/')) return 'bilder';
	if (m.startsWith('audio/')) return 'musik';
	if (m.startsWith('video/')) return 'videos';
	if (m.includes('zip') || m.includes('compressed')) return 'archive';
	if (
		m.startsWith('text/') ||
		['pdf', 'word', 'excel', 'sheet', 'presentation', 'powerpoint', 'opendocument', 'rtf', 'json'].some((k) => m.includes(k))
	)
		return 'dokumente';
	return 'sonstige';
}

export function isAudioFile(file: Tables<'files'>): boolean {
	return (file.mime_type ?? '').startsWith('audio/');
}
