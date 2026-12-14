import { useState, type FormEvent } from 'react';
import { Loader2, Download, ShieldCheck, Trash2, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { formatBytes, formatDate } from '@/lib/format';
import { readableText } from '@/lib/brand';
import { FormField } from '@/components/auth/FormField';

const PLAN_LABELS: Record<string, string> = {
  privat_start: 'Privat · Start',
  business_trial: 'Geschäft · Testphase'
};

export function AccountPanel({ primary }: {primary: string;}) {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [company, setCompany] = useState(profile?.company_name ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [exporting, setExporting] = useState(false);

  if (!profile || !user) return null;
  const isBusiness = profile.account_type === 'geschaeft';

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !user) return;
    setSaving(true);
    setSaved(false);
    await supabase.
    from('profiles').
    update({ full_name: fullName.trim(), ...(isBusiness ? { company_name: company.trim() } : {}) }).
    eq('id', user.id);
    await refreshProfile();
    setSaving(false);
    setSaved(true);
  }

  async function exportData() {
    if (!supabase || !user) return;
    setExporting(true);
    const [{ data: files }, { data: branding }] = await Promise.all([
    supabase.from('files').select('name, size_bytes, mime_type, created_at').eq('user_id', user.id),
    supabase.from('brandings').select('*').eq('user_id', user.id).maybeSingle()]
    );
    const payload = { exportiert_am: new Date().toISOString(), konto: { email: user.email, erstellt_am: user.created_at }, profil: profile, dateien: files ?? [], branding: branding ?? null };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `datenexport-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExporting(false);
  }

  return (
    <div data-ev-id="ev_a157c2ef76" className="grid gap-6 lg:grid-cols-2">
			<form data-ev-id="ev_9e616b5b3c" onSubmit={handleSave} className="flex flex-col gap-5 rounded-xl border border-border bg-white p-6">
				<h2 data-ev-id="ev_a885065475" className="font-display text-xl font-bold text-[#07131a]">Persönliche Daten</h2>
				<FormField id="acc-name" label="Vor- und Nachname" value={fullName} onChange={(e) => setFullName(e.target.value)} />
				{isBusiness ? <FormField id="acc-company" label="Firmenname" value={company} onChange={(e) => setCompany(e.target.value)} /> : null}
				<FormField id="acc-email" label="E-Mail-Adresse" value={user.email ?? ''} disabled readOnly />
				<div data-ev-id="ev_e8bc65cadb" className="flex items-center gap-4">
					<button data-ev-id="ev_7de6e85c68" type="submit" disabled={saving} className="flex h-11 items-center gap-2 rounded-md px-6 font-semibold transition hover:opacity-90 disabled:opacity-60" style={{ backgroundColor: primary, color: readableText(primary) }}>
						{saving ? <Loader2 className="size-4 animate-spin" /> : null}
						Speichern
					</button>
					{saved ?
          <span data-ev-id="ev_914f75a130" className="flex items-center gap-1.5 text-sm text-primary">
							<CheckCircle2 className="size-4" /> Gespeichert
						</span> :
          null}
				</div>
			</form>

			<div data-ev-id="ev_c6b27f3fa9" className="flex flex-col gap-6">
				<div data-ev-id="ev_98947a6fab" className="rounded-xl border border-border bg-white p-6">
					<h2 data-ev-id="ev_d252c1d9ba" className="font-display text-xl font-bold text-[#07131a]">Vertrag & Sicherheit</h2>
					<dl data-ev-id="ev_86641de396" className="mt-4 grid grid-cols-2 gap-4 text-sm">
						<div data-ev-id="ev_1de0287cad">
							<dt data-ev-id="ev_86c1203794" className="text-muted-foreground">Kontotyp</dt>
							<dd data-ev-id="ev_66216cdd4b" className="font-medium text-[#07131a]">{isBusiness ? 'Geschäftskunde' : 'Privatkunde'}</dd>
						</div>
						<div data-ev-id="ev_1043d19ca5">
							<dt data-ev-id="ev_789aa01bb0" className="text-muted-foreground">Tarif</dt>
							<dd data-ev-id="ev_e8b840c85e" className="font-medium text-[#07131a]">{PLAN_LABELS[profile.plan] ?? profile.plan}</dd>
						</div>
						<div data-ev-id="ev_f74aebffee">
							<dt data-ev-id="ev_d211050fcd" className="text-muted-foreground">Speicher</dt>
							<dd data-ev-id="ev_7eed702c0c" className="font-medium text-[#07131a]">{formatBytes(profile.storage_quota_bytes)}</dd>
						</div>
						<div data-ev-id="ev_9ee05a7115">
							<dt data-ev-id="ev_f7b1b2db46" className="text-muted-foreground">Kunde seit</dt>
							<dd data-ev-id="ev_64b62a1719" className="font-medium text-[#07131a]">{formatDate(profile.created_at)}</dd>
						</div>
					</dl>
					<p data-ev-id="ev_3de88b2424" className="mt-5 flex items-center gap-2 rounded-md bg-muted p-3 text-sm text-[#07131a]">
						<ShieldCheck className="size-4 shrink-0" style={{ color: primary }} /> Zwei-Faktor-Anmeldung per E-Mail-PIN ist aktiv.
					</p>
				</div>

				<div data-ev-id="ev_cffebc3d73" className="rounded-xl border border-border bg-white p-6">
					<h2 data-ev-id="ev_0b9850a15d" className="font-display text-xl font-bold text-[#07131a]">Ihre Daten (DSGVO)</h2>
					<p data-ev-id="ev_59e713e1ff" className="mt-1 text-sm text-muted-foreground">Exportieren Sie alle gespeicherten Konto- und Dateiinformationen (Art. 15 & 20 DSGVO).</p>
					<div data-ev-id="ev_7542cc4f6d" className="mt-4 flex flex-wrap gap-3">
						<button data-ev-id="ev_75e4ac0f9e" type="button" onClick={() => void exportData()} disabled={exporting} className="flex h-10 items-center gap-2 rounded-md border border-input px-4 text-sm font-semibold text-[#07131a] transition hover:bg-muted disabled:opacity-60">
							{exporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
							Daten exportieren
						</button>
						<a data-ev-id="ev_270b9709e2"
            href={`mailto:datenschutz@cloudwerk365.de?subject=${encodeURIComponent('Antrag auf Kontolöschung')}&body=${encodeURIComponent(`Bitte löschen Sie mein Konto (${user.email}).`)}`}
            className="flex h-10 items-center gap-2 rounded-md border border-destructive/30 px-4 text-sm font-semibold text-destructive transition hover:bg-destructive/5">
              
							<Trash2 className="size-4" /> Löschung beantragen
						</a>
					</div>
				</div>
			</div>
		</div>);

}