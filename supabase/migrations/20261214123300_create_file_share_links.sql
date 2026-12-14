-- Share links (like OneDrive): owner manages links; public access only via the file-share Edge Function using an unguessable token
CREATE TABLE public.file_shares (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_id UUID NOT NULL REFERENCES public.files(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE CHECK (token ~ '^[A-Za-z0-9_-]{32,64}$'),
  password_hash TEXT CHECK (char_length(password_hash) <= 200),
  allow_download BOOLEAN NOT NULL DEFAULT true,
  expires_at TIMESTAMPTZ,
  view_count INTEGER NOT NULL DEFAULT 0 CHECK (view_count >= 0),
  last_accessed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_file_shares_user ON public.file_shares(user_id);
CREATE INDEX idx_file_shares_file ON public.file_shares(file_id);
ALTER TABLE public.file_shares ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners view shares" ON public.file_shares
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id AND public.is_mfa_verified());

CREATE POLICY "Owners create shares" ON public.file_shares
  FOR INSERT TO authenticated WITH CHECK (
    (select auth.uid()) = user_id
    AND public.is_mfa_verified()
    AND view_count = 0
    AND EXISTS (SELECT 1 FROM public.files f WHERE f.id = file_id AND f.user_id = (select auth.uid()))
  );

CREATE POLICY "Owners delete shares" ON public.file_shares
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id AND public.is_mfa_verified());