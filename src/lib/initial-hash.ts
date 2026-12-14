/**
 * Captures the URL hash on first load, before the auth client consumes it.
 * Needed for password-recovery and expired-link detection.
 */
export const INITIAL_URL_HASH: string = typeof window !== 'undefined' ? window.location.hash : '';
