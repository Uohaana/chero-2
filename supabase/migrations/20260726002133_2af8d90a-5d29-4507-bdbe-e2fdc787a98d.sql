
-- 1. Extend order status enum with confirmed + refused
ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'confirmed';
ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'refused';

-- 2. Add refusal / auto-confirm columns on orders
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS refused_at        timestamptz,
  ADD COLUMN IF NOT EXISTS refused_by        uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS refusal_reason    text,
  ADD COLUMN IF NOT EXISTS auto_confirmed_at timestamptz;

-- 3. Staff RLS: admin + employee can see and update all orders / order_items
DROP POLICY IF EXISTS "Staff can view all orders"     ON public.orders;
DROP POLICY IF EXISTS "Staff can update orders"       ON public.orders;
DROP POLICY IF EXISTS "Staff can view all order items" ON public.order_items;

CREATE POLICY "Staff can view all orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'employee')
  );

CREATE POLICY "Staff can update orders"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'employee')
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'employee')
  );

CREATE POLICY "Staff can view all order items"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'employee')
  );

-- Admin can manage user_roles (grant/revoke employee)
DROP POLICY IF EXISTS "Admin can view roles"   ON public.user_roles;
DROP POLICY IF EXISTS "Admin can insert roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admin can delete roles" ON public.user_roles;

CREATE POLICY "Admin can view roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin can insert roles"
  ON public.user_roles FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin can delete roles"
  ON public.user_roles FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Staff can read profiles (needed to show customer names on orders)
DROP POLICY IF EXISTS "Staff can view profiles" ON public.profiles;
CREATE POLICY "Staff can view profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'employee')
  );

-- 4. Auto-confirm pending orders older than 1 hour
CREATE OR REPLACE FUNCTION public.auto_confirm_pending_orders()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_count integer;
BEGIN
  WITH upd AS (
    UPDATE public.orders
    SET status = 'confirmed',
        auto_confirmed_at = now(),
        updated_at = now()
    WHERE status = 'pending'
      AND created_at < now() - interval '1 hour'
    RETURNING 1
  )
  SELECT count(*) INTO updated_count FROM upd;
  RETURN updated_count;
END;
$$;

-- 5. Enable pg_cron + pg_net (idempotent)
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- 6. Bootstrap admin account chero.admin@gmail.com / 20y40n2011g
DO $$
DECLARE
  admin_uid uuid;
BEGIN
  SELECT id INTO admin_uid FROM auth.users WHERE email = 'chero.admin@gmail.com';

  IF admin_uid IS NULL THEN
    admin_uid := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, aud, role, email,
      encrypted_password, email_confirmed_at, created_at, updated_at,
      raw_app_meta_data, raw_user_meta_data, is_super_admin, is_sso_user
    ) VALUES (
      admin_uid,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'chero.admin@gmail.com',
      crypt('20y40n2011g', gen_salt('bf')),
      now(), now(), now(),
      jsonb_build_object('provider','email','providers', jsonb_build_array('email')),
      jsonb_build_object('name','Chero Admin'),
      false, false
    );
    INSERT INTO auth.identities (
      id, user_id, provider_id, provider, identity_data,
      last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(), admin_uid, admin_uid::text, 'email',
      jsonb_build_object('sub', admin_uid::text, 'email','chero.admin@gmail.com','email_verified', true),
      now(), now(), now()
    );
  END IF;

  INSERT INTO public.profiles (id, name, email)
  VALUES (admin_uid, 'Chero Admin', 'chero.admin@gmail.com')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (admin_uid, 'admin')
  ON CONFLICT DO NOTHING;
END $$;
