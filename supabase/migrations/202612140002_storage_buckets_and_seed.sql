-- De Little Venice: Storage Buckets, Storage RLS, and Verified Seed Data

-- 1. Storage Buckets (5 MB limit, verified image MIME types only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('menu-images', 'menu-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('restaurant-gallery', 'restaurant-gallery', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('restaurant-assets', 'restaurant-assets', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage RLS Policies on storage.objects
CREATE POLICY "Public can view restaurant image buckets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('menu-images', 'restaurant-gallery', 'restaurant-assets'));

CREATE POLICY "Admins can upload to restaurant image buckets"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('menu-images', 'restaurant-gallery', 'restaurant-assets')
    AND public.is_admin()
  );

CREATE POLICY "Admins can update restaurant image buckets"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('menu-images', 'restaurant-gallery', 'restaurant-assets')
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id IN ('menu-images', 'restaurant-gallery', 'restaurant-assets')
    AND public.is_admin()
  );

CREATE POLICY "Admins can delete from restaurant image buckets"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('menu-images', 'restaurant-gallery', 'restaurant-assets')
    AND public.is_admin()
  );

-- 2. Seed Restaurant Settings
INSERT INTO public.restaurant_settings (
  singleton_key,
  restaurant_name,
  legal_name,
  subtitle,
  motto,
  dietary_note,
  logo_url,
  contact_number,
  secondary_phone,
  email,
  address,
  short_address,
  google_maps_url,
  instagram_url,
  facebook_url,
  opening_hours,
  homepage_heading,
  homepage_description,
  restaurant_intro,
  rating,
  total_reviews
)
VALUES (
  'default',
  'De Little Venice',
  'DELITTLEVENICE LLP',
  'Water-Themed Pure Vegetarian Dining',
  'SURAT BORN. VENICE INSPIRED.',
  '100% Pure Vegetarian • Jain Kitchen Available',
  '/logo.jpg',
  '+91 96874 03000',
  '+91 96874 04000',
  'reservations@delittlevenice.com',
  'Block No. 124/2/B & 126/B/1, Near Gabani Farm, Beside J.B. Diamond School, Surat–Kamrej Highway, Laskana, Kamrej, Surat, Gujarat 395013',
  'Near Gabani Farm, Laskana–Kamrej Hwy, Surat',
  'https://www.google.com/maps/place/DELITTLEVENICE+LLP/@21.2558885,72.9387669,17z',
  'https://www.instagram.com/delittlevenice/',
  '',
  '[{"label":"Lunch Service","time":"11:30 AM – 3:00 PM"},{"label":"Dinner Service","time":"6:30 PM – 10:30 PM"}]'::jsonb,
  'Where Every Meal Becomes a Memory.',
  'Dine beside tranquil illuminated waters in Surat — enjoying artisan Italian crusts, creamy pastas, and sizzling pure-vegetarian platters under warm evening lanterns.',
  'Beside Gabani Farm on the Laskana–Kamrej highway, De Little Venice was envisioned as Gujarat’s first water-themed dining sanctuary. Rather than a conventional dining hall, circular sunken pods rest right inside shimmering pools beneath Venetian arches.',
  4.3,
  2145
)
ON CONFLICT (singleton_key) DO NOTHING;

