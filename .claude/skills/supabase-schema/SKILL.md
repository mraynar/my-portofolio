---
name: supabase-schema
description: Procedures for additive Supabase migrations, RLS security policies, client modularization, and v1 compatibility.
---
# Procedure: Managing Supabase Schema & Security (v2)
1. **Additive Migration Only**: Create timestamped SQL in `supabase/migrations/<timestamp>_<name>.sql`. Only add nullable columns, defaulted columns, or new tables with RLS enabled. Never drop, rename, or alter types of columns read by v1.
2. **Mandatory RLS**: Execute `alter table public.<name> enable row level security;` on every table.
3. **Public Policy**: Restrict public SELECT to `status = 'published'` rows where applicable, or deny public SELECT entirely on private tables (`contact_messages`).
4. **Admin Policy**: Grant full access using `to authenticated using (public.is_admin()) with check (public.is_admin());`.
5. **Safety**: Never execute destructive local-to-remote sync utilities against production databases. Test locally or on staging first.
