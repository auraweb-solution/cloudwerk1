import { useMemo, useState, type FormEvent } from 'react';
import { Loader2, Send, AlertCircle, CheckCircle2, Mail, Server, Palette, ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/helpers';
import { useAuth } from '@/contexts/AuthContext';
import { readableText } from '@/lib/brand';
import { sendBrandingTestEmail } from '@/lib/pin';
import { DEFAULT_EMAIL_FOOTER, DEFAULT_EMAIL_INTRO, renderPinEmail } from '@/lib/email-template';
import { FormField } from '@/components/auth/FormField';

interface EmailBrandingPanelProps {
  branding: Tables<'brandings'> | null;
  onSaved: () => void;
  onGoToBranding: () => void;
}

const SAMPLE_PIN = '482915';

export function EmailBrandingPanel({ branding, onSaved, onGoToBranding }: EmailBrandingPanelProps) {
  const { user, profile } = useAuth();
  const [senderName, setSenderName] = useState(branding?.email_sender_name ?? branding?.brand_name ?? '');
  const [intro, setIntro] = useState(branding?.email_intro ?? DEFAULT_EMAIL_INTRO);
  const [footer, setFooter] = useState(branding?.email_footer ?? DEFAULT_EMAIL_FOOTER);
  const [showLogo, setShowLogo] = useState(branding?.email_show_logo ?? true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const preview = useMemo(
    () =>
    branding ?
    renderPinEmail({
      brandName: branding.brand_name,
      primary: branding.primary_color,
      accent: branding.accent_color,
      logoUrl: branding.logo_url,
      showLogo,
      greeting: profile?.full_name ? `Hallo ${profile.full_name},` : 'Hallo,',
      intro: intro.trim() || DEFAULT_EMAIL_INTRO,
      pin: SAMPLE_PIN,
      ttlMinutes: 10,
      footer: footer.trim() || DEFAULT_EMAIL_FOOTER,
      supportEmail: branding.support_email
    }) :
    '',
    [branding, showLogo, intro, footer, profile?.full_name]
  );

  if (!branding) {
    return (
      <div data-ev-id="ev_e26ff846e1" className="flex flex-col items-start gap-4 rounded-xl border border-border bg-white p-8">
				<span data-ev-id="ev_99621997d9" className="grid size-12 place-items-center rounded-lg bg-primary/10 text-primary">
					<Palette className="size-6" />
				</span>
				<div data-ev-id="ev_13124de982">
					<h2 data-ev-id="ev_7e1c1df373" className="font-display text-xl font-bold text-[#07131a]">Zuerst Ihre Marke anlegen</h2>
					<p data-ev-id="ev_fe8244818a" className="mt-1 max-w-lg text-sm text-muted-foreground">
						Das E-Mail-Branding nutzt Logo, Farben und Support-Adresse aus Ihrem White-Label-Branding. Legen Sie dieses zuerst an.
					</p>
				</div>
				<button data-ev-id="ev_4938b5fdf8" type="button" onClick={onGoToBranding} className="h-11 rounded-md bg-primary px-6 font-semibold text-primary-foreground transition hover:opacity-90">
					Zum Branding
				</button>
			</div>);

  }

  const primary = branding.primary_color;
  const displaySender = senderName.trim() || branding.brand_name;
  const dirty =
  (senderName.trim() || null) !== (branding.email_sender_name ?? branding.brand_name) ||
  intro.trim() !== (branding.email_intro ?? DEFAULT_EMAIL_INTRO) ||
  footer.trim() !== (branding.email_footer ?? DEFAULT_EMAIL_FOOTER) ||
  showLogo !== branding.email_show_logo;

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !user) return;
    setError(null);
    setSuccess(null);
    if (/[<>"\r\n]/.test(senderName)) return setError('Der Absendername darf keine Sonderzeichen wie < > " enthalten.');
    setSaving(true);
    const { error: saveError } = await supabase.
    from('brandings').
    update({
      email_sender_name: senderName.trim() || null,
      email_intro: intro.trim() || null,
      email_footer: footer.trim() || null,
      email_show_logo: showLogo
    }).
    eq('user_id', user.id);
    setSaving(false);
    if (saveError) return setError('E-Mail-Branding konnte nicht gespeichert werden.');
    setSuccess('Gespeichert. Alle künftigen Anmelde-E-Mails Ihrer Kunden nutzen dieses Design.');
    onSaved();
  }

  async function handleTest() {
    setError(null);
    setSuccess(null);
    setTesting(true);
    try {
      await sendBrandingTestEmail();
      setSuccess(`Testmail an ${user?.email ?? 'Ihre Adresse'} gesendet.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Testmail konnte nicht gesendet werden.');
    } finally {
      setTesting(false);
    }
  }

  return (
    <div data-ev-id="ev_7d359d5ac7" className="grid gap-6 xl:grid-cols-[1fr_480px]">
			<div data-ev-id="ev_7aed9578e9" className="flex flex-col gap-6">
				<form data-ev-id="ev_4d493ded3c" onSubmit={handleSave} className="flex flex-col gap-5 rounded-xl border border-border bg-white p-6">
					<div data-ev-id="ev_1d828bd212">
						<h2 data-ev-id="ev_14e21687d5" className="font-display text-xl font-bold text-[#07131a]">Anmelde-E-Mail gestalten</h2>
						<p data-ev-id="ev_7162493b4b" className="mt-1 text-sm text-muted-foreground">Gilt für die PIN-E-Mails an Sie und alle Endkunden Ihres Portals.</p>
					</div>
					{error ?
          <p data-ev-id="ev_ea00c94e61" role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
							<AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
						</p> :
          null}
					{success ?
          <p data-ev-id="ev_92bcc090b6" className="flex items-start gap-2 rounded-md border border-primary/20 bg-primary/5 p-3 text-sm text-primary">
							<CheckCircle2 className="mt-0.5 size-4 shrink-0" /> {success}
						</p> :
          null}

					<FormField id="mail-sender" label="Absendername" maxLength={60} value={senderName} onChange={(e) => setSenderName(e.target.value)} placeholder={branding.brand_name} hint="So erscheint der Absender im Posteingang" />

					<label data-ev-id="ev_fe16f08154" htmlFor="mail-intro" className="flex flex-col gap-1.5">
						<span data-ev-id="ev_c10714024f" className="text-sm font-medium text-[#07131a]">Einleitungstext</span>
						<textarea data-ev-id="ev_4aedd4e13c" id="mail-intro" value={intro} onChange={(e) => setIntro(e.target.value)} maxLength={400} rows={3} className="rounded-md border border-input bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-ring focus:ring-4 focus:ring-ring/15" />
					</label>

					<label data-ev-id="ev_2ee52ab4de" htmlFor="mail-footer" className="flex flex-col gap-1.5">
						<span data-ev-id="ev_446af2698e" className="text-sm font-medium text-[#07131a]">Fußzeile</span>
						<textarea data-ev-id="ev_d6dca31bf5" id="mail-footer" value={footer} onChange={(e) => setFooter(e.target.value)} maxLength={400} rows={3} className="rounded-md border border-input bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-ring focus:ring-4 focus:ring-ring/15" />
						<span data-ev-id="ev_b11ff3696c" className="text-xs text-muted-foreground">Tipp: Firmenanschrift oder Impressums-Hinweis eintragen.</span>
					</label>

					<label data-ev-id="ev_f6760a78ef" className="flex cursor-pointer items-center gap-3 text-sm text-[#07131a]">
						<input data-ev-id="ev_4910318a72" type="checkbox" checked={showLogo} onChange={(e) => setShowLogo(e.target.checked)} className="size-4" style={{ accentColor: primary }} />
						Logo im E-Mail-Kopf anzeigen {branding.logo_url ? null : <span data-ev-id="ev_fbe269609c" className="text-muted-foreground">(noch kein Logo hinterlegt)</span>}
					</label>

					<div data-ev-id="ev_352ced3957" className="flex flex-wrap items-center gap-3">
						<button data-ev-id="ev_78add02300" type="submit" disabled={saving || !dirty} className="flex h-11 items-center gap-2 rounded-md px-6 font-semibold transition hover:opacity-90 disabled:opacity-50" style={{ backgroundColor: primary, color: readableText(primary) }}>
							{saving ? <Loader2 className="size-4 animate-spin" /> : null}
							Speichern
						</button>
						<button data-ev-id="ev_22816c641b"
            type="button"
            onClick={() => void handleTest()}
            disabled={testing || dirty}
            className="flex h-11 items-center gap-2 rounded-md border border-input px-5 text-sm font-semibold text-[#07131a] transition hover:bg-muted disabled:opacity-50"
            title={dirty ? 'Bitte zuerst speichern' : undefined}>
              
							{testing ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
							Testmail an mich senden
						</button>
						{dirty ? <span data-ev-id="ev_8b0df6fb5d" className="text-xs text-muted-foreground">Ungespeicherte Änderungen</span> : null}
					</div>
				</form>

				<div data-ev-id="ev_e9fe36ad64" className="grid gap-4 sm:grid-cols-2">
					<div data-ev-id="ev_4e5997fa18" className="flex gap-3 rounded-xl border border-border bg-white p-5">
						<Server className="mt-0.5 size-5 shrink-0" style={{ color: primary }} />
						<div data-ev-id="ev_9e1cb699c5" className="text-sm">
							<p data-ev-id="ev_cdf900d0b3" className="font-semibold text-[#07131a]">Versand über Hostinger-Mailserver</p>
							<p data-ev-id="ev_5dd01e6ccd" className="mt-1 text-muted-foreground">Alle E-Mails laufen verschlüsselt (SSL) über Ihren eigenen Mailserver – kein externer Versanddienst.</p>
						</div>
					</div>
					<div data-ev-id="ev_c2a40b1706" className="flex gap-3 rounded-xl border border-border bg-white p-5">
						<ShieldCheck className="mt-0.5 size-5 shrink-0" style={{ color: primary }} />
						<div data-ev-id="ev_1cc19bda6f" className="text-sm">
							<p data-ev-id="ev_5fc13f4026" className="font-semibold text-[#07131a]">Antworten an Ihren Support</p>
							<p data-ev-id="ev_1ff670c14a" className="mt-1 text-muted-foreground">{branding.support_email ? `Antworten gehen an ${branding.support_email}.` : 'Hinterlegen Sie im Branding eine Support-E-Mail für Antworten.'}</p>
						</div>
					</div>
				</div>
			</div>

			<div data-ev-id="ev_8e20d31f01" className="flex flex-col overflow-hidden rounded-xl border border-border bg-white shadow-sm">
				<div data-ev-id="ev_e7a2c154e7" className="flex flex-col gap-1 border-b border-border px-5 py-4 text-sm">
					<p data-ev-id="ev_9a6a6b4260" className="flex items-center gap-2 text-muted-foreground">
						<Mail className="size-4" /> Live-Vorschau
					</p>
					<p data-ev-id="ev_cb104bdbb1" className="truncate">
						<span data-ev-id="ev_e95d99e4ad" className="text-muted-foreground">Von: </span>
						<span data-ev-id="ev_bed36afc84" className="font-semibold text-[#07131a]">{displaySender}</span>
					</p>
					<p data-ev-id="ev_55b9af455c" className="truncate">
						<span data-ev-id="ev_ba8351846f" className="text-muted-foreground">Betreff: </span>
						<span data-ev-id="ev_0ba0644a8e" className="text-[#07131a]">
							{SAMPLE_PIN} ist Ihr Anmelde-Code für {branding.brand_name}
						</span>
					</p>
				</div>
				<iframe data-ev-id="ev_859610c031" title="Vorschau der Anmelde-E-Mail" srcDoc={preview} sandbox="" className="h-[560px] w-full bg-muted" />
			</div>
		</div>);

}