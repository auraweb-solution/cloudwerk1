import { Link } from 'react-router';
import { CloudOff } from 'lucide-react';
import { useSEO } from '@/hooks/use-seo';

export default function NotFound() {
  useSEO({ title: 'Seite nicht gefunden – Cloudwerk365', description: 'Diese Seite existiert nicht.', noindex: true });
  return (
    <div data-ev-id="ev_0a6b3cdbfb" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#07131a] px-6 text-center text-white">
			<CloudOff className="size-12 text-accent" />
			<h1 data-ev-id="ev_9960e90d40" className="font-display text-4xl font-bold">Seite nicht gefunden</h1>
			<p data-ev-id="ev_38cd45f40c" className="text-white/70">Diese Seite hat sich offenbar in Luft aufgelöst.</p>
			<Link data-ev-id="ev_1ccd225809" to="/" className="mt-2 rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">
				Zur Startseite
			</Link>
		</div>);

}