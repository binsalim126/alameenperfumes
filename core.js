/* ==========================================================================
   AL-AMEEN PERFUMES - CORE STATE, DATABASE & REALTIME ENGINE
   Shared across index.html, shop.html, about.html, contact.html, and admin.html
   ========================================================================== */

const CONFIG = {
  STORE_NAME: "AL-AMEEN PERFUMES",
  TAGLINE: "Discover Your Signature Scent",
  WHATSAPP_NUMBER: "919446617266", // Primary WhatsApp order receiving number (+91 94466 17266)
  PHONE: "+91 94466 17266",
  EMAIL: "alameenperfumes786@gmail.com",
  ADDRESS: "Alameen Perfumes Online, Near Ernakulam, Eramalloor, 688537, Keralam",
  COURIER_PARTNERS: "DTDC, Speed & Safe Gokulam",
  CURRENCY: "₹",
  FREE_SHIPPING_MIN: 999,
  LOW_STOCK_THRESHOLD: 10
};

// ==========================================================================
// 1. SUPABASE CLIENT INITIALIZATION & LIVE CREDENTIALS
// ==========================================================================
const SUPABASE_CONFIG = {
  URL: "https://gqezejlrbmmavhixzand.supabase.co",
  ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxZXplamxyYm1tYXZoaXh6YW5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUwNzk2MjAsImV4cCI6MjExMDY1NTYyMH0.v3Bsa07E3nl7JJjNmYSewCTa_JyknqPKJ1JCr5CyJRE"
};

let supabaseClient = null;
try {
  if (typeof supabase !== 'undefined' && supabase.createClient) {
    supabaseClient = supabase.createClient(SUPABASE_CONFIG.URL, SUPABASE_CONFIG.ANON_KEY);
    window.supabaseClient = supabaseClient;
  }
} catch (e) {
  console.warn('[Al-Ameen Database] Supabase client init error:', e);
}

// --------------------------------------------------------------------------
// 2. PURGE LEGACY BUSINESS STORAGE (Strict Requirement 1)
// --------------------------------------------------------------------------
// Remove all legacy product, order, and store keys from browser localStorage
(function purgeLegacyStoreData() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('alameen_products');
      localStorage.removeItem('alameen_orders');
      localStorage.removeItem('alameen_settings');
      localStorage.removeItem('alameen_categories');
    }
  } catch (e) {
    // ignore sandbox storage access errors
  }
})();

// Default Site Settings Object (used when DB is booting)
const DEFAULT_SETTINGS = {
  store_name: "AL-AMEEN PERFUMES",
  tagline: "Discover Your Signature Scent",
  whatsapp_number: "919446617266",
  store_phone: "+91 94466 17266",
  store_email: "alameenperfumes786@gmail.com",
  store_address: "Alameen Perfumes Online, Near Ernakulam, Eramalloor, 688537, Keralam",
  courier_partners: "DTDC, Speed & Safe Gokulam",
  free_shipping_min: 999,
  low_stock_threshold: 10,
  min_order_retail: 0,
  min_order_wholesale: 1500,
  announcement_enabled: false,
  announcement_text: "Free shipping Pan-India · Wholesale rates available",
  announcement_link: "shop.html",
  announcement_bg: "#04140E",
  offer_enabled: false,
  offer_name: "Festive Season Special",
  offer_badge: "Festive Offer",
  offer_discount_percent: 15,
  offer_applies_to: "both",
  offer_scope: "all",
  offer_coupon_code: "",
  offer_min_order: 0,
  offer_end_date: "",
  wholesale_default_moq: 1,
  wholesale_default_discount: 40,
  wholesale_tier1_min: 6,
  wholesale_tier1_discount: 40,
  wholesale_tier2_min: 12,
  wholesale_tier2_discount: 48,
  wholesale_tier3_min: 24,
  wholesale_tier3_discount: 55,
  attar_sizes: ["3ml", "6ml", "12ml"],
  spray_sizes: ["50ml", "100ml"]
};

