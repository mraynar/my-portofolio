-- Additive columns for editable Hero focus metadata label

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS hero_meta_en text,
  ADD COLUMN IF NOT EXISTS hero_meta_id text;
