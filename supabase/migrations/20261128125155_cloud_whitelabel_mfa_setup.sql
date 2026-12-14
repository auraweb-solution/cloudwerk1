-- Shared updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- White-label brandings (public data, shown on branded portals)
CREATE TABLE public.brandings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{2,39}$'),
  brand_name TEXT NOT NULL CHECK (char_length(brand_name) BETWEEN 2 AND 60),
  primary_color TEXT NOT NULL DEFAULT '#0f5c6e' CHECK (primary_color ~ '^#[0-9a-fA-F]{6}$'),
  accent_color TEXT NOT NULL DEFAULT '#c6f24e' CHECK (accent_color ~ '^#[0-9a-fA-F]{6}$'),
  logo_url TEXT,
  support_email TEXT,
  welcome_text TEXT CHECK (char_length(welcome_text) <= 280),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  account_type TEXT NOT NULL DEFAULT 'privat' CHECK (account_type IN ('privat','geschaeft')),
  company_name TEXT,
  tenant_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  plan TEXT NOT NULL DEFAULT 'privat_start',
  storage_quota_bytes BIGINT NOT NULL DEFAULT 10737418240,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_profiles_tenant ON public.profiles(tenant_id);

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_brandings_updated_at BEFORE UPDATE ON public.brandings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brandings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own profile" ON public.profiles
  FOR SELECT TO authenticated USING ((select auth.uid()) = id);
CREATE POLICY "Business owners view their portal customers" ON public.profiles
  FOR SELECT TO authenticated USING ((select auth.uid()) = tenant_id);
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);

-- Users may only change their name/company, never plan, quota, type or tenant
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (full_name, company_name) ON public.profiles TO authenticated;

-- Brandings: public read (white-label portal), business accounts manage their own
CREATE POLICY "Anyone can view brandings" ON public.brandings
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Business accounts create own branding" ON public.brandings
  FOR INSERT TO authenticated WITH CHECK (
    (select auth.uid()) = user_id
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = (select auth.uid()) AND p.account_type = 'geschaeft')
  );
CREATE POLICY "Business accounts update own branding" ON public.brandings
  FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK (
    (select auth.uid()) = user_id
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = (select auth.uid()) AND p.account_type = 'geschaeft')
  );
CREATE POLICY "Business accounts delete own branding" ON public.brandings
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

-- Auto-create profile on signup (links portal sign-ups to the white-label tenant)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_type TEXT;
  v_tenant UUID;
BEGIN
  v_type := COALESCE(NEW.raw_user_meta_data->>'account_type', 'privat');
  IF v_type NOT IN ('privat','geschaeft') THEN v_type := 'privat'; END IF;
  IF NEW.raw_user_meta_data->>'tenant_slug' IS NOT NULL THEN
    SELECT user_id INTO v_tenant FROM public.brandings WHERE slug = lower(NEW.raw_user_meta_data->>'tenant_slug');
    IF v_tenant IS NOT NULL THEN v_type := 'privat'; END IF;
  END IF;
  INSERT INTO public.profiles (id, email, full_name, account_type, company_name, tenant_id, plan, storage_quota_bytes)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    v_type,
    CASE WHEN v_type = 'geschaeft' THEN NEW.raw_user_meta_data->>'company_name' ELSE NULL END,
    v_tenant,
    CASE WHEN v_type = 'geschaeft' THEN 'business_trial' ELSE 'privat_start' END,
    CASE WHEN v_type = 'geschaeft' THEN 107374182400 ELSE 10737418240 END
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Email PIN (2FA): pins are only accessible server-side (no client policies)
CREATE TABLE public.mfa_pins (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id UUID NOT NULL,
  pin_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, session_id)
);
ALTER TABLE public.mfa_pins ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.mfa_verifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id UUID NOT NULL,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, session_id)
);
CREATE INDEX idx_mfa_verifications_user ON public.mfa_verifications(user_id);
ALTER TABLE public.mfa_verifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own verifications" ON public.mfa_verifications
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);

-- Helper: is the current login session verified by email PIN?
CREATE OR REPLACE FUNCTION public.is_mfa_verified()
RETURNS boolean LANGUAGE sql STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.mfa_verifications v
    WHERE v.user_id = (SELECT auth.uid())
      AND v.session_id::text = ((SELECT auth.jwt()) ->> 'session_id')
      AND v.verified_at > now() - interval '30 days'
  );
$$;
GRANT EXECUTE ON FUNCTION public.is_mfa_verified() TO authenticated;

-- Files metadata (owner only, requires PIN-verified session)
CREATE TABLE public.files (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  size_bytes BIGINT NOT NULL CHECK (size_bytes >= 0),
  mime_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_files_user ON public.files(user_id);
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners view files" ON public.files
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id AND public.is_mfa_verified());
CREATE POLICY "Owners add files" ON public.files
  FOR INSERT TO authenticated WITH CHECK (
    (select auth.uid()) = user_id AND public.is_mfa_verified()
    AND storage_path LIKE ((select auth.uid())::text || '/%')
  );
CREATE POLICY "Owners delete files" ON public.files
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id AND public.is_mfa_verified());

-- Quota enforcement
CREATE OR REPLACE FUNCTION public.enforce_storage_quota()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_used BIGINT;
  v_quota BIGINT;
BEGIN
  SELECT COALESCE(SUM(size_bytes), 0) INTO v_used FROM public.files WHERE user_id = NEW.user_id;
  SELECT storage_quota_bytes INTO v_quota FROM public.profiles WHERE id = NEW.user_id;
  IF v_quota IS NULL OR v_used + NEW.size_bytes > v_quota THEN
    RAISE EXCEPTION 'Speicherkontingent überschritten';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER check_storage_quota BEFORE INSERT ON public.files
  FOR EACH ROW EXECUTE FUNCTION public.enforce_storage_quota();

-- Storage: private cloud files bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('cloud-files', 'cloud-files', false);

CREATE POLICY "Owners read cloud files" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'cloud-files' AND (storage.foldername(name))[1] = (select auth.uid())::text AND public.is_mfa_verified()
  );
CREATE POLICY "Owners upload cloud files" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'cloud-files' AND (storage.foldername(name))[1] = (select auth.uid())::text AND public.is_mfa_verified()
  );
CREATE POLICY "Owners delete cloud files" ON storage.objects
  FOR DELETE TO authenticated USING (
    bucket_id = 'cloud-files' AND (storage.foldername(name))[1] = (select auth.uid())::text AND public.is_mfa_verified()
  );

-- Storage: public brand logos bucket (public view, owner manages own folder)
INSERT INTO storage.buckets (id, name, public) VALUES ('brand-logos', 'brand-logos', true);

CREATE POLICY "Owners upload brand logos" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'brand-logos' AND (storage.foldername(name))[1] = (select auth.uid())::text AND public.is_mfa_verified()
  );
CREATE POLICY "Owners delete brand logos" ON storage.objects
  FOR DELETE TO authenticated USING (
    bucket_id = 'brand-logos' AND (storage.foldername(name))[1] = (select auth.uid())::text AND public.is_mfa_verified()
  );