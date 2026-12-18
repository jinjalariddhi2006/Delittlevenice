import {
  CURATED_CATEGORIES,
  CURATED_MENU,
  FULL_MENU_SECTIONS,
} from "./menuData";
import { GALLERY_3D_FRAMES, SLIDER_SHOWCASE } from "./restaurantData";
import { slugify } from "../utils/formatters";

function parseFallbackPrice(rawPrice) {
  if (typeof rawPrice === "number" && !Number.isNaN(rawPrice)) {
    return { price: rawPrice, price_label: "" };
  }
  const text = String(rawPrice || "").trim();
  const exactNumeric = text.match(/^₹\s*(\d+(?:\.\d+)?)$/);
  if (exactNumeric) {
    return { price: Number(exactNumeric[1]), price_label: "" };
  }
  return { price: null, price_label: text || "Dine-in Menu" };
}

export function getFallbackPublicData() {
  const curatedCategories = CURATED_CATEGORIES.map((cat, idx) => ({
    id: cat.id,
    name: cat.label,
    slug: cat.id,
    subtitle: cat.subtitle,
    description: "",
    image_url: CURATED_MENU[cat.id]?.[0]?.image || "",
    is_curated: true,
    is_enabled: true,
    display_order: idx + 1,
  }));

  const curatedItems = CURATED_CATEGORIES.flatMap((cat) =>
    (CURATED_MENU[cat.id] || []).map((item, idx) => {
      const { price, price_label } = parseFallbackPrice(item.price);
      return {
        id: item.id,
        category_id: cat.id,
        name: item.name,
        slug: item.id,
        description: item.description || "",
        price,
        price_label,
        image_url: item.image || "",
        badge: item.badge || "",
        is_featured: true,
        is_published: true,
        is_available: true,
        is_jain_available: true,
        display_order: idx + 1,
      };
    })
  );

  const extendedCategories = FULL_MENU_SECTIONS.map((sec, idx) => {
    const id = `full-${slugify(sec.section)}`;
    return {
      id,
      name: sec.section,
      slug: id,
      subtitle: "Verified Kitchen Ledger",
      description: "",
      image_url: "",
      is_curated: false,
      is_enabled: true,
      display_order: curatedCategories.length + idx + 1,
    };
  });

  const extendedItems = FULL_MENU_SECTIONS.flatMap((sec) => {
    const catId = `full-${slugify(sec.section)}`;
    return sec.items.map((item, idx) => {
      const { price, price_label } = parseFallbackPrice(item.price);
      return {
        id: `${catId}-${slugify(item.name)}-${idx}`,
        category_id: catId,
        name: item.name,
        slug: slugify(item.name),
        description: item.desc || "",
        price,
        price_label,
        image_url: "",
        badge: "",
        is_featured: false,
        is_published: true,
        is_available: true,
        is_jain_available: true,
        display_order: idx + 1,
      };
    });
  });

  const galleryFromFrames = GALLERY_3D_FRAMES.map((frame, idx) => ({
    id: frame.id,
    title: frame.title,
    description: frame.note,
    category: frame.image.includes("/food/") ? "Food" : "Ambience",
    image_url: frame.image,
    is_featured: true,
    is_published: true,
    display_order: idx + 1,
  }));

  const seenUrls = new Set(galleryFromFrames.map((g) => g.image_url));
  const galleryFromShowcase = SLIDER_SHOWCASE.filter(
    (s) => !seenUrls.has(s.image)
  ).map((s, idx) => ({
    id: `showcase-${s.id}`,
    title: s.title,
    description: s.caption,
    category: s.image.includes("/food/") ? "Food" : "Dining Experience",
    image_url: s.image,
    is_featured: false,
    is_published: true,
    display_order: galleryFromFrames.length + idx + 1,
  }));

  return {
    categories: [...curatedCategories, ...extendedCategories],
    items: [...curatedItems, ...extendedItems],
    galleryImages: [...galleryFromFrames, ...galleryFromShowcase],
  };
}
