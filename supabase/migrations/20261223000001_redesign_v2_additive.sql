-- Additive schema migration for portfolio v2 without breaking v1 readers

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS project_type text DEFAULT 'Personal',
  ADD COLUMN IF NOT EXISTS year text,
  ADD COLUMN IF NOT EXISTS case_study_result text;

ALTER TABLE public.experience
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS summary text;

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS hero_headline_en text,
  ADD COLUMN IF NOT EXISTS hero_subheadline_en text,
  ADD COLUMN IF NOT EXISTS about_business_mindset text,
  ADD COLUMN IF NOT EXISTS about_business_mindset_id text,
  ADD COLUMN IF NOT EXISTS workflow_steps jsonb;

CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  title_id text,
  deliverable text NOT NULL,
  deliverable_id text,
  outcome text,
  outcome_id text,
  order_index integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public published services read access" ON public.services;

CREATE POLICY "Public published services read access"
  ON public.services FOR SELECT
  USING (status = 'published');

DROP POLICY IF EXISTS "Admin services full access" ON public.services;

CREATE POLICY "Admin services full access"
  ON public.services FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

GRANT SELECT ON public.services TO anon, authenticated;

GRANT ALL ON public.services TO authenticated;

INSERT INTO public.services (
  slug,
  title,
  title_id,
  deliverable,
  deliverable_id,
  outcome,
  outcome_id,
  order_index,
  status
) VALUES
  (
    'web-applications',
    'Web applications',
    'Aplikasi web',
    'Full-stack React and Next.js web applications, dashboards, and admin tools.',
    'Aplikasi web React dan Next.js full-stack, dasbor operasional, serta CMS admin.',
    'Production-ready web software with role-based access, clean APIs, and responsive UI.',
    'Perangkat lunak web siap pakai dengan kontrol akses, API rapi, dan UI responsif.',
    1,
    'published'
  ),
  (
    'mobile-applications',
    'Mobile applications',
    'Aplikasi mobile',
    'Cross-platform Android and iOS apps built with Flutter and React Native.',
    'Aplikasi lintas platform Android dan iOS menggunakan Flutter dan React Native.',
    'Reliable mobile builds connected to cloud backends, offline states, and store handoff.',
    'Aplikasi mobile andal yang terhubung ke backend cloud dan siap rilis.',
    2,
    'published'
  ),
  (
    'ai-integration',
    'AI integration',
    'Integrasi AI',
    'Document OCR, retrieval workflows, and LLM features wired into existing systems.',
    'Otomasi OCR dokumen, pencarian RAG, dan fitur LLM yang menyatu ke sistem ada.',
    'Practical automation workflows that cut manual data entry and speed up team lookups.',
    'Alur otomasi terukur untuk memangkas input manual dan mempercepat pencarian data.',
    3,
    'published'
  )
ON CONFLICT (slug) DO NOTHING;
