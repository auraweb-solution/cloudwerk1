export const CONSENT_KEY = 'ww-cookie-consent-v1';
export const OPEN_CONSENT_EVENT = 'ww-open-cookie-settings';

export interface ConsentPrefs {
	statistics: boolean;
	marketing: boolean;
}

export function openCookieSettings() {
	window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}
