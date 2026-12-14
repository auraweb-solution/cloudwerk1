import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check } from 'lucide-react';
import whitelabelImg from '@/assets/generated/whitelabel-brand.webp';
import { Reveal } from '@/components/Reveal';
import { readableText } from '@/lib/brand';

const DEMO_BRANDS = [
{ name: 'Kanzlei Müller', primary: '#1e3a5f', accent: '#e8b04b' },
{ name: 'Agentur Nordlicht', primary: '#5b21b6', accent: '#f0abfc' },
{ name: 'IT-Service Berg', primary: '#14532d', accent: '#86efac' },
{ name: 'Cloudwerk365', primary: '#0f5c6e', accent: '#c6f24e' }];


export function WhiteLabel() {
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const brand = DEMO_BRANDS[index];

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % DEMO_BRANDS.length), 3000);
    return () => clearInterval(id);
  }, [auto]);

  return (
    <section data-ev-id="ev_93d09fbef9" id="white-label" className="scroll-mt-20 bg-white py-20 md:py-28">
			<div data-ev-id="ev_1b48ed58eb" className="mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-2">
				<div data-ev-id="ev_def45f64e2">
					<Reveal>
						<h2 data-ev-id="ev_63ca50eb68" className="font-display text-3xl font-bold tracking-tight text-balance text-[#07131a] md:text-5xl">Ihre Marke. Unsere Infrastruktur.</h2>
						<p data-ev-id="ev_87b58a3f5a" className="mt-4 text-lg text-muted-foreground text-pretty">
							Bieten Sie Ihren Kunden eine eigene Cloud an – ohne Rechenzentrum, ohne Entwicklungsaufwand. Ihre Kunden sehen ausschließlich Ihr Logo und Ihre Farben, sogar in der E-Mail mit dem Anmelde-Code.
						</p>
					</Reveal>
					<Reveal delay={120}>
						<ul data-ev-id="ev_d934fece34" className="mt-8 grid gap-3 sm:grid-cols-2">
							{['Eigenes Logo & Farben', 'Eigene Portal-Adresse', 'Gebrandete PIN-E-Mails', 'Kundenübersicht im Dashboard'].map((p) =>
              <li data-ev-id="ev_d8ace5b31c" key={p} className="flex items-center gap-2.5 text-sm font-medium text-[#07131a]">
									<span data-ev-id="ev_3b06dc986c" className="grid size-5 place-items-center rounded bg-primary">
										<Check className="size-3.5 text-primary-foreground" strokeWidth={3} />
									</span>
									{p}
								</li>
              )}
						</ul>
						<Link data-ev-id="ev_7a992c26dd" to="/registrieren?typ=geschaeft" className="mt-10 inline-flex h-12 items-center gap-2 rounded-md bg-primary px-6 font-semibold text-primary-foreground transition hover:brightness-110">
							White-Label testen <ArrowRight className="size-4" />
						</Link>
					</Reveal>
				</div>

				<Reveal delay={150} className="relative">
					<img data-ev-id="ev_93325cf67a" src={whitelabelImg} alt="Schreibtisch mit Laptop, eigenem Branding-Dashboard und Farbmustern" width={1280} height={960} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
					<div data-ev-id="ev_592d2e877d" className="absolute -bottom-8 left-4 w-[min(320px,85%)] overflow-hidden rounded-xl border border-border bg-white shadow-2xl sm:-left-8">
						<div data-ev-id="ev_c36a3c12da" className="flex items-center gap-2.5 px-4 py-3 transition-colors duration-700" style={{ backgroundColor: brand.primary, color: readableText(brand.primary) }}>
							<span data-ev-id="ev_3e9c1896f7" className="grid size-7 place-items-center rounded font-display text-sm font-bold transition-colors duration-700" style={{ backgroundColor: brand.accent, color: readableText(brand.accent) }}>
								{brand.name.charAt(0)}
							</span>
							<span data-ev-id="ev_d811da3e96" className="font-display text-sm font-bold">{brand.name}</span>
						</div>
						<div data-ev-id="ev_80be7ef706" className="flex flex-col gap-2 p-4">
							<div data-ev-id="ev_ad03dfe35d" className="h-7 rounded border border-border" />
							<div data-ev-id="ev_29e2033cef" className="h-7 rounded border border-border" />
							<div data-ev-id="ev_e4dcadede2" className="flex h-8 items-center justify-center rounded text-xs font-semibold transition-colors duration-700" style={{ backgroundColor: brand.accent, color: readableText(brand.accent) }}>
								Anmelden
							</div>
						</div>
						<div data-ev-id="ev_50d5c8f07a" className="flex items-center justify-center gap-2 border-t border-border py-2.5">
							{DEMO_BRANDS.map((b, i) =>
              <button data-ev-id="ev_85fcc55303"
              key={b.name}
              type="button"
              onClick={() => {
                setAuto(false);
                setIndex(i);
              }}
              className={`size-6 rounded-full border-2 transition ${i === index ? 'scale-110 border-[#07131a]' : 'border-white'}`}
              style={{ backgroundColor: b.primary }}
              aria-label={`Beispielmarke ${b.name} anzeigen`} />

              )}
						</div>
					</div>
				</Reveal>
			</div>
		</section>);

}