import { useState } from 'react';
import { Link } from 'react-router';
import { Check, User, Building2 } from 'lucide-react';
import { PLANS, YEARLY_DISCOUNT, formatPrice, type Audience } from '@/lib/plans';
import { Reveal } from '@/components/Reveal';

export function Pricing() {
  const [audience, setAudience] = useState<Audience>('privat');
  const [yearly, setYearly] = useState(true);
  const plans = PLANS.filter((p) => p.audience === audience);

  return (
    <section data-ev-id="ev_d1b588301f" id="preise" className="scroll-mt-20 bg-muted py-20 md:py-28">
			<div data-ev-id="ev_d542b0e83d" className="mx-auto max-w-7xl px-5 md:px-8">
				<Reveal className="mx-auto max-w-2xl text-center">
					<h2 data-ev-id="ev_2e3845190f" className="font-display text-3xl font-bold tracking-tight text-balance text-[#07131a] md:text-5xl">Faire Preise. Keine Überraschungen.</h2>
					<p data-ev-id="ev_5c31a3ff5c" className="mt-4 text-lg text-muted-foreground text-pretty">Monatlich kündbar. Bei jährlicher Zahlung sparen Sie 20 %.</p>
				</Reveal>

				<Reveal delay={100} className="mt-10 flex flex-col items-center gap-5">
					<div data-ev-id="ev_fbec3924be" className="grid grid-cols-2 rounded-lg border border-border bg-white p-1" role="tablist" aria-label="Kundentyp">
						{(
            [
            { id: 'privat', label: 'Privatkunden', icon: User },
            { id: 'geschaeft', label: 'Geschäftskunden', icon: Building2 }] as
            const).
            map((t) =>
            <button data-ev-id="ev_a7243a660a"
            key={t.id}
            type="button"
            role="tab"
            aria-selected={audience === t.id}
            onClick={() => setAudience(t.id)}
            className={`flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition ${audience === t.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-[#07131a]'}`}>
              
								<t.icon className="size-4" /> {t.label}
							</button>
            )}
					</div>
					<label data-ev-id="ev_9d26f717e4" className="flex cursor-pointer items-center gap-3 text-sm font-medium text-[#07131a]">
						<span data-ev-id="ev_3d9dddefc7" className={yearly ? 'text-muted-foreground' : ''}>Monatlich</span>
						<button data-ev-id="ev_bf89da7a39"
            type="button"
            role="switch"
            aria-checked={yearly}
            onClick={() => setYearly((y) => !y)}
            className={`relative h-7 w-12 rounded-full transition ${yearly ? 'bg-primary' : 'bg-input'}`}
            aria-label="Jährliche Zahlung">
              
							<span data-ev-id="ev_d701888786" className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${yearly ? 'left-6' : 'left-1'}`} />
						</button>
						<span data-ev-id="ev_6d60f14476" className={yearly ? '' : 'text-muted-foreground'}>Jährlich</span>
						<span data-ev-id="ev_8736a3ad51" className="rounded bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">–20 %</span>
					</label>
				</Reveal>

				<div data-ev-id="ev_9cd994e306" className="mt-12 grid gap-6 lg:grid-cols-3" key={audience}>
					{plans.map((plan, i) => {
            const price = plan.monthly === null ? null : yearly ? plan.monthly * (1 - YEARLY_DISCOUNT) : plan.monthly;
            const isMail = plan.ctaHref.startsWith('mailto:');
            const ctaClass = `mt-8 flex h-12 items-center justify-center rounded-md font-semibold transition ${
            plan.highlighted ? 'bg-accent text-accent-foreground hover:brightness-95' : 'bg-primary text-primary-foreground hover:brightness-110'}`;

            return (
              <div data-ev-id="ev_9ee2206e95"
              key={plan.id}
              className={`slide-up-in relative flex flex-col rounded-xl p-7 transition duration-300 hover:-translate-y-1 md:p-8 ${
              plan.highlighted ? 'bg-[#07131a] text-white shadow-2xl shadow-primary/30 lg:scale-[1.03]' : 'border border-border bg-white text-[#07131a]'}`
              }
              style={{ animationDelay: `${i * 110}ms` }}>
                
								{plan.highlighted ? <span data-ev-id="ev_8a6f9068e4" className="absolute -top-3 left-7 rounded bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">Beliebt</span> : null}
								<h3 data-ev-id="ev_fa432e1836" className="font-display text-2xl font-bold">{plan.name}</h3>
								<p data-ev-id="ev_81633b98f7" className={`mt-2 text-sm ${plan.highlighted ? 'text-white/65' : 'text-muted-foreground'}`}>{plan.tagline}</p>
								<div data-ev-id="ev_8456915370" className="mt-6 flex items-end gap-2">
									<span data-ev-id="ev_8fea08a9e1" className="font-display text-4xl font-bold tracking-tight">{price === null ? 'Auf Anfrage' : price === 0 ? '0 €' : formatPrice(price)}</span>
								</div>
								<p data-ev-id="ev_4863f10b26" className={`mt-1 text-xs ${plan.highlighted ? 'text-white/55' : 'text-muted-foreground'}`}>
									{plan.unit}
									{yearly && price ? ', jährlich abgerechnet' : ''}
								</p>
								<p data-ev-id="ev_33f11c5aec" className={`mt-6 rounded-md px-3 py-2 text-sm font-semibold ${plan.highlighted ? 'bg-white/10' : 'bg-muted'}`}>{plan.storage} Speicher</p>
								<ul data-ev-id="ev_350b7e0c22" className="mt-6 flex flex-1 flex-col gap-3">
									{plan.features.map((f) =>
                  <li data-ev-id="ev_3faa8c2459" key={f} className="flex items-start gap-2.5 text-sm">
											<Check className={`mt-0.5 size-4 shrink-0 ${plan.highlighted ? 'text-accent' : 'text-primary'}`} strokeWidth={3} />
											{f}
										</li>
                  )}
								</ul>
								{isMail ?
                <a data-ev-id="ev_9ce2875ddc" href={plan.ctaHref} className={ctaClass}>
										{plan.cta}
									</a> :

                <Link data-ev-id="ev_bf68dcbc92" to={plan.ctaHref} className={ctaClass}>
										{plan.cta}
									</Link>
                }
							</div>);

          })}
				</div>
				<p data-ev-id="ev_c3ac4efbcb" className="mt-10 text-center text-sm text-muted-foreground">
					{audience === 'privat' ? 'Alle Preise inkl. gesetzlicher MwSt.' : 'Alle Preise zzgl. gesetzlicher MwSt. Neue Geschäftskonten starten mit einer Testphase (100 GB).'}
				</p>
			</div>
		</section>);

}