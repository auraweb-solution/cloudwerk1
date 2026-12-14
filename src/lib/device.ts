export function describeDevice(ua: string | null): string {
	if (!ua) return 'Unbekanntes Gerät';
	let browser = 'Browser';
	if (/Edg\//.test(ua)) browser = 'Edge';
	else if (/OPR\//.test(ua)) browser = 'Opera';
	else if (/Firefox\//.test(ua)) browser = 'Firefox';
	else if (/Chrome\//.test(ua)) browser = 'Chrome';
	else if (/Safari\//.test(ua)) browser = 'Safari';
	let os = '';
	if (/iPhone|iPad/.test(ua)) os = 'iOS';
	else if (/Android/.test(ua)) os = 'Android';
	else if (/Windows/.test(ua)) os = 'Windows';
	else if (/Mac OS X/.test(ua)) os = 'macOS';
	else if (/Linux/.test(ua)) os = 'Linux';
	return os ? `${browser} · ${os}` : browser;
}
