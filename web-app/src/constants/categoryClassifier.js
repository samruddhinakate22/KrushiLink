// KrushiLink Category Classification Engine
// Separates genuine plant nurseries (saplings, grafted plants, mother stock)
// from agricultural retail shops (seeds, fertilizers, pesticides, drip hardware, Krushi Seva Kendras).

export const isNurseryCenter = (item) => {
  if (!item) return false;
  const license = (item.license_no || '').toUpperCase();
  const name = (item.name || '').toLowerCase();
  const nameMr = (item.name_mr || '').toLowerCase();
  const spec = (item.speciality || '').toLowerCase();

  // Explicit retail / trade / cooperative shop indicators
  const isShop =
    license.includes('-AGRO-') ||
    license.includes('-COOP-') ||
    license.includes('-SEED-') ||
    license.includes('-IRR-') ||
    license.includes('-PROT-') ||
    license.includes('-FERT-') ||
    license.includes('-ORG-') ||
    name.includes('seva') ||
    name.includes('kendra') ||
    name.includes('sanstha') ||
    name.includes('hardware') ||
    name.includes('fertilizer') ||
    name.includes('dukan') ||
    nameMr.includes('सेवा') ||
    nameMr.includes('संस्था') ||
    nameMr.includes('दुकान') ||
    nameMr.includes('हार्डवेअर') ||
    nameMr.includes('खते');

  if (isShop) return false;

  // Genuine nursery indicators: license has NUR, or name/speciality specifies live saplings/seedlings/grafts
  const isNursery =
    license.includes('-NUR-') ||
    name.includes('nursery') ||
    name.includes('seedling') ||
    name.includes('plant center') ||
    nameMr.includes('नर्सरी') ||
    nameMr.includes('रोपवाटिका') ||
    nameMr.includes('वनस्पती केंद्र') ||
    spec.includes('sapling') ||
    spec.includes('graft') ||
    spec.includes('कलम');

  return isNursery;
};

export const isAgriShopCenter = (item) => {
  return !isNurseryCenter(item);
};
