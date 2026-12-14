/**
 * Client-side upload protection. Mirrors the server rules (database trigger + storage limits)
 * and additionally inspects the first bytes of each file to detect disguised programs.
 */

import { checkImageContent } from './image-moderation';

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

type Sig = (b: Uint8Array) => boolean;

const ascii = (s: string) => Array.from(s).map((c) => c.charCodeAt(0));
const at = (b: Uint8Array, bytes: number[], offset = 0) => bytes.every((x, i) => b[offset + i] === x);

const ZIP: Sig = (b) => at(b, [0x50, 0x4b, 0x03, 0x04]) || at(b, [0x50, 0x4b, 0x05, 0x06]);
const OLE: Sig = (b) => at(b, [0xd0, 0xcf, 0x11, 0xe0]);
const FTYP: Sig = (b) => at(b, ascii('ftyp'), 4);
const RIFF: Sig = (b) => at(b, ascii('RIFF'));
const MP3: Sig = (b) => at(b, ascii('ID3')) || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0);

interface Rule {
	mime: string;
	sig?: Sig;
	text?: boolean;
}

const ALLOWED: Record<string, Rule> = {
	pdf: { mime: 'application/pdf', sig: (b) => at(b, ascii('%PDF')) },
	txt: { mime: 'text/plain', text: true },
	csv: { mime: 'text/csv', text: true },
	md: { mime: 'text/markdown', text: true },
	json: { mime: 'application/json', text: true },
	rtf: { mime: 'application/rtf', sig: (b) => at(b, ascii('{\\rtf')) },
	doc: { mime: 'application/msword', sig: OLE },
	docx: { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', sig: ZIP },
	xls: { mime: 'application/vnd.ms-excel', sig: OLE },
	xlsx: { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', sig: ZIP },
	ppt: { mime: 'application/vnd.ms-powerpoint', sig: OLE },
	pptx: { mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', sig: ZIP },
	odt: { mime: 'application/vnd.oasis.opendocument.text', sig: ZIP },
	ods: { mime: 'application/vnd.oasis.opendocument.spreadsheet', sig: ZIP },
	odp: { mime: 'application/vnd.oasis.opendocument.presentation', sig: ZIP },
	png: { mime: 'image/png', sig: (b) => at(b, [0x89, 0x50, 0x4e, 0x47]) },
	jpg: { mime: 'image/jpeg', sig: (b) => at(b, [0xff, 0xd8, 0xff]) },
	jpeg: { mime: 'image/jpeg', sig: (b) => at(b, [0xff, 0xd8, 0xff]) },
	gif: { mime: 'image/gif', sig: (b) => at(b, ascii('GIF8')) },
	webp: { mime: 'image/webp', sig: (b) => RIFF(b) && at(b, ascii('WEBP'), 8) },
	mp3: { mime: 'audio/mpeg', sig: MP3 },
	m4a: { mime: 'audio/mp4', sig: FTYP },
	aac: { mime: 'audio/aac', sig: (b) => at(b, ascii('ID3')) || (b[0] === 0xff && (b[1] & 0xf6) === 0xf0) },
	wav: { mime: 'audio/wav', sig: (b) => RIFF(b) && at(b, ascii('WAVE'), 8) },
	ogg: { mime: 'audio/ogg', sig: (b) => at(b, ascii('OggS')) },
	flac: { mime: 'audio/flac', sig: (b) => at(b, ascii('fLaC')) || at(b, ascii('ID3')) },
	zip: { mime: 'application/zip', sig: ZIP },
	'7z': { mime: 'application/x-7z-compressed', sig: (b) => at(b, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c]) },
};

const BLOCKED_EXT = new Set([
	'exe', 'msi', 'bat', 'cmd', 'com', 'scr', 'pif', 'ps1', 'vbs', 'vbe', 'js', 'jse', 'wsf', 'wsh', 'hta', 'jar',
	'sh', 'bash', 'apk', 'dll', 'sys', 'app', 'dmg', 'pkg', 'lnk', 'reg', 'cpl', 'iso', 'img', 'html', 'htm', 'svg',
	'xhtml', 'php', 'py', 'pl', 'rb',
	...['mp4', 'mov', 'webm', 'avi', 'mkv', 'wmv', 'flv', 'm4v', 'mpg', 'mpeg', '3gp'],
	'heic', 'heif', 'avif',
]);

const VIDEO_EXT = new Set(['mp4', 'mov', 'webm', 'avi', 'mkv', 'wmv', 'flv', 'm4v', 'mpg', 'mpeg', '3gp']);
const UNCHECKABLE_IMAGE_EXT = new Set(['heic', 'heif', 'avif']);

function isExecutable(b: Uint8Array): boolean {
	return (
		at(b, ascii('MZ')) || // Windows programs
		at(b, [0x7f, 0x45, 0x4c, 0x46]) || // Linux programs
		at(b, [0xfe, 0xed, 0xfa, 0xce]) ||
		at(b, [0xfe, 0xed, 0xfa, 0xcf]) ||
		at(b, [0xce, 0xfa, 0xed, 0xfe]) ||
		at(b, [0xcf, 0xfa, 0xed, 0xfe]) || // macOS programs
		at(b, ascii('#!')) // scripts
	);
}

function hasControlChars(name: string): boolean {
	for (let i = 0; i < name.length; i++) {
		if (name.charCodeAt(i) < 32) return true;
	}
	return false;
}

export const ACCEPT_ATTRIBUTE = Object.keys(ALLOWED)
	.map((e) => `.${e}`)
	.join(',');

export type UploadCheck = { ok: true; mime: string } | { ok: false; reason: string };

export async function validateUpload(file: File): Promise<UploadCheck> {
	const name = file.name;
	if (name.length > 200) return { ok: false, reason: 'Der Dateiname ist zu lang (max. 200 Zeichen).' };
	if (hasControlChars(name)) return { ok: false, reason: 'Der Dateiname enthält unzulässige Zeichen.' };
	if (file.size === 0) return { ok: false, reason: 'Die Datei ist leer.' };
	if (file.size > MAX_UPLOAD_BYTES) return { ok: false, reason: 'Die Datei ist größer als 50 MB.' };

	const parts = name.toLowerCase().split('.');
	if (parts.length < 2) return { ok: false, reason: 'Dateien ohne Endung sind nicht erlaubt.' };
	const ext = parts[parts.length - 1];
	if (parts.slice(1, -1).some((p) => BLOCKED_EXT.has(p))) return { ok: false, reason: 'Verdächtige doppelte Dateiendung erkannt.' };
	if (VIDEO_EXT.has(ext) || file.type.startsWith('video/')) return { ok: false, reason: 'Videos dürfen nicht hochgeladen werden.' };
	if (UNCHECKABLE_IMAGE_EXT.has(ext)) return { ok: false, reason: `.${ext}-Bilder können nicht geprüft werden. Bitte als JPG oder PNG speichern.` };
	if (BLOCKED_EXT.has(ext)) return { ok: false, reason: `Dateityp .${ext} ist aus Sicherheitsgründen gesperrt.` };
	const rule = ALLOWED[ext];
	if (!rule) return { ok: false, reason: `Dateityp .${ext} wird nicht unterstützt.` };

	const head = new Uint8Array(await file.slice(0, 512).arrayBuffer());
	if (isExecutable(head)) return { ok: false, reason: 'Die Datei enthält ausführbaren Programmcode.' };
	if (rule.sig && !rule.sig(head)) return { ok: false, reason: `Der Dateiinhalt passt nicht zur Endung .${ext}.` };
	if (rule.text && head.includes(0)) return { ok: false, reason: 'Die Textdatei enthält unerwartete Binärdaten.' };

	if (rule.mime.startsWith('image/')) {
		const moderation = await checkImageContent(file);
		if (!moderation.ok) return { ok: false, reason: (moderation as { reason: string }).reason };
	}

	return { ok: true, mime: rule.mime };
}
