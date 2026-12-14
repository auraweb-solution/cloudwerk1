import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, MapPin, ShieldCheck, KeyRound, Mail, FileText, Lock, Palette } from 'lucide-react';
import heroImg from '@/assets/generated/hero-datacenter.webp';

const PIN_SETS = [
['4', '8', '2', '9', '1', '7'],
['7', '3', '0', '5', '6', '2'],
['1', '9', '4', '4', '8', '3']];


export function Hero() {
  const [pinIndex, setPinIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setPinIndex((i) => (i + 1) % PIN_SETS.length), 4500);
    return () => clearInterval(id);
  }, []);

  return (
    <section data-ev-id="ev_f4086165e6" className="relative overflow-hidden bg-[#07131a] pt-32 pb-20 text-white md:pt-40 md:pb-28">
			<img data-ev-id="ev_63227d522b" src={heroImg} alt="Moderner Rechenzentrumsgang in Deutschland mit leuchtenden Server-Racks" width={1536} height={1024} className="absolute inset-0 h-full w-full object-cover opacity-40" {...{ fetchpriority: 'high' }} />
			<div data-ev-id="ev_a50dbbe7ad" className="absolute inset-0 bg-gradient-to-r from-[#07131a] via-[#07131a]/85 to-[#07131a]/30" />
			<div data-ev-id="ev_7ff22f406b" className="animate-orb absolute -top-40 right-[-10%] size-[560px] rounded-full bg-primary/50 blur-3xl" />
			<div data-ev-id="ev_cff0b4dfec" className="animate-orb absolute bottom-[-30%] left-[20%] size-[380px] rounded-full bg-accent/10 blur-3xl [animation-delay:-6s]" />

			<div data-ev-id="ev_60ee85a4ab" className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-[1.1fr_0.9fr]">
				<div data-ev-id="ev_0e1ce9d3d0">
					<p data-ev-id="ev_654004e409" className="hero-in inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white/80 backdrop-blur">
						<MapPin className="size-4 text-accent" /> Gehostet in Deutschland · DSGVO-konform
					</p>
					<h1 data-ev-id="ev_191e82c035" className="hero-in hero-in-1 mt-6 font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl lg:text-[4rem]">
						Die sichere Cloud. <span data-ev-id="ev_7077afbc2e" className="text-accent">Unter Ihrer eigenen Marke.</span>
					</h1>
					<p data-ev-id="ev_398583d135" className="hero-in hero-in-2 mt-6 max-w-xl text-lg text-white/70 text-pretty">
						Cloudwerk365 speichert Ihre Dateien verschlüsselt in deutschen Rechenzentren. Einfach für Privatkunden – und für Unternehmen als White-Label-Lösung mit eigenem Logo, eigenen Farben und eigenem Kundenportal.
					</p>
					<div data-ev-id="ev_da02904310" className="hero-in hero-in-3 mt-9 flex flex-col gap-3 sm:flex-row">
						<Link data-ev-id="ev_d803045138" to="/registrieren" className="group flex h-13 items-center justify-center gap-2 rounded-md bg-accent px-7 font-semibold text-accent-foreground transition hover:brightness-95">
							Kostenlos starten <ArrowRight className="size-4 transition group-hover:translate-x-1" />
						</Link>
						<a data-ev-id="ev_6db71379df" href="#preise" className="flex h-13 items-center justify-center rounded-md border border-white/20 px-7 font-semibold text-white transition hover:bg-white/10">
							Preise ansehen
						</a>
					</div>
					<ul data-ev-id="ev_b553b20afd" className="hero-in hero-in-4 mt-10 grid grid-cols-1 gap-3 text-sm text-white/75 sm:grid-cols-3">
						<li data-ev-id="ev_dc77c45211" className="flex items-center gap-2">
							<ShieldCheck className="size-4 text-accent" /> AV-Vertrag inklusive
						</li>
						<li data-ev-id="ev_7e1fd285c5" className="flex items-center gap-2">
							<KeyRound className="size-4 text-accent" /> PIN-Login per E-Mail
						</li>
						<li data-ev-id="ev_6a390830c0" className="flex items-center gap-2">
							<Palette className="size-4 text-accent" /> White-Label-fähig
						</li>
					</ul>
				</div>

				<div data-ev-id="ev_ee6ac1df5e" className="relative hidden h-[480px] lg:block" aria-hidden="true">
					<div data-ev-id="ev_396b118f3b" className="animate-float absolute top-0 right-4 w-80 rounded-xl bg-white p-6 text-[#07131a] shadow-2xl shadow-black/40">
						<div data-ev-id="ev_8e70d99fef" className="flex items-center gap-3">
							<span data-ev-id="ev_3541d648a4" className="grid size-10 place-items-center rounded-md bg-primary/10 text-primary">
								<Mail className="size-5" />
							</span>
							<div data-ev-id="ev_7976f45072">
								<p data-ev-id="ev_625bd12b94" className="text-sm font-semibold">Ihr Anmelde-Code</p>
								<p data-ev-id="ev_ef5a167717" className="text-xs text-muted-foreground">soeben per E-Mail erhalten</p>
							</div>
						</div>
						<div data-ev-id="ev_b9ef9bd1a5" className="mt-5 grid grid-cols-6 gap-2" key={pinIndex}>
							{PIN_SETS[pinIndex].map((d, i) =>
              <span data-ev-id="ev_b0b08dedc9" key={i} className="pin-pop grid h-12 place-items-center rounded-md border-2 border-primary/20 bg-muted font-display text-xl font-bold" style={{ animationDelay: `${i * 90}ms` }}>
									{d}
								</span>
              )}
						</div>
						<p data-ev-id="ev_081481be57" className="mt-4 text-xs text-muted-foreground">Gültig für 10 Minuten</p>
					</div>

					<div data-ev-id="ev_5c565e6963" className="absolute top-[46%] left-0 flex items-center gap-2.5 rounded-md bg-primary px-4 py-3 text-sm font-semibold shadow-xl">
						<ShieldCheck className="size-4 text-accent" /> Zwei-Faktor aktiv
					</div>

					<div data-ev-id="ev_5ffe5a0b91" className="animate-float-delayed absolute right-16 bottom-4 w-80 rounded-xl border border-white/10 bg-[#0d222b]/90 p-5 shadow-2xl backdrop-blur">
						<div data-ev-id="ev_63e200c86b" className="flex items-center gap-3">
							<span data-ev-id="ev_2f13cf9959" className="grid size-10 place-items-center rounded-md bg-accent/15 text-accent">
								<FileText className="size-5" />
							</span>
							<div data-ev-id="ev_b8f244c6a8" className="min-w-0 flex-1">
								<p data-ev-id="ev_d0cd51c9a9" className="truncate text-sm font-semibold">Quartalsbericht_Q3.pdf</p>
								<p data-ev-id="ev_39052cf349" className="text-xs text-white/50">24,8 MB</p>
							</div>
						</div>
						<div data-ev-id="ev_44e507a4d5" className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
							<div data-ev-id="ev_05116e6816" className="animate-progress h-full rounded-full bg-accent" />
						</div>
						<p data-ev-id="ev_7bd9039f77" className="mt-3 flex items-center gap-1.5 text-xs text-white/60">
							<Lock className="size-3" /> Verschlüsselt · Frankfurt am Main
						</p>
					</div>
				</div>
			</div>
		</section>);

}