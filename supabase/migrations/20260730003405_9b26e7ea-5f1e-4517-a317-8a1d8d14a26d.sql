INSERT INTO public.promo_codes (code, discount_type, discount_value, active)
VALUES ('SWDS', 'percentage', 10, true)
ON CONFLICT (code) DO UPDATE SET discount_type = 'percentage', discount_value = 10, active = true;