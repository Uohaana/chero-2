DROP POLICY IF EXISTS "guest orders visible by id" ON public.orders;
REVOKE SELECT ON public.orders FROM anon;