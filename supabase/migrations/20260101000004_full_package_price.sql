-- AVEERANEX Digital White Coat
-- Add active one-time 5-level full package SKU (aggregate of Levels 1-5 incl. 18% GST)

INSERT INTO public.level_prices (
  level_id,
  sku,
  currency,
  base_amount_paise,
  gst_rate_bps,
  gst_amount_paise,
  total_amount_paise,
  is_bundle,
  is_active
)
VALUES (
  NULL,
  'DWC_PACKAGE_ALL_5',
  'INR',
  125500,
  1800,
  22590,
  148090,
  true,
  true
)
ON CONFLICT (sku) DO UPDATE SET
  level_id = EXCLUDED.level_id,
  currency = EXCLUDED.currency,
  base_amount_paise = EXCLUDED.base_amount_paise,
  gst_rate_bps = EXCLUDED.gst_rate_bps,
  gst_amount_paise = EXCLUDED.gst_amount_paise,
  total_amount_paise = EXCLUDED.total_amount_paise,
  is_bundle = EXCLUDED.is_bundle,
  is_active = EXCLUDED.is_active;