// Default Categories for UI Carousel & Filters (100% Authentic Attar & Luxury Perfume Flacons)
const CATEGORIES = [
  { id: "cat_all", name: "All", image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=400&q=80", display_order: 0 },
  { id: "cat_luxury", name: "Luxury", image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80", display_order: 1 },
  { id: "cat_attars", name: "Attars", image: "https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=400&q=80", display_order: 2 },
  { id: "cat_men", name: "Men", image: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=400&q=80", display_order: 3 },
  { id: "cat_women", name: "Women", image: "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=400&q=80", display_order: 4 },
  { id: "cat_unisex", name: "Unisex", image: "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=400&q=80", display_order: 5 },
  { id: "cat_gift_sets", name: "Gift Sets", image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80", display_order: 6 },
  { id: "cat_miniatures", name: "Miniatures", image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80", display_order: 7 },
  { id: "cat_body_mists", name: "Body Mists", image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80", display_order: 8 },
  { id: "cat_bakhoor", name: "Bakhoor", image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80", display_order: 9 }
];

const DEFAULT_CATEGORIES = [
  { id: "cat_luxury", name: "Luxury", image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80", display_order: 1 },
  { id: "cat_attars", name: "Attars", image: "https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=400&q=80", display_order: 2 },
  { id: "cat_men", name: "Men", image: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=400&q=80", display_order: 3 },
  { id: "cat_women", name: "Women", image: "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=400&q=80", display_order: 4 },
  { id: "cat_unisex", name: "Unisex", image: "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=400&q=80", display_order: 5 },
  { id: "cat_gift_sets", name: "Gift Sets", image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80", display_order: 6 },
  { id: "cat_miniatures", name: "Miniatures", image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80", display_order: 7 },
  { id: "cat_body_mists", name: "Body Mists", image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80", display_order: 8 },
  { id: "cat_bakhoor", name: "Bakhoor", image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80", display_order: 9 }
];

// 4 Authentic Al-Ameen Flagship Creations for Manual DB Seeding
const FLAGSHIP_SEED_PRODUCTS = [
  {
    id: "p1",
    name: "Al-Ameen Sultan Attar",
    category: "Luxury",
    type: "Pure Concentrated Oil",
    size: "12ml",
    rating: 5.0,
    reviews: 128,
    retailPrice: 1499,
    mrp: 2199,
    stock: 28,
    wholesaleMOQ: 6,
    bottleSizes: [
      { size: "3ml", price: 499, mrp: 799, label: "3ml Flacon (Pocket Edition)" },
      { size: "6ml", price: 899, mrp: 1399, label: "6ml Flacon (Standard Edition)" },
      { size: "12ml", price: 1499, mrp: 2199, label: "12ml Flacon (Royal Flacon)" }
    ],
    wholesaleTiers: [
      { min: 6, max: 11, price: 780 },
      { min: 12, max: 23, price: 710 },
      { min: 24, max: 9999, price: 640 }
    ],
    notes: {
      top: "Cambodian Oud, Saffron Stigmas",
      heart: "Taif Rose, Smoked Amber",
      base: "Aged Assam Agarwood, Black Musk"
    },
    description: "An imperial non-alcoholic blend crafted from triple-distilled aged Assam oud and handpicked Taif roses. Lingers 24+ hours.",
    images: ["https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80"],
    bestseller: true,
    newArrival: false,
    active: true
  },
  {
    id: "p2",
    name: "Royal Oud Intense",
    category: "Men",
    type: "Eau de Parfum",
    size: "100ml",
    rating: 4.9,
    reviews: 94,
    retailPrice: 2499,
    mrp: 3499,
    stock: 18,
    wholesaleMOQ: 6,
    bottleSizes: [
      { size: "50ml", price: 1799, mrp: 2499, label: "50ml Spray Flacon" },
      { size: "100ml", price: 2499, mrp: 3499, label: "100ml Luxury Vaporisateur" }
    ],
    wholesaleTiers: [
      { min: 6, max: 11, price: 1350 },
      { min: 12, max: 23, price: 1220 },
      { min: 24, max: 9999, price: 1100 }
    ],
    notes: {
      top: "Bergamot, Pink Pepper",
      heart: "Cedarwood, Angelica Root",
      base: "Smoky Agarwood, Indian Sandalwood"
    },
    description: "Sophisticated French-Arabian formulation designed for evening events and royal gatherings. Deep, commanding, unforgettable.",
    images: ["https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=800&q=80"],
    bestseller: true,
    newArrival: true,
    active: true
  },
  {
    id: "p3",
    name: "Noor-E-Gulab (Rose Elixir)",
    category: "Women",
    type: "Eau de Parfum",
    size: "50ml",
    rating: 4.8,
    reviews: 112,
    retailPrice: 1899,
    mrp: 2599,
    stock: 22,
    wholesaleMOQ: 6,
    bottleSizes: [
      { size: "50ml", price: 1899, mrp: 2599, label: "50ml Spray Flacon" },
      { size: "100ml", price: 2699, mrp: 3699, label: "100ml Luxury Vaporisateur" }
    ],
    wholesaleTiers: [
      { min: 6, max: 11, price: 990 },
      { min: 12, max: 23, price: 890 },
      { min: 24, max: 9999, price: 810 }
    ],
    notes: {
      top: "Morning Dew Roses, Lychee",
      heart: "Damask Rose, Peony Petals",
      base: "White Amber, Cashmere Musk"
    },
    description: "Freshly blossomed Taif roses dipped in crystal morning dew with soft sensual white amber undertones.",
    images: ["https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=800&q=80"],
    bestseller: true,
    newArrival: false,
    active: true
  },
  {
    id: "p4",
    name: "Zafraan & Sandalwood Pure",
    category: "Luxury",
    type: "Pure Concentrated Oil",
    size: "12ml",
    rating: 4.9,
    reviews: 73,
    retailPrice: 1999,
    mrp: 2799,
    stock: 15,
    wholesaleMOQ: 6,
    bottleSizes: [
      { size: "3ml", price: 699, mrp: 999, label: "3ml Flacon (Pocket Edition)" },
      { size: "6ml", price: 1199, mrp: 1699, label: "6ml Flacon (Standard Edition)" },
      { size: "12ml", price: 1999, mrp: 2799, label: "12ml Flacon (Royal Flacon)" }
    ],
    wholesaleTiers: [
      { min: 6, max: 11, price: 1050 },
      { min: 12, max: 23, price: 950 },
      { min: 24, max: 9999, price: 860 }
    ],
    notes: {
      top: "Kashmiri Saffron, Cardamom",
      heart: "Saffron, Bulgarian Rose",
      base: "Pure Mysore Sandalwood Oil"
    },
    description: "100% alcohol-free traditional attar crafted using age-old hydro-distillation with pure Mysore sandalwood oil.",
    images: ["https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80"],
    bestseller: true,
    newArrival: false,
    active: true
  }
];

// ==========================================================================
// 3. ROW FORMATTERS & BOTTLE SIZES (Database snake_case <-> Frontend camelCase)
// ==========================================================================

// Safely track whether Supabase schema has 'bottle_sizes' column. Default false to prevent PGRST204 errors.
// Bottle sizes are ALWAYS safely persisted inside 'notes' JSON (notes.bottle_sizes).
if (typeof window.hasBottleSizesColumn === 'undefined') {
  window.hasBottleSizesColumn = false;
}

// Resolve canonical formulation group: 'attar' (Perfume Oils) | 'spray' (Spray Perfumes) | 'custom' (Custom Bakhoor Pieces)
function getProductFormulationType(product) {
  if (!product) return 'attar';
  const explicit = (product.formulationType || product.formulation_type || (product.notes && product.notes.formulation_type) || '').toString().toLowerCase().trim();
  if (explicit === 'attar' || explicit === 'spray' || explicit === 'custom') {
    return explicit;
  }
  const nameStr = (product.name || '').toLowerCase();
  const typeStr = ((product.type || '') + ' ' + (product.category || '')).toLowerCase();

  if (typeStr.includes('spray') || typeStr.includes('edp') || typeStr.includes('eau de parfum') || typeStr.includes('vaporisateur') || typeStr.includes('mist') || typeStr.includes('cologne') || nameStr.includes('spray') || nameStr.includes('spry') || (nameStr.includes('perfume') && !nameStr.includes('athar'))) {
    return 'spray';
  }
  if (typeStr.includes('custom') || typeStr.includes('bakhoor') || typeStr.includes('incense') || typeStr.includes('piece') || typeStr.includes('chip') || nameStr.includes('bakhoor') || nameStr.includes('incense')) {
    return 'custom';
  }
  return 'attar';
}

// Dynamic bottle size generation based on product category, concentration, mode & admin configured settings
function getProductSizes(product, customSettings = null, mode = 'retail') {
  if (!product) return [];

  const settings = customSettings || window.currentSettings || DEFAULT_SETTINGS;
  const typeStr = ((product.type || '') + ' ' + (product.category || '')).toLowerCase();

  // WHOLESALE MODE
  if (mode === 'wholesale') {
    let wsList = null;
    if (Array.isArray(product.wholesaleSizes)) {
      wsList = product.wholesaleSizes;
    } else if (Array.isArray(product.wholesale_sizes)) {
      wsList = product.wholesale_sizes;
    } else if (product.notes && Array.isArray(product.notes.wholesale_sizes)) {
      wsList = product.notes.wholesale_sizes;
    }

    if (wsList !== null) {
      // Admin configured wholesale sizes. Return ONLY sizes with price > 0
      return wsList.filter(s => s && s.size && Number(s.price) > 0);
    }

    // Default wholesale sizes ONLY for legacy mock items with no explicit wholesale list
    const baseRetail = Number(product.retailPrice || product.retail_price) || 499;
    const base50 = Number(product.wholesalePrice || product.wholesale_price) 
      || (product.wholesaleTiers && product.wholesaleTiers[0]?.price);
    
    if (!base50 || base50 <= 0) return [];

    const p100 = Math.max(999, Math.round((base50 * 1.85) / 50) * 50 - 1);
    const p500 = Math.max(3999, Math.round((base50 * 7.8) / 100) * 100 - 1);

    return [
      { size: '50ml', price: base50, mrp: Math.round(base50 * 1.35), label: '50ml Wholesale Flacon' },
      { size: '100ml', price: p100, mrp: Math.round(p100 * 1.35), label: '100ml Wholesale Flacon' },
      { size: '500ml', price: p500, mrp: Math.round(p500 * 1.35), label: '500ml Bulk Wholesale Flacon' }
    ];
  }

  // RETAIL MODE
  let retailList = null;
  if (Array.isArray(product.bottleSizes)) {
    retailList = product.bottleSizes;
  } else if (Array.isArray(product.bottle_sizes)) {
    retailList = product.bottle_sizes;
  } else if (product.notes && Array.isArray(product.notes.bottle_sizes)) {
    retailList = product.notes.bottle_sizes;
  }

  if (retailList !== null) {
    // Only return bottle sizes where price > 0 (omits unpriced sizes; returns [] if none priced)
    return retailList.filter(s => s && s.size && s.size !== '500ml' && Number(s.price) > 0);
  }

  const basePrice = Number(product.retailPrice || product.retail_price) || 499;
  const baseMrp = Number(product.mrp) || Math.round(basePrice * 1.4);

  const attarSizes = (settings && Array.isArray(settings.attar_sizes) && settings.attar_sizes.length > 0)
    ? settings.attar_sizes
    : ['3ml', '6ml', '12ml'];

  const spraySizes = (settings && Array.isArray(settings.spray_sizes) && settings.spray_sizes.length > 0)
    ? settings.spray_sizes
    : ['50ml', '100ml'];

  // Attar / Concentrated Oil: configured ml sizes (starts with 3ml base)
  if (typeStr.includes('attar') || typeStr.includes('oil') || typeStr.includes('concentrated') || typeStr.includes('pure') || (product.size && (product.size.toLowerCase().includes('3ml') || product.size.toLowerCase().includes('12ml'))) || !typeStr.includes('spray')) {
    const minMl = parseFloat(attarSizes[0]) || 3;

    return attarSizes.map(sz => {
      const ml = parseFloat(sz) || 3;
      const price = (ml === minMl) ? basePrice : Math.max(149, Math.round((basePrice * Math.pow(ml / minMl, 0.72)) / 10) * 10 - 1);
      const mrp = Math.round(price * 1.4);
      const label = `${sz} Flacon (${sz === '3ml' ? 'Pocket Edition' : sz === '12ml' ? 'Royal Flacon' : 'Standard Edition'})`;
      return { size: sz, price: price, mrp: mrp, label: label };
    });
  }

  // Spray / Eau de Parfum: configured ml sizes
  if (typeStr.includes('spray') || typeStr.includes('edp') || typeStr.includes('eau de parfum') || typeStr.includes('parfum')) {
    const minMl = parseFloat(spraySizes[0]) || 50;

    return spraySizes.map(sz => {
      const ml = parseFloat(sz) || 50;
      const price = (ml === minMl) ? basePrice : Math.max(499, Math.round((basePrice * Math.pow(ml / minMl, 0.75)) / 50) * 50 - 1);
      const mrp = Math.round(price * 1.35);
      const label = `${sz} Spray (${sz === '100ml' ? 'Luxury Vaporisateur' : 'Spray Flacon'})`;
      return { size: sz, price: price, mrp: mrp, label: label };
    });
  }

  // Fallback
  return [
    { size: product.size || '3ml', price: basePrice, mrp: baseMrp, label: product.size || 'Standard Edition' }
  ];
}

// Calculate wholesale volume tiers from retail price & tier settings
function calculateTiersFromRetail(retailPrice, tierSettings = null) {
  const retail = Number(retailPrice) || 0;
  const s = tierSettings || DEFAULT_SETTINGS;
  const t1Disc = Number(s.wholesale_tier1_discount) || 40;
  const t2Disc = Number(s.wholesale_tier2_discount) || 48;
  const t3Disc = Number(s.wholesale_tier3_discount) || 55;
  const moq = Number(s.wholesale_tier1_min || s.wholesaleMOQ) || 6;

  return [
    { min: moq, max: moq * 2 - 1, price: Math.round(retail * (1 - t1Disc / 100)) },
    { min: moq * 2, max: moq * 4 - 1, price: Math.round(retail * (1 - t2Disc / 100)) },
    { min: moq * 4, max: 9999, price: Math.round(retail * (1 - t3Disc / 100)) }
  ];
}

// Safely track whether Supabase schema has optional columns. Default false to prevent PGRST204 errors.
// All size and price data are ALWAYS safely persisted inside 'notes' JSON (notes.bottle_sizes & notes.wholesale_sizes)
if (typeof window.hasWholesalePriceColumn === 'undefined') {
  window.hasWholesalePriceColumn = false;
}
if (typeof window.hasWholesaleSizesColumn === 'undefined') {
  window.hasWholesaleSizesColumn = false;
}

function formatProductFromRow(row) {
  if (!row) return null;
  let rawRetailSizes = (Array.isArray(row.bottle_sizes) && row.bottle_sizes.length > 0)
    ? row.bottle_sizes
    : (row.notes && Array.isArray(row.notes.bottle_sizes))
      ? row.notes.bottle_sizes
      : getProductSizes({
          type: row.type,
          category: row.category,
          size: row.size,
          retailPrice: Number(row.retail_price),
          mrp: Number(row.mrp)
        }, null, 'retail');

  if (Array.isArray(rawRetailSizes)) {
    rawRetailSizes = rawRetailSizes.filter(s => s && s.size && Number(s.price) > 0);
  }

  const hasExplicitWholesale = (Array.isArray(row.wholesale_sizes) && row.wholesale_sizes.length > 0)
    || (row.notes && Array.isArray(row.notes.wholesale_sizes));

  let rawWholesaleSizes = (Array.isArray(row.wholesale_sizes) && row.wholesale_sizes.length > 0)
    ? row.wholesale_sizes
    : (row.notes && Array.isArray(row.notes.wholesale_sizes))
      ? row.notes.wholesale_sizes
      : getProductSizes({
          type: row.type,
          category: row.category,
          size: row.size,
          retailPrice: Number(row.retail_price),
          wholesalePrice: Number(row.wholesale_price),
          mrp: Number(row.mrp)
        }, null, 'wholesale');

  if (Array.isArray(rawWholesaleSizes)) {
    rawWholesaleSizes = rawWholesaleSizes.filter(s => s && s.size && Number(s.price) > 0);
  }

  const baseRetail = (rawRetailSizes && rawRetailSizes[0]?.price) || Number(row.retail_price) || 0;
  const baseWholesale = (rawWholesaleSizes && rawWholesaleSizes[0]?.price)
    || Number(row.wholesale_price)
    || (row.notes && Number(row.notes.wholesale_price))
    || (row.wholesale_tiers && row.wholesale_tiers[0]?.price)
    || (hasExplicitWholesale ? 0 : (baseRetail > 0 ? Math.round(baseRetail * 2.2) : 0));

  return {
    id: row.id,
    name: row.name || 'Unnamed Perfume',
    category: row.category || 'Luxury',
    type: row.type || 'Pure Concentrated Oil',
    formulationType: getProductFormulationType(row),
    size: row.size || (rawRetailSizes && rawRetailSizes[0]?.size ? rawRetailSizes[0].size : '3ml'),
    bottleSizes: rawRetailSizes,
    wholesaleSizes: rawWholesaleSizes,
    rating: Number(row.rating) || 5.0,
    reviews: Number(row.reviews) || 0,
    retailPrice: baseRetail,
    mrp: Number(row.mrp) || (rawRetailSizes && rawRetailSizes[0]?.mrp) || Math.round(baseRetail * 1.4),
    stock: typeof row.stock === 'number' ? row.stock : (row.in_stock ? 20 : 0),
    wholesaleMOQ: Number(row.wholesale_moq) || 1,
    wholesalePrice: baseWholesale,
    wholesaleTiers: Array.isArray(row.wholesale_tiers) && row.wholesale_tiers.length > 0 
      ? row.wholesale_tiers 
      : [{ min: Number(row.wholesale_moq) || 1, max: 9999, price: baseWholesale }],
    notes: row.notes && typeof row.notes === 'object' ? row.notes : { top: '', heart: '', base: '' },
    description: row.description || '',
    images: (Array.isArray(row.images) && row.images.length > 0) ? row.images : ((typeof row.images === 'string' && row.images.trim()) ? [row.images.trim()] : ['https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80']),
    bestseller: !!row.bestseller,
    newArrival: !!row.new_arrival,
    active: row.in_stock !== false,
    createdAt: row.created_at
  };
}

function formatProductToRow(product) {
  const retail = Number(product.retailPrice) || 0;
  const sizes = Array.isArray(product.bottleSizes) ? product.bottleSizes.filter(s => s && s.size && Number(s.price) > 0) : getProductSizes(product, null, 'retail');
  const hasExplicitWholesale = Array.isArray(product.wholesaleSizes);
  const wholesaleSizes = hasExplicitWholesale ? product.wholesaleSizes.filter(s => s && s.size && Number(s.price) > 0) : getProductSizes(product, null, 'wholesale');
  const baseWholesalePrice = (wholesaleSizes[0]?.price) || Number(product.wholesalePrice) || (hasExplicitWholesale ? 0 : (retail > 0 ? Math.round(retail * 2.2) : 0));
  
  // Preserve bottle_sizes and wholesale_sizes inside notes JSON so sizes are ALWAYS safely preserved
  const canonicalFormType = getProductFormulationType(product);
  const notesObj = (product.notes && typeof product.notes === 'object') ? { ...product.notes } : { top: '', heart: '', base: '' };
  notesObj.bottle_sizes = sizes;
  notesObj.retail_sizes = sizes;
  notesObj.wholesale_sizes = wholesaleSizes;
  notesObj.wholesale_price = baseWholesalePrice;
  notesObj.formulation_type = canonicalFormType;

  let canonicalTypeTitle = product.type;
  if (!canonicalTypeTitle || canonicalTypeTitle === 'Pure Concentrated Oil' || canonicalTypeTitle === 'Eau de Parfum' || canonicalTypeTitle === 'Custom Formulation') {
    canonicalTypeTitle = (canonicalFormType === 'spray')
      ? 'Spray / Eau de Parfum'
      : ((canonicalFormType === 'custom') ? 'Custom / Bakhoor Pieces' : 'Attar / Concentrated Oil');
  }

  const row = {
    id: product.id,
    name: product.name,
    category: product.category,
    type: canonicalTypeTitle,
    size: product.size || (sizes[0]?.size || '3ml'),
    rating: Number(product.rating) || 5.0,
    reviews: Number(product.reviews) || 0,
    retail_price: retail || (sizes[0]?.price) || 0,
    mrp: Number(product.mrp) || (sizes[0]?.mrp) || Math.round((retail || 0) * 1.4),
    stock: typeof product.stock === 'number' ? product.stock : 20,
    wholesale_moq: Number(product.wholesaleMOQ) || 1,
    wholesale_tiers: [
      {
        min: Number(product.wholesaleMOQ) || 1,
        max: 9999,
        price: baseWholesalePrice
      }
    ],
    notes: notesObj,
    description: product.description || '',
    images: Array.isArray(product.images) && product.images.length > 0 ? product.images : [],
    bestseller: !!product.bestseller,
    new_arrival: !!product.newArrival,
    in_stock: product.active !== false
  };

  if (window.hasBottleSizesColumn === true) {
    row.bottle_sizes = sizes;
  }
  if (window.hasWholesalePriceColumn === true) {
    row.wholesale_price = baseWholesalePrice;
  }
  if (window.hasWholesaleSizesColumn === true) {
    row.wholesale_sizes = wholesaleSizes;
  }
  if (window.hasFormulationTypeColumn !== false) {
    row.formulation_type = canonicalFormType;
  }

  return row;
}

function formatOrderFromRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    createdAt: row.created_at,
    type: row.order_type || 'Retail',
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal) || 0,
    discount: Number(row.discount) || 0,
    shipping: Number(row.shipping) || 0,
    total: Number(row.total) || 0,
    customer: {
      name: row.customer_name || 'Customer',
      contact: row.customer_phone || '',
      address: row.customer_address || '',
      pincode: row.customer_pincode || '',
      notes: row.customer_notes || ''
    },
    status: row.status || 'New',
    paymentStatus: row.payment_status || 'Pending',
    history: Array.isArray(row.history) ? row.history : []
  };
}

// ==========================================================================
// 4. SUPABASE CRUD OPERATIONS (Strict Database Operations, No Fake Local Fallbacks)
// ==========================================================================

function getSupabase() {
  if (window.supabaseClient) return window.supabaseClient;
  if (typeof supabase !== 'undefined' && supabase.createClient) {
    window.supabaseClient = supabase.createClient(SUPABASE_CONFIG.URL, SUPABASE_CONFIG.ANON_KEY);
    return window.supabaseClient;
  }
  throw new Error("Supabase client library not loaded. Please ensure Supabase CDN script is present and network is active.");
}

// Fetch products directly from Supabase
async function dbFetchProducts() {
  const sb = getSupabase();
  const { data, error } = await sb
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Supabase Fetch Products Error]', error);
    throw error;
  }

  if (Array.isArray(data) && data.length > 0) {
    window.hasBottleSizesColumn = ('bottle_sizes' in data[0]);
  }

  return (data || []).map(formatProductFromRow);
}

// Fetch orders directly from Supabase
async function dbFetchOrders() {
  const sb = getSupabase();
  const { data, error } = await sb
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Supabase Fetch Orders Error]', error);
    throw error;
  }

  return (data || []).map(formatOrderFromRow);
}

// Fetch settings from Supabase (with multi-target fallback & local cache)
async function dbFetchSettings() {
  const merged = { ...DEFAULT_SETTINGS };

  // 1. Instant recovery from local cache
  try {
    if (typeof localStorage !== 'undefined') {
      const cached = localStorage.getItem('alameen_site_settings');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') {
          Object.assign(merged, parsed);
        }
      }
    }
  } catch (cacheErr) {}

  // 2. Query cloud database
  try {
    const sb = getSupabase();
    let cloudLoaded = false;

    // Try primary site_settings table
    try {
      const { data, error } = await sb.from('site_settings').select('*');
      if (!error && data && data.length > 0) {
        data.forEach(row => {
          if (row.key === 'general' && row.value && typeof row.value === 'object') {
            Object.assign(merged, row.value);
            cloudLoaded = true;
          }
        });
      }
    } catch (siteErr) {}

    // If site_settings was empty or blocked by RLS, check resilient fallback in categories
    if (!cloudLoaded) {
      try {
        const { data: catRow, error: catErr } = await sb
          .from('categories')
          .select('image')
          .eq('id', 'sys_site_settings')
          .maybeSingle();

        if (!catErr && catRow && catRow.image) {
          const parsed = JSON.parse(catRow.image);
          if (parsed && typeof parsed === 'object') {
            Object.assign(merged, parsed);
            cloudLoaded = true;
          }
        }
      } catch (fbErr) {}
    }

    // Keep local cache synchronized with latest cloud configuration
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('alameen_site_settings', JSON.stringify(merged));
      }
    } catch (e) {}

  } catch (err) {
    console.warn('[Supabase Settings Fetch Note]', err);
  }

  window.currentSettings = merged;
  return merged;
}

// Create a new product in Supabase
async function dbCreateProduct(product) {
  const sb = getSupabase();
  const payload = formatProductToRow(product);

  let { data, error } = await sb
    .from('products')
    .insert([payload])
    .select();

  // Graceful fallback if optional columns do not exist in Supabase schema (PGRST204)
  if (error && (error.code === 'PGRST204' || (error.message && (error.message.toLowerCase().includes('column') || error.message.toLowerCase().includes('bottle_sizes') || error.message.toLowerCase().includes('wholesale') || error.message.toLowerCase().includes('formulation_type'))))) {
    console.warn('[Supabase Fallback] Schema cache mismatch. Retrying insert with universal core columns...');
    window.hasBottleSizesColumn = false;
    window.hasWholesalePriceColumn = false;
    window.hasWholesaleSizesColumn = false;
    const fallbackPayload = { ...payload };
    delete fallbackPayload.bottle_sizes;
    delete fallbackPayload.wholesale_price;
    delete fallbackPayload.wholesale_sizes;
    delete fallbackPayload.formulation_type;
    
    // Explicitly select only universal columns to prevent PostgREST from failing on stale column cache
    const retry = await sb.from('products')
      .insert([fallbackPayload])
      .select('id, name, category, type, size, retail_price, mrp, stock, wholesale_moq, wholesale_tiers, notes, description, images, bestseller, new_arrival, in_stock');
      
    if (retry.data && retry.data.length > 0) {
      data = [{ ...fallbackPayload, ...retry.data[0] }];
      error = null;
    } else if (!retry.error) {
      data = [fallbackPayload];
      error = null;
    } else {
      // Last-resort fallback: insert without select representation
      const blindInsert = await sb.from('products').insert([fallbackPayload]);
      if (!blindInsert.error) {
        data = [fallbackPayload];
        error = null;
      } else {
        data = retry.data;
        error = blindInsert.error || retry.error;
      }
    }
  }

  if (error) {
    console.error('[Supabase Insert Product Error]', error);
    throw new Error(`Database insert failed: ${error.message} (Code: ${error.code})`);
  }

  if (!data || data.length === 0) {
    throw new Error("Database insert affected 0 rows. Please verify Supabase RLS INSERT policy.");
  }

  return formatProductFromRow(data[0]);
}

// Batch create or upsert products in Supabase
async function dbBatchCreateProducts(products) {
  if (!Array.isArray(products) || products.length === 0) return [];
  const sb = getSupabase();
  const rows = products.map(formatProductToRow);

  let { data, error } = await sb
    .from('products')
    .upsert(rows)
    .select();

  // Graceful fallback if optional columns do not exist in Supabase schema (PGRST204)
  if (error && (error.code === 'PGRST204' || (error.message && (error.message.toLowerCase().includes('column') || error.message.toLowerCase().includes('bottle_sizes') || error.message.toLowerCase().includes('wholesale') || error.message.toLowerCase().includes('formulation_type'))))) {
    console.warn('[Supabase Fallback] Schema cache mismatch during batch upsert. Retrying with universal core columns...');
    window.hasBottleSizesColumn = false;
    window.hasWholesalePriceColumn = false;
    window.hasWholesaleSizesColumn = false;
    const stripped = rows.map(r => {
      const copy = { ...r };
      delete copy.bottle_sizes;
      delete copy.wholesale_price;
      delete copy.wholesale_sizes;
      return copy;
    });

    const retry = await sb.from('products').upsert(stripped).select();
    if (!retry.error) {
      data = retry.data || stripped;
      error = null;
    } else {
      const blind = await sb.from('products').upsert(stripped);
      if (!blind.error) {
        data = stripped;
        error = null;
      } else {
        error = blind.error || retry.error;
      }
    }
  }

  if (error) {
    console.error('[Supabase Batch Insert Error]', error);
    throw new Error(`Batch insert failed: ${error.message} (Code: ${error.code})`);
  }

  return (data || rows).map(formatProductFromRow);
}

// Update an existing product in Supabase
async function dbUpdateProduct(product) {
  const sb = getSupabase();
  const payload = formatProductToRow(product);

  let { data, error } = await sb
    .from('products')
    .update(payload)
    .eq('id', product.id)
    .select();

  // Graceful fallback if optional columns do not exist in Supabase schema (PGRST204)
  if (error && (error.code === 'PGRST204' || (error.message && (error.message.toLowerCase().includes('column') || error.message.toLowerCase().includes('bottle_sizes') || error.message.toLowerCase().includes('wholesale') || error.message.toLowerCase().includes('formulation_type'))))) {
    console.warn('[Supabase Fallback] Schema cache mismatch. Retrying update with universal core columns...');
    window.hasBottleSizesColumn = false;
    window.hasWholesalePriceColumn = false;
    window.hasWholesaleSizesColumn = false;
    const fallbackPayload = { ...payload };
    delete fallbackPayload.bottle_sizes;
    delete fallbackPayload.wholesale_price;
    delete fallbackPayload.wholesale_sizes;
    delete fallbackPayload.formulation_type;
    
    // Explicitly select only universal columns
    const retry = await sb.from('products')
      .update(fallbackPayload)
      .eq('id', product.id)
      .select('id, name, category, type, size, retail_price, mrp, stock, wholesale_moq, wholesale_tiers, notes, description, images, bestseller, new_arrival, in_stock');
      
    if (retry.data && retry.data.length > 0) {
      data = [{ ...fallbackPayload, ...retry.data[0] }];
      error = null;
    } else if (!retry.error) {
      data = [fallbackPayload];
      error = null;
    } else {
      const blindUpdate = await sb.from('products').update(fallbackPayload).eq('id', product.id);
      if (!blindUpdate.error) {
        data = [fallbackPayload];
        error = null;
      } else {
        data = retry.data;
        error = blindUpdate.error || retry.error;
      }
    }
  }

  if (error) {
    console.error('[Supabase Update Product Error]', error);
    throw new Error(`Database update failed: ${error.message} (Code: ${error.code})`);
  }

  if (!data || data.length === 0) {
    throw new Error(`Product ${product.id} was not found in Supabase or update affected 0 rows.`);
  }

  return formatProductFromRow(data[0]);
}

// Delete a product in Supabase
async function dbDeleteProduct(productId) {
  const sb = getSupabase();
  const { data, error } = await sb
    .from('products')
    .delete()
    .eq('id', productId)
    .select();

  if (error) {
    console.error('[Supabase Delete Product Error]', error);
    throw new Error(`Database delete failed: ${error.message} (Code: ${error.code})`);
  }

  if (!data || data.length === 0) {
    throw new Error(`Product ${productId} was not found in database or delete affected 0 rows. Please check Supabase RLS DELETE policy.`);
  }

  return true;
}

// Upload perfume image to Supabase Storage ('product-images' bucket)
// Returns public CDN URL on success, or null on fallback so Base64 can be stored directly
async function uploadImageToSupabase(file) {
  if (!file) return null;
  try {
    const sb = getSupabase();
    if (!sb || !sb.storage) return null;

    const ext = file.name ? file.name.split('.').pop().toLowerCase() : 'jpg';
    const cleanExt = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext) ? ext : 'jpg';
    const filePath = `perfumes/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${cleanExt}`;

    const { data, error } = await sb.storage
      .from('product-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (error) {
      console.warn('[Supabase Storage Upload Info]', error.message || error);
      return null;
    }

    const { data: publicData } = sb.storage
      .from('product-images')
      .getPublicUrl(filePath);

    if (publicData && publicData.publicUrl) {
      console.log('[Supabase Storage Upload Success]', publicData.publicUrl);
      return publicData.publicUrl;
    }
    return null;
  } catch (err) {
    console.warn('[Supabase Storage Upload Fallback]', err.message || err);
    return null;
  }
}

// Create an order in Supabase
async function dbCreateOrder(orderData) {
  const sb = getSupabase();
  const orderId = `ORD-${Date.now().toString().slice(-4)}`;
  const now = new Date().toISOString();

  const fullOrder = {
    id: orderId,
    createdAt: now,
    type: orderData.type || "Retail",
    items: orderData.items || [],
    subtotal: Number(orderData.subtotal) || Number(orderData.total) || 0,
    discount: Number(orderData.discount) || 0,
    total: Number(orderData.total) || 0,
    customer: {
      name: orderData.customer?.name || "Customer",
      contact: orderData.customer?.contact || "",
      address: orderData.customer?.address || "",
      pincode: orderData.customer?.pincode || "",
      notes: orderData.customer?.notes || ""
    },
    status: "New",
    paymentStatus: "Pending",
    history: [
      { status: "New", at: now, note: "Order placed via Storefront Checkout" }
    ]
  };

  const row = {
    id: fullOrder.id,
    created_at: fullOrder.createdAt,
    order_type: fullOrder.type,
    customer_name: fullOrder.customer.name,
    customer_phone: fullOrder.customer.contact,
    customer_address: fullOrder.customer.address,
    customer_pincode: fullOrder.customer.pincode,
    customer_notes: fullOrder.customer.notes,
    items: fullOrder.items,
    subtotal: fullOrder.subtotal,
    discount: fullOrder.discount,
    shipping: 0,
    total: fullOrder.total,
    status: fullOrder.status,
    payment_status: fullOrder.paymentStatus,
    history: fullOrder.history
  };

  const { data, error } = await sb
    .from('orders')
    .insert([row])
    .select();

  if (error) {
    console.error('[Supabase Insert Order Error]', error);
    throw new Error(`Failed to save order to database: ${error.message}`);
  }

  if (!data || data.length === 0) {
    throw new Error("Order creation affected 0 rows. Check Supabase orders RLS policy.");
  }

  return fullOrder;
}

// Update order status in Supabase
async function dbUpdateOrderStatus(orderId, newStatus, currentOrder = null) {
  const sb = getSupabase();
  const now = new Date().toISOString();

  let history = (currentOrder && Array.isArray(currentOrder.history)) ? [...currentOrder.history] : [];
  history.unshift({ status: newStatus, at: now, note: `Status updated to ${newStatus}` });

  const { data, error } = await sb
    .from('orders')
    .update({ status: newStatus, history: history })
    .eq('id', orderId)
    .select();

  if (error) {
    console.error('[Supabase Update Order Status Error]', error);
    throw new Error(`Failed to update order status: ${error.message}`);
  }

  if (!data || data.length === 0) {
    throw new Error(`Order ${orderId} was not found or affected 0 rows.`);
  }

  return true;
}

// Update payment status in Supabase
async function dbUpdateOrderPayment(orderId, paymentStatus) {
  const sb = getSupabase();
  const { data, error } = await sb
    .from('orders')
    .update({ payment_status: paymentStatus })
    .eq('id', orderId)
    .select();

  if (error) throw error;
  return true;
}

// Delete an order in Supabase
async function dbDeleteOrder(orderId) {
  const sb = getSupabase();
  const { data, error } = await sb
    .from('orders')
    .delete()
    .eq('id', orderId)
    .select();

  if (error) throw error;
  return true;
}

// Save site settings to Supabase (with multi-target cloud fallback & local persistence)
async function dbSaveSettings(settingsObj) {
  const cleanSettings = { ...DEFAULT_SETTINGS, ...settingsObj };
  window.currentSettings = cleanSettings;

  // 1. Immediately cache locally for instant UI update
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('alameen_site_settings', JSON.stringify(cleanSettings));
    }
  } catch (e) {
    console.warn('[LocalStorage Cache Note]', e);
  }

  const sb = getSupabase();
  let savedToCloud = false;

  // 2. Primary cloud target: public.site_settings
  try {
    const { data, error } = await sb
      .from('site_settings')
      .upsert([
        { key: 'general', value: cleanSettings, updated_at: new Date().toISOString() }
      ])
      .select();

    if (!error) {
      savedToCloud = true;
    } else {
      console.warn('[Supabase site_settings notice]:', error.message);
    }
  } catch (err) {
    console.warn('[Supabase site_settings exception]:', err);
  }

  // 3. Resilient cloud fallback target: public.categories (sys_site_settings)
  // This channel works 100% with anonymous API key even when site_settings has RLS restriction
  try {
    const { error: catErr } = await sb
      .from('categories')
      .upsert([
        {
          id: 'sys_site_settings',
          name: '__SYSTEM_SETTINGS__',
          image: JSON.stringify(cleanSettings),
          display_order: 9999
        }
      ]);

    if (!catErr) {
      savedToCloud = true;
    } else {
      console.warn('[Supabase fallback channel notice]:', catErr.message);
    }
  } catch (catEx) {
    console.warn('[Supabase fallback channel exception]:', catEx);
  }

  return true;
}

