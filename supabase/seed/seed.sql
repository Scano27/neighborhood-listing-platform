

-- Lab 5: Fictional seed data
-- Safe to run more than once.

DO $$
DECLARE
  seed_owner uuid;
  property_one uuid;
  property_two uuid;
  sponsor_one uuid;
BEGIN
  SELECT id INTO seed_owner
  FROM auth.users
  ORDER BY created_at
  LIMIT 1;

  IF seed_owner IS NULL THEN
    RAISE EXCEPTION 'No authentication user found';
  END IF;

  INSERT INTO public.profiles (id, display_name)
  VALUES (seed_owner, 'Lab 5 Demo Owner')
  ON CONFLICT (id) DO NOTHING;

  SELECT id INTO property_one
  FROM public.properties
  WHERE owner_id = seed_owner
    AND title = 'Maple Street Family Home'
  LIMIT 1;

  IF property_one IS NULL THEN
    INSERT INTO public.properties
      (owner_id, title, address, city, zip_code, price,
       bedrooms, bathrooms, square_feet, is_approved)
    VALUES
      (seed_owner, 'Maple Street Family Home', '123 Maple Street',
       'Los Angeles', '90032', 685000, 3, 2, 1850, true)
    RETURNING id INTO property_one;
  END IF;

  SELECT id INTO property_two
  FROM public.properties
  WHERE owner_id = seed_owner
    AND title = 'Downtown Demonstration Condo'
  LIMIT 1;

  IF property_two IS NULL THEN
    INSERT INTO public.properties
      (owner_id, title, address, city, zip_code, price,
       bedrooms, bathrooms, square_feet, is_approved)
    VALUES
      (seed_owner, 'Downtown Demonstration Condo', '456 Main Avenue',
       'Los Angeles', '90012', 525000, 2, 2, 1100, false)
    RETURNING id INTO property_two;
  END IF;

  SELECT id INTO sponsor_one
  FROM public.sponsors
  WHERE owner_id = seed_owner
    AND business_name = 'Fictional Neighborhood Realty'
  LIMIT 1;

  IF sponsor_one IS NULL THEN
    INSERT INTO public.sponsors
  (owner_id, business_name, website_url, is_active, status, zip_code, tier, name)
VALUES
  (seed_owner, 'Fictional Neighborhood Realty',
   'https://example.com', true, 'APPROVED', '90032', 'gold',
   'Fictional Neighborhood Realty')
    RETURNING id INTO sponsor_one;
  END IF;

  INSERT INTO public.property_sponsors (property_id, sponsor_id)
  VALUES (property_one, sponsor_one)
  ON CONFLICT (property_id, sponsor_id) DO NOTHING;
END $$;
