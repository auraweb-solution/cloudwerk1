import { LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import securityImg from '@/assets/generated/security-pin.webp';
import { Reveal } from '@/components/Reveal';

const STEPS = [
{ icon: LockKeyhole, title: 'Passwort eingeben', text: 'Sie melden sich wie gewohnt mit E-Mail-Adresse und Passwort an.' },
{ icon: Mail, title: 'PIN per E-Mail erhalten', text: 'Wir senden Ihnen sofort einen 6-stelligen Code – 10 Minuten gültig.' },
{ icon: ShieldCheck, title: 'Code bestätigen', text: 'Erst nach der Bestätigung werden Ihre Dateien freigegeben. Nach 5 Fehlversuchen wird der Code gesperrt.' }];


export function Security() {
  return (
    <section data-ev-id="ev_5f52abce6f" id="sicherheit" className="scroll-mt-20 overflow-hidden bg-[#07131a] py-20 text-white md:py-28">
			<div data-ev-id="ev_ddb5dad282" className="mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-2">
				<Reveal className="relative">
					<div data-ev-id="ev_fe6b86783c" className="absolute -inset-6 rounded-2xl bg-primary/30 blur-3xl" />
					<img data-ev-id="ev_9223f5dedb" src={securityImg} alt="Hand hält Smartphone mit sechsstelligem Sicherheitscode" width={1280} height={960} loading="lazy" className="relative aspect-[4/3] w-full rounded-xl object-cover" />
				</Reveal>
				<div data-ev-id="ev_b8cf58b396">
					<Reveal>
						<h2 data-ev-id="ev_a9da186f96" className="font-display text-3xl font-bold tracking-tight text-balance md:text-5xl">Zwei Schlösser statt einem</h2>
						<p data-ev-id="ev_bb768595b8" className="mt-4 text-lg text-white/70 text-pretty">Selbst wenn Ihr Passwort in falsche Hände gerät: Ohne den PIN aus Ihrem Postfach bleibt Ihre Cloud verschlossen.</p>
					</Reveal>
					<ol data-ev-id="ev_a55b52d067" className="mt-10 flex flex-col gap-4">
						{STEPS.map((s, i) =>
            <Reveal key={s.title} delay={i * 140}>
								<li data-ev-id="ev_8fbcc1e23f" className="flex gap-5 rounded-xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-accent/40 hover:bg-white/[0.07]">
									<span data-ev-id="ev_d65ced0cbe" className="grid size-12 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
										<s.icon className="size-5" />
									</span>
									<div data-ev-id="ev_6d0c501222">
										<h3 data-ev-id="ev_9a47054225" className="font-display text-lg font-semibold">{s.title}</h3>
										<p data-ev-id="ev_f4cf70b82b" className="mt-1 text-sm text-white/65">{s.text}</p>
									</div>
								</li>
							</Reveal>
            )}
					</ol>
				</div>
			</div>
		</section>);

}