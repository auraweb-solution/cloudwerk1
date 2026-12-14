import { Link } from 'react-router';
import { MapPin, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { openCookieSettings } from '@/lib/consent';

export function SiteFooter() {
  return (
    <footer data-ev-id="ev_fb9b3781bd" className="bg-[#07131a] text-white/70">
			<div data-ev-id="ev_1031ae81ee" className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-4 md:px-8">
				<div data-ev-id="ev_79a1115493" className="md:col-span-2">
					<Logo dark />
					<p data-ev-id="ev_5b461b4ebc" className="mt-4 max-w-sm text-sm text-pretty">Die DSGVO-konforme Cloud aus Deutschland – für Privatkunden und als White-Label-Lösung für Unternehmen.</p>
					<div data-ev-id="ev_c0d0a912a4" className="mt-6 flex flex-wrap gap-3 text-xs">
						<span data-ev-id="ev_708839a475" className="flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5">
							<MapPin className="size-3.5 text-accent" /> Hosting in Deutschland
						</span>
						<span data-ev-id="ev_7a3124a1c5" className="flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5">
							<ShieldCheck className="size-3.5 text-accent" /> DSGVO-konform
						</span>
					</div>
				</div>
				<div data-ev-id="ev_412e11caba">
					<p data-ev-id="ev_fa0f4822fe" className="font-display text-sm font-semibold text-white">Produkt</p>
					<ul data-ev-id="ev_b42f6f15f4" className="mt-4 flex flex-col gap-2.5 text-sm">
						<li data-ev-id="ev_0a9af4d716">
							<a data-ev-id="ev_295b303764" href="/#funktionen" className="hover:text-white">
								Funktionen
							</a>
						</li>
						<li data-ev-id="ev_505aaeccd6">
							<a data-ev-id="ev_71df5946c9" href="/#white-label" className="hover:text-white">
								White-Label
							</a>
						</li>
						<li data-ev-id="ev_20ca8260be">
							<a data-ev-id="ev_a7f162011e" href="/#preise" className="hover:text-white">
								Preise
							</a>
						</li>
						<li data-ev-id="ev_e55e01c3ca">
							<Link data-ev-id="ev_5aadd90f34" to="/login" className="hover:text-white">
								Anmelden
							</Link>
						</li>
					</ul>
				</div>
				<div data-ev-id="ev_98be7e0a91">
					<p data-ev-id="ev_f5d5caf27b" className="font-display text-sm font-semibold text-white">Rechtliches</p>
					<ul data-ev-id="ev_06bf798374" className="mt-4 flex flex-col gap-2.5 text-sm">
						<li data-ev-id="ev_e3807ec405">
							<Link data-ev-id="ev_93b3974baf" to="/impressum" className="hover:text-white">
								Impressum
							</Link>
						</li>
						<li data-ev-id="ev_5b29258398">
							<Link data-ev-id="ev_3a5c3be0cc" to="/datenschutz" className="hover:text-white">
								Datenschutzerklärung
							</Link>
						</li>
						<li data-ev-id="ev_1c10bdcd68">
							<Link data-ev-id="ev_139037fd7a" to="/agb" className="hover:text-white">
								AGB & Widerruf
							</Link>
						</li>
						<li data-ev-id="ev_085078754e">
							<button data-ev-id="ev_b60ee471d3" type="button" onClick={openCookieSettings} className="hover:text-white">
								Cookie-Einstellungen
							</button>
						</li>
					</ul>
				</div>
			</div>
			<div data-ev-id="ev_5efac7189a" className="border-t border-white/10">
				<p data-ev-id="ev_4d464f09d6" className="mx-auto max-w-7xl px-5 py-6 text-xs text-white/50 md:px-8">© {new Date().getFullYear()} Cloudwerk365. Alle Rechte vorbehalten.</p>
			</div>
		</footer>);

}