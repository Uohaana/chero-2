CREATE TABLE public.user_locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  latitude double precision not null,
  longitude double precision not null,
  accuracy double precision,
  street text,
  city text,
  governorate text,
  country text,
  display text,
  source text not null default 'geolocation',
  user_agent text,
  created_at timestamptz not null default now()
);

GRANT INSERT ON public.user_locations TO anon;
GRANT SELECT, INSERT ON public.user_locations TO authenticated;
GRANT ALL ON public.user_locations TO service_role;

ALTER TABLE public.user_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can record a location"
ON public.user_locations FOR INSERT TO anon, authenticated
WITH CHECK (user_id IS NULL OR user_id = auth.uid());

CREATE POLICY "Users can view their own locations"
ON public.user_locations FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Admins and employees can view all locations"
ON public.user_locations FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'employee'));

CREATE INDEX idx_user_locations_user ON public.user_locations(user_id, created_at DESC);