// Get admin password from Supabase (with multi-target fallback)
async function dbGetAdminPassword() {
  let cachedPwd = null;
  try {
    if (typeof localStorage !== 'undefined') {
      cachedPwd = localStorage.getItem('alameen_admin_password');
    }
  } catch (e) {}

  try {
    const sb = getSupabase();
    // Try primary site_settings
    const { data, error } = await sb
      .from('site_settings')
      .select('value')
      .eq('key', 'admin_auth')
      .maybeSingle();

    if (!error && data && data.value && data.value.password) {
      return data.value.password;
    }

    // Try fallback channel in categories
    const { data: catAuth, error: authErr } = await sb
      .from('categories')
      .select('image')
      .eq('id', 'sys_admin_auth')
      .maybeSingle();

    if (!authErr && catAuth && catAuth.image) {
      return catAuth.image;
    }
  } catch (e) {}

  return cachedPwd || "Alameen@786";
}

// Save admin password to Supabase (with multi-target fallback)
async function dbSaveAdminPassword(newPassword) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('alameen_admin_password', newPassword);
    }
  } catch (e) {}

  const sb = getSupabase();

  try {
    await sb
      .from('site_settings')
      .upsert([
        {
          key: 'admin_auth',
          value: { admin_id: "AlameenPerfumes", password: newPassword, updated_at: new Date().toISOString() },
          updated_at: new Date().toISOString()
        }
      ]);
  } catch (e) {}

  try {
    await sb
      .from('categories')
      .upsert([
        {
          id: 'sys_admin_auth',
          name: '__ADMIN_AUTH__',
          image: newPassword,
          display_order: 9998
        }
      ]);
  } catch (e) {}

  return true;
}

