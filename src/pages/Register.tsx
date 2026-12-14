import { Link, useSearchParams } from 'react-router';
import { useSEO } from '@/hooks/use-seo';
import { AuthShell } from '@/components/auth/AuthShell';
import { RegisterForm } from '@/components/auth/RegisterForm';

export default function Register() {
  const [params] = useSearchParams();
  const defaultType = params.get('typ') === 'geschaeft' ? 'geschaeft' : 'privat';
  useSEO({ title: 'Konto erstellen – Cloudwerk365', description: 'Erstellen Sie Ihr kostenloses Cloudwerk365-Konto für Privat- oder Geschäftskunden. Server in Deutschland.' });

  return (
    <AuthShell>
			<h1 data-ev-id="ev_9545121d22" className="font-display text-3xl font-bold tracking-tight text-[#07131a]">Konto erstellen</h1>
			<p data-ev-id="ev_40a7ab1a83" className="mt-2 mb-8 text-muted-foreground">In unter einer Minute zu Ihrer sicheren Cloud.</p>
			<RegisterForm defaultType={defaultType} />
			<p data-ev-id="ev_1d4e3c2cd3" className="mt-8 text-center text-sm text-muted-foreground">
				Schon registriert?{' '}
				<Link data-ev-id="ev_a00401de18" to="/login" className="font-semibold text-primary hover:underline">
					Anmelden
				</Link>
			</p>
		</AuthShell>);

}