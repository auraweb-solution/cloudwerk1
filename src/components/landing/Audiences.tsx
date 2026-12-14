import { Link } from 'react-router';
import { ArrowRight, Check } from 'lucide-react';
import privateImg from '@/assets/generated/private-home.webp';
import businessImg from '@/assets/generated/business-team.webp';
import { Reveal } from '@/components/Reveal';

const AUDIENCES = [
{
  title: 'Für Privatkunden',
  text: 'Fotos, Verträge, Steuerunterlagen: alles an einem sicheren Ort – ohne Datenkraken und ohne Server in Übersee.',
  points: ['Bis 10 GB kostenlos', 'Zugriff von jedem Gerät', 'Familien-Tarif bis 5 Personen'],
  img: privateImg,
  alt: 'Frau sieht sich zu Hause Familienfotos auf einem Tablet an',
  cta: 'Privat starten',
  href: '/registrieren?typ=privat'
},
{
  title: 'Für Geschäftskunden',
  text: 'Rechtssichere Dateiablage für Teams – und auf Wunsch als eigene Cloud-Marke für Ihre Kunden.',
  points: ['AV-Vertrag inklusive', 'Eigenes Branding & Kundenportal', 'Rechnung & SEPA'],
  img: businessImg,
  alt: 'Team in einem modernen Büro arbeitet gemeinsam an geteilten Dokumenten',
  cta: 'Geschäftlich starten',
  href: '/registrieren?typ=geschaeft'
}];


export function Audiences() {
  return (
    <section data-ev-id="ev_dcf65a5283" className="bg-white py-20 md:py-28">
			<div data-ev-id="ev_7cd4c5bff6" className="mx-auto max-w-7xl px-5 md:px-8">
				<Reveal className="max-w-2xl">
					<h2 data-ev-id="ev_6e4de17da2" className="font-display text-3xl font-bold tracking-tight text-balance text-[#07131a] md:text-5xl">Eine Cloud. Zwei Welten.</h2>
					<p data-ev-id="ev_1dd501b52d" className="mt-4 text-lg text-muted-foreground text-pretty">Ob für Ihr digitales Zuhause oder Ihr Unternehmen – Cloudwerk365 passt sich an.</p>
				</Reveal>
				<div data-ev-id="ev_9f258bbd8c" className="mt-14 grid gap-6 lg:grid-cols-2">
					{AUDIENCES.map((a, i) =>
          <Reveal key={a.title} delay={i * 120}>
							<article data-ev-id="ev_439f7b5276" className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white transition duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
								<div data-ev-id="ev_ff8ff599d9" className="aspect-[16/10] overflow-hidden">
									<img data-ev-id="ev_c496678480" src={a.img} alt={a.alt} width={1280} height={960} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
								</div>
								<div data-ev-id="ev_df4a74f9f8" className="flex flex-1 flex-col p-7 md:p-9">
									<h3 data-ev-id="ev_3882586908" className="font-display text-2xl font-bold text-[#07131a]">{a.title}</h3>
									<p data-ev-id="ev_471c12caa0" className="mt-3 text-muted-foreground text-pretty">{a.text}</p>
									<ul data-ev-id="ev_34f67323dc" className="mt-6 flex flex-col gap-2.5">
										{a.points.map((p) =>
                  <li data-ev-id="ev_f075347b63" key={p} className="flex items-center gap-2.5 text-sm text-[#07131a]">
												<span data-ev-id="ev_ddb953ff70" className="grid size-5 place-items-center rounded bg-accent">
													<Check className="size-3.5 text-accent-foreground" strokeWidth={3} />
												</span>
												{p}
											</li>
                  )}
									</ul>
									<Link data-ev-id="ev_60624f59a8" to={a.href} className="mt-8 inline-flex w-fit items-center gap-2 font-semibold text-primary">
										{a.cta} <ArrowRight className="size-4 transition group-hover:translate-x-1" />
									</Link>
								</div>
							</article>
						</Reveal>
          )}
				</div>
			</div>
		</section>);

}