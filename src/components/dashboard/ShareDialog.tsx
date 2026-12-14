import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { X, Link2, Copy, Check, Trash2, Lock, Eye, Download, Loader2, Clock, AlertCircle, ExternalLink } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/helpers';
import { useAuth } from '@/contexts/AuthContext';
import { readableText } from '@/lib/brand';
import { copyText } from '@/lib/copy';
import { formatDate } from '@/lib/format';
import { EXPIRY_OPTIONS, createShare, isExpired, shareUrl } from '@/lib/shares';
import type { FileRow } from './types';

type ShareRow = Tables<'file_shares'>;

interface ShareDialogProps {
  file: FileRow;
  primary: string;
  onClose: () => void;
}

export function ShareDialog({ file, primary, onClose }: ShareDialogProps) {
  const { user } = useAuth();
  const [links, setLinks] = useState<ShareRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [allowDownload, setAllowDownload] = useState(true);
  const [expiry, setExpiry] = useState('7');
  const [usePassword, setUsePassword] = useState(false);
  const [password, setPassword] = useState('');
  const onPrimary = readableText(primary);

  const load = useCallback(async () => {
    if (!supabase || !user) return;
    const { data, error: loadError } = await supabase.
    from('file_shares').
    select('*').
    eq('file_id', file.id).
    eq('user_id', user.id).
    order('created_at', { ascending: false });
    if (loadError) setError('Freigaben konnten nicht geladen werden.');
    setLinks(data ?? []);
    setLoading(false);
  }, [file.id, user]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (usePassword && password.length < 4) {
      setError('Das Passwort muss mindestens 4 Zeichen lang sein.');
      return;
    }
    setCreating(true);
    setError(null);
    try {
      await createShare({
        fileId: file.id,
        password: usePassword ? password : undefined,
        expiresInDays: expiry === 'never' ? null : Number(expiry),
        allowDownload
      });
      setPassword('');
      setUsePassword(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Freigabe konnte nicht erstellt werden.');
    } finally {
      setCreating(false);
    }
  }

  function copy(link: ShareRow) {
    copyText(shareUrl(link.token));
    setCopiedId(link.id);
    window.setTimeout(() => setCopiedId((c) => c === link.id ? null : c), 2000);
  }

  async function revoke(link: ShareRow) {
    if (!supabase || !user) return;
    if (!window.confirm('Diesen Link deaktivieren? Personen mit dem Link haben dann keinen Zugriff mehr.')) return;
    const { error: delError } = await supabase.from('file_shares').delete().eq('id', link.id).eq('user_id', user.id);
    if (delError) {
      setError('Link konnte nicht deaktiviert werden.');
      return;
    }
    setLinks((l) => l.filter((x) => x.id !== link.id));
  }

  return (
    <div data-ev-id="ev_b53792d145" className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="share-title">
			<button data-ev-id="ev_1fb009541a" type="button" className="absolute inset-0 bg-[#07131a]/50" onClick={onClose} aria-label="Schließen" tabIndex={-1} />
			<div data-ev-id="ev_e8409b5c98" className="slide-up-in relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-xl bg-white shadow-2xl sm:rounded-xl">
				<div data-ev-id="ev_f2f6906ffd" className="flex items-start gap-3 border-b border-border px-5 py-4">
					<span data-ev-id="ev_e1bc77a152" className="grid size-10 shrink-0 place-items-center rounded-md" style={{ backgroundColor: `${primary}14`, color: primary }}>
						<Link2 className="size-5" />
					</span>
					<div data-ev-id="ev_3be07e605b" className="min-w-0 flex-1">
						<h2 data-ev-id="ev_52b65936b1" id="share-title" className="font-display text-lg font-bold text-[#07131a]">
							Datei teilen
						</h2>
						<p data-ev-id="ev_4b01ecf656" className="truncate text-sm text-muted-foreground">{file.name}</p>
					</div>
					<button data-ev-id="ev_cef77e30b2" type="button" onClick={onClose} className="grid size-10 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-[#07131a]" aria-label="Schließen">
						<X className="size-5" />
					</button>
				</div>

				<div data-ev-id="ev_4dc7502efd" className="flex flex-col gap-6 overflow-y-auto px-5 py-5">
					<form data-ev-id="ev_178c8ddccf" onSubmit={(e) => void handleCreate(e)} className="flex flex-col gap-4">
						<p data-ev-id="ev_d59050055d" className="text-pretty text-sm text-muted-foreground">Jede Person mit dem Link kann die Datei öffnen – auch ohne Konto.</p>

						<fieldset data-ev-id="ev_6ff65bd656" className="grid grid-cols-2 gap-2">
							<legend data-ev-id="ev_eb2ec4809d" className="mb-2 text-sm font-medium text-[#07131a]">Berechtigung</legend>
							{[
              { value: true, label: 'Ansehen & Download', icon: Download },
              { value: false, label: 'Nur ansehen', icon: Eye }].
              map((opt) =>
              <button data-ev-id="ev_003346e7e7"
              key={opt.label}
              type="button"
              onClick={() => setAllowDownload(opt.value)}
              aria-pressed={allowDownload === opt.value}
              className="flex h-11 items-center justify-center gap-2 rounded-md border-2 px-3 text-sm font-medium transition"
              style={allowDownload === opt.value ? { borderColor: primary, color: primary, backgroundColor: `${primary}0d` } : { borderColor: '#e2e8ea', color: '#56676e' }}>
                
									<opt.icon className="size-4" /> {opt.label}
								</button>
              )}
						</fieldset>

						<label data-ev-id="ev_ad023b134c" className="flex flex-col gap-1.5 text-sm font-medium text-[#07131a]">
							Gültig für
							<select data-ev-id="ev_3c80d8a887" value={expiry} onChange={(e) => setExpiry(e.target.value)} className="h-11 rounded-md border border-border bg-white px-3 text-sm font-normal outline-none focus:border-[#07131a]">
								{EXPIRY_OPTIONS.map((o) =>
                <option data-ev-id="ev_0560e26731" key={o.value} value={o.value}>
										{o.label}
									</option>
                )}
							</select>
						</label>

						<div data-ev-id="ev_5c186625c3" className="flex flex-col gap-2">
							<label data-ev-id="ev_26753a9b84" className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#07131a]">
								<input data-ev-id="ev_55fa8e6d2b" type="checkbox" checked={usePassword} onChange={(e) => setUsePassword(e.target.checked)} className="size-4" style={{ accentColor: primary }} />
								Mit Passwort schützen
							</label>
							{usePassword ?
              <input data-ev-id="ev_0004421066"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={4}
              maxLength={128}
              autoComplete="new-password"
              placeholder="Passwort für Empfänger (min. 4 Zeichen)"
              aria-label="Passwort für den Link"
              className="h-11 rounded-md border border-border px-3 text-sm outline-none focus:border-[#07131a]" /> :

              null}
						</div>

						{error ?
            <p data-ev-id="ev_004f35bc3d" role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
								<AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
							</p> :
            null}

						<button data-ev-id="ev_9dc3e45a2a"
            type="submit"
            disabled={creating}
            className="flex h-11 items-center justify-center gap-2 rounded-md text-sm font-semibold transition hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: primary, color: onPrimary }}>
              
							{creating ? <Loader2 className="size-4 animate-spin" /> : <Link2 className="size-4" />} Link erstellen
						</button>
					</form>

					<div data-ev-id="ev_52bb79e962" className="flex flex-col gap-3">
						<h3 data-ev-id="ev_b5e470e469" className="text-sm font-semibold text-[#07131a]">Aktive Links</h3>
						{loading ?
            <Loader2 className="size-5 animate-spin text-muted-foreground" /> :
            links.length === 0 ?
            <p data-ev-id="ev_2fbd17b527" className="text-sm text-muted-foreground">Diese Datei ist noch nicht freigegeben.</p> :

            <ul data-ev-id="ev_cc87818237" className="flex flex-col gap-2">
								{links.map((link) =>
              <ShareLinkItem key={link.id} link={link} primary={primary} copied={copiedId === link.id} onCopy={() => copy(link)} onRevoke={() => void revoke(link)} />
              )}
							</ul>
            }
					</div>
				</div>
			</div>
		</div>);

}

export function ShareLinkItem({
  link,
  primary,
  copied,
  onCopy,
  onRevoke,
  title







}: {link: ShareRow;primary: string;copied: boolean;onCopy: () => void;onRevoke: () => void;title?: string;}) {
  const expired = isExpired(link.expires_at);
  return (
    <li data-ev-id="ev_5618cead7c" className={`flex flex-col gap-2 rounded-lg border border-border p-3 ${expired ? 'bg-muted/60' : 'bg-white'}`}>
			{title ? <p data-ev-id="ev_671b7668fb" className="truncate text-sm font-medium text-[#07131a]">{title}</p> : null}
			<div data-ev-id="ev_e1343b4722" className="flex items-center gap-2">
				<input data-ev-id="ev_03bbe01e96" readOnly value={shareUrl(link.token)} onFocus={(e) => e.currentTarget.select()} className="h-9 min-w-0 flex-1 rounded-md bg-muted px-3 text-xs text-[#07131a] outline-none" aria-label="Freigabe-Link" />
				<button data-ev-id="ev_8979b74aa0"
        type="button"
        onClick={onCopy}
        disabled={expired}
        className="flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition hover:opacity-90 disabled:opacity-40"
        style={{ backgroundColor: primary, color: readableText(primary) }}>
          
					{copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? 'Kopiert' : 'Kopieren'}
				</button>
				<a data-ev-id="ev_f7ed492f44"
        href={shareUrl(link.token)}
        target="_blank"
        rel="noopener noreferrer"
        className="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-[#07131a]"
        aria-label="Link in neuem Tab öffnen">
          
					<ExternalLink className="size-4" />
				</a>
				<button data-ev-id="ev_4142085e7a" type="button" onClick={onRevoke} className="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-destructive" aria-label="Link deaktivieren">
					<Trash2 className="size-4" />
				</button>
			</div>
			<p data-ev-id="ev_a10ebcbe76" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
				<span data-ev-id="ev_f46c21b42b" className="inline-flex items-center gap-1">
					{link.allow_download ? <Download className="size-3" /> : <Eye className="size-3" />}
					{link.allow_download ? 'Ansehen & Download' : 'Nur ansehen'}
				</span>
				{link.password_hash ?
        <span data-ev-id="ev_0127221027" className="inline-flex items-center gap-1">
						<Lock className="size-3" /> Passwort
					</span> :
        null}
				<span data-ev-id="ev_55f964be35" className={`inline-flex items-center gap-1 ${expired ? 'font-medium text-destructive' : ''}`}>
					<Clock className="size-3" />
					{expired ? 'Abgelaufen' : link.expires_at ? `bis ${formatDate(link.expires_at)}` : 'Unbegrenzt'}
				</span>
				<span data-ev-id="ev_f70202aee8">
					{link.view_count} {link.view_count === 1 ? 'Aufruf' : 'Aufrufe'}
				</span>
			</p>
		</li>);

}