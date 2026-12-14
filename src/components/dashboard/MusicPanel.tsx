import { useEffect, useState } from 'react';
import { Music, Play, Pause, Search, Loader2, Shuffle, ListMusic, UploadCloud } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { formatBytes, formatDate } from '@/lib/format';
import { readableText } from '@/lib/brand';
import type { FileRow, PlayHandler } from './types';

interface MusicPanelProps {
  primary: string;
  accent: string;
  currentId: string | null;
  onPlay: PlayHandler;
  onGoToUpload: () => void;
}

function stripExtension(name: string) {
  return name.replace(/\.[^.]+$/, '');
}

export function MusicPanel({ primary, accent, currentId, onPlay, onGoToUpload }: MusicPanelProps) {
  const { user } = useAuth();
  const [tracks, setTracks] = useState<FileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!supabase || !user) return;
    let active = true;
    void supabase.
    from('files').
    select('*').
    eq('user_id', user.id).
    like('mime_type', 'audio/%').
    order('name', { ascending: true }).
    then(({ data, error: loadError }) => {
      if (!active) return;
      if (loadError) setError('Musik konnte nicht geladen werden.');
      setTracks(data ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const filtered = tracks.filter((t) => t.name.toLowerCase().includes(query.toLowerCase()));
  const totalSize = tracks.reduce((sum, t) => sum + t.size_bytes, 0);
  const current = tracks.find((t) => t.id === currentId) ?? null;
  const onPrimary = readableText(primary);

  function shuffle() {
    if (filtered.length === 0) return;
    const list = [...filtered].sort(() => Math.random() - 0.5);
    onPlay(list[0], list);
  }

  if (loading) {
    return (
      <div data-ev-id="ev_34f3f01f55" className="flex justify-center rounded-xl border border-border bg-white p-16">
				<Loader2 className="size-6 animate-spin text-muted-foreground" />
			</div>);

  }

  return (
    <div data-ev-id="ev_32100abc86" className="flex flex-col gap-6">
			<section data-ev-id="ev_bc825314db" className="flex flex-col gap-6 overflow-hidden rounded-xl p-6 md:flex-row md:items-center md:p-8" style={{ backgroundColor: primary, color: onPrimary }}>
				<span data-ev-id="ev_12ebdde237" className="grid size-24 shrink-0 place-items-center rounded-lg shadow-lg md:size-32" style={{ backgroundColor: accent, color: readableText(accent) }}>
					{current ?
          <span data-ev-id="ev_17dae48291" className="flex h-10 items-end gap-1" aria-hidden="true">
							{[0, 1, 2, 3, 4].map((i) =>
            <span data-ev-id="ev_514265d824" key={i} className="eq-bar w-2 rounded-sm" style={{ backgroundColor: readableText(accent), animationDelay: `${i * 120}ms` }} />
            )}
						</span> :

          <ListMusic className="size-12" />
          }
				</span>
				<div data-ev-id="ev_7c602f1fc5" className="min-w-0 flex-1">
					<p data-ev-id="ev_2d12bff734" className="text-sm opacity-75">{current ? 'Läuft gerade' : 'Ihre Mediathek'}</p>
					<p data-ev-id="ev_4372fdef30" className="mt-1 truncate font-display text-2xl font-bold md:text-3xl">{current ? stripExtension(current.name) : 'Meine Musik'}</p>
					<p data-ev-id="ev_6db996827b" className="mt-1 text-sm opacity-75">
						{tracks.length} {tracks.length === 1 ? 'Titel' : 'Titel'} · {formatBytes(totalSize)}
					</p>
				</div>
				{tracks.length > 0 ?
        <div data-ev-id="ev_5d82727f6d" className="flex gap-2">
						<button data-ev-id="ev_0819dbe74e"
          type="button"
          onClick={() => onPlay(filtered[0] ?? tracks[0], filtered.length ? filtered : tracks)}
          className="flex h-11 items-center gap-2 rounded-md px-5 text-sm font-semibold transition hover:opacity-90"
          style={{ backgroundColor: accent, color: readableText(accent) }}>
            
							<Play className="size-4" /> Alle abspielen
						</button>
						<button data-ev-id="ev_ee09f27484" type="button" onClick={shuffle} className="grid size-11 place-items-center rounded-md bg-white/15 transition hover:bg-white/25" aria-label="Zufällige Wiedergabe">
							<Shuffle className="size-4" />
						</button>
					</div> :
        null}
			</section>

			{error ? <p data-ev-id="ev_f50c26db9a" role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p> : null}

			{tracks.length === 0 ?
      <div data-ev-id="ev_73abd21143" className="flex flex-col items-center gap-3 rounded-xl border border-border bg-white p-12 text-center">
					<Music className="size-10 text-muted-foreground" />
					<p data-ev-id="ev_89a52a217b" className="font-semibold text-[#07131a]">Noch keine Musik hochgeladen</p>
					<p data-ev-id="ev_32b8b431ab" className="text-pretty text-sm text-muted-foreground">Unterstützt werden MP3, M4A, AAC, WAV, OGG und FLAC.</p>
					<button data-ev-id="ev_c71d5cb61f" type="button" onClick={onGoToUpload} className="mt-2 flex h-10 items-center gap-2 rounded-md px-5 text-sm font-semibold" style={{ backgroundColor: primary, color: onPrimary }}>
						<UploadCloud className="size-4" /> Musik hochladen
					</button>
				</div> :

      <div data-ev-id="ev_6a2334d507" className="rounded-xl border border-border bg-white">
					<div data-ev-id="ev_58f9723e58" className="flex items-center gap-3 border-b border-border px-5 py-3">
						<Search className="size-4 text-muted-foreground" />
						<input data-ev-id="ev_6beb52e450" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Titel suchen …" className="h-9 flex-1 bg-transparent text-sm outline-none" aria-label="Titel suchen" />
					</div>
					{filtered.length === 0 ?
        <p data-ev-id="ev_fd88198f59" className="p-10 text-center text-sm text-muted-foreground">Keine Treffer.</p> :

        <ol data-ev-id="ev_4323716e87" className="divide-y divide-border">
							{filtered.map((t, i) => {
            const isCurrent = t.id === currentId;
            return (
              <li data-ev-id="ev_828a64cbb9" key={t.id}>
										<button data-ev-id="ev_5a845201b4"
                type="button"
                onClick={() => onPlay(t, filtered)}
                className="group flex w-full items-center gap-4 px-5 py-3 text-left transition hover:bg-muted/60"
                style={isCurrent ? { backgroundColor: `${primary}0f` } : undefined}
                aria-label={`${t.name} abspielen`}>
                  
											<span data-ev-id="ev_286a66557a" className="grid w-6 shrink-0 place-items-center text-sm tabular-nums text-muted-foreground">
												{isCurrent ?
                    <Pause className="size-4" style={{ color: primary }} /> :

                    <>
														<span data-ev-id="ev_c30eb30c71" className="group-hover:hidden">{i + 1}</span>
														<Play className="hidden size-4 group-hover:block" style={{ color: primary }} />
													</>
                    }
											</span>
											<span data-ev-id="ev_4fe0cfd573" className="grid size-10 shrink-0 place-items-center rounded-md" style={{ backgroundColor: `${primary}14`, color: primary }}>
												<Music className="size-4" />
											</span>
											<span data-ev-id="ev_5f3f22ad6f" className="min-w-0 flex-1">
												<span data-ev-id="ev_c3ab50b87d" className="block truncate text-sm font-medium" style={{ color: isCurrent ? primary : '#07131a' }}>
													{stripExtension(t.name)}
												</span>
												<span data-ev-id="ev_752dfe8e4a" className="block text-xs text-muted-foreground">
													{(t.name.split('.').pop() ?? '').toUpperCase()} · {formatBytes(t.size_bytes)}
												</span>
											</span>
											<span data-ev-id="ev_26f435bf4b" className="hidden text-xs text-muted-foreground sm:block">{formatDate(t.created_at)}</span>
										</button>
									</li>);

          })}
						</ol>
        }
				</div>
      }
		</div>);

}