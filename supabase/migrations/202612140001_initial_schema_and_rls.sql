-- De Little Venice: Initial Schema, Admin Auth Allowlist, and Strict RLS Policies

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Admin Users Allowlist Table
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL DEFAULT 'Administrator',
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON public.admin_users(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_users_email_lower ON public.admin_users(lower(email));

CREATE OR REPLACE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Auto-link user_id when an allowlisted admin exists/confirms in auth.users
CREATE OR REPLACE FUNCTION public.sync_admin_user_id_from_admin_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  NEW.email = lower(trim(NEW.email));
  IF NEW.user_id IS NULL THEN
    SELECT u.id
    INTO NEW.user_id
    FROM auth.users u
    WHERE lower(u.email) = NEW.email
      AND u.email_confirmed_at IS NOT NULL
    LIMIT 1;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_admin_users_sync_user_id
  BEFORE INSERT OR UPDATE OF email ON public.admin_users
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_admin_user_id_from_admin_insert();

CREATE OR REPLACE FUNCTION public.link_allowlisted_admin_on_auth_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF NEW.email IS NOT NULL AND NEW.email_confirmed_at IS NOT NULL THEN
    UPDATE public.admin_users
    SET user_id = NEW.id,
        updated_at = now()
    WHERE lower(email) = lower(NEW.email)
      AND (user_id IS NULL OR user_id = NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_auth_users_link_admin
  AFTER INSERT OR UPDATE OF email, email_confirmed_at ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.link_allowlisted_admin_on_auth_change();

-- Secure Admin Verification Helpers (never trusts user_metadata)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.user_id = auth.uid()
      AND au.is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.check_my_admin_access()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_admin record;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('is_admin', false, 'admin', null);
  END IF;

  SELECT id, email, full_name, role, is_active
  INTO v_admin
  FROM public.admin_users
  WHERE user_id = auth.uid()
    AND is_active = true
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('is_admin', false, 'admin', null);
  END IF;

  RETURN jsonb_build_object(
    'is_admin', true,
    'admin', jsonb_build_object(
      'id', v_admin.id,
      'email', v_admin.email,
      'full_name', v_admin.full_name,
      'role', v_admin.role
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

REVOKE ALL ON FUNCTION public.check_my_admin_access() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_my_admin_access() TO authenticated;

-- 3. Menu Categories Table
CREATE TABLE IF NOT EXISTS public.menu_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  subtitle text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  storage_path text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  is_enabled boolean NOT NULL DEFAULT true,
  is_curated boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_menu_categories_order ON public.menu_categories(display_order, name);
CREATE INDEX IF NOT EXISTS idx_menu_categories_enabled ON public.menu_categories(is_enabled);

CREATE TRIGGER trg_menu_categories_updated_at
  BEFORE UPDATE ON public.menu_categories
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. Menu Items Table (ON DELETE SET NULL so category deletion never destroys items)
CREATE TABLE IF NOT EXISTS public.menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES public.menu_categories(id) ON DELETE SET NULL,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  price numeric(10,2) CHECK (price IS NULL OR price >= 0),
  price_label text NOT NULL DEFAULT '',
  badge text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  storage_path text NOT NULL DEFAULT '',
  is_featured boolean NOT NULL DEFAULT false,
  is_available boolean NOT NULL DEFAULT true,
  is_published boolean NOT NULL DEFAULT true,
  is_jain_available boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_menu_items_category ON public.menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_order ON public.menu_items(display_order, name);
CREATE INDEX IF NOT EXISTS idx_menu_items_public ON public.menu_items(is_published, is_available, is_featured);

CREATE TRIGGER trg_menu_items_updated_at
  BEFORE UPDATE ON public.menu_items
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 5. Gallery Images Table
CREATE TABLE IF NOT EXISTS public.gallery_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Ambience' CHECK (category IN ('Food', 'Ambience', 'Interior', 'Exterior', 'Dining Experience')),
  image_url text NOT NULL,
  storage_path text NOT NULL DEFAULT '',
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gallery_images_order ON public.gallery_images(display_order, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gallery_images_public ON public.gallery_images(is_published, is_featured);

CREATE TRIGGER trg_gallery_images_updated_at
  BEFORE UPDATE ON public.gallery_images
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 6. Reservations Table
CREATE TABLE IF NOT EXISTS public.reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  email text NOT NULL DEFAULT '',
  phone text NOT NULL,
  reservation_date date NOT NULL,
  reservation_time text NOT NULL,
  party_size text NOT NULL DEFAULT '4 Guests',
  guests_count integer NOT NULL DEFAULT 4 CHECK (guests_count >= 1 AND guests_count <= 1000),
  dining_zone text NOT NULL DEFAULT 'Poolside Sunken Pods',
  special_requests text NOT NULL DEFAULT '',
  is_jain_requested boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Rejected', 'Completed', 'Cancelled')),
  admin_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reservations_date_status ON public.reservations(reservation_date DESC, status);
CREATE INDEX IF NOT EXISTS idx_reservations_created_at ON public.reservations(created_at DESC);

CREATE TRIGGER trg_reservations_updated_at
  BEFORE UPDATE ON public.reservations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 7. Contact Messages Table
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL DEFAULT '',
  subject text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_read_created ON public.contact_messages(is_read, created_at DESC);

CREATE TRIGGER trg_contact_messages_updated_at
  BEFORE UPDATE ON public.contact_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 8. Restaurant Settings Table
CREATE TABLE IF NOT EXISTS public.restaurant_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton_key text NOT NULL UNIQUE DEFAULT 'default',
  restaurant_name text NOT NULL DEFAULT 'De Little Venice',
  legal_name text NOT NULL DEFAULT 'DELITTLEVENICE LLP',
  subtitle text NOT NULL DEFAULT 'Water-Themed Pure Vegetarian Dining',
  motto text NOT NULL DEFAULT 'SURAT BORN. VENICE INSPIRED.',
  dietary_note text NOT NULL DEFAULT '100% Pure Vegetarian • Jain Kitchen Available',
  logo_url text NOT NULL DEFAULT '/logo.jpg',
  logo_storage_path text NOT NULL DEFAULT '',
  contact_number text NOT NULL DEFAULT '+91 96874 03000',
  secondary_phone text NOT NULL DEFAULT '+91 96874 04000',
  email text NOT NULL DEFAULT 'reservations@delittlevenice.com',
  address text NOT NULL DEFAULT 'Block No. 124/2/B & 126/B/1, Near Gabani Farm, Beside J.B. Diamond School, Surat–Kamrej Highway, Laskana, Kamrej, Surat, Gujarat 395013',
  short_address text NOT NULL DEFAULT 'Near Gabani Farm, Laskana–Kamrej Hwy, Surat',
  google_maps_url text NOT NULL DEFAULT 'https://www.google.com/maps/place/DELITTLEVENICE+LLP/@21.2558885,72.9387669,17z',
  instagram_url text NOT NULL DEFAULT 'https://www.instagram.com/delittlevenice/',
  facebook_url text NOT NULL DEFAULT '',
  opening_hours jsonb NOT NULL DEFAULT '[{"label":"Lunch Service","time":"11:30 AM – 3:00 PM"},{"label":"Dinner Service","time":"6:30 PM – 10:30 PM"}]'::jsonb,
  homepage_heading text NOT NULL DEFAULT 'Where Every Meal Becomes a Memory.',
  homepage_description text NOT NULL DEFAULT 'Dine beside tranquil illuminated waters in Surat — enjoying artisan Italian crusts, creamy pastas, and sizzling pure-vegetarian platters under warm evening lanterns.',
  restaurant_intro text NOT NULL DEFAULT 'Beside Gabani Farm on the Laskana–Kamrej highway, De Little Venice was envisioned as Gujarat’s first water-themed dining sanctuary — where circular sunken pods rest inside shimmering pools beneath Venetian arches.',
  rating numeric(2,1) NOT NULL DEFAULT 4.3,
  total_reviews integer NOT NULL DEFAULT 2145,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_restaurant_settings_updated_at
  BEFORE UPDATE ON public.restaurant_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_settings ENABLE ROW LEVEL SECURITY;

-- admin_users: read-only to verified admins; zero client-side insert/update/delete
CREATE POLICY "Admins can view admin allowlist"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- menu_categories
CREATE POLICY "Public can view enabled categories"
  ON public.menu_categories FOR SELECT
  TO anon, authenticated
  USING (is_enabled = true OR public.is_admin());

CREATE POLICY "Admins can insert categories"
  ON public.menu_categories FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update categories"
  ON public.menu_categories FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete categories"
  ON public.menu_categories FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- menu_items
CREATE POLICY "Public can view published available menu items"
  ON public.menu_items FOR SELECT
  TO anon, authenticated
  USING (
    (
      is_published = true
      AND is_available = true
      AND (
        category_id IS NULL
        OR EXISTS (
          SELECT 1 FROM public.menu_categories mc
          WHERE mc.id = category_id AND mc.is_enabled = true
        )
      )
    )
    OR public.is_admin()
  );

CREATE POLICY "Admins can insert menu items"
  ON public.menu_items FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update menu items"
  ON public.menu_items FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete menu items"
  ON public.menu_items FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- gallery_images
CREATE POLICY "Public can view published gallery images"
  ON public.gallery_images FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can insert gallery images"
  ON public.gallery_images FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update gallery images"
  ON public.gallery_images FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete gallery images"
  ON public.gallery_images FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- reservations
CREATE POLICY "Public can submit pending reservations"
  ON public.reservations FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'Pending'
    AND length(trim(customer_name)) >= 2
    AND length(trim(phone)) >= 6
  );

CREATE POLICY "Admins can view all reservations"
  ON public.reservations FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can update reservations"
  ON public.reservations FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete reservations"
  ON public.reservations FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- contact_messages
CREATE POLICY "Public can submit unread contact messages"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    is_read = false
    AND length(trim(customer_name)) >= 2
    AND length(trim(email)) >= 5
    AND length(trim(subject)) >= 2
    AND length(trim(message)) >= 5
  );

CREATE POLICY "Admins can view contact messages"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can update contact messages"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete contact messages"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- restaurant_settings
CREATE POLICY "Public can view restaurant settings"
  ON public.restaurant_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can insert restaurant settings"
  ON public.restaurant_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update restaurant settings"
  ON public.restaurant_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
