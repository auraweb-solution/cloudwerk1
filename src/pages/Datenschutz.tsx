import { useSEO } from '@/hooks/use-seo';
import { LegalLayout } from '@/components/LegalLayout';
import { openCookieSettings } from '@/lib/consent';

export default function Datenschutz() {
  useSEO({ title: 'Datenschutzerklärung – Cloudwerk365', description: 'Informationen zur Verarbeitung personenbezogener Daten bei Cloudwerk365 gemäß DSGVO.' });
  return (
    <LegalLayout title="Datenschutzerklärung" updated="Dezember 2026">
			<section data-ev-id="ev_a6fe66e35c">
				<h2 data-ev-id="ev_e772989092">1. Verantwortlicher</h2>
				<p data-ev-id="ev_fb08793c91">
					[Firmenname GmbH], [Straße Hausnummer], [PLZ Ort], E-Mail: <a data-ev-id="ev_3981143ffb" href="mailto:datenschutz@cloudwerk365.de">datenschutz@cloudwerk365.de</a>
				</p>
				<p data-ev-id="ev_242f37d3ae">Datenschutzbeauftragter: [Name / externer Dienstleister], erreichbar unter der oben genannten E-Mail-Adresse.</p>
			</section>
			<section data-ev-id="ev_ef81ee9e80">
				<h2 data-ev-id="ev_fbe8fe0d56">2. Hosting und Speicherort</h2>
				<p data-ev-id="ev_dd238adbe3">
					Website, Datenbank und Dateispeicher werden bei [Hosting-Anbieter] in Rechenzentren in Deutschland bzw. der EU betrieben. Mit dem Anbieter besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO. Eine Übermittlung in Drittländer findet nicht statt.
				</p>
			</section>
			<section data-ev-id="ev_e9a317f938">
				<h2 data-ev-id="ev_0bf31f1ea2">3. Kundenkonto</h2>
				<p data-ev-id="ev_9178179a49">Bei der Registrierung verarbeiten wir Name, E-Mail-Adresse, Passwort (ausschließlich als Hash), Kontotyp und ggf. Firmenname.</p>
				<p data-ev-id="ev_fa63635d1a">Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung). Die Daten werden für die Dauer des Vertragsverhältnisses gespeichert und danach gelöscht, soweit keine gesetzlichen Aufbewahrungspflichten bestehen.</p>
			</section>
			<section data-ev-id="ev_95d5aabc59">
				<h2 data-ev-id="ev_21b88d79d7">4. Zwei-Faktor-Anmeldung per E-Mail-PIN</h2>
				<p data-ev-id="ev_6d09f81ebc">
					Zum Schutz Ihres Kontos senden wir bei jeder Anmeldung einen einmaligen 6-stelligen Code an Ihre E-Mail-Adresse. Der Code wird nur als kryptografischer Hash gespeichert, ist 10 Minuten gültig und wird nach Verwendung gelöscht. Für den Versand nutzen wir den Mailserver der Hostinger International Ltd. (61 Lordou Vironos Street, 6023 Larnaca, Zypern) als Auftragsverarbeiter; die Übertragung erfolgt SSL-verschlüsselt. Mit Hostinger besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO.
				</p>
				<p data-ev-id="ev_09ea4593e4">Rechtsgrundlage: Art. 6 Abs. 1 lit. b und f DSGVO sowie Art. 32 DSGVO (Sicherheit der Verarbeitung).</p>
			</section>
			<section data-ev-id="ev_78673082db">
				<h2 data-ev-id="ev_d140d63a6a">4a. Anmeldeverlauf, Aktivitätsprotokoll und Upload-Schutz</h2>
				<p data-ev-id="ev_5e617c6435">
					Zu jeder bestätigten Anmeldung speichern wir Zeitpunkt und Browser-Kennung (User-Agent), damit Sie unbekannte Anmeldungen erkennen können. Hoch- und Downloads, Löschungen sowie blockierte Uploads werden mit Dateiname, Größe und Zeitpunkt protokolliert und Ihnen in Ihrer Übersicht angezeigt. Diese Daten sind nur für Sie sichtbar und werden mit Ihrem Konto gelöscht.
				</p>
				<p data-ev-id="ev_9e55fcc0f0">
					Vor jedem Upload prüfen wir Dateityp und die ersten Bytes der Datei automatisch, um ausführbare Programme und getarnte Dateien abzuwehren. Bilder werden zusätzlich direkt in Ihrem Browser automatisch auf pornografische Inhalte geprüft; Videos können nicht hochgeladen werden. Der Dateiinhalt wird dabei nicht an Dritte übermittelt. Rechtsgrundlage: Art. 6 Abs. 1 lit. b und f DSGVO sowie Art. 32 DSGVO.
				</p>
			</section>
			<section data-ev-id="ev_78673082db">
				<h2 data-ev-id="ev_d140d63a6a">5. Gespeicherte Dateien</h2>
				<p data-ev-id="ev_5e617c6435">
					Von Ihnen hochgeladene Dateien werden ausschließlich zur Bereitstellung des Speicherdienstes verarbeitet. Nur Sie haben Zugriff, es sei denn, Sie geben eine Datei selbst per Link frei (siehe 5a). Wir nehmen keine inhaltliche Auswertung vor. Geschäftskunden schließen mit uns einen AV-Vertrag nach Art. 28 DSGVO.
				</p>
			</section>
			<section data-ev-id="ev_526c9e4bd9">
				<h2 data-ev-id="ev_3c5c8d3fef">5a. Teilen per Link</h2>
				<p data-ev-id="ev_400e61dffc">
					Sie können einzelne Dateien über einen Link freigeben. Jede Person, die den Link kennt, kann die Datei dann ohne Konto ansehen und – sofern von Ihnen erlaubt – herunterladen. Sie entscheiden selbst, wem Sie den Link geben; für die Rechtmäßigkeit der Weitergabe sind Sie verantwortlich. Links enthalten einen zufälligen, nicht erratbaren Schlüssel, können mit einem Passwort (nur als kryptografischer Hash gespeichert) und einem Ablaufdatum geschützt und jederzeit deaktiviert werden. Beim Löschen der Datei werden alle Links automatisch ungültig.
				</p>
				<p data-ev-id="ev_99d09cf304">
					Bei Aufruf eines Links speichern wir lediglich die Anzahl der Aufrufe und den Zeitpunkt des letzten Aufrufs. IP-Adressen oder sonstige Daten der Empfänger werden nicht gespeichert. Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (gegenüber Ihnen) und Art. 6 Abs. 1 lit. f DSGVO (gegenüber Empfängern; berechtigtes Interesse an der Bereitstellung der Freigabe).
				</p>
			</section>
			<section data-ev-id="ev_3731fb7d77">
				<h2 data-ev-id="ev_7ff0834aca">6. White-Label-Kundenportale</h2>
				<p data-ev-id="ev_ac40f4dc2c">
					Registrieren Sie sich über das Portal eines unserer Geschäftskunden, ist dieser für die Kundenbeziehung (mit-)verantwortlich und kann Ihren Namen, Ihre E-Mail-Adresse und Ihr Registrierungsdatum einsehen. Auf Ihre Dateien hat er keinen Zugriff.
				</p>
			</section>
			<section data-ev-id="ev_37b060ffa9">
				<h2 data-ev-id="ev_a6e04149ec">7. Cookies und lokale Speicherung</h2>
				<p data-ev-id="ev_51060addb4">
					Wir speichern technisch notwendige Informationen in Ihrem Browser (Anmeldesitzung, Ihre Cookie-Auswahl). Rechtsgrundlage ist § 25 Abs. 2 TDDDG. Optionale Dienste setzen wir nur mit Ihrer Einwilligung ein (§ 25 Abs. 1 TDDDG, Art. 6 Abs. 1 lit. a DSGVO). Diese können Sie jederzeit{' '}
					<button data-ev-id="ev_48fd0da364" type="button" onClick={openCookieSettings} className="text-primary underline">
						hier widerrufen
					</button>
					.
				</p>
			</section>
			<section data-ev-id="ev_52c9bf5a19">
				<h2 data-ev-id="ev_32d659145b">8. Chat-Assistent</h2>
				<p data-ev-id="ev_b0d8b36b2d">Unser Chat-Assistent arbeitet vollständig in Ihrem Browser. Ihre Eingaben werden weder an uns noch an Dritte übertragen oder gespeichert.</p>
			</section>
			<section data-ev-id="ev_7c3d156920">
				<h2 data-ev-id="ev_4e2b22158b">9. Ihre Rechte</h2>
				<ul data-ev-id="ev_bd4708feab">
					<li data-ev-id="ev_ac9cb71d91">Auskunft (Art. 15 DSGVO)</li>
					<li data-ev-id="ev_db55c2ebd6">Berichtigung (Art. 16 DSGVO)</li>
					<li data-ev-id="ev_15edb43496">Löschung (Art. 17 DSGVO)</li>
					<li data-ev-id="ev_d760ab0633">Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
					<li data-ev-id="ev_203383f84e">Datenübertragbarkeit (Art. 20 DSGVO) – per Export im Dashboard</li>
					<li data-ev-id="ev_35ddef6863">Widerspruch (Art. 21 DSGVO)</li>
					<li data-ev-id="ev_bf277b5d98">Widerruf erteilter Einwilligungen (Art. 7 Abs. 3 DSGVO)</li>
					<li data-ev-id="ev_93119deaaf">Beschwerde bei einer Aufsichtsbehörde (Art. 77 DSGVO)</li>
				</ul>
			</section>
			<section data-ev-id="ev_fdaa5efc1c">
				<h2 data-ev-id="ev_61f5f6c4fe">10. Sicherheit</h2>
				<p data-ev-id="ev_123be6eb1e">Wir setzen technische und organisatorische Maßnahmen nach Art. 32 DSGVO ein, u. a. TLS-Verschlüsselung, Zwei-Faktor-Anmeldung, Zugriffsbeschränkung auf Datenbankebene und Begrenzung von Fehlversuchen.</p>
			</section>
		</LegalLayout>);

}