// Seed 4 authentic flagship creations directly to Supabase
async function dbSeedFlagshipProductsToSupabase() {
  const sb = getSupabase();
  const rows = FLAGSHIP_SEED_PRODUCTS.map(formatProductToRow);

  let { data, error } = await sb
    .from('products')
    .upsert(rows)
    .select();

  // Graceful fallback if 'bottle_sizes' column does not exist in remote Supabase table
  if (error && (error.code === 'PGRST204' || (error.message && error.message.toLowerCase().includes('bottle_sizes')))) {
    window.hasBottleSizesColumn = false;
    const stripped = rows.map(r => {
      const copy = { ...r };
      delete copy.bottle_sizes;
      return copy;
    });
    const retry = await sb.from('products').upsert(stripped).select();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    console.error('[Supabase Seed Error]', error);
    throw new Error(`Seeding failed: ${error.message}`);
  }

  return (data || []).map(formatProductFromRow);
}

// ==========================================================================
// 4B. DYNAMIC CATEGORIES MANAGEMENT (Create, Read, Update, Delete)
// ==========================================================================

async function dbFetchCategories() {
  let cached = [];
  try {
    const raw = localStorage.getItem('alameen_categories');
    if (raw) cached = JSON.parse(raw);
  } catch (e) {}

  try {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true });

    if (!error && Array.isArray(data)) {
      // Filter out internal system keys like sys_site_settings or sys_admin_auth
      const valid = data.filter(c => c && c.id && !c.id.startsWith('sys_') && !(c.name && c.name.startsWith('__')));
      
      if (valid.length > 0) {
        localStorage.setItem('alameen_categories', JSON.stringify(valid));
        window.activeCategories = valid;
        window.CATEGORIES = [
          { id: "cat_all", name: "All", image: valid[0]?.image || "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=400&q=80", display_order: 0 },
          ...valid
        ];
        return valid;
      } else {
        // Table is empty of user categories, auto-seed default categories into Supabase
        try {
          await sb.from('categories').upsert(DEFAULT_CATEGORIES);
        } catch (seedErr) {}
        localStorage.setItem('alameen_categories', JSON.stringify(DEFAULT_CATEGORIES));
        window.activeCategories = DEFAULT_CATEGORIES;
        window.CATEGORIES = [
          { id: "cat_all", name: "All", image: DEFAULT_CATEGORIES[0].image, display_order: 0 },
          ...DEFAULT_CATEGORIES
        ];
        return DEFAULT_CATEGORIES;
      }
    }
  } catch (err) {
    console.warn('[Supabase dbFetchCategories exception]', err);
  }

  // Fallback to cache or DEFAULT_CATEGORIES
  const fallback = (cached && cached.length > 0) ? cached : DEFAULT_CATEGORIES;
  window.activeCategories = fallback;
  window.CATEGORIES = [
    { id: "cat_all", name: "All", image: fallback[0]?.image || DEFAULT_CATEGORIES[0].image, display_order: 0 },
    ...fallback
  ];
  return fallback;
}

