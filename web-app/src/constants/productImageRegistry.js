/**
 * KrushiLink Verified Domain-Accurate Product Image Registry
 * 
 * Enforces strict agricultural domain rules:
 * 1. Seeds (बियाणे) -> Certified seed packaging pouches or authentic golden grains, NEVER harvested fruit/dishes!
 * 2. Saplings & Seedlings (रोपे व कलमे) -> Greenhouse pro-tray seedling plugs or certified polybag grafts, NEVER fruit/dishes/pills!
 * 3. Fertilizers (खते) -> 50kg woven fertilizer sacks or liquid foliar spray bottles, NEVER spraying farmers in paddy fields!
 */

// Official Verified Local & Cloud Assets
export const ASSETS = {
  // 1. Nursery Saplings & Seedlings (रोपे व कलमे)
  SEEDLING_PRO_TRAY: '/assets/products/seedling-plug-tray.svg',
  SEEDLING_SOIL_PLUGS: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=600&q=80',
  SEEDLING_TRAY_CARE: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=600&q=80',
  SEEDLING_CELL_ROWS: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=600&q=80',
  FRUIT_GRAFT_POLYBAG: '/assets/products/fruit-graft-polybag.svg',

  // 2. Certified Seeds (बियाणे)
  CERTIFIED_SEED_POUCH: '/assets/products/seed-packet.svg',
  GOLDEN_WHEAT_GRAINS: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
  RICE_PADDY_GRAINS: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',

  // 3. Fertilizers (खते)
  FERTILIZER_SACK_50KG: '/assets/products/fertilizer-bag.svg',
  NANO_LIQUID_BOTTLE: '/assets/products/liquid-fertilizer.svg',
};

// Blacklist of misleading or irrelevant legacy photo IDs
export const LEGACY_PHOTO_BLACKLIST = [
  'photo-1584308666744-24d5c474f2ae', // Blister pills
  'photo-1533089860892-a7c6f0a88666', // Fried egg toast
  'photo-1590301157890-4810ed352733', // Ramen bowl
  'photo-1518977676601-b53f82aba655', // Potatoes
  'photo-1596040033229-a9821ebd058d', // Spice table
  'photo-1509316975850-ff9c5deb0cd9', // Repeated lawn grass
  'photo-1628352081506-83c43123ed6d', // Spraying farmer in field
  'photo-1588872657578-7efd1f1555ed', // Laptop
  'photo-1416879595882-3373a0480b5b', // Trowel
  'photo-1543362906-acfc16c67564', // Cucumber slices
  'photo-1588252303782-cb80119abd6d', // Whole red chillies
  'photo-1592841200221-a6898f307baa', // Harvested tomatoes
  'photo-1582284540020-8acbe03f4924', // Harvested tomatoes
  'photo-1561136594-7f68413baa99', // Harvested tomatoes
  'photo-1592924357228-91a4daadcfea', // Harvested tomatoes
  'photo-1525607551316-4a8e16d1f9ba', // Bell pepper
  'photo-1598030304671-5aa1d6f21128', // Cabbage head
  'photo-1568584711075-3d021a7c3ca3', // Cauliflower head
  'photo-1618512496248-a07fe83aa8cb', // Onion bulbs
  'photo-1553279768-865429fa0078', // Single mango
  'photo-1615485290382-441e4d049cb5', // Single pomegranate
  'photo-1536511132770-e5058c7e8c46', // Single guava
  'photo-1536511135899-738d839352e0', // Single guava
  'photo-1534940560773-455b768e1460', // Single lemon
  'photo-tomato-test',
  'photo-fert-test',
];

export const CATEGORY_FALLBACKS = {
  vegetables: ASSETS.SEEDLING_PRO_TRAY,
  vegetable: ASSETS.SEEDLING_PRO_TRAY,
  fruit: ASSETS.FRUIT_GRAFT_POLYBAG,
  fruits: ASSETS.FRUIT_GRAFT_POLYBAG,
  seeds: ASSETS.CERTIFIED_SEED_POUCH,
  fertilizers: ASSETS.FERTILIZER_SACK_50KG,
  fertilizer: ASSETS.FERTILIZER_SACK_50KG,
  'cash crops': ASSETS.SEEDLING_SOIL_PLUGS,
  organic: ASSETS.FERTILIZER_SACK_50KG,
  pesticides: ASSETS.NANO_LIQUID_BOTTLE,
  irrigation: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=600&q=80',
};

