import { useState, type FormEvent } from 'react';
import { Loader2, Upload, Copy, Check, ExternalLink, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/helpers';
import { useAuth } from '@/contexts/AuthContext';
import { readableText } from '@/lib/brand';
import { FormField } from '@/components/auth/FormField';
import { checkImageContent } from '@/lib/image-moderation';

const SLUG_RE = /^[a-z0-9][a-z0-9-]{2,39}$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

interface BrandingPanelProps {
  branding: Tables<'brandings'> | null;
  onSaved: () => void;
}

export function BrandingPanel({ branding, onSaved }: BrandingPanelProps) {
  const { user, profile } = useAuth();
  const [brandName, setBrandName] = useState(branding?.brand_name ?? profile?.company_name ?? '');
  const [slug, setSlug] = useState(branding?.slug ?? '');
  const [primary, setPrimary] = useState(branding?.primary_color ?? '#0f5c6e');
  const [accent, setAccent] = useState(branding?.accent_color ?? '#c6f24e');
  const [supportEmail, setSupportEmail] = useState(branding?.support_email ?? '');
  const [welcome, setWelcome] = useState(branding?.welcome_text ?? '');
  const [logoUrl, setLogoUrl] = useState<string | null>(branding?.logo_url ?? null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const portalUrl = `${window.location.origin}/portal/${slug || 'ihre-marke'}`;

  async function uploadLogo(file: File | undefined) {
    if (!file || !supabase || !user) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return setError('Bitte wählen Sie eine Bilddatei.');
    if (file.size > 2 * 1024 * 1024) return setError('Das Logo darf maximal 2 MB groß sein.');
    setUploading(true);
    setError(null);
    const moderation = await checkImageContent(file);
    if (!moderation.ok) {
      setUploading(false);
      return setError((moderation as {reason: string;}).reason);
    }
    const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
    const path = `${user.id}/logo-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from('brand-logos').upload(path, file, { contentType: file.type });
    setUploading(false);
    if (uploadError) return setError('Logo konnte nicht hochgeladen werden.');
    const { data } = supabase.storage.from('brand-logos').getPublicUrl(path);
    setLogoUrl(data.publicUrl);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !user) return;
    setError(null);
    setSuccess(null);
    const cleanSlug = slug.trim().toLowerCase();
    if (!SLUG_RE.test(cleanSlug)) return setError('Die Portal-Adresse darf nur Kleinbuchstaben, Zahlen und Bindestriche enthalten (3–40 Zeichen).');
    if (!HEX_RE.test(primary) || !HEX_RE.test(accent)) return setError('Bitte geben Sie gültige Farben im Format #RRGGBB an.');
    setSaving(true);
    const { error: saveError } = await supabase.from('brandings').upsert({
      user_id: user.id,
      slug: cleanSlug,
      brand_name: brandName.trim(),
      primary_color: primary,
      accent_color: accent,
      support_email: supportEmail.trim() || null,
      welcome_text: welcome.trim() || null,
      logo_url: logoUrl
    });
    setSaving(false);
    if (saveError) {
      setError(saveError.code === '23505' ? 'Diese Portal-Adresse ist bereits vergeben.' : 'Branding konnte nicht gespeichert werden.');
      return;
    }
    setSlug(cleanSlug);
    setSuccess('Branding gespeichert. Ihr Dashboard und Kundenportal nutzen jetzt Ihre Marke.');
    onSaved();
  }

  function copyUrl() {
    const textarea = document.createElement('textarea');
    textarea.value = portalUrl;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const colorField = (id: string, label: string, value: string, onChange: (v: string) => void) =>
  <label data-ev-id="ev_f4db951dd4" htmlFor={id} className="flex flex-col gap-1.5">
			<span data-ev-id="ev_8ada5e8575" className="text-sm font-medium text-[#07131a]">{label}</span>
			<span data-ev-id="ev_34c3c2fa3f" className="flex h-11 items-center gap-2 rounded-md border border-input bg-white px-2">
				<input data-ev-id="ev_aaa854bc34" type="color" value={HEX_RE.test(value) ? value : '#000000'} onChange={(e) => onChange(e.target.value)} className="size-8 cursor-pointer rounded border-0 bg-transparent" aria-label={`${label} wählen`} />
				<input data-ev-id="ev_c526e68f33" id={id} value={value} onChange={(e) => onChange(e.target.value)} className="h-full flex-1 bg-transparent font-mono text-sm uppercase outline-none" maxLength={7} />
			</span>
		</label>;


  return (
    <div data-ev-id="ev_a99be16eaa" className="grid gap-6 xl:grid-cols-[1fr_400px]">
			<form data-ev-id="ev_c9fc6e6daa" onSubmit={handleSave} className="flex flex-col gap-5 rounded-xl border border-border bg-white p-6">
				<div data-ev-id="ev_a799c048b9">
					<h2 data-ev-id="ev_7f793521ba" className="font-display text-xl font-bold text-[#07131a]">Ihre Marke</h2>
					<p data-ev-id="ev_6f7054451d" className="mt-1 text-sm text-muted-foreground">So erscheint die Cloud für Sie und Ihre Kunden – inklusive der E-Mails mit dem Anmelde-Code.</p>
				</div>
				{error ?
        <p data-ev-id="ev_8a3d9f98bd" role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
						<AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
					</p> :
        null}
				{success ?
        <p data-ev-id="ev_9a7420c838" className="flex items-start gap-2 rounded-md border border-primary/20 bg-primary/5 p-3 text-sm text-primary">
						<CheckCircle2 className="mt-0.5 size-4 shrink-0" /> {success}
					</p> :
        null}
				<div data-ev-id="ev_42e5cc249a" className="grid gap-5 sm:grid-cols-2">
					<FormField id="brand-name" label="Markenname" required minLength={2} maxLength={60} value={brandName} onChange={(e) => setBrandName(e.target.value)} />
					<FormField id="brand-slug" label="Portal-Adresse" required value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} placeholder="meine-firma" hint="Kleinbuchstaben, Zahlen, Bindestriche" />
					{colorField('brand-primary', 'Hauptfarbe', primary, setPrimary)}
					{colorField('brand-accent', 'Akzentfarbe', accent, setAccent)}
					<FormField id="brand-support" label="Support-E-Mail (optional)" type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
					<div data-ev-id="ev_2ee214499c" className="flex flex-col gap-1.5">
						<span data-ev-id="ev_aa70c76f4f" className="text-sm font-medium text-[#07131a]">Logo</span>
						<label data-ev-id="ev_759005793e" className="flex h-11 cursor-pointer items-center gap-2 rounded-md border border-dashed border-input px-3 text-sm text-muted-foreground transition hover:border-ring">
							{uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
							{logoUrl ? 'Logo ersetzen' : 'Logo hochladen (max. 2 MB)'}
							<input data-ev-id="ev_27752e5943" type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => void uploadLogo(e.target.files?.[0])} />
						</label>
					</div>
				</div>
				<label data-ev-id="ev_a01b61ccf6" htmlFor="brand-welcome" className="flex flex-col gap-1.5">
					<span data-ev-id="ev_f0344a4692" className="text-sm font-medium text-[#07131a]">Begrüßungstext im Kundenportal</span>
					<textarea data-ev-id="ev_d370bcc2f8"
          id="brand-welcome"
          value={welcome}
          onChange={(e) => setWelcome(e.target.value)}
          maxLength={280}
          rows={3}
          placeholder="Willkommen in Ihrer sicheren Cloud."
          className="rounded-md border border-input bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-ring focus:ring-4 focus:ring-ring/15" />
          
				</label>
				<button data-ev-id="ev_11cac36891" type="submit" disabled={saving} className="flex h-11 w-fit items-center gap-2 rounded-md px-6 font-semibold transition hover:opacity-90 disabled:opacity-60" style={{ backgroundColor: primary, color: readableText(primary) }}>
					{saving ? <Loader2 className="size-4 animate-spin" /> : null}
					Branding speichern
				</button>
			</form>

			<div data-ev-id="ev_2db3073d56" className="flex flex-col gap-4">
				<div data-ev-id="ev_773060008f" className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
					<div data-ev-id="ev_76f08fb2f8" className="flex items-center gap-3 px-5 py-4 transition-colors duration-500" style={{ backgroundColor: primary, color: readableText(primary) }}>
						{logoUrl ? <img data-ev-id="ev_98a760f9b6" src={logoUrl} alt="Logo-Vorschau" className="h-8 w-auto max-w-[120px] rounded bg-white/90 object-contain p-0.5" /> : null}
						<span data-ev-id="ev_9d688e97b8" className="font-display font-bold">{brandName || 'Ihre Marke'}</span>
					</div>
					<div data-ev-id="ev_3faf051557" className="flex flex-col gap-3 p-5">
						<p data-ev-id="ev_c5f55405d7" className="text-sm text-muted-foreground">{welcome || 'Willkommen in Ihrer sicheren Cloud.'}</p>
						<div data-ev-id="ev_580d80a602" className="h-9 rounded-md border border-input" />
						<div data-ev-id="ev_443a193c89" className="h-9 rounded-md border border-input" />
						<div data-ev-id="ev_154b5d09f4" className="flex h-10 items-center justify-center rounded-md text-sm font-semibold transition-colors duration-500" style={{ backgroundColor: accent, color: readableText(accent) }}>
							Anmelden
						</div>
					</div>
					<p data-ev-id="ev_8c84e7e166" className="border-t border-border px-5 py-2.5 text-center text-xs text-muted-foreground">Live-Vorschau Ihres Kundenportals</p>
				</div>

				<div data-ev-id="ev_28798c48d2" className="rounded-xl border border-border bg-white p-5">
					<p data-ev-id="ev_8643c430e6" className="text-sm font-semibold text-[#07131a]">Link zu Ihrem Kundenportal</p>
					<p data-ev-id="ev_ad57732022" className="mt-1 text-xs text-muted-foreground">Kunden, die sich hier registrieren, sehen nur Ihre Marke und erscheinen unter „Kunden“.</p>
					<div data-ev-id="ev_0ecaae34cd" className="mt-3 flex items-center gap-2 rounded-md bg-muted p-2">
						<code data-ev-id="ev_39c39b57c1" className="min-w-0 flex-1 truncate px-1 text-xs">{portalUrl}</code>
						<button data-ev-id="ev_22b6c7a114" type="button" onClick={copyUrl} className="grid size-8 place-items-center rounded bg-white text-muted-foreground hover:text-[#07131a]" aria-label="Link kopieren">
							{copied ? <Check className="size-4 text-primary" /> : <Copy className="size-4" />}
						</button>
						{branding ?
            <a data-ev-id="ev_160cadfac1" href={`/portal/${branding.slug}`} target="_blank" rel="noreferrer" className="grid size-8 place-items-center rounded bg-white text-muted-foreground hover:text-[#07131a]" aria-label="Portal öffnen">
								<ExternalLink className="size-4" />
							</a> :
            null}
					</div>
				</div>
			</div>
		</div>);

}