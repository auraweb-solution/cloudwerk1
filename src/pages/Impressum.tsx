import { useSEO } from '@/hooks/use-seo';
import { LegalLayout } from '@/components/LegalLayout';

export default function Impressum() {
  useSEO({ title: 'Impressum – Cloudwerk365', description: 'Impressum und Anbieterkennzeichnung von Cloudwerk365 gemäß § 5 DDG.' });
  return (
    <LegalLayout title="Impressum" updated="November 2026">
			<section data-ev-id="ev_50a73433f5">
				<h2 data-ev-id="ev_e58788ba3e">Angaben gemäß § 5 DDG</h2>
				<p data-ev-id="ev_a2908c5bfe">
					[Firmenname GmbH]
					<br data-ev-id="ev_cbc9167266" />
					[Straße Hausnummer]
					<br data-ev-id="ev_af530cb7a0" />
					[PLZ Ort]
					<br data-ev-id="ev_b9ea33a685" />
					Deutschland
				</p>
			</section>
			<section data-ev-id="ev_702c636cf5">
				<h2 data-ev-id="ev_ee7c10e78e">Vertreten durch</h2>
				<p data-ev-id="ev_c57e79cc9b">Geschäftsführer: [Vorname Nachname]</p>
			</section>
			<section data-ev-id="ev_a3ee521386">
				<h2 data-ev-id="ev_500b4d6fc7">Kontakt</h2>
				<p data-ev-id="ev_79608e28a1">
					Telefon: [+49 …]
					<br data-ev-id="ev_0b2912f3c6" />
					E-Mail: <a data-ev-id="ev_a3e16aeed9" href="mailto:kontakt@cloudwerk365.de">kontakt@cloudwerk365.de</a>
				</p>
			</section>
			<section data-ev-id="ev_ae4519efb9">
				<h2 data-ev-id="ev_b449a0cd2f">Registereintrag</h2>
				<p data-ev-id="ev_3cb2a1d8cf">
					Registergericht: Amtsgericht [Ort]
					<br data-ev-id="ev_89f17b332f" />
					Registernummer: HRB [Nummer]
				</p>
			</section>
			<section data-ev-id="ev_a40c130488">
				<h2 data-ev-id="ev_13c0b74599">Umsatzsteuer-ID</h2>
				<p data-ev-id="ev_a6a742e785">Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG: DE[Nummer]</p>
			</section>
			<section data-ev-id="ev_952ed439d9">
				<h2 data-ev-id="ev_02499f527e">Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
				<p data-ev-id="ev_9f9f9d0223">[Vorname Nachname], Anschrift wie oben</p>
			</section>
			<section data-ev-id="ev_89271623d7">
				<h2 data-ev-id="ev_6d012f6e69">EU-Streitschlichtung</h2>
				<p data-ev-id="ev_08e2dd7412">
					Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen (§ 36 VSBG).
				</p>
			</section>
			<section data-ev-id="ev_62d79d7641">
				<h2 data-ev-id="ev_eb9633358b">Haftung für Inhalte und Links</h2>
				<p data-ev-id="ev_fb7e2fba87">
					Als Diensteanbieter sind wir für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Für Inhalte externer Links übernehmen wir keine Haftung; für den Inhalt der verlinkten Seiten sind ausschließlich deren Betreiber verantwortlich.
				</p>
			</section>
		</LegalLayout>);

}