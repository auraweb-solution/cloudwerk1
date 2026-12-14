import { useMemo, useState, type ElementType } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  Clock,
  HardDrive,
  FileText,
  ArrowUpDown,
  Users,
  UploadCloud,
  Palette,
  Mail,
  Download,
  Music,
  ShieldCheck,
  ShieldAlert,
  Trash2,
  Loader2,
  Monitor,
  AlertCircle,
  UserCog,
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronRight } from
'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useDashboardStats } from '@/hooks/use-dashboard-stats';
import { formatBytes } from '@/lib/format';
import { readableText } from '@/lib/brand';
import { describeDevice } from '@/lib/device';
import { CATEGORY_LABELS, CATEGORY_ORDER, categoryOf, isAudioFile, type FileCategory } from '@/lib/file-categories';
import type { DashboardTab, PlayHandler } from './types';

const dateTime = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short' });
const TRAFFIC_DAYS = 14;
const MB = 1024 * 1024;

interface OverviewPanelProps {
  primary: string;
  accent: string;
  isBusiness: boolean;
  onNavigate: (tab: DashboardTab) => void;
  onPlay: PlayHandler;
}

const EVENT_META: Record<string, {label: string;icon: ElementType;color: string;}> = {
  upload: { label: 'Hochgeladen', icon: ArrowUpFromLine, color: '#0f766e' },
  download: { label: 'Heruntergeladen', icon: ArrowDownToLine, color: '#2563eb' },
  delete: { label: 'Gelöscht', icon: Trash2, color: '#64748b' },
  blocked: { label: 'Blockiert', icon: ShieldAlert, color: '#dc2626' }
};

