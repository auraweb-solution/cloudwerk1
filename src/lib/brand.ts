import type { Tables } from '@/integrations/supabase/helpers';

export interface BrandLook {
	name: string;
	logoUrl: string | null;
	primary: string;
	accent: string;
	welcome: string | null;
	supportEmail: string | null;
}

export const DEFAULT_BRAND: BrandLook = {
	name: 'Cloudwerk365',
	logoUrl: null,
	primary: '#0f5c6e',
	accent: '#c6f24e',
	welcome: null,
	supportEmail: 'support@cloudwerk365.de',
};

export function brandFromRow(row: Tables<'brandings'> | null | undefined): BrandLook {
	if (!row) return DEFAULT_BRAND;
	return {
		name: row.brand_name,
		logoUrl: row.logo_url,
		primary: row.primary_color,
		accent: row.accent_color,
		welcome: row.welcome_text,
		supportEmail: row.support_email,
	};
}

/** Returns a readable text color (dark or white) for a given background hex color. */
export function readableText(hex: string): string {
	const h = hex.replace('#', '');
	if (h.length !== 6) return '#ffffff';
	const r = parseInt(h.slice(0, 2), 16) / 255;
	const g = parseInt(h.slice(2, 4), 16) / 255;
	const b = parseInt(h.slice(4, 6), 16) / 255;
	const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
	const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
	return lum > 0.45 ? '#07131a' : '#ffffff';
}