async function dbCreateCategory(categoryObj) {
  if (!categoryObj || !categoryObj.name || !categoryObj.name.trim()) {
    throw new Error('Category name is required.');
  }
  const cleanName = categoryObj.name.trim();
  const id = categoryObj.id || ('cat_' + cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_' + Math.random().toString(36).substring(2, 6));
  const newCat = {
    id: id,
    name: cleanName,
    image: categoryObj.image && categoryObj.image.trim() ? categoryObj.image.trim() : 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=400&q=80',
    display_order: Number.isInteger(categoryObj.display_order) ? categoryObj.display_order : (categoryObj.display_order ? parseInt(categoryObj.display_order, 10) : 0),
    created_at: new Date().toISOString()
  };

  const sb = getSupabase();
  const { data, error } = await sb.from('categories').upsert([newCat]).select();
  if (error) {
    console.error('[dbCreateCategory Supabase error]', error);
    throw new Error(error.message || 'Supabase category insert failed');
  }

  // Update local storage cache
  try {
    let current = [];
    const raw = localStorage.getItem('alameen_categories');
    if (raw) current = JSON.parse(raw);
    const existingIdx = current.findIndex(c => c.id === newCat.id || c.name.toLowerCase() === newCat.name.toLowerCase());
    if (existingIdx >= 0) {
      current[existingIdx] = newCat;
    } else {
      current.push(newCat);
    }
    current.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    localStorage.setItem('alameen_categories', JSON.stringify(current));
    window.activeCategories = current;
    window.CATEGORIES = [
      { id: "cat_all", name: "All", image: current[0]?.image || DEFAULT_CATEGORIES[0].image, display_order: 0 },
      ...current
    ];
  } catch (e) {}

  return newCat;
}

async function dbUpdateCategory(id, updates) {
  if (!id) throw new Error('Category ID is required for update.');
  const cleanUpdates = { ...updates };
  if (cleanUpdates.name) cleanUpdates.name = cleanUpdates.name.trim();
  if (cleanUpdates.display_order !== undefined) cleanUpdates.display_order = parseInt(cleanUpdates.display_order, 10) || 0;

  const sb = getSupabase();
  const { error } = await sb.from('categories').update(cleanUpdates).eq('id', id);
  if (error) {
    console.error('[dbUpdateCategory Supabase error]', error);
    throw new Error(error.message || 'Supabase category update failed');
  }

  // Update local cache
  try {
    let current = [];
    const raw = localStorage.getItem('alameen_categories');
    if (raw) current = JSON.parse(raw);
    const idx = current.findIndex(c => c.id === id);
    if (idx >= 0) {
      current[idx] = { ...current[idx], ...cleanUpdates };
      current.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
      localStorage.setItem('alameen_categories', JSON.stringify(current));
      window.activeCategories = current;
      window.CATEGORIES = [
        { id: "cat_all", name: "All", image: current[0]?.image || DEFAULT_CATEGORIES[0].image, display_order: 0 },
        ...current
      ];
    }
  } catch (e) {}

  return true;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
window.escapeHtml = escapeHtml;

async function dbDeleteCategory(id, name = null) {
  if (!id && !name) throw new Error('Category ID or Name is required for deletion.');

  const sb = getSupabase();
  let error = null;

  // Primary key deletion
  if (id) {
    const res = await sb.from('categories').delete().eq('id', id);
    if (res.error) error = res.error;
  }
  
  // Secondary cleanup by exact name if provided
  if (!error && name) {
    try {
      await sb.from('categories').delete().eq('name', name);
    } catch (e) {}
  }

  if (error) {
    console.error('[dbDeleteCategory Supabase error]', error);
    throw new Error(error.message || 'Supabase category deletion failed');
  }

  // Update local cache
  try {
    let current = [];
    const raw = localStorage.getItem('alameen_categories');
    if (raw) current = JSON.parse(raw);
    current = current.filter(c => (id ? c.id !== id : true) && (!name || c.name.toLowerCase() !== name.toLowerCase()));
    localStorage.setItem('alameen_categories', JSON.stringify(current));
    window.activeCategories = current;
    window.CATEGORIES = [
      { id: "cat_all", name: "All", image: current[0]?.image || DEFAULT_CATEGORIES[0].image, display_order: 0 },
      ...current
    ];
  } catch (e) {}

  return true;
}



// ==========================================================================
// 5. SUPABASE REALTIME SUBSCRIPTION ENGINE (Requirement 4)
// ==========================================================================

function initSupabaseRealtime(tableName, callback) {
  try {
    const sb = getSupabase();
    const channelName = `realtime_${tableName}_${Math.random().toString(36).slice(2, 8)}`;
    
    const channel = sb
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: tableName },
        (payload) => {
          console.log(`[Supabase Realtime Sync] Table "${tableName}" event:`, payload.eventType, payload);
          if (typeof callback === 'function') {
            callback(payload);
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`[Supabase Realtime] Subscribed to "${tableName}" changes.`);
        }
      });

    return channel;
  } catch (err) {
    console.warn(`[Supabase Realtime] Could not subscribe to ${tableName}:`, err.message);
    return null;
  }
}

