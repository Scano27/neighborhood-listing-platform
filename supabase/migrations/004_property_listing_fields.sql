
-- Migration 004: Property listing fields
-- Additive changes for Lab 5. Preserve existing records.

ALTER TABLE public.properties
ADD COLUMN IF NOT EXISTS bedrooms integer
CHECK (bedrooms IS NULL OR bedrooms >= 0);

ALTER TABLE public.properties
ADD COLUMN IF NOT EXISTS bathrooms numeric(4,1)
CHECK (bathrooms IS NULL OR bathrooms >= 0);

ALTER TABLE public.properties
ADD COLUMN IF NOT EXISTS square_feet integer
CHECK (square_feet IS NULL OR square_feet > 0);

ALTER TABLE public.properties
ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

-- Support common listing searches.
CREATE INDEX IF NOT EXISTS idx_properties_public_listings
ON public.properties (is_approved, city, price);

-- Support owner-specific listing lookups.
CREATE INDEX IF NOT EXISTS idx_properties_owner
ON public.properties (owner_id);
