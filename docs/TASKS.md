# Task Roadmap & Implementation Tracking

## 1. Project Phase Overview
- **Active Branch**: `feat/redesign-v2` (Portfolio v2 Editorial Monochrome - READY FOR REVIEW)
- **Archive Backup**: Tag `v1.0-google` and branch `v1-google` preserved cleanly from `main`.
- **Database Safety**: Additive migrations in `supabase/migrations/`; tested against isolated local Supabase (`127.0.0.1:54321`).

## 2. Portfolio v2 Phase Checklist
- [x] Phase 1: Codebase inventory, baseline screenshots (public + admin local), CMS mapping.
- [x] Phase 2: Monochrome design tokens (`#FFFFFF`/`#0A0A0A`), self-hosted `Instrument Serif` + `Geist`, additive SQL migrations.
- [x] Phase 3: Modularization under 300 lines/file (`src/data/`, `src/lib/i18n/`, `src/lib/supabase/`, `src/components/`).
- [x] Phase 4: Home v2 (Hero, Experience logo strip, Selected work, Services, How I work, Experience rows, About, Contact).
- [x] Phase 5: `/projects` (`Personal` / `Client` / `Internship` filters), `/experience` (Internships, Programs & Cohorts, Organizations, Education, Certifications), and `404`.
- [x] Phase 6: Full Admin CMS v2 redesign (dense editorial lists, inline delete confirm, sticky save bars, crop/upload, bulk actions, drag/keyboard reorder, mobile drawer).
- [x] Phase 7: Verification (`npm run check:all`, E2E CRUD + RLS security checks, mobile Lighthouse Performance/Accessibility/SEO 100/100/100).

## 3. Content Notes for Owner Before Merging to `main`
- Review draft client/internship projects and confirm written publication permission plus anonymization before switching status from `draft` to `published`.
- Upload real project screenshots, monochrome organization logos (`logo_url`), and portrait photo via Admin CMS on staging/production once ready.
- Apply additive SQL migrations (`20261223000001_redesign_v2_additive.sql` and `20261223000002_grant_admin_contact_messages.sql`) to remote Supabase before deploying v2 to `main`.
