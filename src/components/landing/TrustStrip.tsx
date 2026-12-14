import { ShieldCheck, MapPin, KeyRound, FileCheck, Server, Lock, Download, Palette } from 'lucide-react';

const ITEMS = [
{ icon: MapPin, label: 'Serverstandort Deutschland' },
{ icon: ShieldCheck, label: 'DSGVO-konform' },
{ icon: KeyRound, label: 'Zwei-Faktor per E-Mail-PIN' },
{ icon: FileCheck, label: 'AV-Vertrag nach Art. 28' },
{ icon: Lock, label: 'TLS-verschlüsselt' },
{ icon: Server, label: 'Keine Drittland-Übermittlung' },
{ icon: Download, label: 'Datenexport per Klick' },
{ icon: Palette, label: 'White-Label für Unternehmen' }];


export function TrustStrip() {
  const loop = [...ITEMS, ...ITEMS];
  return (
    <div data-ev-id="ev_9335889afe" className="overflow-hidden border-y border-border bg-white py-5">
			<div data-ev-id="ev_36778cd6f9" className="animate-marquee flex w-max gap-12">
				{loop.map((item, i) =>
        <span data-ev-id="ev_653602a4c2" key={i} className="flex shrink-0 items-center gap-2.5 text-sm font-medium whitespace-nowrap text-[#07131a]">
						<item.icon className="size-4 text-primary" /> {item.label}
					</span>
        )}
			</div>
		</div>);

}