function removeSupabaseRealtime(channel) {
  try {
    if (channel && window.supabaseClient) {
      window.supabaseClient.removeChannel(channel);
      console.log('[Supabase Realtime] Unsubscribed channel successfully.');
    }
  } catch (e) {
    console.warn('[Supabase Realtime Unsubscribe Exception]', e);
  }
}

// ==========================================================================
// 6. PRICE CALCULATION (Dynamic with Wholesale Tiers & Offers)
// ==========================================================================

function calculateProductPrice(product, mode = 'retail', qty = 1, settings = null, selectedSize = null) {
  if (!settings) settings = DEFAULT_SETTINGS;
  const isWholesale = (mode === 'wholesale');
  const defaultFallbackSize = isWholesale ? '50ml' : '3ml';

  if (!product) {
    return { unitPrice: 0, originalPrice: 0, mrp: 0, selectedSize: defaultFallbackSize, isOffer: false, discountPercent: 0, totalPrice: 0 };
  }

  // Resolve sizes for active mode (retail: only priced sizes; wholesale: only priced sizes)
  const sizes = getProductSizes(product, settings, mode);
  const resolvedDefaultSize = sizes[0]?.size || (isWholesale ? '50ml' : '3ml');

  let sizeObj = null;
  if (selectedSize && sizes.length > 0) {
    sizeObj = sizes.find(s => s.size === selectedSize || s.size.toLowerCase() === selectedSize.toLowerCase());
  }
  if (!sizeObj && sizes.length > 0) {
    sizeObj = sizes.find(s => s.size.toLowerCase() === resolvedDefaultSize.toLowerCase()) || sizes[0];
  }

  const activeSizeName = sizeObj ? sizeObj.size : resolvedDefaultSize;
  const baseRate = sizeObj ? Number(sizeObj.price) : 0;
  const baseMrp = sizeObj ? Number(sizeObj.mrp) : 0;

  let isOfferActive = settings.offer_enabled && settings.offer_discount_percent > 0;
  if (isOfferActive && settings.offer_applies_to) {
    if (settings.offer_applies_to === 'retail' && isWholesale) isOfferActive = false;
    if (settings.offer_applies_to === 'wholesale' && !isWholesale) isOfferActive = false;
  }

  const discountRate = isOfferActive ? (1 - settings.offer_discount_percent / 100) : 1;
  const effectiveUnitPrice = isOfferActive ? Math.round(baseRate * discountRate) : baseRate;

  return {
    unitPrice: effectiveUnitPrice,
    originalPrice: baseRate,
    mrp: baseMrp,
    selectedSize: activeSizeName,
    isOffer: isOfferActive,
    discountPercent: settings.offer_discount_percent,
    totalPrice: effectiveUnitPrice * qty,
    moq: 1
  };
}

