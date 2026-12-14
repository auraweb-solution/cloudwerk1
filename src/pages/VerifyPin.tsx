import { useCallback, useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Loader2, MailOpen, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useActiveBranding } from '@/hooks/use-active-branding';
import { useSEO } from '@/hooks/use-seo';
import { sendLoginPin, verifyLoginPin } from '@/lib/pin';
import { brandFromRow, readableText } from '@/lib/brand';
import { AuthShell } from '@/components/auth/AuthShell';
import { FullPageLoader } from '@/components/FullPageLoader';

const EMPTY = ['', '', '', '', '', ''];

export default function VerifyPin() {
  const { user, loading, mfaVerified, mfaLoading, refreshMfa, signOut } = useAuth();
  const { branding } = useActiveBranding();
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as {sent?: boolean;pinError?: string | null;} | null;

  const [digits, setDigits] = useState<string[]>(EMPTY);
  const [error, setError] = useState<string | null>(state?.pinError ?? null);
  const [info, setInfo] = useState<string | null>(state?.sent ? 'Wir haben Ihnen einen 6-stelligen Code per E-Mail gesendet.' : null);
  const [cooldown, setCooldown] = useState(state?.sent ? 60 : 0);
  const [verifying, setVerifying] = useState(false);
  const [sending, setSending] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const autoSent = useRef(false);

  useSEO({ title: 'Code bestätigen – Cloudwerk365', description: 'Bestätigen Sie Ihre Anmeldung mit dem PIN aus Ihrer E-Mail.', noindex: true });

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const resend = useCallback(async () => {
    setSending(true);
    setError(null);
    try {
      await sendLoginPin();
      setInfo('Code gesendet. Bitte prüfen Sie auch Ihren Spam-Ordner.');
      setCooldown(60);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Der Code konnte nicht gesendet werden.');
    } finally {
      setSending(false);
    }
  }, []);

  // Send a code automatically if the user arrives here without one
  useEffect(() => {
    if (loading || mfaLoading || !user || mfaVerified || autoSent.current) return;
    autoSent.current = true;
    if (!state?.sent && !state?.pinError) void resend();
  }, [loading, mfaLoading, user, mfaVerified, state, resend]);

  async function verify(code: string) {
    setVerifying(true);
    setError(null);
    try {
      await verifyLoginPin(code);
      await refreshMfa();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Der Code ist ungültig.');
      setDigits(EMPTY);
      inputs.current[0]?.focus();
    } finally {
      setVerifying(false);
    }
  }

  function applyDigits(next: string[]) {
    setDigits(next);
    if (next.every((d) => d !== '')) void verify(next.join(''));
  }

  function handleChange(index: number, value: string) {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }
    const next = [...digits];
    const chars = clean.slice(0, 6 - index).split('');
    chars.forEach((c, i) => {
      next[index + i] = c;
    });
    const focusIndex = Math.min(index + chars.length, 5);
    inputs.current[focusIndex]?.focus();
    applyDigits(next);
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) inputs.current[index - 1]?.focus();
  }

  function handlePaste(e: ClipboardEvent<HTMLDivElement>) {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    e.preventDefault();
    const next = text.padEnd(6, ' ').split('').map((c) => c === ' ' ? '' : c);
    inputs.current[Math.min(text.length, 5)]?.focus();
    applyDigits(next);
  }

  if (loading || user && mfaLoading && !verifying) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (mfaVerified) return <Navigate to="/dashboard" replace />;

  const brand = branding ? brandFromRow(branding) : null;
  const primary = brand?.primary ?? '#0f5c6e';

  return (
    <AuthShell brand={brand}>
			<span data-ev-id="ev_7050df3fe2" className="grid size-14 place-items-center rounded-lg" style={{ backgroundColor: `${primary}1a`, color: primary }}>
				<MailOpen className="size-7" />
			</span>
			<h1 data-ev-id="ev_c457cdaca3" className="mt-6 font-display text-3xl font-bold tracking-tight text-[#07131a]">Code aus Ihrer E-Mail</h1>
			<p data-ev-id="ev_82dc20e638" className="mt-2 text-muted-foreground">
				Geben Sie den 6-stelligen Code ein, den wir an <strong data-ev-id="ev_dfee8f5cf1" className="text-[#07131a]">{user.email}</strong> gesendet haben.
			</p>

			{info && !error ?
      <p data-ev-id="ev_663e04439b" className="mt-6 flex items-start gap-2 rounded-md border border-primary/20 bg-primary/5 p-3 text-sm text-primary">
					<CheckCircle2 className="mt-0.5 size-4 shrink-0" /> {info}
				</p> :
      null}
			{error ?
      <p data-ev-id="ev_a102fa80f8" role="alert" className="mt-6 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
					<AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
				</p> :
      null}

			<div data-ev-id="ev_ef4283934e" className="mt-8 grid grid-cols-6 gap-2 sm:gap-3" onPaste={handlePaste}>
				{digits.map((d, i) =>
        <input data-ev-id="ev_21d95c13c4"
        key={i}
        ref={(el) => {
          inputs.current[i] = el;
        }}
        value={d}
        onChange={(e) => handleChange(i, e.target.value)}
        onKeyDown={(e) => handleKeyDown(i, e)}
        inputMode="numeric"
        autoComplete={i === 0 ? 'one-time-code' : 'off'}
        maxLength={6}
        disabled={verifying}
        aria-label={`Ziffer ${i + 1}`}
        autoFocus={i === 0}
        className="h-14 w-full rounded-md border-2 border-input bg-white text-center font-display text-2xl font-bold text-[#07131a] outline-none transition focus:border-ring disabled:opacity-60 sm:h-16" />

        )}
			</div>

			<button data-ev-id="ev_cb35d62c50"
      type="button"
      onClick={() => void verify(digits.join(''))}
      disabled={verifying || digits.some((d) => !d)}
      className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-md font-semibold transition hover:opacity-90 disabled:opacity-50"
      style={{ backgroundColor: primary, color: readableText(primary) }}>
        
				{verifying ? <Loader2 className="size-4 animate-spin" /> : null}
				Code bestätigen
			</button>

			<div data-ev-id="ev_1dcac4d434" className="mt-6 flex flex-col items-center gap-3 text-sm">
				<button data-ev-id="ev_17a245af77" type="button" onClick={() => void resend()} disabled={cooldown > 0 || sending} className="font-medium disabled:text-muted-foreground" style={cooldown > 0 || sending ? undefined : { color: primary }}>
					{sending ? 'Wird gesendet …' : cooldown > 0 ? `Neuen Code anfordern (${cooldown} s)` : 'Neuen Code anfordern'}
				</button>
				<button data-ev-id="ev_09afae54cc"
        type="button"
        onClick={async () => {
          await signOut();
          navigate('/login', { replace: true });
        }}
        className="text-muted-foreground hover:text-[#07131a]">
          
					Mit anderem Konto anmelden
				</button>
			</div>
			<p data-ev-id="ev_9958169af3" className="mt-8 text-center text-xs text-muted-foreground">Der Code ist 10 Minuten gültig und wird nach 5 Fehlversuchen gesperrt.</p>
		</AuthShell>);

}