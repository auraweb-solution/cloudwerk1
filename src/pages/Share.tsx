import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { Download, Lock, Loader2, AlertCircle, FileText, Clock, ShieldCheck, Music, File as FileIcon } from 'lucide-react';
import { useSEO } from '@/hooks/use-seo';
import { Logo } from '@/components/Logo';
import { formatBytes, formatDate } from '@/lib/format';
import { ShareError, resolveShare, type SharedFile } from '@/lib/shares';

export default function Share() {
  const { token = '' } = useParams();
  const [file, setFile] = useState<SharedFile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [checking, setChecking] = useState(false);
  useSEO({ title: 'Geteilte Datei – Cloudwerk365', description: 'Eine Datei wurde sicher mit Ihnen geteilt.', noindex: true });

  const open = useCallback(
    async (pw?: string) => {
      try {
        const result = await resolveShare(token, pw);
        setFile(result);
        setNeedsPassword(false);
        setError(null);
      } catch (err) {
        if (err instanceof ShareError && err.passwordRequired) {
          setNeedsPassword(true);
          setError(pw ? err.message : null);
        } else {
          setError(err instanceof Error ? err.message : 'Dieser Link ist ungültig oder abgelaufen.');
        }
      }
    },
    [token]
  );

  useEffect(() => {
    void open().finally(() => setLoading(false));
  }, [open]);

  async function submitPassword(e: FormEvent) {
    e.preventDefault();
    setChecking(true);
    await open(password);
    setChecking(false);
  }

  const mime = (file?.mime_type ?? '').toLowerCase();

  return (
    <div data-ev-id="ev_7beac983ae" className="flex min-h-screen flex-col bg-muted">
			<header data-ev-id="ev_427ff165a5" className="border-b border-border bg-white">
				<div data-ev-id="ev_55b44553f2" className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
					<Link data-ev-id="ev_20672acfbb" to="/" aria-label="Zur Startseite">
						<Logo />
					</Link>
					<span data-ev-id="ev_4ab61b57a9" className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
						<ShieldCheck className="size-3.5" /> Sicher geteilt · Server in Deutschland
					</span>
				</div>
			</header>

			<main data-ev-id="ev_3e7afb7a79" className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 py-10">
				{loading ?
        <Loader2 className="size-8 animate-spin text-muted-foreground" aria-label="Wird geladen" /> :
        needsPassword && !file ?
        <form data-ev-id="ev_a158dbb371" onSubmit={(e) => void submitPassword(e)} className="slide-up-in flex w-full max-w-sm flex-col gap-4 rounded-xl border border-border bg-white p-6 shadow-sm">
						<span data-ev-id="ev_5ff2db0354" className="grid size-12 place-items-center rounded-lg bg-primary text-primary-foreground">
							<Lock className="size-6" />
						</span>
						<div data-ev-id="ev_1ec265a857">
							<h1 data-ev-id="ev_1777d9b883" className="font-display text-xl font-bold text-[#07131a]">Passwortgeschützte Datei</h1>
							<p data-ev-id="ev_bd326aaeb3" className="mt-1 text-pretty text-sm text-muted-foreground">Bitte geben Sie das Passwort ein, das Sie vom Absender erhalten haben.</p>
						</div>
						<input data-ev-id="ev_410ca6e63f"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          required
          autoComplete="off"
          aria-label="Passwort"
          placeholder="Passwort"
          className="h-11 rounded-md border border-border px-3 text-sm outline-none focus:border-[#07131a]" />
          
						{error ?
          <p data-ev-id="ev_9d887dd4c5" role="alert" className="flex items-start gap-2 text-sm text-destructive">
								<AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
							</p> :
          null}
						<button data-ev-id="ev_7027c60370" type="submit" disabled={checking} className="flex h-11 items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60">
							{checking ? <Loader2 className="size-4 animate-spin" /> : null} Datei öffnen
						</button>
					</form> :
        error || !file ?
        <div data-ev-id="ev_ffae50c0e6" className="slide-up-in flex max-w-sm flex-col items-center gap-3 rounded-xl border border-border bg-white p-8 text-center">
						<AlertCircle className="size-10 text-destructive" />
						<h1 data-ev-id="ev_3a68c7987e" className="font-display text-xl font-bold text-[#07131a]">Link nicht verfügbar</h1>
						<p data-ev-id="ev_7aa39f70fb" className="text-pretty text-sm text-muted-foreground">{error ?? 'Dieser Link ist ungültig oder abgelaufen.'} Bitte wenden Sie sich an die Person, die Ihnen den Link geschickt hat.</p>
					</div> :

        <div data-ev-id="ev_1292ba5f3e" className="slide-up-in flex w-full flex-col gap-5">
						<div data-ev-id="ev_ef27f21cd2" className="flex min-h-[260px] items-center justify-center overflow-hidden rounded-xl border border-border bg-white">
							{file.viewUrl && mime.startsWith('image/') ?
            <img data-ev-id="ev_6ef475f9fd" src={file.viewUrl} alt={file.name} className="max-h-[70vh] w-auto max-w-full object-contain" /> :
            file.viewUrl && mime === 'application/pdf' ?
            <iframe data-ev-id="ev_2769938e57" src={file.viewUrl} title={file.name} className="h-[75vh] w-full" /> :
            file.viewUrl && mime.startsWith('audio/') ?
            <div data-ev-id="ev_c8d09c7b85" className="flex w-full max-w-md flex-col items-center gap-5 p-8">
									<span data-ev-id="ev_339df90429" className="grid size-24 place-items-center rounded-xl bg-primary text-primary-foreground">
										<Music className="size-10" />
									</span>
									<audio data-ev-id="ev_1599b4a104" controls src={file.viewUrl} className="w-full" controlsList={file.allow_download ? undefined : 'nodownload'}>
										Ihr Browser kann diese Audiodatei nicht abspielen.
									</audio>
								</div> :
            file.viewUrl && mime === 'text/plain' ?
            <iframe data-ev-id="ev_bba96bf3a0" src={file.viewUrl} title={file.name} className="h-[60vh] w-full" /> :

            <div data-ev-id="ev_2e60d1ee57" className="flex flex-col items-center gap-3 p-10 text-center text-muted-foreground">
									{mime.includes('pdf') || mime.includes('document') ? <FileText className="size-14" /> : <FileIcon className="size-14" />}
									<p data-ev-id="ev_9bcce2b2cc" className="text-sm">Für diesen Dateityp gibt es keine Vorschau.</p>
								</div>
            }
						</div>

						<div data-ev-id="ev_5a03d4c18c" className="flex flex-col gap-4 rounded-xl border border-border bg-white p-5 sm:flex-row sm:items-center">
							<div data-ev-id="ev_fcb09287c5" className="min-w-0 flex-1">
								<h1 data-ev-id="ev_03a511e404" className="truncate font-display text-xl font-bold text-[#07131a]">{file.name}</h1>
								<p data-ev-id="ev_af8f266286" className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
									<span data-ev-id="ev_c62a9a95f4">{formatBytes(file.size_bytes)}</span>
									<span data-ev-id="ev_0c2ea54638">Hochgeladen am {formatDate(file.created_at)}</span>
									{file.expires_at ?
                <span data-ev-id="ev_4db9871a9a" className="inline-flex items-center gap-1">
											<Clock className="size-3.5" /> Link gültig bis {formatDate(file.expires_at)}
										</span> :
                null}
								</p>
							</div>
							{file.downloadUrl ?
            <a data-ev-id="ev_2c033f6800" href={file.downloadUrl} rel="noopener" className="flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
									<Download className="size-4" /> Herunterladen
								</a> :

            <p data-ev-id="ev_fb78f0fdb6" className="text-sm text-muted-foreground">Der Absender hat nur das Ansehen erlaubt.</p>
            }
						</div>
					</div>
        }
			</main>

			<footer data-ev-id="ev_cb27d6460a" className="flex justify-center gap-5 px-5 py-5 text-xs text-muted-foreground">
				<Link data-ev-id="ev_3348b36303" to="/impressum" className="hover:text-[#07131a]">
					Impressum
				</Link>
				<Link data-ev-id="ev_a5da6c2478" to="/datenschutz" className="hover:text-[#07131a]">
					Datenschutz
				</Link>
				<Link data-ev-id="ev_66e09d641a" to="/agb" className="hover:text-[#07131a]">
					AGB
				</Link>
			</footer>
		</div>);

}