-- 3. Seed Menu Categories
INSERT INTO public.menu_categories (name, slug, subtitle, description, image_url, display_order, is_enabled, is_curated)
VALUES
  ('Starters', 'starters', 'Tandoor & Wok Appetizers', 'Charcoal-grilled tandoor classics and crispy Asian wok starters.', '/images/food/afghani-soya-chaap.jpg', 1, true, true),
  ('Pizza', 'pizza', 'Hand-Stretched 9" Oven Crusts', 'Golden stone-hearth 9-inch pizzas and loaded bakery garlic breads.', '/images/food/garden-fresh-pizza.jpg', 2, true, true),
  ('Pasta', 'pasta', 'Al-Dente & Sizzler Classics', 'Silky Alfredo, Arrabbiata, and triple-sauce Italian pasta plates.', '/images/food/extra-cheese-alfredo.jpg', 3, true, true),
  ('Main Course', 'main-course', 'Sizzlers & Royal Gravies', 'Signature sizzling platters and slow-cooked North Indian curries.', '/images/food/crispy-mexican-platter.jpg', 4, true, true),
  ('Desserts', 'desserts', 'Warm Indulgences & Tradition', 'Sizzling chocolate brownie, royal Shahi Tukra, and traditional sweets.', '/images/ambience/venice-bakery-facade.jpg', 5, true, true),
  ('Beverages', 'beverages', 'Zero-Proof Craft Mocktails', 'Poolside mocktail bar coolers and live fire-flair specials.', '/images/food/sunset-mocktails.jpg', 6, true, true),
  ('Indian Appetizers', 'indian-appetizers', 'Clay Tandoor Ledger', 'Full printed menu tandoor tikkas, kababs, and soya chaap.', '/images/food/paneer-tit-bit.jpg', 7, true, false),
  ('Asian Appetizers & Wok', 'asian-appetizers-wok', 'Oriental Wok Ledger', 'Indo-Chinese noodles, fried rice, momos, and crisp wok appetizers.', '/images/food/hakka-noodles.jpg', 8, true, false),
  ('Sizzlers', 'sizzlers', 'Cast-Iron Sizzler Ledger', 'Signature Venice sizzling platters served piping hot.', '/images/food/pesto-pasta-quesadilla.jpg', 9, true, false),
  ('Fastfood & Bakery', 'fastfood-bakery', 'Venice Live Bakery', 'Freshly baked herb garlic breads and Italian bruschetta.', '/images/food/cheese-fingers-fries.jpg', 10, true, false),
  ('Main Course (North Indian)', 'main-course-north-indian', 'North Indian Curries', 'Rich paneer and garden vegetable curries.', '/images/food/paneer-kadai-gravy.jpg', 11, true, false),
  ('Kathiyawadi & Lunch Thalis', 'kathiyawadi-lunch-thalis', 'Regional & Midday Thalis', 'Heritage Surat & Kathiyawadi plates and wholesome lunch thalis.', '/images/food/north-indian-thali-combo.jpg', 12, true, false),
  ('Dal, Rice, Biryani & Breads', 'dal-rice-biryani-breads', 'Staples & Clay-Oven Breads', 'Slow-tempered dals, dum biryanis, and hand-patted rotis & naans.', '/images/food/butter-garlic-naan.jpg', 13, true, false)
ON CONFLICT (slug) DO NOTHING;

-- 4. Seed Verified Menu Items (Curated + Full Printed Ledger)
INSERT INTO public.menu_items (
  category_id, name, slug, description, price, price_label, badge, image_url,
  is_featured, is_available, is_published, is_jain_available, display_order
)
SELECT
  c.id, v.name, v.slug, v.description, v.price, v.price_label, v.badge, v.image_url,
  v.is_featured, true, true, true, v.display_order
