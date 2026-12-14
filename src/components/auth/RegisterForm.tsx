import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Loader2, AlertCircle, User, Building2, MailCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { sendLoginPin } from '@/lib/pin';
import { translateAuthError } from '@/lib/format';
import { DEFAULT_BRAND, readableText, type BrandLook } from '@/lib/brand';
import { FormField } from '@/components/auth/FormField';

type AccountType = 'privat' | 'geschaeft';

interface RegisterFormProps {
  brand?: BrandLook;
  /** Signs the user up as an end customer of this white-label tenant. */
  tenantSlug?: string;
  defaultType?: AccountType;
}

export function RegisterForm({ brand = DEFAULT_BRAND, tenantSlug, defaultType = 'privat' }: RegisterFormProps) {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState<AccountType>(defaultType);
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

  const isBusiness = !tenantSlug && accountType === 'geschaeft';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) {
      setError('Cloud Backend ist nicht verfügbar.');
      return;
    }
    if (password.length < 10) {
      setError('Das Passwort muss mindestens 10 Zeichen lang sein.');
      return;
    }
    if (!consent) {
      setError('Bitte akzeptieren Sie die AGB und nehmen Sie die Datenschutzerklärung zur Kenntnis.');
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: fullName.trim(),
          account_type: tenantSlug ? 'privat' : accountType,
          company_name: isBusiness ? company.trim() : null,
          tenant_slug: tenantSlug ?? null
        }
      }
    });
    if (signUpError) {
      setError(translateAuthError(signUpError.message));
      setLoading(false);
      return;
    }
    if (data.session) {
      let pinError: string | null = null;
      try {
        await sendLoginPin();
      } catch (err) {
        pinError = err instanceof Error ? err.message : 'Der Code konnte nicht gesendet werden.';
      }
      navigate('/verifizieren', { state: { sent: !pinError, pinError } });
      return;
    }
    setAwaitingConfirmation(true);
    setLoading(false);
  }

  if (awaitingConfirmation) {
    return (
      <div data-ev-id="ev_39a3c9449c" className="flex flex-col items-center gap-4 rounded-lg border border-border bg-muted p-8 text-center">
				<MailCheck className="size-10" style={{ color: brand.primary }} />
				<h2 data-ev-id="ev_8d382409ce" className="font-display text-xl font-bold">Bitte bestätigen Sie Ihre E-Mail</h2>
				<p data-ev-id="ev_8a507decd1" className="text-sm text-muted-foreground">Wir haben einen Bestätigungslink an {email} gesendet. Danach können Sie sich anmelden.</p>
			</div>);

  }

  const typeButton = (type: AccountType, label: string, Icon: typeof User) => {
    const active = accountType === type;
    return (
      <button data-ev-id="ev_28161078a4"
      type="button"
      onClick={() => setAccountType(type)}
      aria-pressed={active}
      className={`flex h-12 items-center justify-center gap-2 rounded-md border text-sm font-semibold transition ${
      active ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-white text-[#07131a] hover:border-primary/50'}`
      }>
        
				<Icon className="size-4" /> {label}
			</button>);

  };

  return (
    <form data-ev-id="ev_bc847faf88" onSubmit={handleSubmit} className="flex flex-col gap-5">
			{error ?
      <p data-ev-id="ev_1564ca02c0" role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
					<AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
				</p> :
      null}
			{!tenantSlug ?
      <div data-ev-id="ev_2df800851f" className="grid grid-cols-2 gap-3">
					{typeButton('privat', 'Privatkunde', User)}
					{typeButton('geschaeft', 'Geschäftskunde', Building2)}
				</div> :
      null}
			<FormField id="reg-name" label="Vor- und Nachname" autoComplete="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
			{isBusiness ?
      <FormField id="reg-company" label="Firmenname" autoComplete="organization" required value={company} onChange={(e) => setCompany(e.target.value)} /> :
      null}
			<FormField id="reg-email" label="E-Mail-Adresse" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
			<FormField
        id="reg-password"
        label="Passwort"
        type="password"
        autoComplete="new-password"
        required
        minLength={10}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        hint="Mindestens 10 Zeichen" />
      
			<label data-ev-id="ev_ff79235c29" className="flex items-start gap-3 text-sm text-muted-foreground">
				<input data-ev-id="ev_4da93905ac" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 accent-[#0f5c6e]" />
				<span data-ev-id="ev_1f0120adbc">
					Ich akzeptiere die{' '}
					<Link data-ev-id="ev_c0771ecb11" to="/agb" target="_blank" className="font-medium underline">
						AGB
					</Link>{' '}
					und habe die{' '}
					<Link data-ev-id="ev_b3ab39b0d1" to="/datenschutz" target="_blank" className="font-medium underline">
						Datenschutzerklärung
					</Link>{' '}
					zur Kenntnis genommen.
				</span>
			</label>
			<button data-ev-id="ev_94882f3ca6"
      type="submit"
      disabled={loading}
      className="flex h-12 items-center justify-center gap-2 rounded-md font-semibold transition hover:opacity-90 disabled:opacity-60"
      style={{ backgroundColor: brand.primary, color: readableText(brand.primary) }}>
        
				{loading ? <Loader2 className="size-4 animate-spin" /> : null}
				Konto erstellen
			</button>
		</form>);

}