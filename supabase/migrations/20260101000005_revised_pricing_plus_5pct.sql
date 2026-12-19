-- AVEERANEX AI-READY MEDICO 2030
-- Finalized +5% INR pricing rounded to whole-rupee totals (incl. 18% itemized GST)
-- Invariant: base_amount_paise + gst_amount_paise = total_amount_paise

UPDATE public.level_prices
SET
  base_amount_paise = 1017,
  gst_rate_bps = 1800,
  gst_amount_paise = 183,
  total_amount_paise = 1200,
  is_active = true,
  effective_from = timezone('utc', now())
WHERE sku = 'DWC_LEVEL_1';

UPDATE public.level_prices
SET
  base_amount_paise = 5169,
  gst_rate_bps = 1800,
  gst_amount_paise = 931,
  total_amount_paise = 6100,
  is_active = true,
  effective_from = timezone('utc', now())
WHERE sku = 'DWC_LEVEL_2';

UPDATE public.level_prices
SET
  base_amount_paise = 10424,
  gst_rate_bps = 1800,
  gst_amount_paise = 1876,
  total_amount_paise = 12300,
  is_active = true,
  effective_from = timezone('utc', now())
WHERE sku = 'DWC_LEVEL_3';

UPDATE public.level_prices
SET
  base_amount_paise = 31441,
  gst_rate_bps = 1800,
  gst_amount_paise = 5659,
  total_amount_paise = 37100,
  is_active = true,
  effective_from = timezone('utc', now())
WHERE sku = 'DWC_LEVEL_4';

UPDATE public.level_prices
SET
  base_amount_paise = 83898,
  gst_rate_bps = 1800,
  gst_amount_paise = 15102,
  total_amount_paise = 99000,
  is_active = true,
  effective_from = timezone('utc', now())
WHERE sku = 'DWC_LEVEL_5';

UPDATE public.level_prices
SET
  base_amount_paise = 131780,
  gst_rate_bps = 1800,
  gst_amount_paise = 23720,
  total_amount_paise = 155500,
  is_active = true,
  effective_from = timezone('utc', now())
WHERE sku = 'DWC_PACKAGE_ALL_5';
