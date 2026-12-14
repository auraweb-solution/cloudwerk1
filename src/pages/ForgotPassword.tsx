import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Loader2, MailCheck, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSEO } from '@/hooks/use-seo';
import { AuthShell } from '@/components/auth/AuthShell';
import { FormField } from '@/components/auth/FormField';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useSEO({ title: 'Passwort vergessen – Cloudwerk365', description: 'Setzen Sie Ihr Cloudwerk365-Passwort sicher zurück.', noindex: true });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback`
    });
    setLoading(false);
    if (resetError) {
      setError(resetError.message);
      return;
    }
    setSent(true);
  }

  return (
    <AuthShell>
			<h1 data-ev-id="ev_5f3857d545" className="font-display text-3xl font-bold tracking-tight text-[#07131a]">Passwort vergessen</h1>
			{sent ?
      <div data-ev-id="ev_7e9af76119" className="mt-8 flex flex-col items-center gap-3 rounded-lg border border-border bg-muted p-8 text-center">
					<MailCheck className="size-10 text-primary" />
					<p data-ev-id="ev_2cb6345fee" className="text-sm text-muted-foreground">Falls ein Konto zu {email} existiert, haben wir Ihnen einen Link zum Zurücksetzen gesendet.</p>
				</div> :

      <form data-ev-id="ev_53119be411" onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
					<p data-ev-id="ev_21122dec25" className="text-muted-foreground">Wir senden Ihnen einen Link, mit dem Sie ein neues Passwort festlegen können.</p>
					{error ?
        <p data-ev-id="ev_bbbad87356" role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
							<AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
						</p> :
        null}
					<FormField id="forgot-email" label="E-Mail-Adresse" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
					<button data-ev-id="ev_6662234e04" type="submit" disabled={loading} className="flex h-12 items-center justify-center gap-2 rounded-md bg-primary font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60">
						{loading ? <Loader2 className="size-4 animate-spin" /> : null}
						Link senden
					</button>
				</form>
      }
			<p data-ev-id="ev_8f3e128b33" className="mt-8 text-center text-sm">
				<Link data-ev-id="ev_03bb36e89f" to="/login" className="font-semibold text-primary hover:underline">
					Zurück zur Anmeldung
				</Link>
			</p>
		</AuthShell>);

}