FROM (
  VALUES
    -- Curated Starters
    ('starters', 'Afghani Soya Chaap', 'afghani-soya-chaap', 'Soya chaap steeped in velvety white cashew-cream marinade and char-grilled over charcoal.', 270.00, '₹270', 'Poolside Favorite', '/images/food/afghani-soya-chaap.jpg', true, 1),
    ('starters', 'Tandoori Kumbh Peshwari', 'tandoori-kumbh-peshwari', 'Stuffed mushrooms coated with aromatic saffron marinade and slow-roasted in glowing charcoal.', 270.00, '₹270', 'Chef''s Pick', '/images/food/stuffed-tandoori-mushroom.jpg', true, 2),
    ('starters', 'Malai Masala Broccoli', 'malai-masala-broccoli', 'Crisp-tender broccoli florets glazed in thick cream-based cheese sauce and char-grilled.', 345.00, '₹345', 'Jain Friendly', '/images/food/creamy-malai-broccoli.jpg', true, 3),
    ('starters', 'Classic Paneer Tikka', 'classic-paneer-tikka', 'Chunks of fresh cottage cheese marinated in warm Indian spices and blistered in the clay tandoor.', 315.00, '₹315', 'Best Seller', '/images/food/paneer-tit-bit.jpg', true, 4),

    -- Curated Pizza
    ('pizza', 'Margherita (9 Inch)', 'margherita-9-inch', 'Crisp golden crust layered with bright tomato sauce and generous melted mozzarella cheese on top.', 270.00, '₹270+', 'Classic', '/images/food/garden-fresh-pizza.jpg', true, 1),
    ('pizza', 'Creamy Corn (9 Inch)', 'creamy-corn-9-inch', 'Sweet golden corn and tender baby corn sautéed in olive oil and cream over melted cheese.', 270.00, '₹270+', 'House Favorite', '/images/food/olive-bellpepper-pizza.jpg', true, 2),
    ('pizza', 'Supreme Cheese Chilli Garlic Bread', 'supreme-cheese-chilli-garlic-bread', 'Oven-toasted garlic bread loaded with molten mozzarella, fresh green chillies, and sweet corn.', 225.00, '₹225', 'Bakery Hearth', '/images/food/cheese-fingers-fries.jpg', true, 3),

    -- Curated Pasta
    ('pasta', 'Triple Sauce Pasta Sizzler', 'triple-sauce-pasta-sizzler', 'A sizzling combination of three pastas finished with Arrabbiata, creamy Alfredo, and basil Pesto sauces.', 470.00, '₹470', 'Signature Sizzler', '/images/food/pesto-pasta-quesadilla.jpg', true, 1),
    ('pasta', 'Italian Extra-Cheese Alfredo', 'italian-extra-cheese-alfredo', 'Al-dente penne folded into velvety parmesan garlic cream with black olives and crisp herb toast.', NULL, 'Dine-in Menu', 'Chef''s Specialty', '/images/food/extra-cheese-alfredo.jpg', true, 2),
    ('pasta', 'Mamma Mia Pasta Al Funghi', 'mamma-mia-pasta-al-funghi', 'Penne tossed with sautéed mushrooms, olives, and spiced tomato-cream reduction with garlic bread.', NULL, 'Dine-in Menu', 'Guest Favorite', '/images/food/olive-herb-penne.jpg', true, 3),
    ('pasta', 'Creamy Herb Alfredo Bowl', 'creamy-herb-alfredo-bowl', 'Rich, slow-simmered white sauce penne finished with oregano, olives, and golden toasted triangles.', NULL, 'Dine-in Menu', 'Comfort Classic', '/images/food/creamy-alfredo-overhead.jpg', true, 4),

    -- Curated Main Course
    ('main-course', 'Mexican Sizzler', 'mexican-sizzler', 'Chef''s signature sizzling platter with spiced herb rice, crispy tortilla chips, grilled veggies, and cheese.', 460.00, '₹460', 'Top Reviewed', '/images/food/crispy-mexican-platter.jpg', true, 1),
    ('main-course', 'Stuffed Grilled Paneer Pasanda', 'stuffed-grilled-paneer-pasanda', 'Stuffed grilled cottage cheese medallions simmered in a silky, mild saffron-cashew yellow gravy.', 310.00, '₹310', 'Royal Classic', '/images/food/royal-north-indian-platter.jpg', true, 2),
    ('main-course', 'Dum Paneer Kalimirch', 'dum-paneer-kalimirch', 'Tender paneer flavored with freshly cracked black peppercorns and slow-cooked in an earthen pot.', 275.00, '₹275', 'Slow Cooked', '/images/food/north-indian-thali-combo.jpg', true, 3),
    ('main-course', 'Paneer Tufani', 'paneer-tufani', 'Soft paneer cubes folded into a bold, spiced, tangy roasted-tomato North Indian gravy.', 245.00, '₹245', 'Spiced & Bold', '/images/food/paneer-kadai-gravy.jpg', true, 4),

    -- Desserts
    ('desserts', 'Sizzling Brownie', 'sizzling-brownie', 'Warm chocolate brownie served on a hot cast-iron plate with vanilla ice cream and fudge sauce.', 250.00, '₹250', 'Most Loved', '/images/ambience/venice-bakery-facade.jpg', true, 1),
    ('desserts', 'Shahi Tukra', 'shahi-tukra', 'Crisp ghee-toasted bread soaked in saffron-cardamom rabri and garnished with pistachios.', 180.00, '₹180', 'Royal Finale', '/images/ambience/golden-water-pods.jpg', true, 2),
    ('desserts', 'Gulab Jamun With Vanilla Ice Cream', 'gulab-jamun-with-vanilla-ice-cream', 'Warm syrup-steeped khoya gulab jamun paired with a chilled scoop of classic vanilla ice cream.', 70.00, '₹70', 'Classic Pairing', '/images/ambience/chandelier-banquet.jpg', true, 3),
    ('desserts', 'Churma Laddu', 'churma-laddu', 'Traditional Gujarati roasted wheat-flour sweet enriched with pure desi ghee and nutmeg.', 45.00, '₹45', 'Tradition', '/images/ambience/dining-hall-evening.jpg', true, 4),

    -- Beverages
    ('beverages', 'Venice Sunset Craft Mocktail', 'venice-sunset-craft-mocktail', 'Layered citrus and tropical fruit nectar finished with hibiscus grenadine and fresh lime.', NULL, 'Zero-Proof Bar', 'Poolside Bar', '/images/food/sunset-mocktails.jpg', true, 1),
    ('beverages', 'Classic Tropical Piña Colada', 'classic-tropical-pina-colada', 'Chilled pineapple and velvety coconut cream blended smooth and garnished with fresh fruit.', NULL, 'Zero-Proof Bar', 'Refreshing', '/images/food/pina-colada.jpg', true, 2),
    ('beverages', 'Orange Passion Cooler', 'orange-passion-cooler', 'Sun-ripened Valencia orange shaken over crushed ice with bright passionfruit notes.', NULL, 'Zero-Proof Bar', 'Citrus', '/images/food/orange-passion-cooler.jpg', true, 3),
    ('beverages', 'Live Fire-Flair Mocktail', 'live-fire-flair-mocktail', 'Prepared tableside at our poolside mocktail bar with dramatic fire-flair showmanship.', NULL, 'Zero-Proof Bar', 'Evening Show', '/images/ambience/live-fire-bar-flair.jpg', true, 4),

    -- Indian Appetizers (Remaining Printed Ledger)
    ('indian-appetizers', 'Veg Shahi Seekh Kabab', 'veg-shahi-seekh-kabab', 'Chopped garden fresh vegetables with tandoori flavour.', 235.00, '₹235', '', '/images/food/tandoori-soya-chaap-platter.jpg', false, 1),
    ('indian-appetizers', 'Hara Bhara Kabab', 'hara-bhara-kabab', 'Spinach, green pea & vegetable medallions.', 180.00, '₹180', '', '/images/food/malai-broccoli-bites.jpg', false, 2),
    ('indian-appetizers', 'Bharwa Tandoori Aloo', 'bharwa-tandoori-aloo', 'Stuffed potato marinated with tandoori masala & char-grilled.', 180.00, '₹180', '', '/images/food/stuffed-tandoori-mushroom.jpg', false, 3),
    ('indian-appetizers', 'Peri Peri Soya Chaap', 'peri-peri-soya-chaap', 'Soya chaap marinated in peri-peri spices & char-grilled.', 270.00, '₹270', '', '/images/food/afghani-soya-chaap.jpg', false, 4),
    ('indian-appetizers', 'Paneer Tikka / Shikari / Achari / Adraki / Lasooni / Pahadi', 'paneer-tikka-assorted-marinades', 'Classic charcoal-grilled cottage cheese in your choice of house marinade.', 315.00, '₹315', '', '/images/food/paneer-tit-bit.jpg', false, 5),
    ('indian-appetizers', 'Peri Peri Paneer Tikka', 'peri-peri-paneer-tikka', 'Fusion tandoor paneer tikka with peri-peri spice.', 325.00, '₹325', '', '/images/food/herb-crispy-paneer.jpg', false, 6),
    ('indian-appetizers', 'Paneer Kasturi / Paneer Malai Tikka', 'paneer-kasturi-malai-tikka', 'Fenugreek-infused or soft creamy cashew-marinated paneer.', 355.00, '₹355', '', '/images/food/paneer-tit-bit.jpg', false, 7),
    ('indian-appetizers', 'Paneer Jaipuri Tikka', 'paneer-jaipuri-tikka', 'Chunks of paneer coated with flavored masala & crisp papad.', 365.00, '₹365', '', '/images/food/herb-paneer-roll.jpg', false, 8),

    -- Asian Appetizers & Wok
    ('asian-appetizers-wok', 'Dragon Potato', 'dragon-potato', 'Fiery and crispy Indo-Chinese potato appetizer.', 180.00, '₹180', '', '/images/food/honey-chilli-potato.jpg', false, 1),
    ('asian-appetizers-wok', 'Kung Pao Potatoes', 'kung-pao-potatoes', 'Crispy potato tossed in sweet & spicy sauce with cashewnuts.', 225.00, '₹225', '', '/images/food/honey-chilli-potato.jpg', false, 2),
    ('asian-appetizers-wok', 'Mushroom Red Cook Sauce', 'mushroom-red-cook-sauce', 'Mushrooms tossed in savory red cook sauce.', 220.00, '₹220', '', '/images/food/stuffed-tandoori-mushroom.jpg', false, 3),
    ('asian-appetizers-wok', 'Stir-Fried Momos', 'stir-fried-momos', 'Fried dumplings tossed in Oriental sauces and served hot.', 245.00, '₹245', '', '/images/food/chilli-paneer-greens.jpg', false, 4),
    ('asian-appetizers-wok', 'Lotus Stem Honey Chilli', 'lotus-stem-honey-chilli', 'Sliced lotus stem crispy fried and served in honey chilli sauce.', 255.00, '₹255', '', '/images/food/honey-chilli-potato.jpg', false, 5),
    ('asian-appetizers-wok', 'Kung Pao / Angelic / Shanghai / Chilli Mustard / Red Cook / Paneer 65', 'signature-wok-paneer', 'Signature wok-tossed paneer preparations.', 345.00, '₹345', '', '/images/food/chilli-paneer-greens.jpg', false, 6),
    ('asian-appetizers-wok', 'Peri Peri Paneer Chilli Dry', 'peri-peri-paneer-chilli-dry', 'Chinese chilli paneer fusion with Portuguese peri-peri sauce.', 365.00, '₹365', '', '/images/food/herb-crispy-paneer.jpg', false, 7),
    ('asian-appetizers-wok', 'Veg Hakka Noodles / Veg Fried Rice', 'veg-hakka-noodles-fried-rice', 'Classic Indo-Chinese wok-tossed noodles or vegetable rice.', 165.00, '₹165', '', '/images/food/hakka-noodles.jpg', false, 8),
    ('asian-appetizers-wok', 'Veg Schezwan Noodles / Schezwan Fried Rice', 'veg-schezwan-noodles-fried-rice', 'Prepared with fiery house Schezwan sauce.', 185.00, '₹185', '', '/images/food/hakka-noodles.jpg', false, 9),
    ('asian-appetizers-wok', 'Golden Garlic Fried Rice', 'golden-garlic-fried-rice', 'Stir-fried with burnt garlic and vegetable juliennes.', 220.00, '₹220', '', '/images/food/hakka-noodles.jpg', false, 10),

    -- Sizzlers
    ('sizzlers', 'Chinese Sizzler', 'chinese-sizzler', 'Oriental wok platter with fried rice.', 410.00, '₹410', '', '/images/food/hakka-noodles.jpg', false, 1),
    ('sizzlers', 'Garden Fresh Sizzler', 'garden-fresh-sizzler', 'Garden fresh vegetables in rich sauce served with garlic bread.', 460.00, '₹460', '', '/images/food/crispy-mexican-platter.jpg', false, 2),
    ('sizzlers', 'Venice Special Sizzler', 'venice-special-sizzler', 'Paneer Peri Peri Tikka, grilled pineapple & special rice.', 470.00, '₹470', '', '/images/food/crispy-mexican-platter.jpg', false, 3),
    ('sizzlers', 'Shanghai / Paneer Steak / Spicy Paneer Sizzler', 'shanghai-paneer-steak-sizzler', 'Grilled or saucy paneer served sizzling with rice, fries & stuffed tomato.', 470.00, '₹470', '', '/images/food/pesto-pasta-quesadilla.jpg', false, 4),

    -- Fastfood & Bakery
    ('fastfood-bakery', 'Garlic Bread', 'garlic-bread', 'Warm toasted herb-garlic bread.', 120.00, '₹120', '', '/images/food/cheese-fingers-fries.jpg', false, 1),
    ('fastfood-bakery', 'Cheese Garlic Bread', 'cheese-garlic-bread', 'Topped with melted mozzarella.', 185.00, '₹185', '', '/images/food/cheese-fingers-fries.jpg', false, 2),
    ('fastfood-bakery', 'Bruschetta', 'bruschetta', 'Italian toasted bread with tomatoes, basil & olive oil.', 185.00, '₹185', '', '/images/food/loaded-nachos.jpg', false, 3),
    ('fastfood-bakery', 'Cheese Chilli Garlic Bread', 'cheese-chilli-garlic-bread', 'Spiced with fresh green chillies & cheese.', 195.00, '₹195', '', '/images/food/cheese-fingers-fries.jpg', false, 4),

    -- Main Course (North Indian)
    ('main-course-north-indian', 'Jeera Aloo / Mix Veg', 'jeera-aloo-mix-veg', 'Cumin-spiced potatoes or North Indian style fried mixed veg.', 110.00, '₹110', '', '/images/food/smoky-dal-tadka.jpg', false, 1),
    ('main-course-north-indian', 'Veg Tufani / Veg Kolhapuri', 'veg-tufani-kolhapuri', 'Tangy tomato gravy or spicy coconut-based Kolhapuri curry.', 185.00, '₹185', '', '/images/food/paneer-kadai-gravy.jpg', false, 2),
    ('main-course-north-indian', 'Veg Makhanwala', 'veg-makhanwala', 'Garden fresh vegetables simmered in creamy butter tomato gravy.', 215.00, '₹215', '', '/images/food/paneer-kadai-gravy.jpg', false, 3),
    ('main-course-north-indian', 'Veg Rajwadi', 'veg-rajwadi', 'Mixed veg in royal Rajwadi style with dry fruit.', 225.00, '₹225', '', '/images/food/royal-north-indian-platter.jpg', false, 4),
    ('main-course-north-indian', 'Paneer Kolhapuri / Rajwadi / Jalfrezi / Do Pyaza', 'paneer-signature-curries', 'Signature Indian cottage cheese curries.', 245.00, '₹245', '', '/images/food/paneer-kadai-gravy.jpg', false, 5),

    -- Kathiyawadi & Lunch Thalis
    ('kathiyawadi-lunch-thalis', 'Lasanya Bataka / Sev Tameta', 'lasanya-bataka-sev-tameta', 'Traditional garlic potatoes or classic tomato sev curry.', 110.00, '₹110', '', '/images/food/north-indian-thali-combo.jpg', false, 1),
    ('kathiyawadi-lunch-thalis', 'Dahi Tikhari / Lili Dungri Sev Tameta / Lasaniya Desi Dungri', 'kathiyawadi-homestyle-specialties', 'Authentic spiced Kathiyawadi home-style dishes.', 120.00, '₹120', '', '/images/food/north-indian-thali-combo.jpg', false, 2),
    ('kathiyawadi-lunch-thalis', 'Surti Undhiyu / Ringan Bhartu / Bharela Ringan / Rajwadi Dhokri', 'heritage-surat-kathiyawadi', 'Heritage Surat & Kathiyawadi specialties.', 140.00, '₹140', '', '/images/food/north-indian-thali-combo.jpg', false, 3),
    ('kathiyawadi-lunch-thalis', 'Kaju Gathiya / Kaju Methi', 'kaju-gathiya-kaju-methi', 'Rich cashew & traditional Kathiyawadi pairings.', 180.00, '₹180', '', '/images/food/north-indian-thali-combo.jpg', false, 4),
    ('kathiyawadi-lunch-thalis', 'Gujarati Thali (Only Lunch)', 'gujarati-thali-lunch', '2 Kathiyawadi sabji, 4 tawa roti, dal, bhat, papad, chaas & salad.', 140.00, '₹140', 'Lunch Special', '/images/food/north-indian-thali-combo.jpg', false, 5),
    ('kathiyawadi-lunch-thalis', 'Punjabi Thali (Only Lunch)', 'punjabi-thali-lunch', 'Paneer sabji, veg sabji, dal, rice, 3 roti, papad, chaas, raita & gulab jamun.', 175.00, '₹175', 'Lunch Special', '/images/food/royal-north-indian-platter.jpg', false, 6),

    -- Dal, Rice, Biryani & Breads
    ('dal-rice-biryani-breads', 'Gujarati Kadhi (₹70) / Gujarati Dal (₹80) / Kadhi-Khichdi', 'gujarati-kadhi-dal-khichdi', 'Classic Gujarati comfort staples.', 100.00, '₹100', '', '/images/food/smoky-dal-tadka.jpg', false, 1),
    ('dal-rice-biryani-breads', 'Masala Khichdi (₹145) / Lasooni Palak Dal (₹165) / Dal Palak Khichdi', 'masala-khichdi-palak-dal', 'Wholesome slow-tempered lentils & rice.', 170.00, '₹170', '', '/images/food/smoky-dal-tadka.jpg', false, 2),
    ('dal-rice-biryani-breads', 'Veg Pulao (₹210) / Veg Hyderabadi or Subz Dum Biryani', 'veg-pulao-dum-biryani', 'Aromatic dum-cooked basmati rice.', 220.00, '₹220', '', '/images/food/royal-north-indian-platter.jpg', false, 3),
    ('dal-rice-biryani-breads', 'Paneer Tikka Biryani', 'paneer-tikka-biryani', 'Char-grilled paneer cooked in fragrant saffron basmati rice.', 265.00, '₹265', '', '/images/food/royal-north-indian-platter.jpg', false, 4),
    ('dal-rice-biryani-breads', 'Tawa Roti (₹15) / Butter Tawa or Tandoori Roti (₹20) / Ghee Bajri Rotlo', 'tawa-tandoori-roti-rotlo', 'Freshly hand-patted rotis & rotlas.', 35.00, '₹35', '', '/images/food/butter-garlic-naan.jpg', false, 5),
    ('dal-rice-biryani-breads', 'Butter Kulcha (₹40) / Garlic Naan (₹90) / Cheese Garlic Naan', 'butter-kulcha-garlic-naan', 'Clay-oven tandoori breads brushed with butter.', 125.00, '₹125', '', '/images/food/butter-garlic-naan.jpg', false, 6)
) AS v(cat_slug, name, slug, description, price, price_label, badge, image_url, is_featured, display_order)
JOIN public.menu_categories c ON c.slug = v.cat_slug
ON CONFLICT (slug) DO NOTHING;

