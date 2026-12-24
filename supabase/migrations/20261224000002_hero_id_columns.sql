-- Additive columns for Indonesian Hero headline and supporting sentence

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS hero_headline_id text,
  ADD COLUMN IF NOT EXISTS hero_subheadline_id text;
