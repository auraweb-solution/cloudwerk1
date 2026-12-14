import { useCallback, useEffect, useState } from 'react';
import { Link2, Loader2, FolderOpen } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/helpers';
import { useAuth } from '@/contexts/AuthContext';
import { readableText } from '@/lib/brand';
import { copyText } from '@/lib/copy';
import { shareUrl } from '@/lib/shares';
import { ShareLinkItem } from './ShareDialog';

type ShareRow = Tables<'file_shares'>;

export function SharesPanel({ primary, onGoToFiles }: {primary: string;onGoToFiles: () => void;}) {
  const { user } = useAuth();
  const [shares, setShares] = useState<ShareRow[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase || !user) return;
    const { data, error: loadError } = await supabase.from('file_shares').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (loadError) setError('Freigaben konnten nicht geladen werden.');
    const rows = data ?? [];
    setShares(rows);
    const ids = [...new Set(rows.map((r) => r.file_id))];
    if (ids.length) {
      const { data: files } = await supabase.from('files').select('id, name').eq('user_id', user.id).in('id', ids);
      setNames(Object.fromEntries((files ?? []).map((f) => [f.id, f.name])));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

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
    setShares((s) => s.filter((x) => x.id !== link.id));
  }

  if (loading) {
    return (
      <div data-ev-id="ev_a79a1d50df" className="flex justify-center rounded-xl border border-border bg-white p-16">
				<Loader2 className="size-6 animate-spin text-muted-foreground" />
			</div>);

  }

  return (
    <div data-ev-id="ev_23d36167d6" className="flex flex-col gap-4">
			{error ? <p data-ev-id="ev_fa1d1d315e" role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p> : null}
			{shares.length === 0 ?
      <div data-ev-id="ev_4b33b960ef" className="flex flex-col items-center gap-3 rounded-xl border border-border bg-white p-12 text-center">
					<Link2 className="size-10 text-muted-foreground" />
					<p data-ev-id="ev_fd36b31e75" className="font-semibold text-[#07131a]">Noch keine Dateien geteilt</p>
					<p data-ev-id="ev_11e26ba638" className="max-w-sm text-pretty text-sm text-muted-foreground">Klicken Sie in „Dateien“ bei einer Datei auf das Teilen-Symbol, um einen Link zu erstellen.</p>
					<button data-ev-id="ev_e060d572d6" type="button" onClick={onGoToFiles} className="mt-2 flex h-10 items-center gap-2 rounded-md px-5 text-sm font-semibold" style={{ backgroundColor: primary, color: readableText(primary) }}>
						<FolderOpen className="size-4" /> Zu meinen Dateien
					</button>
				</div> :

      <ul data-ev-id="ev_a9aadd8ee3" className="grid gap-3 lg:grid-cols-2">
					{shares.map((s) =>
        <ShareLinkItem key={s.id} link={s} title={names[s.file_id] ?? 'Datei'} primary={primary} copied={copiedId === s.id} onCopy={() => copy(s)} onRevoke={() => void revoke(s)} />
        )}
				</ul>
      }
		</div>);

}