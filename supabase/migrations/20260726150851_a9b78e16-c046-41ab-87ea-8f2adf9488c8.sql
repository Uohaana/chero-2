
-- 1. Simplify sizing
ALTER TABLE public.product_variants DROP COLUMN IF EXISTS us_size;
ALTER TABLE public.product_variants DROP COLUMN IF EXISTS uk_size;
ALTER TABLE public.product_variants RENAME COLUMN eu_egyptian_size TO size;

ALTER TABLE public.order_items DROP COLUMN IF EXISTS size_us;
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS size numeric;

-- 2. pg_cron for auto-confirming pending orders after 1h
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Remove any prior schedule with the same name so this migration is re-runnable-safe
DO $$
BEGIN
  PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname = 'auto-confirm-pending-orders';
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

SELECT cron.schedule(
  'auto-confirm-pending-orders',
  '* * * * *',
  $CRON$SELECT public.auto_confirm_pending_orders()$CRON$
);
