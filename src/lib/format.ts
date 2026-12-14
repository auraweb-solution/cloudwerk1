export function formatBytes(bytes: number): string {
	if (!bytes) return '0 B';
	const units = ['B', 'KB', 'MB', 'GB', 'TB'];
	const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
	const value = bytes / Math.pow(1024, i);
	return `${value.toLocaleString('de-DE', { maximumFractionDigits: i === 0 ? 0 : 1 })} ${units[i]}`;
}

export function formatDate(iso: string): string {
	return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function translateAuthError(message: string): string {
	const m = message.toLowerCase();
	if (m.includes('invalid login credentials')) return 'E-Mail-Adresse oder Passwort ist falsch.';
	if (m.includes('email not confirmed')) return 'Bitte bestätigen Sie zuerst Ihre E-Mail-Adresse über den Link in Ihrem Postfach.';
	if (m.includes('already registered')) return 'Für diese E-Mail-Adresse existiert bereits ein Konto.';
	if (m.includes('password should be')) return 'Das Passwort ist zu schwach. Bitte wählen Sie mindestens 10 Zeichen.';
	if (m.includes('rate limit')) return 'Zu viele Versuche. Bitte warten Sie einen Moment.';
	return message;
}
