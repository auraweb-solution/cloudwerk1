/** Reads the login session id from a JWT access token (used for the email PIN check). */
export function getSessionIdFromToken(token?: string | null): string | null {
	if (!token) return null;
	try {
		const part = token.split('.')[1];
		const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
		const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
		const payload = JSON.parse(atob(padded)) as { session_id?: string };
		return payload.session_id ?? null;
	} catch {
		return null;
	}
}