export function OverviewPanel({ primary, accent, isBusiness, onNavigate, onPlay }: OverviewPanelProps) {
  const { profile } = useAuth();
  const { files, events, logins, customerCount, loading, error } = useDashboardStats();
  const [pieMode, setPieMode] = useState<'count' | 'bytes'>('count');

  const used = files.reduce((s, f) => s + f.size_bytes, 0);
  const quota = profile?.storage_quota_bytes ?? 0;
  const pct = quota ? Math.min(100, used / quota * 100) : 0;
  const audioFiles = files.filter(isAudioFile);

  const traffic = useMemo(() => {
    const rows: {key: string;label: string;upload: number;download: number;}[] = [];
    for (let i = TRAFFIC_DAYS - 1; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      rows.push({ key: d.toDateString(), label: d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }), upload: 0, download: 0 });
    }
    const byKey = new Map(rows.map((r) => [r.key, r]));
    for (const e of events) {
      const row = byKey.get(new Date(e.created_at).toDateString());
      if (!row) continue;
      if (e.event_type === 'upload') row.upload += e.size_bytes;
      if (e.event_type === 'download') row.download += e.size_bytes;
    }
    return rows.map((r) => ({ ...r, upload: Math.round(r.upload / MB * 100) / 100, download: Math.round(r.download / MB * 100) / 100 }));
  }, [events]);

  const totals = useMemo(() => {
    const t = { upload: 0, download: 0, uploads: 0, downloads: 0, blocked: 0 };
    for (const e of events) {
      if (e.event_type === 'upload') {
        t.upload += e.size_bytes;
        t.uploads++;
      }
      if (e.event_type === 'download') {
        t.download += e.size_bytes;
        t.downloads++;
      }
      if (e.event_type === 'blocked') t.blocked++;
    }
    return t;
  }, [events]);

  const categories = useMemo(() => {
    const map = new Map<FileCategory, {count: number;bytes: number;}>();
    for (const f of files) {
      const c = categoryOf(f.mime_type);
      const cur = map.get(c) ?? { count: 0, bytes: 0 };
      cur.count++;
      cur.bytes += f.size_bytes;
      map.set(c, cur);
    }
    return CATEGORY_ORDER.filter((c) => map.has(c)).map((c) => ({ id: c, name: CATEGORY_LABELS[c], ...(map.get(c) as {count: number;bytes: number;}) }));
  }, [files]);

  const pieColors = [primary, accent, '#f59e0b', '#8b5cf6', '#ef4444', '#94a3b8'];
  const docCount = categories.find((c) => c.id === 'dokumente')?.count ?? 0;
  const lastLogin = logins[1] ?? logins[0];
  const recent = [...events].reverse().slice(0, 6);

  if (loading) {
    return (
      <div data-ev-id="ev_89f96963c8" className="flex justify-center rounded-xl border border-border bg-white p-16">
				<Loader2 className="size-7 animate-spin text-muted-foreground" />
			</div>);

  }

  const actions: {label: string;hint: string;icon: ElementType;onClick: () => void;show: boolean;}[] = [
  { label: 'Dateien hochladen', hint: 'Sicher geprüft & gespeichert', icon: UploadCloud, onClick: () => onNavigate('files'), show: true },
  {
    label: 'Musik abspielen',
    hint: audioFiles.length ? `${audioFiles.length} ${audioFiles.length === 1 ? 'Titel' : 'Titel'} in Ihrer Cloud` : 'Laden Sie MP3, M4A, WAV … hoch',
    icon: Music,
    onClick: () => audioFiles.length ? onPlay(audioFiles[0], audioFiles) : onNavigate('files'),
    show: true
  },
  { label: 'Kunden verwalten', hint: `${customerCount} ${customerCount === 1 ? 'Endkunde' : 'Endkunden'} im Portal`, icon: Users, onClick: () => onNavigate('customers'), show: isBusiness },
  { label: 'White-Label-Branding', hint: 'Logo, Farben, Portal-Adresse', icon: Palette, onClick: () => onNavigate('branding'), show: isBusiness },
  { label: 'E-Mail-Branding', hint: 'Absender, Texte, Testmail', icon: Mail, onClick: () => onNavigate('email'), show: isBusiness },
  { label: 'Daten exportieren', hint: 'DSGVO-Auskunft als Datei', icon: Download, onClick: () => onNavigate('account'), show: !isBusiness },
  { label: 'Konto & Sicherheit', hint: 'Profil, Tarif, 2-Faktor', icon: UserCog, onClick: () => onNavigate('account'), show: true }];


  return (
    <div data-ev-id="ev_48f4bd20f7" className="flex flex-col gap-6">
			{error ?
      <p data-ev-id="ev_60ac9f7524" role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
					<AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
				</p> :
      null}

			{/* Kennzahlen */}
			<div data-ev-id="ev_d8596abdb9" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<StatCard icon={Clock} label="Letzte Anmeldung" primary={primary} delay={0}>
					<p data-ev-id="ev_b433653917" className="font-display text-lg font-bold text-[#07131a]">{lastLogin ? dateTime.format(new Date(lastLogin.verified_at)) : '–'}</p>
					<p data-ev-id="ev_443caa6a7c" className="text-xs text-muted-foreground">{lastLogin ? describeDevice(lastLogin.user_agent) : 'Noch keine Daten'} · mit E-Mail-PIN</p>
				</StatCard>
				<StatCard icon={HardDrive} label="Speicherverbrauch" primary={primary} delay={60}>
					<p data-ev-id="ev_de4f6b03c9" className="font-display text-lg font-bold text-[#07131a]">
						{formatBytes(used)} <span data-ev-id="ev_fe3bbfeb30" className="text-sm font-medium text-muted-foreground">/ {formatBytes(quota)}</span>
					</p>
					<div data-ev-id="ev_527546b83b" className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
						<div data-ev-id="ev_b60f24c951" className="h-full rounded-full transition-all duration-1000" style={{ width: `${Math.max(pct, 1)}%`, backgroundColor: pct > 90 ? '#dc2626' : primary }} />
					</div>
					<p data-ev-id="ev_e1539b65b0" className="text-xs text-muted-foreground">{pct.toFixed(1)} % belegt</p>
				</StatCard>
				<StatCard icon={FileText} label="Dateien" primary={primary} delay={120}>
					<p data-ev-id="ev_e94e8441a3" className="font-display text-lg font-bold text-[#07131a]">{files.length}</p>
					<p data-ev-id="ev_9a5975936a" className="text-xs text-muted-foreground">
						davon {docCount} Dokumente · {audioFiles.length} Musik
					</p>
				</StatCard>
				<StatCard icon={ArrowUpDown} label="Traffic (30 Tage)" primary={primary} delay={180}>
					<p data-ev-id="ev_14be9b0380" className="font-display text-lg font-bold text-[#07131a]">{formatBytes(totals.upload + totals.download)}</p>
					<p data-ev-id="ev_df424d3f80" className="text-xs text-muted-foreground">
						↑ {formatBytes(totals.upload)} ({totals.uploads}) · ↓ {formatBytes(totals.download)} ({totals.downloads})
					</p>
				</StatCard>
			</div>

			{/* Diagramme */}
			<div data-ev-id="ev_145bfd9878" className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
				<section data-ev-id="ev_53b17993f1" className="fade-up-in rounded-xl border border-border bg-white p-5 md:p-6" aria-labelledby="traffic-title">
					<div data-ev-id="ev_4a602e8f0e" className="flex flex-wrap items-end justify-between gap-2">
						<div data-ev-id="ev_e0456d2ec5">
							<h2 data-ev-id="ev_8f2f014763" id="traffic-title" className="font-display text-lg font-bold text-[#07131a]">
								Traffic-Übersicht
							</h2>
							<p data-ev-id="ev_cd2dd749c7" className="text-sm text-muted-foreground">Hoch- und Downloads der letzten {TRAFFIC_DAYS} Tage in MB</p>
						</div>
					</div>
					<div data-ev-id="ev_b9af6a5fe1" className="mt-5 h-72">
						<ResponsiveContainer width="100%" height="100%">
							<BarChart data={traffic} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
								<CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e3eef1" />
								<XAxis dataKey="label" tick={{ fontSize: 11, fill: '#56676e' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
								<YAxis tick={{ fontSize: 11, fill: '#56676e' }} tickLine={false} axisLine={false} allowDecimals />
								<Tooltip
                  cursor={{ fill: '#f2f6f7' }}
                  formatter={(value) => `${String(value).replace('.', ',')} MB`}
                  contentStyle={{ borderRadius: 8, border: '1px solid #dbe4e7', fontSize: 13 }} />
                
								<Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
								<Bar dataKey="upload" name="Hochgeladen" fill={primary} radius={[4, 4, 0, 0]} maxBarSize={22} animationDuration={900} />
								<Bar dataKey="download" name="Heruntergeladen" fill={accent} radius={[4, 4, 0, 0]} maxBarSize={22} animationDuration={900} />
							</BarChart>
						</ResponsiveContainer>
					</div>
				</section>

				<section data-ev-id="ev_8ee4098537" className="fade-up-in rounded-xl border border-border bg-white p-5 md:p-6" aria-labelledby="types-title">
					<div data-ev-id="ev_9bb8355362" className="flex flex-wrap items-center justify-between gap-2">
						<div data-ev-id="ev_31a5c188dc">
							<h2 data-ev-id="ev_79deac06a1" id="types-title" className="font-display text-lg font-bold text-[#07131a]">
								Dokumente nach Art
							</h2>
							<p data-ev-id="ev_ce2ae88bce" className="text-sm text-muted-foreground">{pieMode === 'count' ? 'Anzahl Dateien' : 'Belegter Speicher'}</p>
						</div>
						<div data-ev-id="ev_03f27900ee" className="flex rounded-md bg-muted p-1 text-xs font-semibold" role="group" aria-label="Ansicht wählen">
							{(['count', 'bytes'] as const).map((m) =>
              <button data-ev-id="ev_c6ba005b02"
              key={m}
              type="button"
              onClick={() => setPieMode(m)}
              aria-pressed={pieMode === m}
              className={`rounded px-3 py-1.5 transition ${pieMode === m ? 'bg-white text-[#07131a] shadow-sm' : 'text-muted-foreground'}`}>
                
									{m === 'count' ? 'Anzahl' : 'Speicher'}
								</button>
              )}
						</div>
					</div>
					{categories.length === 0 ?
          <div data-ev-id="ev_7bff7bf05e" className="mt-5 grid h-72 place-items-center rounded-lg bg-muted text-center text-sm text-muted-foreground">
							<p data-ev-id="ev_f9996c8c09">
								Noch keine Dateien.
								<br data-ev-id="ev_f67d570ff4" />
								Nach dem ersten Upload erscheint hier die Verteilung.
							</p>
						</div> :

          <div data-ev-id="ev_53f9deb215" className="mt-5 h-72">
							<ResponsiveContainer width="100%" height="100%">
								<PieChart>
									<Pie data={categories} dataKey={pieMode} nameKey="name" innerRadius="52%" outerRadius="80%" paddingAngle={2} stroke="#ffffff" strokeWidth={2} animationDuration={900}>
										{categories.map((c) =>
                  <Cell key={c.id} fill={pieColors[CATEGORY_ORDER.indexOf(c.id)]} />
                  )}
									</Pie>
									<Tooltip
                  formatter={(value) => pieMode === 'count' ? `${String(value)} Dateien` : formatBytes(Number(value))}
                  contentStyle={{ borderRadius: 8, border: '1px solid #dbe4e7', fontSize: 13 }} />
                
									<Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
								</PieChart>
							</ResponsiveContainer>
						</div>
          }
				</section>
			</div>

			{/* Aktionen + Sicherheit */}
			<div data-ev-id="ev_f1b81c41f4" className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
				<section data-ev-id="ev_f6b877c62c" className="rounded-xl border border-border bg-white p-5 md:p-6" aria-labelledby="actions-title">
					<h2 data-ev-id="ev_bf56e17861" id="actions-title" className="font-display text-lg font-bold text-[#07131a]">
						Wichtigste Aktionen
					</h2>
					<div data-ev-id="ev_8ff1eac751" className="mt-4 grid gap-3 sm:grid-cols-2">
						{actions.
            filter((a) => a.show).
            map((a) =>
            <button data-ev-id="ev_2280ebb593"
            key={a.label}
            type="button"
            onClick={a.onClick}
            className="group flex items-center gap-3 rounded-lg border border-border p-3.5 text-left transition hover:-translate-y-0.5 hover:border-transparent hover:shadow-md">
              
									<span data-ev-id="ev_755384dda9" className="grid size-10 shrink-0 place-items-center rounded-md transition group-hover:scale-105" style={{ backgroundColor: `${primary}14`, color: primary }}>
										<a.icon className="size-5" />
									</span>
									<span data-ev-id="ev_15cd0eacee" className="min-w-0 flex-1">
										<span data-ev-id="ev_c474cb3296" className="block text-sm font-semibold text-[#07131a]">{a.label}</span>
										<span data-ev-id="ev_841e62a5cc" className="block truncate text-xs text-muted-foreground">{a.hint}</span>
									</span>
									<ChevronRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5" />
								</button>
            )}
					</div>
				</section>

				<section data-ev-id="ev_199c6d4145" className="flex flex-col gap-4 rounded-xl border border-border bg-white p-5 md:p-6" aria-labelledby="security-title">
					<h2 data-ev-id="ev_79aafe3f34" id="security-title" className="font-display text-lg font-bold text-[#07131a]">
						Sicherheit
					</h2>
					<div data-ev-id="ev_698c28bb06" className="flex items-start gap-3 rounded-lg p-3" style={{ backgroundColor: `${primary}0f` }}>
						<ShieldCheck className="mt-0.5 size-5 shrink-0" style={{ color: primary }} />
						<div data-ev-id="ev_ec8a788207" className="text-sm">
							<p data-ev-id="ev_5ba7f42546" className="font-semibold text-[#07131a]">Upload-Schutz aktiv</p>
							<p data-ev-id="ev_c06ab8523d" className="text-muted-foreground">
								Programme, Skripte und getarnte Dateien werden blockiert.{' '}
								{totals.blocked > 0 ? `${totals.blocked} ${totals.blocked === 1 ? 'Versuch' : 'Versuche'} in 30 Tagen abgewehrt.` : 'Keine Vorfälle in 30 Tagen.'}
							</p>
						</div>
					</div>
					<div data-ev-id="ev_6cc42123a7">
						<p data-ev-id="ev_b140b85df6" className="text-sm font-semibold text-[#07131a]">Letzte Anmeldungen</p>
						<ul data-ev-id="ev_6e12727510" className="mt-2 flex flex-col divide-y divide-border">
							{logins.length === 0 ? <li data-ev-id="ev_35f670cded" className="py-2 text-sm text-muted-foreground">Keine Einträge.</li> : null}
							{logins.slice(0, 4).map((l, i) =>
              <li data-ev-id="ev_538ffe1630" key={l.id} className="flex items-center gap-3 py-2.5 text-sm">
									<Monitor className="size-4 shrink-0 text-muted-foreground" />
									<span data-ev-id="ev_887436a171" className="min-w-0 flex-1">
										<span data-ev-id="ev_dbb629aad5" className="block truncate text-[#07131a]">{describeDevice(l.user_agent)}</span>
										<span data-ev-id="ev_16d8ea06b0" className="block text-xs text-muted-foreground">{dateTime.format(new Date(l.verified_at))}</span>
									</span>
									{i === 0 ?
                <span data-ev-id="ev_4173adf089" className="rounded px-2 py-0.5 text-xs font-semibold" style={{ backgroundColor: accent, color: readableText(accent) }}>
											Diese Sitzung
										</span> :
                null}
								</li>
              )}
						</ul>
					</div>
				</section>
			</div>

			{/* Aktivität */}
			<section data-ev-id="ev_8ff7d88cc4" className="rounded-xl border border-border bg-white p-5 md:p-6" aria-labelledby="activity-title">
				<h2 data-ev-id="ev_542f46eb45" id="activity-title" className="font-display text-lg font-bold text-[#07131a]">
					Letzte Aktivitäten
				</h2>
				{recent.length === 0 ?
        <p data-ev-id="ev_1829e34aa1" className="mt-3 text-sm text-muted-foreground">Noch keine Aktivitäten in den letzten 30 Tagen.</p> :

        <ul data-ev-id="ev_9982e395e5" className="mt-3 flex flex-col divide-y divide-border">
						{recent.map((e) => {
            const meta = EVENT_META[e.event_type] ?? EVENT_META.upload;
            return (
              <li data-ev-id="ev_cdae01c4dd" key={e.id} className="flex items-center gap-3 py-3 text-sm">
									<span data-ev-id="ev_969a1b0b3a" className="grid size-8 shrink-0 place-items-center rounded-md" style={{ backgroundColor: `${meta.color}14`, color: meta.color }}>
										<meta.icon className="size-4" />
									</span>
									<span data-ev-id="ev_6910a0b4d0" className="min-w-0 flex-1">
										<span data-ev-id="ev_a4920ae5ae" className="block truncate font-medium text-[#07131a]">{e.file_name ?? 'Datei'}</span>
										<span data-ev-id="ev_cd8182df91" className="block truncate text-xs text-muted-foreground">
											{meta.label}
											{e.reason ? ` · ${e.reason}` : e.size_bytes ? ` · ${formatBytes(e.size_bytes)}` : ''}
										</span>
									</span>
									<span data-ev-id="ev_d6c53c5aca" className="shrink-0 text-xs text-muted-foreground">{dateTime.format(new Date(e.created_at))}</span>
								</li>);

          })}
					</ul>
        }
			</section>
		</div>);

}

function StatCard({ icon: Icon, label, primary, delay, children }: {icon: ElementType;label: string;primary: string;delay: number;children: React.ReactNode;}) {
  return (
    <div data-ev-id="ev_d2f237a7b5" className="fade-up-in flex flex-col gap-1.5 rounded-xl border border-border bg-white p-5" style={{ animationDelay: `${delay}ms` }}>
			<div data-ev-id="ev_7b1bc220bc" className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
				<span data-ev-id="ev_e307dd1af3" className="grid size-8 place-items-center rounded-md" style={{ backgroundColor: `${primary}14`, color: primary }}>
					<Icon className="size-4" />
				</span>
				{label}
			</div>
			{children}
		</div>);

}