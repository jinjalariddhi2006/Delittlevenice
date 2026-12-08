// Curated Menu (6 Core Categories, 3–4 featured dishes per category)
// + Full Verified Menu Ledger extracted directly from @delittlevenice printed menu (Dbp0xj2sFaM) & posts

export const CURATED_CATEGORIES = [
  { id: "starters", label: "Starters", subtitle: "Tandoor & Wok Appetizers" },
  { id: "pizza", label: "Pizza", subtitle: "Hand-Stretched 9\" Oven Crusts" },
  { id: "pasta", label: "Pasta", subtitle: "Al-Dente & Sizzler Classics" },
  { id: "main-course", label: "Main Course", subtitle: "Sizzlers & Royal Gravies" },
  { id: "desserts", label: "Desserts", subtitle: "Warm Indulgences & Tradition" },
  { id: "beverages", label: "Beverages", subtitle: "Zero-Proof Craft Mocktails" },
];

export const CURATED_MENU = {
  starters: [
    {
      id: "afghani-soya-chaap",
      name: "Afghani Soya Chaap",
      price: "₹270",
      description:
        "Soya chaap steeped in velvety white cashew-cream marinade and char-grilled over charcoal.",
      image: "/images/food/afghani-soya-chaap.jpg",
      badge: "Poolside Favorite",
    },
    {
      id: "tandoori-kumbh-peshwari",
      name: "Tandoori Kumbh Peshwari",
      price: "₹270",
      description:
        "Stuffed mushrooms coated with aromatic saffron marinade and slow-roasted in glowing charcoal.",
      image: "/images/food/stuffed-tandoori-mushroom.jpg",
      badge: "Chef's Pick",
    },
    {
      id: "malai-masala-broccoli",
      name: "Malai Masala Broccoli",
      price: "₹345",
      description:
        "Crisp-tender broccoli florets glazed in thick cream-based cheese sauce and char-grilled.",
      image: "/images/food/creamy-malai-broccoli.jpg",
      badge: "Jain Friendly",
    },
    {
      id: "paneer-tikka",
      name: "Classic Paneer Tikka",
      price: "₹315",
      description:
        "Chunks of fresh cottage cheese marinated in warm Indian spices and blistered in the clay tandoor.",
      image: "/images/food/paneer-tit-bit.jpg",
      badge: "Best Seller",
    },
  ],
  pizza: [
    {
      id: "margherita-pizza",
      name: "Margherita (9 Inch)",
      price: "₹270+",
      description:
        "Crisp golden crust layered with bright tomato sauce and generous melted mozzarella cheese on top.",
      image: "/images/food/garden-fresh-pizza.jpg",
      badge: "Classic",
    },
    {
      id: "creamy-corn-pizza",
      name: "Creamy Corn (9 Inch)",
      price: "₹270+",
      description:
        "Sweet golden corn and tender baby corn sautéed in olive oil and cream over melted cheese.",
      image: "/images/food/olive-bellpepper-pizza.jpg",
      badge: "House Favorite",
    },
    {
      id: "supreme-garlic-bread",
      name: "Supreme Cheese Chilli Garlic Bread",
      price: "₹225",
      description:
        "Oven-toasted garlic bread loaded with molten mozzarella, fresh green chillies, and sweet corn.",
      image: "/images/food/cheese-fingers-fries.jpg",
      badge: "Bakery Hearth",
    },
  ],
  pasta: [
    {
      id: "pasta-sizzler",
      name: "Triple Sauce Pasta Sizzler",
      price: "₹470",
      description:
        "A sizzling combination of three pastas finished with Arrabbiata, creamy Alfredo, and basil Pesto sauces.",
      image: "/images/food/pesto-pasta-quesadilla.jpg",
      badge: "Signature Sizzler",
    },
    {
      id: "alfredo-extra-cheese",
      name: "Italian Extra-Cheese Alfredo",
      price: "Dine-in Menu",
      description:
        "Al-dente penne folded into velvety parmesan garlic cream with black olives and crisp herb toast.",
      image: "/images/food/extra-cheese-alfredo.jpg",
      badge: "Chef's Specialty",
    },
    {
      id: "pasta-al-funghi",
      name: "Mamma Mia Pasta Al Funghi",
      price: "Dine-in Menu",
      description:
        "Penne tossed with sautéed mushrooms, olives, and spiced tomato-cream reduction with garlic bread.",
      image: "/images/food/olive-herb-penne.jpg",
      badge: "Guest Favorite",
    },
    {
      id: "alfredo-crostini",
      name: "Creamy Herb Alfredo Bowl",
      price: "Dine-in Menu",
      description:
        "Rich, slow-simmered white sauce penne finished with oregano, olives, and golden toasted triangles.",
      image: "/images/food/creamy-alfredo-overhead.jpg",
      badge: "Comfort Classic",
    },
  ],
  "main-course": [
    {
      id: "mexican-sizzler",
      name: "Mexican Sizzler",
      price: "₹460",
      description:
        "Chef's signature sizzling platter with spiced herb rice, crispy tortilla chips, grilled veggies, and cheese.",
      image: "/images/food/crispy-mexican-platter.jpg",
      badge: "Top Reviewed",
    },
    {
      id: "stuffed-paneer-pasanda",
      name: "Stuffed Grilled Paneer Pasanda",
      price: "₹310",
      description:
        "Stuffed grilled cottage cheese medallions simmered in a silky, mild saffron-cashew yellow gravy.",
      image: "/images/food/royal-north-indian-platter.jpg",
      badge: "Royal Classic",
    },
    {
      id: "dum-paneer-kalimirch",
      name: "Dum Paneer Kalimirch",
      price: "₹275",
      description:
        "Tender paneer flavored with freshly cracked black peppercorns and slow-cooked in an earthen pot.",
      image: "/images/food/north-indian-thali-combo.jpg",
      badge: "Slow Cooked",
    },
    {
      id: "paneer-tufani",
      name: "Paneer Tufani",
      price: "₹245",
      description:
        "Soft paneer cubes folded into a bold, spiced, tangy roasted-tomato North Indian gravy.",
      image: "/images/food/paneer-kadai-gravy.jpg",
      badge: "Spiced & Bold",
    },
  ],
  desserts: [
    {
      id: "sizzling-brownie",
      name: "Sizzling Brownie",
      price: "₹250",
      description:
        "Warm chocolate brownie served on a hot cast-iron plate with vanilla ice cream and fudge sauce.",
      image: "/images/ambience/venice-bakery-facade.jpg",
      badge: "Most Loved",
    },
    {
      id: "shahi-tukra",
      name: "Shahi Tukra",
      price: "₹180",
      description:
        "Crisp ghee-toasted bread soaked in saffron-cardamom rabri and garnished with pistachios.",
      image: "/images/ambience/golden-water-pods.jpg",
      badge: "Royal Finale",
    },
    {
      id: "gulab-jamun-ice-cream",
      name: "Gulab Jamun With Vanilla Ice Cream",
      price: "₹70",
      description:
        "Warm syrup-steeped khoya gulab jamun paired with a chilled scoop of classic vanilla ice cream.",
      image: "/images/ambience/chandelier-banquet.jpg",
      badge: "Classic Pairing",
    },
    {
      id: "churma-laddu",
      name: "Churma Laddu",
      price: "₹45",
      description:
        "Traditional Gujarati roasted wheat-flour sweet enriched with pure desi ghee and nutmeg.",
      image: "/images/ambience/dining-hall-evening.jpg",
      badge: "Tradition",
    },
  ],
  beverages: [
    {
      id: "sunset-mocktail",
      name: "Venice Sunset Craft Mocktail",
      price: "Zero-Proof Bar",
      description:
        "Layered citrus and tropical fruit nectar finished with hibiscus grenadine and fresh lime.",
      image: "/images/food/sunset-mocktails.jpg",
      badge: "Poolside Bar",
    },
    {
      id: "pina-colada",
      name: "Classic Tropical Piña Colada",
      price: "Zero-Proof Bar",
      description:
        "Chilled pineapple and velvety coconut cream blended smooth and garnished with fresh fruit.",
      image: "/images/food/pina-colada.jpg",
      badge: "Refreshing",
    },
    {
      id: "orange-passion",
      name: "Orange Passion Cooler",
      price: "Zero-Proof Bar",
      description:
        "Sun-ripened Valencia orange shaken over crushed ice with bright passionfruit notes.",
      image: "/images/food/orange-passion-cooler.jpg",
      badge: "Citrus",
    },
    {
      id: "flair-bar-special",
      name: "Live Fire-Flair Mocktail",
      price: "Zero-Proof Bar",
      description:
        "Prepared tableside at our poolside mocktail bar with dramatic fire-flair showmanship.",
      image: "/images/ambience/live-fire-bar-flair.jpg",
      badge: "Evening Show",
    },
  ],
};

