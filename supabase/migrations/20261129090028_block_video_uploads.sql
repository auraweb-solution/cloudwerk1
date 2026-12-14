CREATE OR REPLACE FUNCTION public.enforce_file_policy()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  parts TEXT[];
  ext TEXT;
  n INT;
  allowed TEXT[] := ARRAY['pdf','txt','csv','md','json','rtf','doc','docx','xls','xlsx','ppt','pptx','odt','ods','odp',
    'png','jpg','jpeg','gif','webp','mp3','m4a','aac','wav','ogg','flac','zip','7z'];
  blocked TEXT[] := ARRAY['exe','msi','bat','cmd','com','scr','pif','ps1','vbs','vbe','js','jse','wsf','wsh','hta','jar',
    'sh','bash','apk','dll','sys','app','dmg','pkg','lnk','reg','cpl','iso','img','html','htm','svg','xhtml','php','py','pl','rb',
    'mp4','mov','webm','avi','mkv','wmv','flv','m4v','mpg','mpeg','3gp','heic','heif','avif'];
BEGIN
  IF lower(COALESCE(NEW.mime_type, '')) LIKE 'video/%' THEN
    RAISE EXCEPTION 'Upload blockiert: Videos sind nicht erlaubt';
  END IF;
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

UPDATE storage.buckets SET
  allowed_mime_types = ARRAY[
    'application/pdf','text/plain','text/csv','text/markdown','application/json','application/rtf',
    'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.oasis.opendocument.text','application/vnd.oasis.opendocument.spreadsheet','application/vnd.oasis.opendocument.presentation',
    'image/png','image/jpeg','image/gif','image/webp',
    'audio/mpeg','audio/mp4','audio/aac','audio/wav','audio/ogg','audio/flac',
    'application/zip','application/x-7z-compressed'
  ]
WHERE id = 'cloud-files';