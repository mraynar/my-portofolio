-- Additive column for separate Connect section avatar image

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS connect_avatar_url text;