-- 5. Seed Verified Gallery Images (3D Showcase Frames + Atmosphere Photos)
INSERT INTO public.gallery_images (title, description, category, image_url, is_featured, is_published, display_order)
SELECT v.title, v.description, v.category, v.image_url, v.is_featured, true, v.display_order
FROM (
  VALUES
    ('Afghani Soya Chaap', 'Marinated overnight in creamy cashew-cardamom spice and char-grilled beside the pool.', 'Food', '/images/food/afghani-soya-chaap.jpg', true, 1),
    ('Poolside Sunken Pods', 'Circular open-sky booths cradled directly inside illuminated waters.', 'Exterior', '/images/ambience/floating-pods-night.jpg', true, 2),
    ('Hand-Stretched 9" Pizza', 'Golden blistered crust topped with fresh mozzarella and roasted peppers.', 'Food', '/images/food/garden-fresh-pizza.jpg', true, 3),
    ('Italian Extra-Cheese Alfredo', 'Al-dente penne in slow-simmered parmesan garlic cream with crisp herb toast.', 'Food', '/images/food/extra-cheese-alfredo.jpg', true, 4),
    ('Rialto Courtyard Arches', 'Sunlit Venetian colonnades surrounding tranquil turquoise fountain pools.', 'Exterior', '/images/ambience/pool-arches-day.jpg', true, 5),
    ('Tandoori Kumbh Peshwari', 'Stuffed mushrooms coated in saffron marinade and slow-roasted over coals.', 'Food', '/images/food/stuffed-tandoori-mushroom.jpg', true, 6),
    ('The Grand Chandelier Hall', 'Soaring arched windows and warm crystal lighting for up to 700 guests.', 'Interior', '/images/ambience/chandelier-banquet.jpg', true, 7),
    ('Zero-Proof Craft Mocktails', 'Vibrant citrus and tropical coolers layered fresh at the poolside bar.', 'Food', '/images/food/sunset-mocktails.jpg', true, 8),
    ('Venice Street Promenade', 'Pastel European facades and wrought-iron balconies along our walkway.', 'Exterior', '/images/ambience/venice-street-day.jpg', true, 9),
    ('Poolside Gazebos & Open Waters', 'Daytime sunken gazebo dining pavilion surrounded by turquoise water.', 'Dining Experience', '/images/ambience/pool-gazebo-day.jpg', false, 10),
    ('Venice Live Bakery Facade', 'European arched promenade in front of the live bakery hearth.', 'Ambience', '/images/ambience/venice-bakery-facade.jpg', false, 11),
    ('Twilight Sunken Pool Sanctuary', 'Blue hour over the sunken poolside dining pods in Laskana, Surat.', 'Dining Experience', '/images/ambience/twilight-sunken-pool.jpg', false, 12),
    ('Aerial Illuminated Canal Complex', 'Aerial night view of De Little Venice illuminated pool complex.', 'Exterior', '/images/ambience/aerial-pool-night.jpg', false, 13),
    ('Live Fire-Flair Mocktail Bar', 'Live flair mixology crafting chilled citrus and fruit coolers beside the water.', 'Dining Experience', '/images/ambience/live-fire-bar-flair.jpg', false, 14)
) AS v(title, description, category, image_url, is_featured, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.gallery_images gi WHERE gi.image_url = v.image_url AND gi.title = v.title
);
