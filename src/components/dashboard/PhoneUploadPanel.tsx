import { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, ImagePlus, Info, Loader2, RotateCcw, ShieldCheck, Smartphone, XCircle, SkipForward } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { uploadSingleFile } from '@/lib/upload-file';
import { preloadImageModeration } from '@/lib/image-moderation';

type Status = 'wartend' | 'prüfung' | 'fertig' | 'übersprungen' | 'fehler';

interface QueueItem {
	id: string;
	file: File;
	preview: string;
	status: Status;
	reason?: string;
}

const SEEN_KEY = 'cw365-phone-uploaded';
const AUTO_KEY = 'cw365-phone-auto';
const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif';

const fingerprint = (f: File) => `${f.name}|${f.size}|${f.lastModified}`;

function readSeen(userId: string): Set<string> {
	try {
		return new Set(JSON.parse(localStorage.getItem(`${SEEN_KEY}:${userId}`) ?? '[]') as string[]);
	} catch {
		return new Set();
	}
}

function writeSeen(userId: string, seen: Set<string>) {
	localStorage.setItem(`${SEEN_KEY}:${userId}`, JSON.stringify(Array.from(seen).slice(-5000)));
}

interface WakeLockLike {
	release: () => Promise<void>;
}

export function PhoneUploadPanel({ primary, onGoToFiles }: { primary: string; onGoToFiles: () => void }) {
	const { user } = useAuth();
	const [queue, setQueue] = useState<QueueItem[]>([]);
	const [auto, setAuto] = useState(() => localStorage.getItem(AUTO_KEY) !== '0');
	const [running, setRunning] = useState(false);
	const galleryRef = useRef<HTMLInputElement>(null);
	const cameraRef = useRef<HTMLInputElement>(null);
	const runningRef = useRef(false);
	const queueRef = useRef<QueueItem[]>([]);
	queueRef.current = queue;

	useEffect(() => {
		preloadImageModeration();
	}, []);

	useEffect(() => () => queueRef.current.forEach((q) => URL.revokeObjectURL(q.preview)), []);

	const update = (id: string, patch: Partial<QueueItem>) => setQueue((list) => list.map((q) => (q.id === id ? { ...q, ...patch } : q)));

	async function processQueue() {
		if (runningRef.current || !supabase || !user) return;
		runningRef.current = true;
		setRunning(true);
		let lock: WakeLockLike | null = null;
		try {
			const wl = (navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLockLike> } }).wakeLock;
			if (wl) lock = await wl.request('screen');
		} catch {
			lock = null;
		}
		const seen = readSeen(user.id);
		for (;;) {
			const next = queueRef.current.find((q) => q.status === 'wartend');
			if (!next) break;
			update(next.id, { status: 'prüfung' });
			queueRef.current = queueRef.current.map((q) => (q.id === next.id ? { ...q, status: 'prüfung' } : q));
			const res = await uploadSingleFile(supabase, user.id, next.file);
			if (res.ok) {
				seen.add(fingerprint(next.file));
				writeSeen(user.id, seen);
				update(next.id, { status: 'fertig' });
			} else {
				update(next.id, { status: 'fehler', reason: (res as { reason: string }).reason });
			}
			queueRef.current = queueRef.current.map((q) => (q.id === next.id ? { ...q, status: res.ok ? 'fertig' : 'fehler' } : q));
		}
		if (lock) void lock.release().catch(() => undefined);
		runningRef.current = false;
		setRunning(false);
	}

	function addFiles(list: FileList | null) {
		if (!list || !user) return;
		const seen = readSeen(user.id);
		const inQueue = new Set(queueRef.current.map((q) => fingerprint(q.file)));
		const items: QueueItem[] = Array.from(list).map((file) => {
			const fp = fingerprint(file);
			const duplicate = seen.has(fp) || inQueue.has(fp);
			return {
				id: crypto.randomUUID(),
				file,
				preview: URL.createObjectURL(file),
				status: duplicate ? 'übersprungen' : 'wartend',
				reason: duplicate ? 'Bereits hochgeladen' : undefined,
			};
		});
		const nextQueue = [...items, ...queueRef.current].slice(0, 300);
		queueRef.current = nextQueue;
		setQueue(nextQueue);
		if (galleryRef.current) galleryRef.current.value = '';
		if (cameraRef.current) cameraRef.current.value = '';
		if (auto) void processQueue();
	}

	function toggleAuto() {
		setAuto((a) => {
			localStorage.setItem(AUTO_KEY, a ? '0' : '1');
			return !a;
		});
	}

	function retryFailed() {
		const next = queueRef.current.map((q) => (q.status === 'fehler' ? { ...q, status: 'wartend' as const, reason: undefined } : q));
		queueRef.current = next;
		setQueue(next);
		void processQueue();
	}

	const counts = {
		wartend: queue.filter((q) => q.status === 'wartend' || q.status === 'prüfung').length,
		fertig: queue.filter((q) => q.status === 'fertig').length,
		übersprungen: queue.filter((q) => q.status === 'übersprungen').length,
		fehler: queue.filter((q) => q.status === 'fehler').length,
	};
	const done = queue.length - counts.wartend;
	const progress = queue.length ? Math.round((done / queue.length) * 100) : 0;

	return (
		<section data-ev-id="ev_83707f5a71" className="flex flex-col gap-6" aria-labelledby="phone-upload-title">
			<div data-ev-id="ev_5245a01a08">
				<h1 data-ev-id="ev_fe22a1a82e" id="phone-upload-title" className="font-display text-2xl font-bold text-balance md:text-3xl">Handy-Upload</h1>
				<p data-ev-id="ev_3de2f24c4e" className="mt-1 text-muted-foreground text-pretty">Fotos vom Smartphone mit einem Tipp in Ihre Cloud übertragen – ausgewählte Bilder werden automatisch geprüft und hochgeladen.</p>
			</div>

			<div data-ev-id="ev_9fb3e187ec" className="grid gap-4 sm:grid-cols-2">
				<button data-ev-id="ev_9e32bd71c0"
					type="button"
					onClick={() => galleryRef.current?.click()}
					className="flex min-h-32 flex-col items-center justify-center gap-3 rounded-xl p-6 text-center font-semibold text-white shadow-sm transition hover:brightness-110 focus-visible:outline-3 focus-visible:outline-offset-2"
					style={{ backgroundColor: primary }}
				>
					<ImagePlus className="size-8" aria-hidden="true" />
					<span data-ev-id="ev_3650a3da96" className="text-lg">Fotos aus Galerie wählen</span>
					<span data-ev-id="ev_e738eea6f4" className="text-sm font-normal opacity-80">Mehrere Bilder auf einmal möglich</span>
				</button>
				<button data-ev-id="ev_473deb9ed6"
					type="button"
					onClick={() => cameraRef.current?.click()}
					className="flex min-h-32 flex-col items-center justify-center gap-3 rounded-xl border-2 border-border bg-white p-6 text-center font-semibold transition hover:bg-muted focus-visible:outline-3 focus-visible:outline-offset-2"
				>
					<Camera className="size-8" style={{ color: primary }} aria-hidden="true" />
					<span data-ev-id="ev_b5eeaee044" className="text-lg">Foto aufnehmen</span>
					<span data-ev-id="ev_e0ed53360f" className="text-sm font-normal text-muted-foreground">Kamera öffnen und direkt sichern</span>
				</button>
				<input data-ev-id="ev_69300e39bf" ref={galleryRef} type="file" accept={ACCEPT} multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => addFiles(e.target.files)} />
				<input data-ev-id="ev_8181767876" ref={cameraRef} type="file" accept="image/jpeg,image/png" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => addFiles(e.target.files)} />
			</div>

			<div data-ev-id="ev_fb51df42d6" className="flex flex-col gap-4 rounded-xl border border-border bg-white p-5">
				<label data-ev-id="ev_85ccacfe91" className="flex cursor-pointer items-center justify-between gap-4">
					<span data-ev-id="ev_dfbebd5fb5">
						<span data-ev-id="ev_2d8e2a36ce" className="block font-semibold">Automatisch hochladen</span>
						<span data-ev-id="ev_9983972bf9" className="block text-sm text-muted-foreground">Startet sofort nach der Auswahl. Bereits gesicherte Fotos werden übersprungen.</span>
					</span>
					<button data-ev-id="ev_b6e45eb37a"
						type="button"
						role="switch"
						aria-checked={auto}
						aria-label="Automatisch hochladen"
						onClick={toggleAuto}
						className="relative h-7 w-12 shrink-0 rounded-full transition focus-visible:outline-3 focus-visible:outline-offset-2"
						style={{ backgroundColor: auto ? primary : '#cbd5e1' }}
					>
						<span data-ev-id="ev_28cf2134fc" className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${auto ? 'left-6' : 'left-1'}`} />
					</button>
				</label>

				{queue.length > 0 ? (
					<div data-ev-id="ev_a41463a45d" className="flex flex-col gap-2">
						<div data-ev-id="ev_4c73ed1b88" className="flex items-center justify-between text-sm">
							<span data-ev-id="ev_fcf66a5707" className="font-medium" aria-live="polite">
								{running ? `Lade hoch … ${done} von ${queue.length}` : `${counts.fertig} hochgeladen · ${counts.übersprungen} übersprungen · ${counts.fehler} fehlgeschlagen`}
							</span>
							<span data-ev-id="ev_bee937999d" className="tabular-nums text-muted-foreground">{progress} %</span>
						</div>
						<div data-ev-id="ev_027834e39a" className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload-Fortschritt">
							<div data-ev-id="ev_bff94a6229" className="h-full rounded-full transition-all duration-300" style={{ width: `${progress}%`, backgroundColor: primary }} />
						</div>
						<div data-ev-id="ev_bbdce4c15c" className="mt-2 flex flex-wrap gap-2">
							{!auto && counts.wartend > 0 && !running ? (
								<button data-ev-id="ev_64e5a47b65" type="button" onClick={() => void processQueue()} className="h-11 rounded-md px-4 text-sm font-semibold text-white" style={{ backgroundColor: primary }}>
									{counts.wartend} Fotos jetzt hochladen
								</button>
							) : null}
							{counts.fehler > 0 && !running ? (
								<button data-ev-id="ev_53988184d6" type="button" onClick={retryFailed} className="inline-flex h-11 items-center gap-2 rounded-md border border-border px-4 text-sm font-semibold hover:bg-muted">
									<RotateCcw className="size-4" aria-hidden="true" /> Fehlgeschlagene wiederholen
								</button>
							) : null}
							{counts.fertig > 0 && !running ? (
								<button data-ev-id="ev_f63d19b60c" type="button" onClick={onGoToFiles} className="h-11 rounded-md border border-border px-4 text-sm font-semibold hover:bg-muted">
									Zu meinen Dateien
								</button>
							) : null}
						</div>
					</div>
				) : null}
			</div>

			{queue.length > 0 ? (
				<ul data-ev-id="ev_410ff9aca8" className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6" aria-label="Ausgewählte Fotos">
					{queue.map((q) => (
						<li data-ev-id="ev_5195da7108" key={q.id} className="relative aspect-square overflow-hidden rounded-lg bg-muted">
							<img data-ev-id="ev_64cfb35742" src={q.preview} alt={q.file.name} className={`size-full object-cover ${q.status === 'fertig' ? '' : 'opacity-70'}`} loading="lazy" />
							<span data-ev-id="ev_87d17969de" className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-black/60 px-1.5 py-1 text-[11px] font-medium text-white" title={q.reason}>
								{q.status === 'wartend' ? <>Wartet</> : null}
								{q.status === 'prüfung' ? <><Loader2 className="size-3 animate-spin" aria-hidden="true" /> Prüfung</> : null}
								{q.status === 'fertig' ? <><CheckCircle2 className="size-3 text-green-400" aria-hidden="true" /> Gesichert</> : null}
								{q.status === 'übersprungen' ? <><SkipForward className="size-3" aria-hidden="true" /> Schon da</> : null}
								{q.status === 'fehler' ? <><XCircle className="size-3 text-red-400" aria-hidden="true" /> <span data-ev-id="ev_6d7ce5881f" className="truncate">{q.reason ?? 'Fehler'}</span></> : null}
							</span>
						</li>
					))}
				</ul>
			) : null}

			<div data-ev-id="ev_7ea7b5422e" className="grid gap-4 md:grid-cols-2">
				<div data-ev-id="ev_9d6654a685" className="flex gap-3 rounded-xl border border-border bg-white p-5 text-sm">
					<Smartphone className="size-5 shrink-0" style={{ color: primary }} aria-hidden="true" />
					<div data-ev-id="ev_70b9d7baff" className="flex flex-col gap-2">
						<p data-ev-id="ev_c7137e11ef" className="font-semibold">So richten Sie es auf dem Handy ein</p>
						<ol data-ev-id="ev_99c3ea0f42" className="flex list-decimal flex-col gap-1 pl-4 text-muted-foreground">
							<li data-ev-id="ev_3ceb57f68f">Diese Seite im Handy-Browser öffnen und anmelden.</li>
							<li data-ev-id="ev_b6288c1654">Über „Teilen“ → „Zum Home-Bildschirm“ als App ablegen.</li>
							<li data-ev-id="ev_229af24a7d">iPhone: Einstellungen → Kamera → Formate → „Maximale Kompatibilität“ (JPG statt HEIC).</li>
							<li data-ev-id="ev_f98e3a9a29">„Fotos aus Galerie wählen“ tippen, alle neuen Bilder markieren – fertig.</li>
						</ol>
					</div>
				</div>
				<div data-ev-id="ev_3a3d499804" className="flex gap-3 rounded-xl border border-border bg-white p-5 text-sm">
					<ShieldCheck className="size-5 shrink-0" style={{ color: primary }} aria-hidden="true" />
					<div data-ev-id="ev_7a2066366d" className="flex flex-col gap-2">
						<p data-ev-id="ev_6931ae1a4a" className="font-semibold">Datenschutz & Sicherheit</p>
						<p data-ev-id="ev_bf01baf7b1" className="text-muted-foreground text-pretty">Jedes Foto wird vor dem Upload direkt auf Ihrem Gerät geprüft – kein Bild wird an Dritte gesendet. Videos und HEIC-Dateien werden nicht angenommen. Welche Fotos schon gesichert sind, merkt sich nur Ihr Gerät.</p>
					</div>
				</div>
			</div>

			<p data-ev-id="ev_ea8ca33ef2" className="flex gap-2 text-xs text-muted-foreground">
				<Info className="size-4 shrink-0" aria-hidden="true" />
				Hinweis: Aus Datenschutzgründen erlauben Handy-Browser keinen Zugriff auf die Fotogalerie im Hintergrund. Der Upload läuft, solange diese Seite geöffnet ist; der Bildschirm bleibt dabei automatisch an.
			</p>
		</section>
	);
}
