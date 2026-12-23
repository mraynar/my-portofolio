-- Additive default limit of 3 highlighted companies on the Home strip

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS experience_strip_limit integer NOT NULL DEFAULT 3;
