import { type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export function LegalLayout({ title, updated, children }: {title: string;updated: string;children: ReactNode;}) {
  return (
    <>
			<SiteHeader variant="solid" />
			<main data-ev-id="ev_104e52e147" className="bg-white pt-32 pb-20">
				<article data-ev-id="ev_4b62ee0bc3" className="mx-auto max-w-3xl px-5 md:px-8">
					<h1 data-ev-id="ev_fd7f084197" className="font-display text-4xl font-bold tracking-tight text-balance text-[#07131a] md:text-5xl">{title}</h1>
					<p data-ev-id="ev_daeff9b090" className="mt-3 text-sm text-muted-foreground">Stand: {updated}</p>
					<p data-ev-id="ev_e3457eeac1" className="mt-6 flex items-start gap-2.5 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
						<AlertTriangle className="mt-0.5 size-4 shrink-0" />
						Mustertext: Bitte ersetzen Sie die Platzhalter in [eckigen Klammern] durch Ihre Unternehmensdaten und lassen Sie die Texte vor Veröffentlichung rechtlich prüfen.
					</p>
					<div data-ev-id="ev_21e5e6028c" className="mt-10 flex flex-col gap-8 text-[15px] leading-relaxed text-[#2a3b42] [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#07131a] [&_h3]:font-semibold [&_h3]:text-[#07131a] [&_section]:flex [&_section]:flex-col [&_section]:gap-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5 [&_a]:text-primary [&_a]:underline">
						{children}
					</div>
				</article>
			</main>
			<SiteFooter />
		</>);

}