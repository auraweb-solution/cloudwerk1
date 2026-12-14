import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, X, Loader2, Music, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { readableText } from '@/lib/brand';
import type { FileRow } from './types';

interface AudioPlayerProps {
  queue: FileRow[];
  index: number;
  primary: string;
  accent: string;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  sidebarCollapsed?: boolean;
}

function formatTime(s: number) {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

function stripExtension(name: string) {
  return name.replace(/\.[^.]+$/, '');
}

export function AudioPlayer({ queue, index, primary, accent, onIndexChange, onClose, sidebarCollapsed = false }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const requestRef = useRef(0);
  const [src, setSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);

  const track = queue[index];
  const hasPrev = index > 0;
  const hasNext = index < queue.length - 1;

  const loadTrack = useCallback(async () => {
    if (!supabase || !track) return;
    const requestId = ++requestRef.current;
    setLoading(true);
    setError(null);
    setTime(0);
    setDuration(0);
    const { data, error: urlError } = await supabase.storage.from('cloud-files').createSignedUrl(track.storage_path, 60 * 60);
    if (requestId !== requestRef.current) return;
    if (urlError || !data) {
      setError('Titel konnte nicht geladen werden.');
      setLoading(false);
      return;
    }
    setSrc(data.signedUrl);
  }, [track]);

  useEffect(() => {
    void loadTrack();
  }, [loadTrack]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume, src]);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play().catch(() => setError('Wiedergabe nicht möglich.'));else
    audio.pause();
  }

  function seek(value: number) {
    if (audioRef.current) audioRef.current.currentTime = value;
    setTime(value);
  }

  if (!track) return null;
  const onPrimary = readableText(primary);

  return (
    <div data-ev-id="ev_d4eab2259a" className={`slide-up-in fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 shadow-[0_-8px_30px_-12px_#07131a33] backdrop-blur transition-[left] duration-300 ${sidebarCollapsed ? 'lg:left-[76px]' : 'lg:left-[260px]'}`} role="region" aria-label="Audioplayer">
			{src ?
      <audio data-ev-id="ev_67bb47a0bf"
      ref={audioRef}
      src={src}
      autoPlay
      muted={muted}
      preload="metadata"
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onCanPlay={() => setLoading(false)}
      onWaiting={() => setLoading(true)}
      onPlaying={() => setLoading(false)}
      onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      onEnded={() => hasNext ? onIndexChange(index + 1) : setPlaying(false)}
      onError={() => {
        setLoading(false);
        setError('Dieses Format kann Ihr Browser nicht abspielen.');
      }} /> :

      null}

			<div data-ev-id="ev_1953283ef9" className="absolute inset-x-0 top-0 h-0.5 bg-muted">
				<div data-ev-id="ev_0825fea8df" className="h-full transition-[width] duration-200" style={{ width: duration ? `${time / duration * 100}%` : '0%', backgroundColor: primary }} />
			</div>

			<div data-ev-id="ev_1fad0bce3b" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 md:flex-nowrap md:px-8">
				{/* Titel */}
				<div data-ev-id="ev_bd087b91aa" className="flex min-w-0 flex-1 items-center gap-3 md:w-64 md:flex-none">
					<span data-ev-id="ev_98f54c6187" className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-md" style={{ backgroundColor: primary, color: onPrimary }}>
						{playing && !loading ?
            <span data-ev-id="ev_1bad1a268d" className="flex h-4 items-end gap-0.5" aria-hidden="true">
								{[0, 1, 2, 3].map((i) =>
              <span data-ev-id="ev_4b6ff7165f" key={i} className="eq-bar w-1 rounded-sm" style={{ backgroundColor: accent, animationDelay: `${i * 140}ms` }} />
              )}
							</span> :

            <Music className="size-5" />
            }
					</span>
					<div data-ev-id="ev_ce5924a67e" className="min-w-0">
						<p data-ev-id="ev_58fb4356b2" className="truncate text-sm font-semibold text-[#07131a]">{stripExtension(track.name)}</p>
						<p data-ev-id="ev_46ac114785" className="truncate text-xs text-muted-foreground">
							{error ?
              <span data-ev-id="ev_7b981730b3" className="inline-flex items-center gap-1 text-destructive">
									<AlertCircle className="size-3" /> {error}
								</span> :

              `Titel ${index + 1} von ${queue.length}`
              }
						</p>
					</div>
				</div>

				{/* Steuerung */}
				<div data-ev-id="ev_5a70152d09" className="flex items-center gap-1 md:order-none">
					<button data-ev-id="ev_5f805baefc" type="button" onClick={() => onIndexChange(index - 1)} disabled={!hasPrev} className="grid size-10 place-items-center rounded-md text-[#07131a] transition hover:bg-muted disabled:opacity-30" aria-label="Vorheriger Titel">
						<SkipBack className="size-4" />
					</button>
					<button data-ev-id="ev_68e02b034c"
          type="button"
          onClick={togglePlay}
          disabled={!src || !!error}
          className="grid size-11 place-items-center rounded-full transition hover:scale-105 disabled:opacity-50"
          style={{ backgroundColor: primary, color: onPrimary }}
          aria-label={playing ? 'Pause' : 'Abspielen'}>
            
						{loading && !error ? <Loader2 className="size-5 animate-spin" /> : playing ? <Pause className="size-5" /> : <Play className="ml-0.5 size-5" />}
					</button>
					<button data-ev-id="ev_79100d26da" type="button" onClick={() => onIndexChange(index + 1)} disabled={!hasNext} className="grid size-10 place-items-center rounded-md text-[#07131a] transition hover:bg-muted disabled:opacity-30" aria-label="Nächster Titel">
						<SkipForward className="size-4" />
					</button>
				</div>

				{/* Fortschritt */}
				<div data-ev-id="ev_e7eb2352f5" className="order-last flex w-full items-center gap-3 md:order-none md:w-auto md:flex-1">
					<span data-ev-id="ev_a0d64240ee" className="w-10 text-right text-xs tabular-nums text-muted-foreground">{formatTime(time)}</span>
					<input data-ev-id="ev_562fbca4da"
          type="range"
          min={0}
          max={duration || 0}
          step={0.5}
          value={Math.min(time, duration || 0)}
          onChange={(e) => seek(Number(e.target.value))}
          className="h-1.5 flex-1 cursor-pointer"
          style={{ accentColor: primary }}
          aria-label="Position im Titel"
          disabled={!duration} />
          
					<span data-ev-id="ev_8ec0dbea84" className="w-10 text-xs tabular-nums text-muted-foreground">{formatTime(duration)}</span>
				</div>

				{/* Lautstärke + Schließen */}
				<div data-ev-id="ev_a41b74d061" className="flex items-center gap-1">
					<button data-ev-id="ev_7ca39eca5d" type="button" onClick={() => setMuted((m) => !m)} className="grid size-10 place-items-center rounded-md text-[#07131a] transition hover:bg-muted" aria-label={muted ? 'Ton an' : 'Stumm'}>
						{muted || volume === 0 ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
					</button>
					<input data-ev-id="ev_c0bf8f2114"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={muted ? 0 : volume}
          onChange={(e) => {
            setVolume(Number(e.target.value));
            setMuted(false);
          }}
          className="hidden h-1.5 w-24 cursor-pointer md:block"
          style={{ accentColor: primary }}
          aria-label="Lautstärke" />
          
					<button data-ev-id="ev_45f77cdc31" type="button" onClick={onClose} className="grid size-10 place-items-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-[#07131a]" aria-label="Player schließen">
						<X className="size-4" />
					</button>
				</div>
			</div>
		</div>);

}