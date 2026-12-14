import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Cookie, X } from 'lucide-react';
import { CONSENT_KEY, OPEN_CONSENT_EVENT, type ConsentPrefs } from '@/lib/consent';

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [prefs, setPrefs] = useState<ConsentPrefs>({ statistics: false, marketing: false });

  useEffect(() => {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) {
      setVisible(true);
    } else {
      try {
        const parsed = JSON.parse(raw) as Partial<ConsentPrefs>;
        setPrefs({ statistics: !!parsed.statistics, marketing: !!parsed.marketing });
      } catch {
        setVisible(true);
      }
    }
    const open = () => {
      setVisible(true);
      setShowSettings(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open);
  }, []);

  function save(next: ConsentPrefs) {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ necessary: true, ...next, version: 1, timestamp: new Date().toISOString() }));
    setPrefs(next);
    setVisible(false);
    setShowSettings(false);
  }

  if (!visible) return null;

  const toggle = (key: keyof ConsentPrefs, label: string, text: string) =>
  <div data-ev-id="ev_7264ff719b" className="flex items-start justify-between gap-4 rounded-md border border-border p-4">
			<div data-ev-id="ev_a7a83c1a1a">
				<p data-ev-id="ev_80371af602" className="text-sm font-semibold text-[#07131a]">{label}</p>
				<p data-ev-id="ev_9af7a74c4c" className="mt-0.5 text-xs text-muted-foreground">{text}</p>
			</div>
			<button data-ev-id="ev_86f900e8ed"
    type="button"
    role="switch"
    aria-checked={prefs[key]}
    aria-label={label}
    onClick={() => setPrefs((p) => ({ ...p, [key]: !p[key] }))}
    className={`relative h-6 w-11 shrink-0 rounded-full transition ${prefs[key] ? 'bg-primary' : 'bg-input'}`}>
      
				<span data-ev-id="ev_16e36bbcde" className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${prefs[key] ? 'left-[22px]' : 'left-0.5'}`} />
			</button>
		</div>;


  return (
    <div data-ev-id="ev_e94bd96976" role="dialog" aria-modal="false" aria-labelledby="cookie-title" className="slide-up-in fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[440px]">
			<div data-ev-id="ev_b2c2fc5881" className="rounded-xl border border-border bg-white p-6 shadow-2xl shadow-black/20">
				<div data-ev-id="ev_58c8a5c613" className="flex items-start justify-between gap-3">
					<div data-ev-id="ev_b8cea6592a" className="flex items-center gap-2.5">
						<span data-ev-id="ev_e6cf229979" className="grid size-9 place-items-center rounded-md bg-accent text-accent-foreground">
							<Cookie className="size-5" />
						</span>
						<h2 data-ev-id="ev_c56cab853e" id="cookie-title" className="font-display text-lg font-bold text-[#07131a]">
							Privatsphäre-Einstellungen
						</h2>
					</div>
					{showSettings ?
          <button data-ev-id="ev_53c4e09fe5" type="button" onClick={() => setShowSettings(false)} className="grid size-8 place-items-center text-muted-foreground" aria-label="Einstellungen schließen">
							<X className="size-4" />
						</button> :
          null}
				</div>
				<p data-ev-id="ev_3697a61d46" className="mt-3 text-sm text-muted-foreground">
					Wir verwenden technisch notwendige Speicherungen für Anmeldung und Sicherheit. Optionale Dienste nutzen wir nur mit Ihrer Einwilligung (§ 25 TDDDG, Art. 6 Abs. 1 lit. a DSGVO). Sie können Ihre Auswahl jederzeit im Footer ändern.{' '}
					<Link data-ev-id="ev_81362ecba1" to="/datenschutz" className="font-medium text-primary underline">
						Mehr erfahren
					</Link>
				</p>

				{showSettings ?
        <div data-ev-id="ev_e76021d1c8" className="mt-4 flex flex-col gap-2.5">
						<div data-ev-id="ev_722837b2b2" className="flex items-start justify-between gap-4 rounded-md border border-border bg-muted p-4">
							<div data-ev-id="ev_6fafbb7702">
								<p data-ev-id="ev_e640596468" className="text-sm font-semibold text-[#07131a]">Notwendig</p>
								<p data-ev-id="ev_279b085397" className="mt-0.5 text-xs text-muted-foreground">Anmeldung, Sitzung, Sicherheit und diese Auswahl. Immer aktiv.</p>
							</div>
							<span data-ev-id="ev_2e2ed2facb" className="text-xs font-semibold text-primary">Aktiv</span>
						</div>
						{toggle('statistics', 'Statistik', 'Anonyme Nutzungsstatistiken zur Verbesserung unseres Angebots.')}
						{toggle('marketing', 'Marketing', 'Inhalte und Angebote, die zu Ihren Interessen passen.')}
					</div> :
        null}

				<div data-ev-id="ev_abf1cb5908" className="mt-5 grid grid-cols-2 gap-2.5">
					<button data-ev-id="ev_335e5dc756" type="button" onClick={() => save({ statistics: false, marketing: false })} className="h-11 rounded-md border border-input text-sm font-semibold text-[#07131a] transition hover:bg-muted">
						Nur notwendige
					</button>
					<button data-ev-id="ev_561497a342" type="button" onClick={() => save({ statistics: true, marketing: true })} className="h-11 rounded-md bg-primary text-sm font-semibold text-primary-foreground transition hover:brightness-110">
						Alle akzeptieren
					</button>
				</div>
				{showSettings ?
        <button data-ev-id="ev_ead50cb680" type="button" onClick={() => save(prefs)} className="mt-2.5 h-11 w-full rounded-md bg-[#07131a] text-sm font-semibold text-white transition hover:bg-[#0d222b]">
						Auswahl speichern
					</button> :

        <button data-ev-id="ev_0f56eee7e8" type="button" onClick={() => setShowSettings(true)} className="mt-3 w-full text-center text-sm font-medium text-muted-foreground underline hover:text-[#07131a]">
						Einstellungen anpassen
					</button>
        }
			</div>
		</div>);

}