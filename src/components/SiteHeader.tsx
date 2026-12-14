import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Logo } from '@/components/Logo';

const NAV = [
{ label: 'Funktionen', href: '/#funktionen' },
{ label: 'Sicherheit', href: '/#sicherheit' },
{ label: 'White-Label', href: '/#white-label' },
{ label: 'Preise', href: '/#preise' },
{ label: 'FAQ', href: '/#faq' }];


export function SiteHeader({ variant = 'overlay' }: {variant?: 'overlay' | 'solid';}) {
  const { user, mfaVerified } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solid = variant === 'solid' || scrolled || open;
  const loggedIn = !!user && mfaVerified;

  return (
    <header data-ev-id="ev_70c8c00466" className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${solid ? 'border-b border-border bg-white/95 backdrop-blur' : 'bg-transparent'}`}>
			<div data-ev-id="ev_19754bc8bf" className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 md:px-8">
				<Link data-ev-id="ev_716db57ec6" to="/" aria-label="Cloudwerk365 Startseite">
					<Logo dark={!solid} />
				</Link>
				<nav data-ev-id="ev_196162f9c0" className="hidden items-center gap-8 lg:flex">
					{NAV.map((n) =>
          <a data-ev-id="ev_ace83d0a5b" key={n.href} href={n.href} className={`text-sm font-medium transition ${solid ? 'text-muted-foreground hover:text-[#07131a]' : 'text-white/75 hover:text-white'}`}>
							{n.label}
						</a>
          )}
				</nav>
				<div data-ev-id="ev_e737d05361" className="hidden items-center gap-3 lg:flex">
					{loggedIn ?
          <Link data-ev-id="ev_253b6ee74e" to="/dashboard" className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition hover:brightness-95">
							Zum Dashboard
						</Link> :

          <>
							<Link data-ev-id="ev_8238bdffaa" to="/login" className={`px-3 py-2.5 text-sm font-semibold ${solid ? 'text-[#07131a]' : 'text-white'}`}>
								Anmelden
							</Link>
							<Link data-ev-id="ev_d5eedd67c7" to="/registrieren" className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition hover:brightness-95">
								Kostenlos starten
							</Link>
						</>
          }
				</div>
				<button data-ev-id="ev_13d1fa8f26" type="button" onClick={() => setOpen((o) => !o)} className={`grid size-11 place-items-center lg:hidden ${solid ? 'text-[#07131a]' : 'text-white'}`} aria-label={open ? 'Menü schließen' : 'Menü öffnen'}>
					{open ? <X className="size-6" /> : <Menu className="size-6" />}
				</button>
			</div>
			{open ?
      <div data-ev-id="ev_8272fa4e71" className="slide-up-in border-t border-border bg-white px-5 pt-3 pb-6 lg:hidden">
					<nav data-ev-id="ev_241de786e2" className="flex flex-col">
						{NAV.map((n) =>
          <a data-ev-id="ev_658a5252b2" key={n.href} href={n.href} onClick={() => setOpen(false)} className="border-b border-border py-3.5 font-medium text-[#07131a]">
								{n.label}
							</a>
          )}
					</nav>
					<div data-ev-id="ev_620662899f" className="mt-5 grid grid-cols-2 gap-3">
						<Link data-ev-id="ev_6f59d4ef6d" to={loggedIn ? '/dashboard' : '/login'} className="rounded-md border border-input py-3 text-center font-semibold text-[#07131a]">
							{loggedIn ? 'Dashboard' : 'Anmelden'}
						</Link>
						<Link data-ev-id="ev_bc78932391" to="/registrieren" className="rounded-md bg-accent py-3 text-center font-semibold text-accent-foreground">
							Starten
						</Link>
					</div>
				</div> :
      null}
		</header>);

}