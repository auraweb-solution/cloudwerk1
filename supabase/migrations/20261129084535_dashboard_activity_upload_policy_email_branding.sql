-- Device info for login history
ALTER TABLE public.mfa_verifications ADD COLUMN user_agent TEXT;

-- Email branding fields (business accounts)
ALTER TABLE public.brandings
  ADD COLUMN email_sender_name TEXT CHECK (char_length(email_sender_name) <= 60),
  ADD COLUMN email_intro TEXT CHECK (char_length(email_intro) <= 400),
  ADD COLUMN email_footer TEXT CHECK (char_length(email_footer) <= 400),
  ADD COLUMN email_show_logo BOOLEAN NOT NULL DEFAULT true;

-- File activity log (traffic overview), owner only, PIN-verified session required
CREATE TABLE public.file_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('upload','download','delete','blocked')),
  file_name TEXT CHECK (char_length(file_name) <= 300),
  size_bytes BIGINT NOT NULL DEFAULT 0 CHECK (size_bytes >= 0),
  mime_type TEXT,
  reason TEXT CHECK (char_length(reason) <= 300),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_file_events_user_created ON public.file_events(user_id, created_at DESC);
ALTER TABLE public.file_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners view file events" ON public.file_events
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id AND public.is_mfa_verified());
CREATE POLICY "Owners add file events" ON public.file_events
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id AND public.is_mfa_verified());

-- Backfill existing uploads
INSERT INTO public.file_events (user_id, event_type, file_name, size_bytes, mime_type, created_at)
SELECT user_id, 'upload', name, size_bytes, mime_type, created_at FROM public.files;

-- Server-side upload policy: only allowed file types, no disguised executables
CREATE OR REPLACE FUNCTION public.enforce_file_policy()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  parts TEXT[];
  ext TEXT;
  n INT;
  allowed TEXT[] := ARRAY['pdf','txt','csv','md','json','rtf','doc','docx','xls','xlsx','ppt','pptx','odt','ods','odp',
    'png','jpg','jpeg','gif','webp','heic','heif','avif','mp3','m4a','aac','wav','ogg','flac','mp4','mov','webm','zip','7z'];
  blocked TEXT[] := ARRAY['exe','msi','bat','cmd','com','scr','pif','ps1','vbs','vbe','js','jse','wsf','wsh','hta','jar',
    'sh','bash','apk','dll','sys','app','dmg','pkg','lnk','reg','cpl','iso','img','html','htm','svg','xhtml','php','py','pl','rb'];
BEGIN
  parts := string_to_array(lower(NEW.name), '.');
  n := COALESCE(array_length(parts, 1), 0);
  IF n < 2 THEN
    RAISE EXCEPTION 'Upload blockiert: Dateien ohne Endung sind nicht erlaubt';
  END IF;
  ext := parts[n];
  IF NOT (ext = ANY(allowed)) THEN
    RAISE EXCEPTION 'Upload blockiert: Dateityp .% ist nicht erlaubt', ext;
  END IF;
  FOR i IN 2..(n - 1) LOOP
    IF parts[i] = ANY(blocked) THEN
      RAISE EXCEPTION 'Upload blockiert: verdächtige doppelte Dateiendung';
    END IF;
  END LOOP;
  IF NEW.size_bytes > 52428800 THEN
    RAISE EXCEPTION 'Upload blockiert: Datei größer als 50 MB';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER check_file_policy BEFORE INSERT ON public.files
  FOR EACH ROW EXECUTE FUNCTION public.enforce_file_policy();

-- Storage-level limits (size + allowed content types)
UPDATE storage.buckets SET
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY[
    'application/pdf','text/plain','text/csv','text/markdown','application/json','application/rtf',
    'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.oasis.opendocument.text','application/vnd.oasis.opendocument.spreadsheet','application/vnd.oasis.opendocument.presentation',
    'image/png','image/jpeg','image/gif','image/webp','image/heic','image/heif','image/avif',
    'audio/mpeg','audio/mp4','audio/aac','audio/wav','audio/ogg','audio/flac',
    'video/mp4','video/quicktime','video/webm',
    'application/zip','application/x-7z-compressed'
  ]
WHERE id = 'cloud-files';

UPDATE storage.buckets SET
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY['image/png','image/jpeg','image/webp']
WHERE id = 'brand-logos';