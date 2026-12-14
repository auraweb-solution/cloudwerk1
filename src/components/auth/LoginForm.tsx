import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Loader2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { sendLoginPin } from '@/lib/pin';
import { translateAuthError } from '@/lib/format';
import { DEFAULT_BRAND, readableText, type BrandLook } from '@/lib/brand';
import { FormField } from '@/components/auth/FormField';

export function LoginForm({ brand = DEFAULT_BRAND }: {brand?: BrandLook;}) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) {
      setError('Cloud Backend ist nicht verfügbar.');
      return;
    }
    setLoading(true);
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) {
      setError(translateAuthError(signInError.message));
      setLoading(false);
      return;
    }
    let pinError: string | null = null;
    try {
      await sendLoginPin();
    } catch (err) {
      pinError = err instanceof Error ? err.message : 'Der Code konnte nicht gesendet werden.';
    }
    navigate('/verifizieren', { state: { sent: !pinError, pinError } });
  }

  return (
    <form data-ev-id="ev_35fceb1ba8" onSubmit={handleSubmit} className="flex flex-col gap-5">
			{error ?
      <p data-ev-id="ev_8c3b63dd3d" role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
					<AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
				</p> :
      null}
			<FormField id="login-email" label="E-Mail-Adresse" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@beispiel.de" />
			<div data-ev-id="ev_3f904d3a75" className="relative">
				<FormField
          id="login-password"
          label="Passwort"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)} />
        
				<button data-ev-id="ev_b41da1aa1e"
        type="button"
        onClick={() => setShowPassword((v) => !v)}
        className="absolute right-1 bottom-0 grid size-11 place-items-center text-muted-foreground hover:text-[#07131a]"
        aria-label={showPassword ? 'Passwort verbergen' : 'Passwort anzeigen'}>
          
					{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
				</button>
			</div>
			<div data-ev-id="ev_baad24d1a2" className="-mt-2 flex justify-end">
				<Link data-ev-id="ev_787b7cb1d3" to="/passwort-vergessen" className="text-sm font-medium hover:underline" style={{ color: brand.primary }}>
					Passwort vergessen?
				</Link>
			</div>
			<button data-ev-id="ev_301f7db279"
      type="submit"
      disabled={loading}
      className="flex h-12 items-center justify-center gap-2 rounded-md font-semibold transition hover:opacity-90 disabled:opacity-60"
      style={{ backgroundColor: brand.primary, color: readableText(brand.primary) }}>
        
				{loading ? <Loader2 className="size-4 animate-spin" /> : null}
				Weiter zur PIN-Bestätigung
			</button>
			<p data-ev-id="ev_0da4ba3796" className="text-center text-xs text-muted-foreground">Nach dem Passwort senden wir Ihnen einen 6-stelligen Code per E-Mail.</p>
		</form>);

}