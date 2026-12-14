import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, Download, ZoomIn, ZoomOut, Loader2 } from 'lucide-react';
import { formatBytes, formatDate } from '@/lib/format';
import type { FileRow } from './types';

interface ImageViewerProps {
  images: FileRow[];
  index: number;
  urls: Record<string, string>;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  onDownload: (file: FileRow) => void;
}

export function ImageViewer({ images, index, urls, onIndexChange, onClose, onDownload }: ImageViewerProps) {
  const [zoom, setZoom] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const image = images[index];
  const hasPrev = index > 0;
  const hasNext = index < images.length - 1;

  useEffect(() => {
    setZoom(false);
    setLoaded(false);
  }, [index]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onIndexChange(index - 1);
      if (e.key === 'ArrowRight' && hasNext) onIndexChange(index + 1);
    }
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [index, hasPrev, hasNext, onClose, onIndexChange]);

  if (!image) return null;
  const url = urls[image.storage_path];
  const iconBtn = 'grid size-11 place-items-center rounded-md text-white/85 transition hover:bg-white/10 hover:text-white disabled:opacity-30';

  return (
    <div data-ev-id="ev_18ec7a3ca1" className="fixed inset-0 z-[60] flex flex-col bg-[#07131a]/95 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Bild: ${image.name}`}>
			<div data-ev-id="ev_753cbfa273" className="flex items-center gap-2 px-3 py-2 text-white md:px-5">
				<div data-ev-id="ev_a0213ea82c" className="min-w-0 flex-1">
					<p data-ev-id="ev_9c2cde8321" className="truncate text-sm font-semibold">{image.name}</p>
					<p data-ev-id="ev_6cdb52fe4b" className="text-xs text-white/60">
						{index + 1} von {images.length} · {formatBytes(image.size_bytes)} · {formatDate(image.created_at)}
					</p>
				</div>
				<button data-ev-id="ev_a65b85bcc9" type="button" onClick={() => setZoom((z) => !z)} className={iconBtn} aria-label={zoom ? 'Verkleinern' : 'Vergrößern'}>
					{zoom ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}
				</button>
				<button data-ev-id="ev_d69c47e604" type="button" onClick={() => onDownload(image)} className={iconBtn} aria-label="Herunterladen">
					<Download className="size-5" />
				</button>
				<button data-ev-id="ev_9817188401" type="button" onClick={onClose} className={iconBtn} aria-label="Schließen">
					<X className="size-5" />
				</button>
			</div>

			<div data-ev-id="ev_a087efea56" className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-2 md:px-16">
				<button data-ev-id="ev_65e0e8dbcb" type="button" className="absolute inset-0" onClick={onClose} aria-label="Schließen" tabIndex={-1} />
				{!loaded ? <Loader2 className="absolute size-8 animate-spin text-white/70" /> : null}
				<div data-ev-id="ev_a9b8a7c97e" className={`relative z-10 max-h-full max-w-full ${zoom ? 'overflow-auto' : ''}`}>
					{url ?
          <img data-ev-id="ev_995f7c2abe"
          key={image.id}
          src={url}
          alt={image.name}
          onLoad={() => setLoaded(true)}
          onClick={() => setZoom((z) => !z)}
          className={`slide-up-in select-none rounded-md shadow-2xl transition-opacity ${loaded ? 'opacity-100' : 'opacity-0'} ${
          zoom ? 'max-w-none cursor-zoom-out' : 'max-h-[calc(100vh-150px)] max-w-full cursor-zoom-in object-contain'}`
          } /> :

          null}
				</div>
				<button data-ev-id="ev_6677d5cb7a"
        type="button"
        onClick={() => onIndexChange(index - 1)}
        disabled={!hasPrev}
        className="absolute left-2 z-20 grid size-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:hidden md:left-4"
        aria-label="Vorheriges Bild">
          
					<ChevronLeft className="size-6" />
				</button>
				<button data-ev-id="ev_9e73ed2ccc"
        type="button"
        onClick={() => onIndexChange(index + 1)}
        disabled={!hasNext}
        className="absolute right-2 z-20 grid size-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:hidden md:right-4"
        aria-label="Nächstes Bild">
          
					<ChevronRight className="size-6" />
				</button>
			</div>

			{images.length > 1 ?
      <div data-ev-id="ev_b13f8e6d74" className="flex justify-center gap-2 overflow-x-auto px-4 pb-4">
					{images.map((img, i) =>
        <button data-ev-id="ev_57da375d23"
        key={img.id}
        type="button"
        onClick={() => onIndexChange(i)}
        className={`size-14 shrink-0 overflow-hidden rounded-md border-2 transition ${i === index ? 'border-white' : 'border-transparent opacity-50 hover:opacity-100'}`}
        aria-label={`Bild ${i + 1} anzeigen`}>
          
							{urls[img.storage_path] ? <img data-ev-id="ev_655dd119d4" src={urls[img.storage_path]} alt="" className="size-full object-cover" loading="lazy" /> : null}
						</button>
        )}
				</div> :
      null}
		</div>);

}