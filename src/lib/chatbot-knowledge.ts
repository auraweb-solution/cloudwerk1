export interface BotLink {
	label: string;
	href: string;
}

interface Intent {
	id: string;
	keywords: string[];
	answer: string;
	links?: BotLink[];
}

export const BOT_SUGGESTIONS = ['Was kostet Cloudwerk365?', 'Wo stehen die Server?', 'Was ist White-Label?', 'Wie funktioniert der PIN-Login?'];

const INTENTS: Intent[] = [
	{
		id: 'greeting',
		keywords: ['hallo', 'hi', 'hey', 'guten tag', 'moin', 'servus', 'guten morgen'],
		answer: 'Hallo! Schön, dass Sie da sind. Wobei kann ich helfen – Preise, Datenschutz, White-Label oder Anmeldung?',
	},
	{
		id: 'pricing',
		keywords: ['preis', 'kosten', 'kostet', 'tarif', 'abo', 'plan', 'euro', 'guenstig', 'bezahlen', 'gratis', 'kostenlos'],
		answer: 'Für Privatkunden gibt es „Start“ (kostenlos, 10 GB), „Plus“ (3,99 €/Monat, 500 GB) und „Familie“ (8,99 €/Monat, 2 TB). Geschäftskunden wählen zwischen „Team“ (6,90 €/Nutzer), „White-Label“ (14,90 €/Nutzer) und „Enterprise“ auf Anfrage. Bei jährlicher Zahlung sparen Sie 20 %.',
		links: [{ label: 'Alle Preise ansehen', href: '/#preise' }],
	},
	{
		id: 'location',
		keywords: ['server', 'standort', 'deutschland', 'rechenzentrum', 'wo liegen', 'wo werden', 'gespeichert', 'usa', 'ausland'],
		answer: 'Ihre Daten liegen ausschließlich in Rechenzentren in Deutschland bzw. der EU. Es findet keine Übermittlung in Drittländer statt.',
	},
	{
		id: 'gdpr',
		keywords: ['dsgvo', 'datenschutz', 'gdpr', 'privacy', 'personenbezogen', 'tdddg'],
		answer: 'Cloudwerk365 ist nach DSGVO ausgerichtet: Serverstandort Deutschland, verschlüsselte Übertragung, Zwei-Faktor-Login, Datenexport per Klick und ein AV-Vertrag für Geschäftskunden.',
		links: [{ label: 'Datenschutzerklärung', href: '/datenschutz' }],
	},
	{
		id: 'avv',
		keywords: ['avv', 'auftragsverarbeitung', 'av vertrag', 'art 28', 'adv'],
		answer: 'Geschäftskunden erhalten einen Auftragsverarbeitungsvertrag nach Art. 28 DSGVO ohne Aufpreis. Schreiben Sie uns einfach an vertrieb@cloudwerk365.de.',
	},
	{
		id: 'whitelabel',
		keywords: ['white', 'label', 'whitelabel', 'marke', 'branding', 'logo', 'eigene farben', 'reseller', 'kundenportal', 'portal'],
		answer: 'Mit White-Label bieten Sie Cloudwerk365 unter Ihrer eigenen Marke an: eigenes Logo, eigene Farben, eigener Begrüßungstext und ein Kundenportal unter Ihrer eigenen Adresse. Ihre Kunden sehen nur Ihre Marke – auch in den E-Mails mit dem Anmelde-Code.',
		links: [{ label: 'Geschäftskonto erstellen', href: '/registrieren?typ=geschaeft' }],
	},
	{
		id: 'twofactor',
		keywords: ['pin', '2fa', 'zwei faktor', 'zweifaktor', 'code', 'sicherheitscode', 'authentifizierung', 'anmelde code'],
		answer: 'Nach Eingabe Ihres Passworts senden wir Ihnen einen 6-stelligen PIN per E-Mail. Der Code ist 10 Minuten gültig und nach 5 Fehlversuchen gesperrt. Erst danach haben Sie Zugriff auf Ihre Dateien.',
	},
	{
		id: 'nopin',
		keywords: ['keinen code', 'kein code', 'nicht angekommen', 'keine email', 'keine e mail', 'spam'],
		answer: 'Bitte prüfen Sie Ihren Spam-Ordner. Nach 60 Sekunden können Sie auf der Code-Seite einen neuen PIN anfordern. Hilft das nicht, schreiben Sie an support@cloudwerk365.de.',
	},
	{
		id: 'security',
		keywords: ['sicher', 'verschluessel', 'encryption', 'hack', 'schutz', 'tls'],
		answer: 'Alle Verbindungen sind TLS-verschlüsselt, Dateien werden verschlüsselt gespeichert und der Zugriff ist durch Passwort plus E-Mail-PIN geschützt. Nur Sie selbst haben Zugriff auf Ihre Dateien.',
	},
	{
		id: 'cancel',
		keywords: ['kuendig', 'kuendigen', 'vertrag beenden', 'laufzeit', 'abbestellen'],
		answer: 'Monatstarife sind monatlich kündbar, Jahrestarife zum Laufzeitende. Vorher können Sie alle Daten exportieren.',
		links: [{ label: 'AGB lesen', href: '/agb' }],
	},
	{
		id: 'register',
		keywords: ['registrieren', 'anmelden', 'konto', 'account', 'starten', 'loslegen', 'login', 'einloggen'],
		answer: 'Sie können in unter einer Minute ein kostenloses Konto erstellen – als Privat- oder Geschäftskunde.',
		links: [
			{ label: 'Konto erstellen', href: '/registrieren' },
			{ label: 'Anmelden', href: '/login' },
		],
	},
	{
		id: 'storage',
		keywords: ['speicher', 'gb', 'tb', 'platz', 'groesse', 'upload', 'hochladen', 'datei'],
		answer: 'Je nach Tarif erhalten Sie 10 GB bis 2 TB pro Nutzer. Einzelne Dateien können bis zu 50 MB groß sein. Ihren Verbrauch sehen Sie jederzeit im Dashboard.',
	},
	{
		id: 'delete',
		keywords: ['loeschen', 'export', 'auskunft', 'daten herunterladen'],
		answer: 'Im Dashboard unter „Konto“ können Sie alle Daten als Datei exportieren. Eine Löschung Ihres Kontos beantragen Sie formlos über datenschutz@cloudwerk365.de.',
	},
	{
		id: 'contact',
		keywords: ['kontakt', 'support', 'hilfe', 'mensch', 'mitarbeiter', 'telefon', 'email', 'e mail', 'anrufen'],
		answer: 'Unser Support-Team erreichen Sie unter support@cloudwerk365.de – werktags antworten wir in der Regel innerhalb von 24 Stunden.',
	},
	{
		id: 'thanks',
		keywords: ['danke', 'vielen dank', 'super', 'perfekt', 'top'],
		answer: 'Gern geschehen! Wenn noch etwas offen ist, fragen Sie einfach.',
	},
];

function normalize(text: string): string {
	return text
		.toLowerCase()
		.replace(/ä/g, 'ae')
		.replace(/ö/g, 'oe')
		.replace(/ü/g, 'ue')
		.replace(/ß/g, 'ss')
		.replace(/[^a-z0-9 ]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

export function answerQuestion(question: string): { text: string; links?: BotLink[] } {
	const q = ` ${normalize(question)} `;
	let best: Intent | null = null;
	let bestScore = 0;
	for (const intent of INTENTS) {
		let score = 0;
		for (const kw of intent.keywords) {
			if (q.includes(normalize(kw))) score += kw.length > 3 ? 2 : 1;
		}
		if (score > bestScore) {
			bestScore = score;
			best = intent;
		}
	}
	if (!best) {
		return {
			text: 'Das kann ich leider noch nicht beantworten. Fragen Sie mich gern zu Preisen, Datenschutz, Serverstandort, White-Label oder dem PIN-Login – oder schreiben Sie an support@cloudwerk365.de.',
		};
	}
	return { text: best.answer, links: best.links };
}
