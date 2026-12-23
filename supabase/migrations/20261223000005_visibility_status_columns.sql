-- Additive visibility status columns allowing admin hide/show toggles

ALTER TABLE public.experience
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published'));

ALTER TABLE public.education
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published'));

ALTER TABLE public.certifications
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published'));

ALTER TABLE public.skill_categories
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published'));

DROP POLICY IF EXISTS "Public experience read access" ON public.experience;

CREATE POLICY "Public experience read access"
  ON public.experience FOR SELECT
  USING (status = 'published');

DROP POLICY IF EXISTS "Public education read access" ON public.education;

CREATE POLICY "Public education read access"
  ON public.education FOR SELECT
  USING (status = 'published');

DROP POLICY IF EXISTS "Public certifications read access" ON public.certifications;

CREATE POLICY "Public certifications read access"
  ON public.certifications FOR SELECT
  USING (status = 'published');

DROP POLICY IF EXISTS "Public skill categories read access" ON public.skill_categories;

CREATE POLICY "Public skill categories read access"
  ON public.skill_categories FOR SELECT
  USING (status = 'published');