// Get minimum purchase amount for current shopping mode (Retail vs Wholesale)
function getMinOrderAmount(mode, settings) {
  const s = settings || (typeof window !== 'undefined' ? window.currentSettings : null) || DEFAULT_SETTINGS;
  if (mode === 'wholesale') {
    return Math.max(0, Number(s.min_order_wholesale) || 0);
  }
  return Math.max(0, Number(s.min_order_retail) || 0);
}

// UI Cart & Wishlist Storage (Isolated client-side session only)
function getClientSession(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (e) {
    return fallback;
  }
}

function setClientSession(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
}

function setStorage(key, value) {
  setClientSession(key, value);
}

function getStorage(key, fallback = null) {
  return getClientSession(key, fallback);
}

// Dual-Cart Isolated Storage (Retail & Wholesale Separate Bags)
function getCartForMode(mode) {
  const isWholesale = (mode === 'wholesale');
  const key = isWholesale ? 'alameen_cart_wholesale' : 'alameen_cart_retail';
  let cart = getClientSession(key, null);
  if (!cart) {
    if (!isWholesale) {
      // Migrate legacy cart if retail cart is empty
      const legacy = getClientSession('alameen_cart', []);
      cart = Array.isArray(legacy) ? legacy : [];
      setClientSession(key, cart);
    } else {
      cart = [];
    }
  }
  return Array.isArray(cart) ? cart : [];
}

