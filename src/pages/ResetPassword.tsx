import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Loader2, AlertCircle, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { INITIAL_URL_HASH } from '@/lib/initial-hash';
import { useSEO } from '@/hooks/use-seo';
import { AuthShell } from '@/components/auth/AuthShell';
import { FormField } from '@/components/auth/FormField';

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const hash = (location.state as {hash?: string;} | null)?.hash || window.location.hash || INITIAL_URL_HASH;
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const expired = !!params.get('error_code');
  const valid = !!params.get('access_token') && params.get('type') === 'recovery';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useSEO({ title: 'Neues Passwort – Cloudwerk365', description: 'Legen Sie ein neues Passwort für Ihr Cloudwerk365-Konto fest.', noindex: true });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    if (password.length < 10) return setError('Das Passwort muss mindestens 10 Zeichen lang sein.');
    if (password !== confirm) return setError('Die Passwörter stimmen nicht überein.');
    setLoading(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) return setError(updateError.message);
    navigate('/verifizieren', { replace: true });
  }

  return (
    <AuthShell>
			{expired || !valid ?
      <div data-ev-id="ev_9b10acf621" className="flex flex-col items-center gap-4 text-center">
					<Clock className="size-10 text-destructive" />
					<h1 data-ev-id="ev_8ca048f2bc" className="font-display text-2xl font-bold">Link abgelaufen oder ungültig</h1>
					<p data-ev-id="ev_5061c2c745" className="text-muted-foreground">Bitte fordern Sie einen neuen Link zum Zurücksetzen an.</p>
					<Link data-ev-id="ev_17665471d7" to="/passwort-vergessen" className="rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground">
						Neuen Link anfordern
					</Link>
				</div> :

      <>
					<h1 data-ev-id="ev_b7d1a34aab" className="font-display text-3xl font-bold tracking-tight text-[#07131a]">Neues Passwort festlegen</h1>
					<form data-ev-id="ev_b8edaf3f81" onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
						{error ?
          <p data-ev-id="ev_8aa61f03d2" role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
								<AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
							</p> :
          null}
						<FormField id="new-password" label="Neues Passwort" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} hint="Mindestens 10 Zeichen" />
						<FormField id="confirm-password" label="Passwort wiederholen" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
						<button data-ev-id="ev_b9173fc4b6" type="submit" disabled={loading} className="flex h-12 items-center justify-center gap-2 rounded-md bg-primary font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60">
							{loading ? <Loader2 className="size-4 animate-spin" /> : null}
							Passwort speichern
						</button>
					</form>
				</>
      }
		</AuthShell>);

}