# Agent Guidelines & Operating Instructions

## 0. PERMANENT RULE: ZERO EMOJIS, ICONS ONLY (MANDATORY ACROSS ALL SESSIONS)
- STRICTLY FORBIDDEN to use emojis and text characters used as icons (checkmarks,
  crosses, arrows, stars, lightning bolts, locks, envelopes, etc.) anywhere:
  public UI, admin UI, database seeds/content, code comments, logs/console, error
  messages, alt text, meta/OG, README, docs, commit messages, and agent replies.
- ALL iconography MUST use the unified SVG `Icon` component from Lucide React
  (`src/components/icons/Icon.jsx`). Size from tokens (16, 20, 24), color
  `currentColor`, uniform line weight.
- Database `icon` columns store curated registry keys (`src/components/icons/registry`),
  never emoji characters or raw SVG strings. Admin provides an icon picker.
- Enforcement: `npm run check:emoji` runs via `scripts/check-emoji.mjs`.

## 0.1 PERMANENT RULE: GIT COMMIT AND PUSH EVERY CHANGE (MANDATORY)
- After EVERY completed change (feature, fix, refactor, deletion, doc update),
  you MUST commit and push cleanly. Never pile up uncommitted changes.
- Before committing, run all verification: lint, check:comments, check:emoji,
  check:layout, and build. Never commit if any check fails. Never use --no-verify.
- One commit = one concern. Separate layout, admin features, cleanups, and docs.
- Commit messages: Conventional Commits, English, one line max 72 chars, no emoji.
- Branching: Always work on feature branch `feat/redesign-v2`. Never push or merge
  to `main` without explicit user approval. Never alter `v1-google` archive branch.
- Security: Never commit .env*, service_role key, or passwords. Ensure .gitignore
  contains .env*, .artifacts/, node_modules/, and _migration_backup/.
- FORBIDDEN: git push --force, git reset --hard on pushed commits, commit --amend.

## 1. Project Summary
Personal portfolio and admin CMS for Muhammad Raynar Hammam (Information Systems student & Web & Mobile Developer, Surabaya).
Portfolio v2 uses an editorial, monochrome monochrome-first design system targeting international freelance web & mobile clients.
Built on React 19, Vite, React Router v7, Tailwind CSS v4, and Supabase (PostgreSQL, Auth, Storage).

## 2. Technology Stack & Modularity
- Frontend: React 19, Vite, React Router v7, Tailwind CSS v4, Lucide React
- Fonts: Self-hosted `Instrument Serif` (headings) and `Geist` (UI/body, `font-display: swap`)
- Backend & Database: Supabase (PostgreSQL 15+, Row Level Security, Auth, Storage)
- File Size Limit: Maximum 300 lines per code/component/module file.

## 3. Essential Commands
- `npm run dev`: Start local development server on http://localhost:5173
- `npm run build`: Build production client bundle
- `npm run lint`: Run ESLint checks across repository
- `npm run check:comments`: Enforce absolute comment language and length rules
- `npm run check:emoji`: Enforce zero emoji and text glyph icon rules
- `npm run check:layout`: Playwright multi-viewport visual layout audit
- `npm run check:all`: Run lint, check:comments, check:emoji, check:layout, and build

## 4. Absolute Rules (Mandatory Across All Phases)
1. Language and comment length:
   - STRICTLY FORBIDDEN to write comments in Indonesian. All code comments, JSDoc, SQL comments,
     TODOs, commit messages, README, and docs/ content MUST be in English.
   - Comments MUST be short: single line, maximum 80 characters. STRICTLY FORBIDDEN: multi-line
     comment blocks, paragraphs, or consecutive adjacent single-line comments.
   - Comments only explain "why", not "what".
   - FORBIDDEN: comments repeating code, decorative dividers, commented-out code,
     emojis, "added by AI"/date/author notes, context-free TODOs.
   - Variable names, functions, components, tables, and columns: English.
   - Exception: user-facing copy in UI (`id` locale) and database content may be Indonesian; default locale is English (`en`).
2. Design discipline (v2 Editorial Monochrome):
   - Tokens only: light (`#FFFFFF` canvas, `#0A0A0A` ink, `#666666` muted, `#E8E8E8` line)
     and dark (`#0A0A0A` canvas, `#F5F5F5` ink, `#A3A3A3` muted, `#262626` line).
   - Zero accent colors, zero gradients, zero drop shadows, zero glassmorphism, zero
     neo-brutalist hard borders, zero decorative background patterns.
   - Color appears only in project screenshots and real portraits (Admin destructive/error
     alerts may use semantic red text accompanied by explicit explanatory copy).
   - Headings use upright `Instrument Serif` without italicizing or coloring single words.
   - Minimum interactive target size: 44px; visible keyboard focus outline; WCAG AA contrast.

## 5. Security & Schema Invariants
- `SUPABASE_SERVICE_ROLE_KEY` must NEVER exist in client bundles or `VITE_*` environment variables.
- Row Level Security (RLS) is mandatory on all Supabase tables without exception.
- Anonymous public users can only SELECT rows where `status = 'published'`.
- Table `contact_messages` allows public INSERT only; anonymous SELECT is denied.
- Admin dashboard (`/admin/*`) is strictly guarded by server-side / client-side auth checks.
- Migrations on shared databases MUST be strictly additive (nullable columns or columns with defaults,
  or new RLS-protected tables). Never drop, rename, or alter existing columns needed by v1.

## 6. Documentation Index
- `docs/PRD.md`: Requirements, user stories, personas, scope, and success criteria.
- `docs/DESIGN.md`: Monochrome editorial tokens, typography, components, and constraints.
- `docs/ARCHITECTURE.md`: Folder layout, Supabase schema, RLS policies, auth, and failure modes.
- `docs/RULES.md`: Coding conventions, a11y checklist, git workflow, and testing criteria.
- `docs/CONTENT.md`: Tone of voice, case study schema, and factual content rules.
- `docs/TASKS.md`: Phase tracker, task checklists, blockers, and open questions.
- `docs/DECISIONS.md`: Log of technical and architectural decisions.
