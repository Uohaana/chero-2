
CREATE TYPE public.app_role AS ENUM ('customer', 'admin', 'employee');
CREATE TYPE public.order_status AS ENUM ('pending', 'shipped', 'delivered', 'cancelled');
CREATE TYPE public.delivery_status AS ENUM ('assigned', 'out_for_delivery', 'delivered', 'failed');
CREATE TYPE public.product_category AS ENUM ('Running', 'Lifestyle', 'Basketball', 'Limited');
CREATE TYPE public.discount_type AS ENUM ('percentage', 'fixed');

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT, email TEXT, phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles self read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles self update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles self insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_roles self read" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)), NEW.email)
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'customer') ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
  price NUMERIC(10,2) NOT NULL,
  category product_category NOT NULL,
  image_urls TEXT[] NOT NULL DEFAULT '{}',
  is_limited BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "products public read" ON public.products FOR SELECT USING (true);
CREATE POLICY "products admin write" ON public.products FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX idx_products_category ON public.products(category);
CREATE INDEX idx_products_featured ON public.products(is_featured);
CREATE TRIGGER products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  us_size NUMERIC(3,1) NOT NULL,
  eu_egyptian_size NUMERIC(3,1) NOT NULL,
  uk_size NUMERIC(3,1) NOT NULL,
  color TEXT NOT NULL DEFAULT 'Default',
  stock_quantity INT NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.product_variants TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_variants TO authenticated;
GRANT ALL ON public.product_variants TO service_role;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "variants public read" ON public.product_variants FOR SELECT USING (true);
CREATE POLICY "variants admin write" ON public.product_variants FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX idx_variants_product ON public.product_variants(product_id);

CREATE TABLE public.addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL, street TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Sohag',
  governorate TEXT NOT NULL DEFAULT 'Sohag',
  zip TEXT, country TEXT NOT NULL DEFAULT 'Egypt',
  latitude NUMERIC, longitude NUMERIC, phone TEXT,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.addresses TO authenticated;
GRANT ALL ON public.addresses TO service_role;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "addresses own" ON public.addresses FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_token TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.carts TO anon, authenticated;
GRANT ALL ON public.carts TO service_role;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "carts own or guest" ON public.carts FOR ALL
  USING (auth.uid() = user_id OR user_id IS NULL) WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
CREATE TRIGGER carts_updated_at BEFORE UPDATE ON public.carts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
  product_variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cart_items TO anon, authenticated;
GRANT ALL ON public.cart_items TO service_role;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cart_items via cart" ON public.cart_items FOR ALL
  USING (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND (c.user_id = auth.uid() OR c.user_id IS NULL)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND (c.user_id = auth.uid() OR c.user_id IS NULL)));

CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status order_status NOT NULL DEFAULT 'pending',
  total_amount NUMERIC(10,2) NOT NULL,
  shipping_address JSONB NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'cod',
  cod_collected BOOLEAN NOT NULL DEFAULT false,
  assigned_employee_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  promo_code TEXT, discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  customer_email TEXT, customer_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.orders TO anon, authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "orders own read" ON public.orders FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin') OR auth.uid() = assigned_employee_id);
CREATE POLICY "orders insert any" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "orders update own or admin or employee" ON public.orders FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin') OR auth.uid() = assigned_employee_id);
CREATE INDEX idx_orders_user ON public.orders(user_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_employee ON public.orders(assigned_employee_id);
CREATE TRIGGER orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE RESTRICT,
  quantity INT NOT NULL,
  price_at_purchase NUMERIC(10,2) NOT NULL,
  product_name TEXT NOT NULL, product_image TEXT,
  size_us NUMERIC(3,1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.order_items TO anon, authenticated;
GRANT ALL ON public.order_items TO service_role;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "order_items via order" ON public.order_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR o.assigned_employee_id = auth.uid())));
CREATE POLICY "order_items insert" ON public.order_items FOR INSERT WITH CHECK (true);

CREATE TABLE public.deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  delivery_status delivery_status NOT NULL DEFAULT 'assigned',
  current_latitude NUMERIC, current_longitude NUMERIC,
  location_updated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.deliveries TO authenticated;
GRANT ALL ON public.deliveries TO service_role;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "deliveries employee or admin" ON public.deliveries FOR ALL TO authenticated
  USING (auth.uid() = employee_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = employee_id OR public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER deliveries_updated_at BEFORE UPDATE ON public.deliveries FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.wishlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, product_id)
);
GRANT SELECT, INSERT, DELETE ON public.wishlist TO authenticated;
GRANT ALL ON public.wishlist TO service_role;
ALTER TABLE public.wishlist ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wishlist own" ON public.wishlist FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT, photo_urls TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.reviews TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reviews public read" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "reviews own write" ON public.reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "reviews own update" ON public.reviews FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "reviews own delete" ON public.reviews FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.promo_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  discount_type discount_type NOT NULL,
  discount_value NUMERIC(10,2) NOT NULL,
  expires_at TIMESTAMPTZ,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.promo_codes TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.promo_codes TO authenticated;
