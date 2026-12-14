import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { UploadCloud, Download, Trash2, Search, Loader2, AlertCircle, FileText, FileImage, FileVideo, FileArchive, File as FileIcon, ShieldCheck, Music, Play, Eye, LayoutGrid, List, Share2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/helpers';
import { useAuth } from '@/contexts/AuthContext';
import { formatBytes, formatDate } from '@/lib/format';
import { readableText } from '@/lib/brand';

import { ACCEPT_ATTRIBUTE, validateUpload } from '@/lib/upload-security';
import { preloadImageModeration } from '@/lib/image-moderation';
import { categoryOf, isAudioFile } from '@/lib/file-categories';
import { ImageViewer } from './ImageViewer';
import { ShareDialog } from './ShareDialog';
import type { PlayHandler } from './types';

type FileRow = Tables<'files'>;
type Filter = 'alle' | 'bilder' | 'musik' | 'dokumente';
const FILTERS: {id: Filter;label: string;}[] = [
{ id: 'alle', label: 'Alle' },
{ id: 'bilder', label: 'Bilder' },
{ id: 'musik', label: 'Musik' },
{ id: 'dokumente', label: 'Dokumente' }];

const isImageFile = (f: FileRow) => (f.mime_type ?? '').startsWith('image/');

interface FileEventInput {
  event_type: 'upload' | 'download' | 'delete' | 'blocked';
  file_name: string;
  size_bytes: number;
  mime_type?: string | null;
  reason?: string | null;
}

interface UploadItem {
  id: string;
  name: string;
  status: 'uploading' | 'done' | 'error';
}

function iconFor(mime: string | null) {
  if (!mime) return FileIcon;
  if (mime.startsWith('audio/')) return Music;
  if (mime.startsWith('image/')) return FileImage;
  if (mime.startsWith('video/')) return FileVideo;
  if (mime.includes('zip') || mime.includes('compressed')) return FileArchive;
  if (mime.includes('pdf') || mime.startsWith('text/') || mime.includes('document')) return FileText;
  return FileIcon;
}

export function FilesPanel({ primary, onPlay }: {primary: string;onPlay: PlayHandler;}) {
  const { user, profile } = useAuth();
  const [files, setFiles] = useState<FileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [query, setQuery] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<Filter>('alle');
  const [layout, setLayout] = useState<'list' | 'grid'>('list');
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [viewer, setViewer] = useState<number | null>(null);
  const [shareFile, setShareFile] = useState<FileRow | null>(null);

  const load = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    const { data, error: loadError } = await supabase.from('files').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (loadError) setError('Dateien konnten nicht geladen werden.');
    setFiles(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    preloadImageModeration();
  }, []);

  // Signed preview URLs for images (private bucket, valid 1 hour)
  useEffect(() => {
    if (!supabase) return;
    const missing = files.filter((f) => isImageFile(f) && !thumbs[f.storage_path]).map((f) => f.storage_path);
    if (missing.length === 0) return;
    let active = true;
    void supabase.storage.
    from('cloud-files').
    createSignedUrls(missing, 60 * 60).
    then(({ data }) => {
      if (!active || !data) return;
      setThumbs((t) => {
        const next = { ...t };
        for (const d of data) if (d.path && d.signedUrl) next[d.path] = d.signedUrl;
        return next;
      });
    });
    return () => {
      active = false;
    };
  }, [files, thumbs]);

  const used = files.reduce((sum, f) => sum + f.size_bytes, 0);
  const quota = profile?.storage_quota_bytes ?? 0;
  const pct = quota ? Math.min(100, used / quota * 100) : 0;

  function logEvent(e: FileEventInput) {
    if (!supabase || !user) return;
    void supabase.from('file_events').insert({ ...e, file_name: e.file_name.slice(0, 300), user_id: user.id });
  }

  const setUploadStatus = (id: string, status: UploadItem['status']) => setUploads((list) => list.map((u) => u.id === id ? { ...u, status } : u));

  async function handleFiles(list: FileList | null) {
    if (!list || !supabase || !user) return;
    const client = supabase;
    setError(null);
    for (const file of Array.from(list)) {
      const check = await validateUpload(file);
      if (!check.ok) {
        const reason = (check as {reason: string;}).reason;
        setError(`„${file.name}“ wurde blockiert: ${reason}`);
        logEvent({ event_type: 'blocked', file_name: file.name, size_bytes: file.size, mime_type: file.type || null, reason });
        continue;
      }
      const mime = check.mime;
      if (file.size > 50 * 1024 * 1024) {
        setError(`„${file.name}“ ist größer als 50 MB.`);
        continue;
      }
      const uploadId = crypto.randomUUID();
      setUploads((u): UploadItem[] => [{ id: uploadId, name: file.name, status: 'uploading' as const }, ...u].slice(0, 6));
      const safeName = file.name.replace(/[^\w.-]+/g, '_').slice(-120);
      const path = `${user.id}/${crypto.randomUUID()}-${safeName}`;

      const { data: row, error: insertError } = await client.
      from('files').
      insert({ user_id: user.id, name: file.name, storage_path: path, size_bytes: file.size, mime_type: mime }).
      select().
      single();
      if (insertError || !row) {
        setUploadStatus(uploadId, 'error');
        const msg = insertError?.message ?? '';
        if (msg.includes('Upload blockiert')) {
          logEvent({ event_type: 'blocked', file_name: file.name, size_bytes: file.size, mime_type: mime, reason: msg.replace('Upload blockiert: ', '') });
        }
        if (msg.includes('Upload blockiert')) setError(msg);else
        setError(insertError?.message.includes('Speicherkontingent') ? 'Ihr Speicherkontingent ist erschöpft.' : `„${file.name}“ konnte nicht hochgeladen werden.`);
        continue;
      }
      const { error: uploadError } = await client.storage.from('cloud-files').upload(path, file, { contentType: mime });
      if (uploadError) {
        await client.from('files').delete().eq('id', row.id).eq('user_id', user.id);
        setUploadStatus(uploadId, 'error');
        setError(`„${file.name}“ konnte nicht hochgeladen werden.`);
        continue;
      }
      setUploadStatus(uploadId, 'done');
      setFiles((f) => [row, ...f]);
      logEvent({ event_type: 'upload', file_name: file.name, size_bytes: file.size, mime_type: mime });
    }
    if (inputRef.current) inputRef.current.value = '';
  }

  async function download(file: FileRow) {
    if (!supabase) return;
    const { data, error: urlError } = await supabase.storage.from('cloud-files').createSignedUrl(file.storage_path, 60, { download: file.name });
    if (urlError || !data) {
      setError('Download fehlgeschlagen.');
      return;
    }
    logEvent({ event_type: 'download', file_name: file.name, size_bytes: file.size_bytes, mime_type: file.mime_type });
    const a = document.createElement('a');
    a.href = data.signedUrl;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async function remove(file: FileRow) {
    if (!supabase || !user) return;
    if (!window.confirm(`„${file.name}“ endgültig löschen?`)) return;
    const { error: storageError } = await supabase.storage.from('cloud-files').remove([file.storage_path]);
    if (storageError) {
      setError('Datei konnte nicht gelöscht werden.');
      return;
    }
    await supabase.from('files').delete().eq('id', file.id).eq('user_id', user.id);
    setFiles((f) => f.filter((x) => x.id !== file.id));
    logEvent({ event_type: 'delete', file_name: file.name, size_bytes: file.size_bytes, mime_type: file.mime_type });
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragOver(false);
    void handleFiles(e.dataTransfer.files);
  }

  const filtered = files.filter((f) => {
    if (!f.name.toLowerCase().includes(query.toLowerCase())) return false;
    if (filter === 'alle') return true;
    if (filter === 'bilder') return isImageFile(f);
    if (filter === 'musik') return isAudioFile(f);
    return categoryOf(f.mime_type) === 'dokumente';
  });
  const audioQueue = filtered.filter(isAudioFile);
  const imageList = filtered.filter(isImageFile);
  const openImage = (f: FileRow) => setViewer(imageList.findIndex((i) => i.id === f.id));
  const showGrid = layout === 'grid';

  return (
    <div data-ev-id="ev_efd7e830df" className="flex flex-col gap-6">
			<div data-ev-id="ev_58bdb4a0e9" className="grid gap-4 md:grid-cols-[1fr_320px]">
				<div data-ev-id="ev_f36d1024a4"
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition ${dragOver ? 'bg-muted' : 'border-border bg-white'}`}
        style={dragOver ? { borderColor: primary } : undefined}>
          
					<UploadCloud className="size-10" style={{ color: primary }} />
					<p data-ev-id="ev_0d8fa2f1d8" className="font-semibold text-[#07131a]">Dateien hierher ziehen</p>
					<p data-ev-id="ev_9d19307396" className="text-sm text-muted-foreground">oder</p>
					<button data-ev-id="ev_dfbc5723d3"
          type="button"
          onClick={() => inputRef.current?.click()}
          className="rounded-md px-5 py-2.5 text-sm font-semibold transition hover:opacity-90"
          style={{ backgroundColor: primary, color: readableText(primary) }}>
            
						Dateien auswählen
					</button>
					<input data-ev-id="ev_052118bf1d" ref={inputRef} type="file" multiple accept={ACCEPT_ATTRIBUTE} className="hidden" onChange={(e) => void handleFiles(e.target.files)} />
					<p data-ev-id="ev_645a7ef6f3" className="flex items-center gap-1.5 text-xs text-muted-foreground">
						<ShieldCheck className="size-3" /> Sicherheits- & Bildprüfung aktiv · keine Videos · Max. 50 MB pro Datei · verschlüsselt gespeichert in Deutschland
					</p>
				</div>
				<div data-ev-id="ev_0edcd2e970" className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-white p-6">
					<div data-ev-id="ev_22200638cf">
						<p data-ev-id="ev_4e1d194dc4" className="text-sm text-muted-foreground">Speicher belegt</p>
						<p data-ev-id="ev_b00c10458a" className="mt-1 font-display text-2xl font-bold text-[#07131a]">
							{formatBytes(used)} <span data-ev-id="ev_f1b8f363d2" className="text-base font-medium text-muted-foreground">von {formatBytes(quota)}</span>
						</p>
					</div>
					<div data-ev-id="ev_c9838e62e3" className="h-2.5 overflow-hidden rounded-full bg-muted">
						<div data-ev-id="ev_33bdb80b31" className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.max(pct, 1)}%`, backgroundColor: pct > 90 ? '#dc2626' : primary }} />
					</div>
					<p data-ev-id="ev_06cbccc7f1" className="text-sm text-muted-foreground">{files.length} Dateien</p>
				</div>
			</div>

			{error ?
      <p data-ev-id="ev_94fc7e6f39" role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
					<AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
				</p> :
      null}

			{uploads.some((u) => u.status === 'uploading') ?
      <ul data-ev-id="ev_bbe75e2374" className="flex flex-col gap-2">
					{uploads.
        filter((u) => u.status === 'uploading').
        map((u) =>
        <li data-ev-id="ev_99e3a69752" key={u.id} className="flex items-center gap-3 rounded-md bg-muted px-4 py-2.5 text-sm">
								<Loader2 className="size-4 animate-spin" style={{ color: primary }} /> {u.name} wird hochgeladen …
							</li>
        )}
				</ul> :
      null}

			<div data-ev-id="ev_21ba22987f" className="rounded-xl border border-border bg-white">
				<div data-ev-id="ev_a7e2fdbfcb" className="flex items-center gap-3 border-b border-border px-5 py-3">
					<Search className="size-4 text-muted-foreground" />
					<input data-ev-id="ev_27f42c77b5" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Dateien durchsuchen …" className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none" aria-label="Dateien durchsuchen" />
					<div data-ev-id="ev_7399969a16" className="flex rounded-md bg-muted p-1" role="group" aria-label="Ansicht">
						{([['list', List, 'Liste'], ['grid', LayoutGrid, 'Galerie']] as const).map(([id, LayoutIcon, label]) =>
            <button data-ev-id="ev_597780bb4a" key={id} type="button" onClick={() => setLayout(id)} aria-pressed={layout === id} aria-label={label} className={`grid size-8 place-items-center rounded transition ${layout === id ? 'bg-white text-[#07131a] shadow-sm' : 'text-muted-foreground'}`}>
								<LayoutIcon className="size-4" />
							</button>
            )}
					</div>
				</div>
				<div data-ev-id="ev_1fabdb3b7a" className="flex gap-2 overflow-x-auto border-b border-border px-5 py-2.5" role="group" aria-label="Dateien filtern">
					{FILTERS.map((fl) =>
          <button data-ev-id="ev_a6a7f0a91c"
          key={fl.id}
          type="button"
          onClick={() => setFilter(fl.id)}
          aria-pressed={filter === fl.id}
          className="h-8 shrink-0 rounded-md px-3 text-sm font-medium transition"
          style={filter === fl.id ? { backgroundColor: primary, color: readableText(primary) } : { backgroundColor: '#f2f6f7', color: '#56676e' }}>
            
							{fl.label}
						</button>
          )}
				</div>
				{loading ?
        <div data-ev-id="ev_57a537b15a" className="flex justify-center p-10">
						<Loader2 className="size-6 animate-spin text-muted-foreground" />
					</div> :
        filtered.length === 0 ?
        <p data-ev-id="ev_da41870d25" className="p-10 text-center text-sm text-muted-foreground">{files.length === 0 ? 'Noch keine Dateien. Laden Sie Ihre erste Datei hoch.' : 'Keine Treffer.'}</p> :

        showGrid ?
        <ul data-ev-id="ev_ec7704909b" className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
						{filtered.map((f) => {
            const Icon = iconFor(f.mime_type);
            const image = isImageFile(f);
            const audio = isAudioFile(f);
            return (
              <li data-ev-id="ev_529a29089d" key={f.id} className="group overflow-hidden rounded-lg border border-border bg-white transition hover:-translate-y-0.5 hover:shadow-md">
									<button data-ev-id="ev_7251b0d9a3"
                type="button"
                onClick={() => image ? openImage(f) : audio ? onPlay(f, audioQueue) : void download(f)}
                className="relative block aspect-square w-full overflow-hidden bg-muted"
                aria-label={image ? `${f.name} ansehen` : audio ? `${f.name} abspielen` : `${f.name} herunterladen`}>
                  
										{image && thumbs[f.storage_path] ?
                  <img data-ev-id="ev_f914040816" src={thumbs[f.storage_path]} alt={f.name} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" /> :

                  <span data-ev-id="ev_da923cd867" className="grid size-full place-items-center" style={{ color: primary }}>
												<Icon className="size-10" />
											</span>
                  }
										{image || audio ?
                  <span data-ev-id="ev_92ec09e19d" className="absolute inset-0 grid place-items-center bg-[#07131a]/0 opacity-0 transition group-hover:bg-[#07131a]/30 group-hover:opacity-100">
												<span data-ev-id="ev_72ac3a9a70" className="grid size-11 place-items-center rounded-full bg-white text-[#07131a] shadow-lg">{image ? <Eye className="size-5" /> : <Play className="ml-0.5 size-5" />}</span>
											</span> :
                  null}
									</button>
									<div data-ev-id="ev_661a946774" className="flex items-center gap-1 p-2">
										<div data-ev-id="ev_934dcf2451" className="min-w-0 flex-1 px-1">
											<p data-ev-id="ev_e77c19082f" className="truncate text-xs font-medium text-[#07131a]">{f.name}</p>
											<p data-ev-id="ev_662cf16fcf" className="text-[11px] text-muted-foreground">{formatBytes(f.size_bytes)}</p>
										</div>
										<button data-ev-id="ev_b43b6ac14e" type="button" onClick={() => setShareFile(f)} className="grid size-8 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-[#07131a]" aria-label={`${f.name} teilen`}>
											<Share2 className="size-3.5" />
										</button>
										<button data-ev-id="ev_9c86562693" type="button" onClick={() => void download(f)} className="grid size-8 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-[#07131a]" aria-label={`${f.name} herunterladen`}>
											<Download className="size-3.5" />
										</button>
										<button data-ev-id="ev_12ebdbc010" type="button" onClick={() => void remove(f)} className="grid size-8 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-destructive" aria-label={`${f.name} löschen`}>
											<Trash2 className="size-3.5" />
										</button>
									</div>
								</li>);

          })}
					</ul> :

        <ul data-ev-id="ev_749855038a" className="divide-y divide-border">
						{filtered.map((f) => {
            const Icon = iconFor(f.mime_type);
            return (
              <li data-ev-id="ev_6dcaac8934" key={f.id} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-muted/60">
									<span data-ev-id="ev_97c72239b4" className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-md" style={{ backgroundColor: `${primary}14`, color: primary }}>
										{isImageFile(f) && thumbs[f.storage_path] ?
                  <button data-ev-id="ev_c5a195a114" type="button" onClick={() => openImage(f)} className="size-full" aria-label={`${f.name} ansehen`}>
												<img data-ev-id="ev_bcdb5e3288" src={thumbs[f.storage_path]} alt="" loading="lazy" className="size-full object-cover" />
											</button> :
                  <Icon className="size-5" />}
									</span>
									<div data-ev-id="ev_8513a89c84" className="min-w-0 flex-1">
										<p data-ev-id="ev_b59b08378e" className="truncate text-sm font-medium text-[#07131a]">{f.name}</p>
										<p data-ev-id="ev_b9bd3176c9" className="text-xs text-muted-foreground">
											{formatBytes(f.size_bytes)} · {formatDate(f.created_at)}
										</p>
									</div>
									{isImageFile(f) ?
                <button data-ev-id="ev_ead59a1d8f" type="button" onClick={() => openImage(f)} className="grid size-10 place-items-center rounded-md transition hover:bg-white" style={{ color: primary }} aria-label={`${f.name} ansehen`}>
                    <Eye className="size-4" />
                  </button> :
                null}
									{isAudioFile(f) ?
                <button data-ev-id="ev_ebb840c45c" type="button" onClick={() => onPlay(f, audioQueue)} className="grid size-10 place-items-center rounded-md transition hover:bg-white" style={{ color: primary }} aria-label={`${f.name} abspielen`}>
                    <Play className="size-4" />
                  </button> :
                null}
                <button data-ev-id="ev_759ffc8e87" type="button" onClick={() => setShareFile(f)} className="grid size-10 place-items-center rounded-md text-muted-foreground transition hover:bg-white hover:text-[#07131a]" aria-label={`${f.name} teilen`}>
                    <Share2 className="size-4" />
                  </button>
                <button data-ev-id="ev_7c306b99b0" type="button" onClick={() => void download(f)} className="grid size-10 place-items-center rounded-md text-muted-foreground transition hover:bg-white hover:text-[#07131a]" aria-label={`${f.name} herunterladen`}>
										<Download className="size-4" />
									</button>
									<button data-ev-id="ev_d4a5dbed29" type="button" onClick={() => void remove(f)} className="grid size-10 place-items-center rounded-md text-muted-foreground transition hover:bg-white hover:text-destructive" aria-label={`${f.name} löschen`}>
										<Trash2 className="size-4" />
									</button>
								</li>);

          })}
					</ul>
        }
			</div>
			{viewer !== null && imageList[viewer] ?
      <ImageViewer images={imageList} index={viewer} urls={thumbs} onIndexChange={setViewer} onClose={() => setViewer(null)} onDownload={(f) => void download(f)} /> :
      null}
			{shareFile ? <ShareDialog file={shareFile} primary={primary} onClose={() => setShareFile(null)} /> : null}
		</div>);

}