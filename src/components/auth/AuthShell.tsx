import { type ReactNode } from 'react';
import { Link } from 'react-router';
import { ShieldCheck, MapPin, KeyRound } from 'lucide-react';
import heroImg from '@/assets/generated/hero-datacenter.webp';
import { Logo } from '@/components/Logo';
import { readableText, type BrandLook } from '@/lib/brand';

interface AuthShellProps {
  children: ReactNode;
  /** When set, the page is shown in the white-label look of this brand. */
  brand?: BrandLook | null;
}

export function AuthShell({ children, brand }: AuthShellProps) {
  return (
    <div data-ev-id="ev_6cc0bb6646" className="grid min-h-screen bg-white lg:grid-cols-2">
			{brand ?
      <aside data-ev-id="ev_de5ccef1bf" className="relative hidden flex-col justify-between overflow-hidden p-12 lg:flex" style={{ backgroundColor: brand.primary, color: readableText(brand.primary) }}>
					<div data-ev-id="ev_c7591f534d" className="animate-orb absolute -right-24 -bottom-24 size-96 rounded-full opacity-40 blur-3xl" style={{ backgroundColor: brand.accent }} />
					<div data-ev-id="ev_c0e2d5cdb6" className="relative flex items-center gap-3">
						{brand.logoUrl ?
          <img data-ev-id="ev_45a6e8387a" src={brand.logoUrl} alt={`${brand.name} Logo`} className="h-10 w-auto max-w-[180px] rounded-md bg-white/90 object-contain p-1" /> :
          null}
						<span data-ev-id="ev_c5ebbf5d65" className="font-display text-xl font-bold">{brand.name}</span>
					</div>
					<div data-ev-id="ev_c05dc67304" className="relative">
						<h2 data-ev-id="ev_cf41232c8d" className="font-display text-4xl leading-tight font-bold text-balance">{brand.welcome || `Willkommen im Kundenportal von ${brand.name}.`}</h2>
						<p data-ev-id="ev_f57bb440a9" className="mt-4 max-w-md opacity-80 text-pretty">Ihre Dateien sicher gespeichert in Deutschland – geschützt durch Passwort und PIN per E-Mail.</p>
					</div>
					<p data-ev-id="ev_68fed733c4" className="relative text-sm opacity-70">{brand.supportEmail ? `Hilfe: ${brand.supportEmail}` : ' '}</p>
				</aside> :

      <aside data-ev-id="ev_cb306b8aad" className="relative hidden flex-col justify-between overflow-hidden bg-[#07131a] p-12 text-white lg:flex">
					<img data-ev-id="ev_56e5bb30df" src={heroImg} alt="Moderner Rechenzentrumsgang in Deutschland mit leuchtenden Server-Racks" className="absolute inset-0 h-full w-full object-cover opacity-40" />
					<div data-ev-id="ev_069c539fa2" className="absolute inset-0 bg-gradient-to-t from-[#07131a] via-[#07131a]/70 to-[#07131a]/30" />
					<Link data-ev-id="ev_92aa83671c" to="/" className="relative w-fit">
						<Logo dark />
					</Link>
					<div data-ev-id="ev_130460443b" className="relative">
						<h2 data-ev-id="ev_6254ac38c3" className="font-display text-4xl leading-tight font-bold text-balance">Ihre Daten bleiben in Deutschland. Und nur bei Ihnen.</h2>
						<ul data-ev-id="ev_caba72091a" className="mt-8 flex flex-col gap-4 text-white/80">
							<li data-ev-id="ev_6c062d57dd" className="flex items-center gap-3">
								<MapPin className="size-5 text-accent" /> Serverstandort Deutschland
							</li>
							<li data-ev-id="ev_b696d6a890" className="flex items-center gap-3">
								<KeyRound className="size-5 text-accent" /> Zwei-Faktor-Login per E-Mail-PIN
							</li>
							<li data-ev-id="ev_0d97d42f44" className="flex items-center gap-3">
								<ShieldCheck className="size-5 text-accent" /> DSGVO-konform mit AV-Vertrag
							</li>
						</ul>
					</div>
					<p data-ev-id="ev_6e513e1ad7" className="relative text-sm text-white/50">© {new Date().getFullYear()} Cloudwerk365</p>
				</aside>
      }
			<main data-ev-id="ev_322ce806fb" className="flex flex-col px-5 py-10 sm:px-10">
				<div data-ev-id="ev_405f838e90" className="lg:hidden">
					{brand ?
          <div data-ev-id="ev_1ce003daa0" className="flex items-center gap-3">
							{brand.logoUrl ? <img data-ev-id="ev_bc1f8e5f6c" src={brand.logoUrl} alt={`${brand.name} Logo`} className="h-9 w-auto max-w-[140px] object-contain" /> : null}
							<span data-ev-id="ev_bcfa25e4c1" className="font-display text-lg font-bold" style={{ color: brand.primary }}>
								{brand.name}
							</span>
						</div> :

          <Link data-ev-id="ev_e2dcf1627d" to="/">
							<Logo />
						</Link>
          }
				</div>
				<div data-ev-id="ev_c090082111" className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</div>
				<nav data-ev-id="ev_7198302305" className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
					<Link data-ev-id="ev_c920762d0f" to="/impressum" className="hover:text-foreground">
						Impressum
					</Link>
					<Link data-ev-id="ev_e3a5035d4e" to="/datenschutz" className="hover:text-foreground">
						Datenschutz
					</Link>
					<Link data-ev-id="ev_7768c2796c" to="/agb" className="hover:text-foreground">
						AGB
					</Link>
				</nav>
			</main>
		</div>);

}