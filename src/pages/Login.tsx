import { Link, Navigate } from 'react-router';
import { useAuth } from '@/contexts/AuthContext';
import { useSEO } from '@/hooks/use-seo';
import { AuthShell } from '@/components/auth/AuthShell';
import { LoginForm } from '@/components/auth/LoginForm';

export default function Login() {
  const { user, mfaVerified, loading } = useAuth();
  useSEO({ title: 'Anmelden – Cloudwerk365', description: 'Melden Sie sich sicher mit Passwort und E-Mail-PIN bei Ihrer Cloudwerk365 Cloud an.' });

  if (!loading && user && mfaVerified) return <Navigate to="/dashboard" replace />;

  return (
    <AuthShell>
			<h1 data-ev-id="ev_03928e7a0f" className="font-display text-3xl font-bold tracking-tight text-[#07131a]">Willkommen zurück</h1>
			<p data-ev-id="ev_8a8abba606" className="mt-2 mb-8 text-muted-foreground">Melden Sie sich bei Ihrer Cloud an.</p>
			<LoginForm />
			<p data-ev-id="ev_5b0c6e0bb8" className="mt-8 text-center text-sm text-muted-foreground">
				Noch kein Konto?{' '}
				<Link data-ev-id="ev_1b6b717188" to="/registrieren" className="font-semibold text-primary hover:underline">
					Jetzt kostenlos registrieren
				</Link>
			</p>
		</AuthShell>);

}