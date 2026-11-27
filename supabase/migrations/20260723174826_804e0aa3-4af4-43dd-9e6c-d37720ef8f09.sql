
-- Auto-grant admin role when the seed admin email signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)), NEW.email)
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'customer') ON CONFLICT DO NOTHING;
  IF NEW.email = 'chero.admin@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- Scope the "always true" insert policies to explicit roles (still permissive because the design supports guest checkout & anon analytics)
DROP POLICY "orders insert any" ON public.orders;
CREATE POLICY "orders insert public" ON public.orders FOR INSERT TO anon, authenticated WITH CHECK (
  (auth.uid() IS NULL AND user_id IS NULL) OR (auth.uid() = user_id) OR (user_id IS NULL)
);

DROP POLICY "order_items insert" ON public.order_items;
CREATE POLICY "order_items insert via order" ON public.order_items FOR INSERT TO anon, authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR o.user_id IS NULL))
);

DROP POLICY "analytics insert any" ON public.analytics_events;
CREATE POLICY "analytics insert scoped" ON public.analytics_events FOR INSERT TO anon, authenticated WITH CHECK (
  user_id IS NULL OR auth.uid() = user_id
);
