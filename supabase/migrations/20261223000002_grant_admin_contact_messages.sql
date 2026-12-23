-- Grant table privileges required for RLS-guarded admin reads and deletes

GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;
