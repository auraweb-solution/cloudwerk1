import { MapPin, KeyRound, Palette, FileCheck, Download, Users, Lock, Gauge } from 'lucide-react';
import { Reveal } from '@/components/Reveal';

const FEATURES = [
{ icon: MapPin, title: 'Serverstandort Deutschland', text: 'Ihre Daten bleiben im Geltungsbereich der DSGVO – ohne Umweg über Drittländer.' },
{ icon: KeyRound, title: 'PIN-Login per E-Mail', text: 'Zweiter Faktor bei jeder Anmeldung: Ohne den 6-stelligen Code kommt niemand an Ihre Dateien.' },
{ icon: Lock, title: 'Verschlüsselt gespeichert', text: 'TLS-verschlüsselte Übertragung und verschlüsselte Ablage. Nur Sie sehen Ihre Dateien.' },
{ icon: Palette, title: 'White-Label-Branding', text: 'Logo, Farben, Begrüßungstext und eigene Portal-Adresse – in Minuten eingerichtet.' },
{ icon: Users, title: 'Kundenportal', text: 'Ihre Kunden registrieren sich unter Ihrer Marke. Sie behalten im Dashboard den Überblick.' },
{ icon: FileCheck, title: 'AV-Vertrag inklusive', text: 'Auftragsverarbeitung nach Art. 28 DSGVO für alle Geschäftskunden ohne Aufpreis.' },
{ icon: Download, title: 'Datenexport per Klick', text: 'Recht auf Datenübertragbarkeit? Erledigt. Exportieren Sie Ihre Daten jederzeit.' },
{ icon: Gauge, title: 'Transparenter Speicher', text: 'Sie sehen jederzeit, wie viel Platz belegt ist – ohne versteckte Limits.' }];


export function Features() {
  return (
    <section data-ev-id="ev_bccb771462" id="funktionen" className="scroll-mt-20 bg-muted py-20 md:py-28">
			<div data-ev-id="ev_0c6df70420" className="mx-auto max-w-7xl px-5 md:px-8">
				<Reveal className="mx-auto max-w-2xl text-center">
					<h2 data-ev-id="ev_f89cc2b583" className="font-display text-3xl font-bold tracking-tight text-balance text-[#07131a] md:text-5xl">Alles, was eine vertrauenswürdige Cloud braucht</h2>
					<p data-ev-id="ev_8fc7e64196" className="mt-4 text-lg text-muted-foreground text-pretty">Datenschutz ist bei uns kein Zusatz, sondern die Grundlage.</p>
				</Reveal>
				<div data-ev-id="ev_56690c595f" className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
					{FEATURES.map((f, i) =>
          <Reveal key={f.title} delay={i % 4 * 90}>
							<div data-ev-id="ev_69b1866bf8" className="group h-full rounded-xl border border-border bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10">
								<span data-ev-id="ev_4cf5c4d9fe" className="grid size-11 place-items-center rounded-lg bg-primary text-primary-foreground transition duration-300 group-hover:bg-accent group-hover:text-accent-foreground">
									<f.icon className="size-5" />
								</span>
								<h3 data-ev-id="ev_76ca4407d1" className="mt-5 font-display text-lg font-semibold text-[#07131a]">{f.title}</h3>
								<p data-ev-id="ev_d41379f7f1" className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">{f.text}</p>
							</div>
						</Reveal>
          )}
				</div>
			</div>
		</section>);

}