GRANT ALL ON public.promo_codes TO service_role;
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "promo public read active" ON public.promo_codes FOR SELECT USING (active = true);
CREATE POLICY "promo admin write" ON public.promo_codes FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.promo_codes(code, discount_type, discount_value) VALUES ('CHERO10', 'percentage', 10), ('WELCOME50', 'fixed', 50);

CREATE TABLE public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT INSERT ON public.analytics_events TO anon, authenticated;
GRANT SELECT ON public.analytics_events TO authenticated;
GRANT ALL ON public.analytics_events TO service_role;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "analytics insert any" ON public.analytics_events FOR INSERT WITH CHECK (true);
CREATE POLICY "analytics admin read" ON public.analytics_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- ============ SEED 40 PRODUCTS ============
DO $$
DECLARE
  pid UUID; i INT;
  names TEXT[] := ARRAY[
    'Aurora Runner','Meridian Sky','Cloud Weaver','Golden Stride','Zenith Court','Halcyon Low',
    'Solstice Lite','Nimbus Elite','Empyrean Pro','Celestia Court','Radiant Dash','Vantage Peak',
    'Halo Sprint','Ember Trail','Skyfall Court','Regent Low','Champagne Court','Sovereign Gold',
    'Chero Signature','Midas Touch','Palace Runner','Ivory Cloud','Onyx Aurora','Cirrus Air',
    'Stratos Court','Velvet Stride','Prism Lite','Comet Trail','Odyssey Pro','Voyage Court',
    'Zephyr Runner','Bastion Court','Halcyon Elite','Nocturne Low','Astral Court','Sable Stride',
    'Legacy Gold','Regalia Court','Monarch Elite','Emperor Signature'
  ];
  cats product_category[] := ARRAY['Running','Lifestyle','Basketball','Limited','Running','Lifestyle','Basketball','Limited','Running','Lifestyle']::product_category[];
  prices NUMERIC[] := ARRAY[1899,2199,2499,2799,3299,1799,2099,2599,3499,2299];
  img_pool TEXT[] := ARRAY[
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
    'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800',
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800',
    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800',
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800',
    'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=800',
    'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800',
    'https://images.unsplash.com/photo-1584735175315-9d5df23860e6?w=800',
    'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=800',
    'https://images.unsplash.com/photo-1520256862855-398228c41684?w=800',
    'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800',
    'https://images.unsplash.com/photo-1465453869711-7e174808ace9?w=800',
    'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800',
    'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800',
    'https://images.unsplash.com/photo-1512374382149-233c42b6a83b?w=800',
    'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?w=800',
    'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800',
    'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800',
    'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800',
    'https://images.unsplash.com/photo-1554062614-6da4fa67725a?w=800',
    'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=810',
    'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?w=810',
    'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=810',
    'https://images.unsplash.com/photo-1584735175315-9d5df23860e6?w=810',
    'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=810',
    'https://images.unsplash.com/photo-1520256862855-398228c41684?w=810',
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=810',
    'https://images.unsplash.com/photo-1512374382149-233c42b6a83b?w=810',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=810',
    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=810',
    'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=810',
    'https://images.unsplash.com/photo-1554062614-6da4fa67725a?w=810',
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=810',
    'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=810',
    'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=810',
    'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=810',
    'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=810',
    'https://images.unsplash.com/photo-1465453869711-7e174808ace9?w=810',
    'https://images.unsplash.com/photo-1539185441755-769473a23570?w=810',
    'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=810'
  ];
BEGIN
  FOR i IN 1..40 LOOP
    INSERT INTO public.products(name, description, price, category, image_urls, is_limited, is_featured)
    VALUES (
      names[i],
      'Premium ' || names[i] || ' sneaker — crafted with fine leather and champagne-gold accents. Cushioned midsole for all-day comfort. From the Chero collection.',
      prices[((i-1) % 10) + 1] + (i * 10),
      cats[((i-1) % 10) + 1],
      ARRAY[img_pool[i], img_pool[((i + 19) % 40) + 1]],
      (i % 8 = 0),
      (i <= 8)
    ) RETURNING id INTO pid;

    INSERT INTO public.product_variants(product_id, us_size, eu_egyptian_size, uk_size, color, stock_quantity) VALUES
      (pid, 8.0, 41.0, 7.0, 'Champagne Gold', CASE WHEN i % 7 = 0 THEN 0 ELSE 12 END),
      (pid, 9.0, 42.0, 8.0, 'Champagne Gold', 15),
      (pid, 10.0, 43.0, 9.0, 'Champagne Gold', CASE WHEN i % 5 = 0 THEN 2 ELSE 10 END),
      (pid, 11.0, 44.0, 10.0, 'Champagne Gold', 8);
  END LOOP;
END $$;