// Complete verified ledger from the printed De Little Venice menu (Dbp0xj2sFaM) for the "View Full Menu" modal
export const FULL_MENU_SECTIONS = [
  {
    section: "Indian Appetizers",
    items: [
      { name: "Veg Shahi Seekh Kabab", price: 235, desc: "Chopped garden fresh vegetables with tandoori flavour" },
      { name: "Hara Bhara Kabab", price: 180, desc: "Spinach, green pea & vegetable medallions" },
      { name: "Bharwa Tandoori Aloo", price: 180, desc: "Stuffed potato marinated with tandoori masala & char-grilled" },
      { name: "Tandoori Kumbh Peshwari", price: 270, desc: "Stuffed mushroom coated with saffron marinade cooked in charcoal" },
      { name: "Malai Masala Broccoli", price: 345, desc: "Broccoli coated with thick cream-based sauce & char-grilled" },
      { name: "Afghani Soya Chaap", price: 270, desc: "Soya chaap marinated in white creamy masala & char-grilled" },
      { name: "Peri Peri Soya Chaap", price: 270, desc: "Soya chaap marinated in peri-peri spices & char-grilled" },
      { name: "Paneer Tikka / Shikari / Achari / Adraki / Lasooni / Pahadi", price: 315, desc: "Classic charcoal-grilled cottage cheese in your choice of house marinade" },
      { name: "Peri Peri Paneer Tikka", price: 325, desc: "Fusion tandoor paneer tikka with peri-peri spice" },
      { name: "Paneer Kasturi / Paneer Malai Tikka", price: 355, desc: "Fenugreek-infused or soft creamy cashew-marinated paneer" },
      { name: "Paneer Jaipuri Tikka", price: 365, desc: "Chunks of paneer coated with flavored masala & crisp papad" },
    ],
  },
  {
    section: "Asian Appetizers & Wok",
    items: [
      { name: "Dragon Potato", price: 180, desc: "Fiery and crispy Indo-Chinese potato appetizer" },
      { name: "Kung Pao Potatoes", price: 225, desc: "Crispy potato tossed in sweet & spicy sauce with cashewnuts" },
      { name: "Mushroom Red Cook Sauce", price: 220, desc: "Mushrooms tossed in savory red cook sauce" },
      { name: "Stir-Fried Momos", price: 245, desc: "Fried dumplings tossed in Oriental sauces and served hot" },
      { name: "Lotus Stem Honey Chilli", price: 255, desc: "Sliced lotus stem crispy fried and served in honey chilli sauce" },
      { name: "Kung Pao / Angelic / Shanghai / Chilli Mustard / Red Cook / Paneer 65", price: 345, desc: "Signature wok-tossed paneer preparations" },
      { name: "Peri Peri Paneer Chilli Dry", price: 365, desc: "Chinese chilli paneer fusion with Portuguese peri-peri sauce" },
      { name: "Veg Hakka Noodles / Veg Fried Rice", price: 165, desc: "Classic Indo-Chinese wok-tossed noodles or vegetable rice" },
      { name: "Veg Schezwan Noodles / Schezwan Fried Rice", price: 185, desc: "Prepared with fiery house Schezwan sauce" },
      { name: "Golden Garlic Fried Rice", price: 220, desc: "Stir-fried with burnt garlic and vegetable juliennes" },
    ],
  },
  {
    section: "Sizzlers",
    items: [
      { name: "Chinese Sizzler", price: 410, desc: "Oriental wok platter with fried rice" },
      { name: "Garden Fresh Sizzler", price: 460, desc: "Garden fresh vegetables in rich sauce served with garlic bread" },
      { name: "Mexican Sizzler", price: 460, desc: "Chef's creative Mexican sizzling platter" },
      { name: "Venice Special Sizzler", price: 470, desc: "Paneer Peri Peri Tikka, grilled pineapple & special rice" },
      { name: "Pasta Sizzler", price: 470, desc: "Combination of 3 pastas with Arrabbiata, Alfredo & Pesto sauce" },
      { name: "Shanghai / Paneer Steak / Spicy Paneer Sizzler", price: 470, desc: "Grilled or saucy paneer served sizzling with rice, fries & stuffed tomato" },
    ],
  },
  {
    section: "Fastfood & Bakery",
    items: [
      { name: "Garlic Bread", price: 120, desc: "Warm toasted herb-garlic bread" },
      { name: "Cheese Garlic Bread", price: 185, desc: "Topped with melted mozzarella" },
      { name: "Bruschetta", price: 185, desc: "Italian toasted bread with tomatoes, basil & olive oil" },
      { name: "Cheese Chilli Garlic Bread", price: 195, desc: "Spiced with fresh green chillies & cheese" },
      { name: "Supreme Cheese Chilli Garlic Bread", price: 225, desc: "Fully loaded bakery favorite" },
    ],
  },
  {
    section: "Main Course (North Indian)",
    items: [
      { name: "Jeera Aloo / Mix Veg", price: 110, desc: "Cumin-spiced potatoes or North Indian style fried mixed veg" },
      { name: "Veg Tufani / Veg Kolhapuri", price: 185, desc: "Tangy tomato gravy or spicy coconut-based Kolhapuri curry" },
      { name: "Veg Makhanwala", price: 215, desc: "Garden fresh vegetables simmered in creamy butter tomato gravy" },
      { name: "Veg Rajwadi", price: 225, desc: "Mixed veg in royal Rajwadi style with dry fruit" },
      { name: "Paneer Tufani / Kolhapuri / Rajwadi / Jalfrezi / Do Pyaza", price: 245, desc: "Signature Indian cottage cheese curries" },
      { name: "Dum Paneer Kalimirch", price: 275, desc: "Paneer flavored with black peppercorns slow-cooked in earthen pot" },
      { name: "Stuffed Grilled Paneer Pasanda / Paneer Bhurji", price: 310, desc: "Rich mild yellow gravy or homestyle spiced grated paneer" },
    ],
  },
  {
    section: "Kathiyawadi & Lunch Thalis",
    items: [
      { name: "Lasanya Bataka / Sev Tameta", price: 110, desc: "Traditional garlic potatoes or classic tomato sev curry" },
      { name: "Dahi Tikhari / Lili Dungri Sev Tameta / Lasaniya Desi Dungri", price: 120, desc: "Authentic spiced Kathiyawadi home-style dishes" },
      { name: "Surti Undhiyu / Ringan Bhartu / Bharela Ringan / Rajwadi Dhokri", price: 140, desc: "Heritage Surat & Kathiyawadi specialties" },
      { name: "Kaju Gathiya / Kaju Methi", price: 180, desc: "Rich cashew & traditional Kathiyawadi pairings" },
      { name: "Gujarati Thali (Only Lunch)", price: 140, desc: "2 Kathiyawadi sabji, 4 tawa roti, dal, bhat, papad, chaas & salad" },
      { name: "Punjabi Thali (Only Lunch)", price: 175, desc: "Paneer sabji, veg sabji, dal, rice, 3 roti, papad, chaas, raita & gulab jamun" },
    ],
  },
  {
    section: "Dal, Rice, Biryani & Breads",
    items: [
      { name: "Gujarati Kadhi (₹70) / Gujarati Dal (₹80) / Kadhi-Khichdi", price: 100, desc: "Classic Gujarati comfort staples" },
      { name: "Masala Khichdi (₹145) / Lasooni Palak Dal (₹165) / Dal Palak Khichdi", price: 170, desc: "Wholesome slow-tempered lentils & rice" },
      { name: "Veg Pulao (₹210) / Veg Hyderabadi or Subz Dum Biryani", price: 220, desc: "Aromatic dum-cooked basmati rice" },
      { name: "Paneer Tikka Biryani", price: 265, desc: "Char-grilled paneer cooked in fragrant saffron basmati rice" },
      { name: "Tawa Roti (₹15) / Butter Tawa or Tandoori Roti (₹20) / Ghee Bajri Rotlo", price: 35, desc: "Freshly hand-patted rotis & rotlas" },
      { name: "Butter Kulcha (₹40) / Garlic Naan (₹90) / Cheese Garlic Naan", price: 125, desc: "Clay-oven tandoori breads brushed with butter" },
    ],
  },
  {
    section: "Desserts",
    items: [
      { name: "Churma Laddu", price: 45, desc: "Traditional ghee-roasted wheat sweet" },
      { name: "Gulab Jamun With Vanilla Ice Cream", price: 70, desc: "Warm syrup-soaked gulab jamun with vanilla scoop" },
      { name: "Shahi Tukra", price: 180, desc: "Crisp royal saffron-rabri bread pudding" },
      { name: "Sizzling Brownie", price: 250, desc: "Warm fudge brownie served sizzling with ice cream" },
    ],
  },
];
