import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/helpers';
import { useAuth } from '@/contexts/AuthContext';
import { useSEO } from '@/hooks/use-seo';
import { brandFromRow } from '@/lib/brand';
import { AuthShell } from '@/components/auth/AuthShell';
import { LoginForm } from '@/components/auth/LoginForm';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { FullPageLoader } from '@/components/FullPageLoader';

export default function Portal() {
  const { slug = '' } = useParams();
  const { user, mfaVerified, loading: authLoading } = useAuth();
  const [branding, setBranding] = useState<Tables<'brandings'> | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'login' | 'register'>('login');

  useEffect(() => {
    if (!supabase || !slug) {
      setLoading(false);
      return;
    }
    supabase.
    from('brandings').
    select('*').
    eq('slug', slug.toLowerCase()).
    maybeSingle().
    then(({ data }) => {
      setBranding(data ?? null);
      setLoading(false);
    });
  }, [slug]);

  useSEO({
    title: branding ? `${branding.brand_name} – Kundenportal` : 'Kundenportal',
    description: branding ? `Sicherer Cloud-Zugang für Kunden von ${branding.brand_name}.` : 'Sicheres Kundenportal.',
    noindex: true
  });

  if (loading) return <FullPageLoader />;
  if (!authLoading && user && mfaVerified) return <Navigate to="/dashboard" replace />;

  if (!branding) {
    return (
      <div data-ev-id="ev_7e7acceade" className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
				<h1 data-ev-id="ev_53ae4fdfbc" className="font-display text-2xl font-bold">Portal nicht gefunden</h1>
				<p data-ev-id="ev_5decf456e8" className="text-muted-foreground">Unter dieser Adresse existiert kein Kundenportal.</p>
				<Link data-ev-id="ev_a48ab8edff" to="/" className="font-semibold text-primary hover:underline">
					Zur Startseite
				</Link>
			</div>);

  }

  const brand = brandFromRow(branding);

  return (
    <AuthShell brand={brand}>
			<h1 data-ev-id="ev_6f3e8bf6e3" className="font-display text-3xl font-bold tracking-tight text-[#07131a]">{mode === 'login' ? 'Anmelden' : 'Konto erstellen'}</h1>
			<p data-ev-id="ev_64260ca571" className="mt-2 mb-6 text-muted-foreground">{mode === 'login' ? `Zugang zu Ihrer Cloud bei ${brand.name}.` : `Registrieren Sie sich als Kunde von ${brand.name}.`}</p>
			<div data-ev-id="ev_8cad1cde08" className="mb-6 grid grid-cols-2 rounded-md bg-muted p-1">
				{(['login', 'register'] as const).map((m) =>
        <button data-ev-id="ev_ea4daa9e68"
        key={m}
        type="button"
        onClick={() => setMode(m)}
        className={`h-10 rounded text-sm font-semibold transition ${mode === m ? 'bg-white text-[#07131a] shadow-sm' : 'text-muted-foreground'}`}>
          
						{m === 'login' ? 'Anmelden' : 'Registrieren'}
					</button>
        )}
			</div>
			{mode === 'login' ? <LoginForm brand={brand} /> : <RegisterForm brand={brand} tenantSlug={branding.slug} />}
		</AuthShell>);

}