/**
 * Resolves a product or variety to its genuine, authentic image URL.
 */
export function resolveProductImage(product) {
  if (!product) return ASSETS.SEEDLING_PRO_TRAY;

  const existingUrl = product.image_url || '';
  
  // 1. Preserve verified user-uploaded local photos
  if (existingUrl && (existingUrl.startsWith('/uploads/') || existingUrl.startsWith('/static/'))) {
    return existingUrl;
  }

  // Check if existing URL has blacklisted photo ID
  const isBlacklisted = LEGACY_PHOTO_BLACKLIST.some(badId => existingUrl.includes(badId));

  const name = `${product.name || product.crop_name || ''} ${product.name_mr || ''}`.toLowerCase();
  const variety = `${product.variety || product.variety_name || ''}`.toLowerCase();
  const category = (product.category || '').toLowerCase();
  const fullText = `${name} ${variety} ${category}`.toLowerCase();

  // -------------------------------------------------------------
  // 1. FERTILIZERS (खते) - पोते / लिक्विड बॉटल (NOT spraying farmer!)
  // -------------------------------------------------------------
  const isFertilizer = category.includes('fert') || category.includes('खत') || category.includes('nutrition') || category.includes('pesticide') ||
    fullText.includes('urea') || fullText.includes('युरिया') ||
    fullText.includes('dap') || fullText.includes('डीएपी') ||
    fullText.includes('npk') || fullText.includes('एनपीके') ||
    fullText.includes('mop') || fullText.includes('ssp') ||
    fullText.includes('zinc sulphate') || fullText.includes('magnesium sulphate') ||
    fullText.includes('calcium nitrate') || fullText.includes('potassium nitrate') ||
    fullText.includes('ammonium sulphate') || fullText.includes('single super phosphate') ||
    fullText.includes('bio-npk') || fullText.includes('bio-fertilizer') ||
    fullText.includes('micronutrient') || fullText.includes('ferrous sulphate') ||
    fullText.includes('manganese sulphate') || fullText.includes('sulphur') ||
    fullText.includes('nutrient') || fullText.includes('chelated') ||
    fullText.includes('19:19:19') || fullText.includes('10:26:26') || fullText.includes('12:32:16');

  if (isFertilizer) {
    // Liquid foliar nutrients or nano fertilizers
    if (fullText.includes('nano') || fullText.includes('liquid') || fullText.includes('द्रव') ||
        fullText.includes('spray') || fullText.includes('em-1') || fullText.includes('500ml') ||
        fullText.includes('1l') || fullText.includes('suspension')) {
      return ASSETS.NANO_LIQUID_BOTTLE;
    }
    // Woven 50kg fertilizer sack
    return ASSETS.FERTILIZER_SACK_50KG;
  }

  // -------------------------------------------------------------
  // 2. CERTIFIED SEEDS (बियाणे) - बियाण्यांचे पाकीट किंवा सुवर्ण दाणे (NOT fruits!)
  // -------------------------------------------------------------
  const isSeed = category.includes('seed') || category.includes('बियाणे') || fullText.includes('seeds') ||
    fullText.includes('बियाणे') || fullText.includes('beej');

  if (isSeed) {
    // Grain seeds: clean golden seed grains
    if (fullText.includes('wheat') || fullText.includes('गहू') || fullText.includes('lokwan') || fullText.includes('2967')) {
      return ASSETS.GOLDEN_WHEAT_GRAINS;
    }
    if (fullText.includes('rice') || fullText.includes('भात') || fullText.includes('तांदूळ') || fullText.includes('paddy')) {
      return ASSETS.RICE_PADDY_GRAINS;
    }
    // All other certified crop and vegetable seed packets
    return ASSETS.CERTIFIED_SEED_POUCH;
  }

  // -------------------------------------------------------------
  // 3. FRUIT CROPS (कलमे / कलम) - Certified polybag nursery grafts
  // -------------------------------------------------------------
  const isFruitGraft = category.includes('fruit') || category.includes('फळ') ||
    fullText.includes('सीताफळ') || fullText.includes('custard apple') ||
    fullText.includes('लिंबू') || fullText.includes('lemon') || fullText.includes('citrus') ||
    fullText.includes('आंबा') || fullText.includes('mango') ||
    fullText.includes('पेरू') || fullText.includes('guava') ||
    fullText.includes('डाळिंब') || fullText.includes('pomegranate') ||
    fullText.includes('कलम') || fullText.includes('graft');

  if (isFruitGraft) {
    return ASSETS.FRUIT_GRAFT_POLYBAG;
  }

  // -------------------------------------------------------------
  // 4. VEGETABLE NURSERY SAPLINGS (रोपे व कलमे) - Plug Trays / Nursery Plugs
  // -------------------------------------------------------------
  // Tomato Varieties (Visually distinct seedling plugs)
  if (fullText.includes('tomato') || fullText.includes('टोमॅटो')) {
    if (variety.includes('arka rakshak') || name.includes('arka rakshak')) {
      return ASSETS.SEEDLING_PRO_TRAY;
    }
    if (variety.includes('pusa ruby') || name.includes('pusa ruby')) {
      return ASSETS.SEEDLING_SOIL_PLUGS;
    }
    if (variety.includes('arka vikas') || name.includes('arka vikas')) {
      return ASSETS.SEEDLING_CELL_ROWS;
    }
    if (variety.includes('abhinav') || name.includes('abhinav')) {
      return ASSETS.SEEDLING_TRAY_CARE;
    }
    return ASSETS.SEEDLING_PRO_TRAY;
  }

  // Chilli Varieties (मिरची रोपे - Hand tending seedling trays)
  if (fullText.includes('chilli') || fullText.includes('मिरची') || fullText.includes('mirchi')) {
    if (variety.includes('byadgi') || name.includes('byadgi')) {
      return ASSETS.SEEDLING_TRAY_CARE;
    }
    if (variety.includes('teja') || name.includes('teja')) {
      return ASSETS.SEEDLING_SOIL_PLUGS;
    }
    if (variety.includes('g4') || name.includes('g4')) {
      return ASSETS.SEEDLING_CELL_ROWS;
    }
    return ASSETS.SEEDLING_TRAY_CARE;
  }

  // Brinjal (वांगी रोपे)
  if (fullText.includes('brinjal') || fullText.includes('eggplant') || fullText.includes('वांगी')) {
    if (variety.includes('arka nidhi') || variety.includes('round')) {
      return ASSETS.SEEDLING_CELL_ROWS;
    }
    return ASSETS.SEEDLING_SOIL_PLUGS;
  }

  // Okra (भेंडी रोपे)
  if (fullText.includes('okra') || fullText.includes('bhendi') || fullText.includes('भेंडी')) {
    return ASSETS.SEEDLING_SOIL_PLUGS;
  }

  // Onion (कांदा रोपे)
  if (fullText.includes('onion') || fullText.includes('कांदा')) {
    return ASSETS.SEEDLING_CELL_ROWS;
  }

  // Cabbage & Cauliflower (कोबी व फ्लॉवर रोपे)
  if (fullText.includes('cabbage') || fullText.includes('कोबी') || fullText.includes('cauliflower') || fullText.includes('फ्लॉवर')) {
    return ASSETS.SEEDLING_TRAY_CARE;
  }

  // Cash Crops (Cotton, Soybean, Wheat, Rice, Sugarcane)
  if (category.includes('cash') || fullText.includes('cotton') || fullText.includes('soybean') || fullText.includes('ऊस') || fullText.includes('sugarcane')) {
    return ASSETS.SEEDLING_SOIL_PLUGS;
  }

  // If existing URL is clean, non-blacklisted external image
  if (existingUrl && existingUrl.startsWith('http') && !isBlacklisted) {
    return existingUrl;
  }

  // Category fallback
  for (const [catKey, fallbackUrl] of Object.entries(CATEGORY_FALLBACKS)) {
    if (category.includes(catKey)) return fallbackUrl;
  }

  return ASSETS.SEEDLING_PRO_TRAY;
}

/**
 * Image error fallback handler for <img> tags.
 */
export function handleImageFallback(e, category = 'vegetable') {
  const catKey = (category || '').toLowerCase();
  for (const [key, fallbackUrl] of Object.entries(CATEGORY_FALLBACKS)) {
    if (catKey.includes(key)) {
      e.target.src = fallbackUrl;
      return;
    }
  }
  e.target.src = ASSETS.SEEDLING_PRO_TRAY;
}