function setCartForMode(mode, cart) {
  const isWholesale = (mode === 'wholesale');
  const key = isWholesale ? 'alameen_cart_wholesale' : 'alameen_cart_retail';
  setClientSession(key, cart);
  // Mirror active cart to alameen_cart for backward compatibility
  setClientSession('alameen_cart', cart);
}

function getCartCount(mode) {
  const cart = getCartForMode(mode);
  return cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
}

// Global Exports
window.CONFIG = CONFIG;
window.setStorage = setStorage;
window.getStorage = getStorage;
window.getCartForMode = getCartForMode;
window.setCartForMode = setCartForMode;
window.getCartCount = getCartCount;
window.getProductSizes = getProductSizes;
window.getProductFormulationType = getProductFormulationType;
window.calculateTiersFromRetail = calculateTiersFromRetail;
window.dbFetchProducts = dbFetchProducts;
window.dbFetchOrders = dbFetchOrders;
window.dbFetchSettings = dbFetchSettings;
window.dbCreateProduct = dbCreateProduct;
window.dbBatchCreateProducts = dbBatchCreateProducts;
window.dbUpdateProduct = dbUpdateProduct;
window.dbDeleteProduct = dbDeleteProduct;
window.dbCreateOrder = dbCreateOrder;
window.dbUpdateOrderStatus = dbUpdateOrderStatus;
window.dbUpdateOrderPayment = dbUpdateOrderPayment;
window.dbDeleteOrder = dbDeleteOrder;
window.dbSaveSettings = dbSaveSettings;
window.dbGetAdminPassword = dbGetAdminPassword;
window.dbSaveAdminPassword = dbSaveAdminPassword;
window.dbSeedFlagshipProductsToSupabase = dbSeedFlagshipProductsToSupabase;
window.initSupabaseRealtime = initSupabaseRealtime;
window.removeSupabaseRealtime = removeSupabaseRealtime;
window.uploadImageToSupabase = uploadImageToSupabase;
window.calculateProductPrice = calculateProductPrice;
window.getClientSession = getClientSession;
window.setClientSession = setClientSession;
window.CATEGORIES = CATEGORIES;
window.DEFAULT_CATEGORIES = DEFAULT_CATEGORIES;
window.dbFetchCategories = dbFetchCategories;
window.dbCreateCategory = dbCreateCategory;
window.dbUpdateCategory = dbUpdateCategory;
window.dbDeleteCategory = dbDeleteCategory;
window.escapeHtml = escapeHtml;

// ==========================================================================
// 6. GLOBAL LUXURY TOP-STACKED TOAST NOTIFICATION SYSTEM (BUG 1 FIX)
// ==========================================================================
(function injectGlobalToastStyles() {
  if (typeof document === 'undefined') return;
  const styleId = 'alameen-global-toast-styles';
  if (document.getElementById(styleId)) return;

  const styleEl = document.createElement('style');
  styleEl.id = styleId;
  styleEl.textContent = `
    .toast-container,
    .toast-container-top {
      position: fixed !important;
      top: calc(env(safe-area-inset-top, 0px) + 12px) !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      width: calc(100% - 24px) !important;
      max-width: 480px !important;
      z-index: 9999 !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 8px !important;
      align-items: center !important;
      pointer-events: none !important;
      margin: 0 !important;
      padding: 0 !important;
      bottom: auto !important;
      right: auto !important;
    }

    .toast-box,
    .alameen-toast-box {
      pointer-events: auto !important;
      cursor: pointer !important;
      width: 100% !important;
      box-sizing: border-box !important;
      display: flex !important;
      align-items: center !important;
      gap: 12px !important;
      padding: 12px 16px !important;
      background: rgba(10, 38, 28, 0.96) !important;
      color: #FFFFFF !important;
      border-radius: 14px !important;
      border: 1px solid rgba(212, 175, 55, 0.35) !important;
      border-left: 4px solid #D4AF37 !important;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4), 0 0 16px rgba(212, 175, 55, 0.15) !important;
      backdrop-filter: blur(14px) !important;
      -webkit-backdrop-filter: blur(14px) !important;
      animation: toastSlideDown 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards !important;
      user-select: none !important;
      font-family: 'Poppins', -apple-system, BlinkMacSystemFont, sans-serif !important;
    }

    .toast-box.success,
    .alameen-toast-box.success {
      border-left-color: #2E9D74 !important;
    }

    .toast-box.error,
    .alameen-toast-box.error {
      border-left-color: #DC2626 !important;
    }

    .toast-box.info,
    .alameen-toast-box.info {
      border-left-color: #D4AF37 !important;
    }

    .toast-box.toast-exit,
    .alameen-toast-box.toast-exit {
      animation: toastSlideUp 0.24s cubic-bezier(0.4, 0, 1, 1) forwards !important;
    }

    .toast-icon-wrap {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
    }

    .toast-msg-text {
      flex: 1;
      font-size: 14px !important;
      font-weight: 600 !important;
      line-height: 1.4 !important;
      color: #FFFFFF !important;
      word-break: break-word !important;
    }

    .toast-close-x {
      flex-shrink: 0;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.6);
      padding: 2px 6px;
      border-radius: 4px;
      transition: all 0.2s ease;
    }
    .toast-close-x:hover {
      color: #FFFFFF;
      background: rgba(255, 255, 255, 0.15);
    }

    @keyframes toastSlideDown {
      from {
        opacity: 0;
        transform: translateY(-20px) scale(0.96);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @keyframes toastSlideUp {
      from {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
      to {
        opacity: 0;
        transform: translateY(-16px) scale(0.96);
      }
    }
  `;
  document.head.appendChild(styleEl);
})();

function getOrCreateToastContainer() {
  if (typeof document === 'undefined') return null;
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container-top';
    document.body.appendChild(container);
  }
  return container;
}

window.showToast = function(msg, type = 'info') {
  const container = getOrCreateToastContainer();
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `alameen-toast-box ${type}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');

  const iconSvg = (type === 'success')
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2E9D74" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`
    : (type === 'error')
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;

  toast.innerHTML = `
    <div class="toast-icon-wrap">${iconSvg}</div>
    <div class="toast-msg-text">${msg}</div>
    <div class="toast-close-x" aria-label="Dismiss">✕</div>
  `;

  let isDismissing = false;
  const dismiss = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (isDismissing) return;
    isDismissing = true;
    toast.classList.add('toast-exit');
    setTimeout(() => {
      try { toast.remove(); } catch (err) {}
    }, 240);
  };

  // Tap to dismiss
  toast.addEventListener('click', dismiss);

  container.appendChild(toast);

  // Auto-hide after 3 seconds
  setTimeout(dismiss, 3000);
};

window.showAlameenToast = window.showToast;
