import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { supabase, isSupabaseConfigured } from "../services/supabase/client";
import { getPublicMenuData } from "../services/menuService";
import { getPublicGalleryImages } from "../services/galleryService";
import { getRestaurantSettings } from "../services/settingsService";
import { RESTAURANT_INFO } from "../data/restaurantData";
import { getFallbackPublicData } from "../data/fallbackData";

const DEFAULT_SETTINGS = {
  restaurant_name: RESTAURANT_INFO.name,
  legal_name: RESTAURANT_INFO.legalName,
  subtitle: RESTAURANT_INFO.subtitle,
  motto: RESTAURANT_INFO.motto,
  dietary_note: RESTAURANT_INFO.dietary,
  logo_url: "/logo.jpg",
  contact_number: RESTAURANT_INFO.phones[0],
  secondary_phone: RESTAURANT_INFO.phones[1],
  email: "reservations@delittlevenice.com",
  address: RESTAURANT_INFO.address,
  short_address: RESTAURANT_INFO.shortAddress,
  google_maps_url: RESTAURANT_INFO.googleMapsUrl,
  instagram_url: RESTAURANT_INFO.instagramUrl,
  facebook_url: "",
  opening_hours: RESTAURANT_INFO.hours,
  homepage_heading: "Where Every Meal Becomes a Memory.",
  homepage_description:
    "Dine beside tranquil illuminated waters in Surat — enjoying artisan Italian crusts, creamy pastas, and sizzling pure-vegetarian platters under warm evening lanterns.",
  restaurant_intro:
    "Beside Gabani Farm on the Laskana–Kamrej highway, De Little Venice was envisioned as Gujarat’s first water-themed dining sanctuary — where circular sunken pods rest inside shimmering pools beneath Venetian arches.",
  rating: RESTAURANT_INFO.rating,
  total_reviews: RESTAURANT_INFO.totalReviews,
};

const RestaurantDataContext = createContext(null);

export function RestaurantDataProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadPublicData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      const fallback = getFallbackPublicData();
      setCategories(fallback.categories);
      setMenuItems(fallback.items);
      setGalleryImages(fallback.galleryImages);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const [menuData, galleryData, settingsData] = await Promise.all([
        getPublicMenuData(),
        getPublicGalleryImages(),
        getRestaurantSettings(),
      ]);

      setCategories(menuData.categories);
      setMenuItems(menuData.items);
      setGalleryImages(galleryData);
      if (settingsData) {
        setSettings({ ...DEFAULT_SETTINGS, ...settingsData });
      }
    } catch (err) {
      const fallback = getFallbackPublicData();
      setCategories((prev) => (prev.length > 0 ? prev : fallback.categories));
      setMenuItems((prev) => (prev.length > 0 ? prev : fallback.items));
      setGalleryImages((prev) =>
        prev.length > 0 ? prev : fallback.galleryImages
      );
      setError(err.message || "Failed to load restaurant data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicData();

    if (!isSupabaseConfigured || !supabase) {
      return undefined;
    }

    // Realtime sync so admin updates reflect automatically on open public tabs
    const channel = supabase
      .channel("public-restaurant-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "menu_items" },
        () => loadPublicData()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "menu_categories" },
        () => loadPublicData()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "gallery_images" },
        () => loadPublicData()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "restaurant_settings" },
        () => loadPublicData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadPublicData]);

  return (
    <RestaurantDataContext.Provider
      value={{
        settings,
        categories,
        menuItems,
        galleryImages,
        loading,
        error,
        refresh: loadPublicData,
      }}
    >
      {children}
    </RestaurantDataContext.Provider>
  );
}

export function useRestaurantData() {
  const ctx = useContext(RestaurantDataContext);
  if (!ctx) {
    throw new Error(
      "useRestaurantData must be used within RestaurantDataProvider"
    );
  }
  return ctx;
}
