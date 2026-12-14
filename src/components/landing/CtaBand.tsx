import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/Reveal';

export function CtaBand() {
  return (
    <section data-ev-id="ev_32449e899e" className="bg-white pb-20 md:pb-28">
			<div data-ev-id="ev_12bdc5db84" className="mx-auto max-w-7xl px-5 md:px-8">
				<Reveal>
					<div data-ev-id="ev_c012e219b9" className="relative overflow-hidden rounded-2xl bg-primary px-7 py-14 text-primary-foreground md:px-16 md:py-20">
						<div data-ev-id="ev_1703d33009" className="animate-orb absolute -top-20 -right-20 size-80 rounded-full bg-accent/30 blur-3xl" />
						<div data-ev-id="ev_660a70d153" className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
							<div data-ev-id="ev_5f094ffd69" className="max-w-xl">
								<h2 data-ev-id="ev_5c0f791d0e" className="font-display text-3xl font-bold tracking-tight text-balance md:text-4xl">Bereit für eine Cloud, der Sie vertrauen können?</h2>
								<p data-ev-id="ev_5c24d98799" className="mt-3 text-white/75 text-pretty">Starten Sie kostenlos mit 10 GB – ohne Kreditkarte, in unter einer Minute.</p>
							</div>
							<Link data-ev-id="ev_59aaee2c62" to="/registrieren" className="group flex h-13 shrink-0 items-center gap-2 rounded-md bg-accent px-7 font-semibold text-accent-foreground transition hover:brightness-95">
								Jetzt starten <ArrowRight className="size-4 transition group-hover:translate-x-1" />
							</Link>
						</div>
					</div>
				</Reveal>
			</div>
		</section>);

}