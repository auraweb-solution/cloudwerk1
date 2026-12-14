/**
 * Image content check that runs entirely in the user's browser.
 * The detection model is bundled with the app — no image ever leaves the device.
 */
import { load, type NSFWJS } from 'nsfwjs/core';
import { MobileNetV2Model } from 'nsfwjs/models/mobilenet_v2';

export type ModerationResult = { ok: true } | { ok: false; reason: string };

let modelPromise: Promise<NSFWJS> | null = null;

function getModel() {
	if (!modelPromise) {
		modelPromise = load('MobileNetV2', { modelDefinitions: [MobileNetV2Model] }).catch((err) => {
			modelPromise = null;
			throw err;
		});
	}
	return modelPromise;
}

/** Start loading the model early (e.g. when the files tab opens). */
export function preloadImageModeration() {
	void getModel().catch(() => undefined);
}

function loadImage(file: Blob): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => {
			URL.revokeObjectURL(url);
			resolve(img);
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error('decode'));
		};
		img.src = url;
	});
}

/** Thresholds: block likely pornographic or explicit content. */
const LIMITS: Record<string, number> = { Porn: 0.5, Hentai: 0.5, Sexy: 0.8 };

export async function checkImageContent(file: Blob): Promise<ModerationResult> {
	let img: HTMLImageElement;
	try {
		img = await loadImage(file);
	} catch {
		return { ok: false, reason: 'Das Bild konnte nicht geprüft werden und wurde deshalb gesperrt.' };
	}
	let model: NSFWJS;
	try {
		model = await getModel();
	} catch {
		return { ok: false, reason: 'Die Bildprüfung ist gerade nicht verfügbar. Bitte versuchen Sie es erneut.' };
	}
	const predictions = await model.classify(img);
	const hit = predictions.find((p) => LIMITS[p.className] !== undefined && p.probability >= LIMITS[p.className]);
	if (hit) return { ok: false, reason: 'Das Bild enthält vermutlich unerlaubte Inhalte (Nacktheit/Pornografie).' };
	return { ok: true };
}
