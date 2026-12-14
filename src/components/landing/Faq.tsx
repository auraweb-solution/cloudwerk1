import { useState } from 'react';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '@/lib/faq';
import { Reveal } from '@/components/Reveal';

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section data-ev-id="ev_58c662b361" id="faq" className="scroll-mt-20 bg-white py-20 md:py-28">
			<div data-ev-id="ev_f96bb54c13" className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
				<Reveal>
					<h2 data-ev-id="ev_d363cd0dd6" className="font-display text-3xl font-bold tracking-tight text-balance text-[#07131a] md:text-5xl">Häufige Fragen</h2>
					<p data-ev-id="ev_97ecbe14f2" className="mt-4 text-lg text-muted-foreground text-pretty">Noch etwas offen? Unser Assistent unten rechts hilft sofort weiter – oder schreiben Sie an support@cloudwerk365.de.</p>
				</Reveal>
				<div data-ev-id="ev_d02b69e512" className="flex flex-col gap-3">
					{FAQ_ITEMS.map((item, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={item.q} delay={i * 60}>
								<div data-ev-id="ev_6a59ea8004" className={`rounded-xl border transition ${isOpen ? 'border-primary/30 bg-muted' : 'border-border bg-white'}`}>
									<button data-ev-id="ev_8fe8467cd7" type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left">
										<span data-ev-id="ev_73683e6f36" className="font-display font-semibold text-[#07131a]">{item.q}</span>
										<Plus className={`size-5 shrink-0 text-primary transition duration-300 ${isOpen ? 'rotate-45' : ''}`} />
									</button>
									<div data-ev-id="ev_5dfd7824a1" className={`grid transition-all duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
										<div data-ev-id="ev_c2115f741f" className="overflow-hidden">
											<p data-ev-id="ev_c2f5d85adc" className="px-6 pb-5 text-muted-foreground text-pretty">{item.a}</p>
										</div>
									</div>
								</div>
							</Reveal>);

          })}
				</div>
			</div>
		</section>);

}