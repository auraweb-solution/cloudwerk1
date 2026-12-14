export interface FaqItem {
	q: string;
	a: string;
}

export const FAQ_ITEMS: FaqItem[] = [
	{
		q: 'Wo werden meine Daten gespeichert?',
		a: 'Ausschließlich in Rechenzentren innerhalb Deutschlands bzw. der EU. Ihre Daten verlassen den Geltungsbereich der DSGVO nicht.',
	},
	{
		q: 'Wie funktioniert die Zwei-Faktor-Anmeldung?',
		a: 'Nach der Eingabe Ihres Passworts senden wir Ihnen einen 6-stelligen PIN-Code per E-Mail. Erst nach Eingabe dieses Codes erhalten Sie Zugriff auf Ihre Dateien. Der Code ist 10 Minuten gültig und nach 5 Fehlversuchen gesperrt.',
	},
	{
		q: 'Was bedeutet White-Label?',
		a: 'Als Geschäftskunde können Sie Cloudwerk365 unter Ihrer eigenen Marke anbieten: mit Ihrem Logo, Ihren Farben und einem eigenen Kundenportal. Ihre Kunden sehen nur Ihre Marke.',
	},
	{
		q: 'Erhalte ich einen Auftragsverarbeitungsvertrag (AVV)?',
		a: 'Ja. Für alle Geschäftskunden stellen wir einen AV-Vertrag nach Art. 28 DSGVO bereit – ohne Aufpreis.',
	},
	{
		q: 'Kann ich jederzeit kündigen?',
		a: 'Ja. Monatliche Tarife sind monatlich kündbar, Jahrestarife zum Ende der Laufzeit. Ihre Daten können Sie vorher jederzeit vollständig exportieren.',
	},
	{
		q: 'Kann ich meine Daten exportieren oder löschen lassen?',
		a: 'Selbstverständlich. Im Dashboard können Sie Ihre Daten mit einem Klick exportieren (Art. 20 DSGVO). Eine Löschung Ihres Kontos können Sie jederzeit beantragen.',
	},
];
