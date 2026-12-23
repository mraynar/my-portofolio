-- Additive controls for customizing Home hero experience logo strip

ALTER TABLE public.experience
  ADD COLUMN IF NOT EXISTS featured_strip boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS strip_label text;

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS experience_strip_title text,
  ADD COLUMN IF NOT EXISTS experience_strip_title_id text;
