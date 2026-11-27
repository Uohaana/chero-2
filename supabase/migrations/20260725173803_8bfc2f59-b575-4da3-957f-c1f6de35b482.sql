
-- 1) Lock down carts and cart_items to authenticated owners only
DROP POLICY IF EXISTS "carts own or guest" ON public.carts;
DROP POLICY IF EXISTS "cart_items via cart" ON public.cart_items;

CREATE POLICY "carts own only"
ON public.carts
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "cart_items via own cart"
ON public.cart_items
FOR ALL
TO authenticated
USING (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid()));

-- 2) Prevent authenticated users from inserting orders spoofed as guests
DROP POLICY IF EXISTS "orders insert public" ON public.orders;

CREATE POLICY "orders insert scoped"
ON public.orders
FOR INSERT
TO anon, authenticated
WITH CHECK (
  (auth.uid() IS NULL AND user_id IS NULL)
  OR (auth.uid() IS NOT NULL AND user_id = auth.uid())
);

-- 3) Restrict EXECUTE on SECURITY DEFINER functions
-- Trigger-only functions: revoke from all client roles
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- has_role is used inside RLS policies; keep executable only by authenticated
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
