const fs = require('fs');
const path = require('path');

const enMap = require('./final_en_map.json');
const mrMap = require('./final_mr_map.json');
const wordMap = require('./word_map.json');

const code = `// Complete Multilingual Translation Engine for Kisan Nursery / KrushiLink
// Supports English ('en'), Marathi ('mr'), and Hindi ('hi') seamlessly

export type AppLanguage = 'mr' | 'hi' | 'en';

let currentAppLanguage: AppLanguage = 'mr';
const listeners = new Set<(lang: AppLanguage) => void>();

export function setAppLanguage(lang: AppLanguage) {
  if (lang !== 'mr' && lang !== 'hi' && lang !== 'en') return;
  currentAppLanguage = lang;
  listeners.forEach((fn) => {
    try {
      fn(lang);
    } catch (e) {
      console.warn('Language listener error:', e);
    }
  });
}

export function getAppLanguage(): AppLanguage {
  return currentAppLanguage;
}

export function subscribeLanguage(fn: (lang: AppLanguage) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

// Global LRU-style translation cache
const translationCache = new Map<string, string>();

function isBilingualSplit(p0: string, p1: string): boolean {
  const hasDevanagari = /[\\u0900-\\u097F]/.test(p0) || /[\\u0900-\\u097F]/.test(p1);
  const isPriceOrUnit = /₹|\\$|\\d+/.test(p0) && /^(kg|g|gm|ton|quintal|bag|bottle|seedling|acre|guntha|liter|ltr|pack|unit)/i.test(p1.trim());
  return hasDevanagari && !isPriceOrUnit;
}

// Clean bilingual strings like "Categories / वर्गवारी" or "Total / देय"
export function cleanBilingualString(text: string, lang: AppLanguage): string {
  if (!text) return text;

  // Pattern: "English / Marathi" or "English / Hindi"
  if (text.includes(' / ')) {
    const parts = text.split(' / ');
    if (parts.length === 2 && isBilingualSplit(parts[0], parts[1])) {
      const p0 = parts[0].trim();
      const p1 = parts[1].trim();

      if (lang === 'en') {
        if (/[a-zA-Z]/.test(p0)) return p0;
        return translateText(p0, 'en');
      }

      if (lang === 'mr') {
        if (/[\\u0900-\\u097F]/.test(p1)) return p1;
        return translateText(p0, 'mr');
      }

      if (lang === 'hi') {
        return translateText(p0, 'hi');
      }
    }
  }

  // Pattern: "English (मराठी)"
  const parenMatch = text.match(/^([A-Za-z0-9\\s,&'-]+)\\s*\\(([\\u0900-\\u097F\\s,&'-]+)\\)$/);
  if (parenMatch) {
    if (lang === 'en') return parenMatch[1].trim();
    if (lang === 'mr') return parenMatch[2].trim();
    if (lang === 'hi') return translateText(parenMatch[1].trim(), 'hi');
  }

  return text;
}

// Comprehensive English Master Dictionary (${Object.keys(enMap).length} keys)
export const DICTIONARY: Record<string, { mr: string; hi: string; en?: string }> = ${JSON.stringify(enMap, null, 2)};

// Comprehensive Devanagari Master Reverse Dictionary (${Object.keys(mrMap).length} keys)
export const DEVANAGARI_MAP: Record<string, { en: string; hi: string; mr?: string }> = ${JSON.stringify(mrMap, null, 2)};

// Word token dictionary for compounding fallback
export const WORD_MAP: Record<string, { mr: string; hi: string }> = ${JSON.stringify(wordMap, null, 2)};

// Pre-sorted token keys by length descending
const SORTED_WORD_KEYS = Object.keys(WORD_MAP).sort((a, b) => b.length - a.length);

export function translateText(input: any, targetLang: AppLanguage = currentAppLanguage): any {
  if (typeof input !== 'string') return input;
  if (!input || input.trim() === '') return input;

  const trimmed = input.trim();
  const leadingSpace = input.substring(0, input.indexOf(trimmed));
  const trailingSpace = input.substring(input.indexOf(trimmed) + trimmed.length);

  const cacheKey = \`\${targetLang}:::\${trimmed}\`;
  if (translationCache.has(cacheKey)) {
    return \`\${leadingSpace}\${translationCache.get(cacheKey)!}\${trailingSpace}\`;
  }

  // 1. Bilingual cleanup first
  const cleaned = cleanBilingualString(trimmed, targetLang);
  if (cleaned !== trimmed) {
    const result = \`\${leadingSpace}\${cleaned}\${trailingSpace}\`;
    translationCache.set(cacheKey, cleaned);
    return result;
  }

  const lower = trimmed.toLowerCase();

  // 2. Exact match in master dictionary
  if (DICTIONARY[lower] && DICTIONARY[lower][targetLang]) {
    const res = DICTIONARY[lower][targetLang]!;
    translationCache.set(cacheKey, res);
    return \`\${leadingSpace}\${res}\${trailingSpace}\`;
  }

  // 3. Devanagari reverse mapping (if input was Marathi)
  if (DEVANAGARI_MAP[trimmed] && DEVANAGARI_MAP[trimmed][targetLang]) {
    const res = DEVANAGARI_MAP[trimmed][targetLang]!;
    translationCache.set(cacheKey, res);
    return \`\${leadingSpace}\${res}\${trailingSpace}\`;
  }

  // 4. Dynamic Pattern Matching
  // "Active: mr (Tap to change)" or "Active: English (Tap to change)"
  if (lower.startsWith('active:') && lower.includes('(tap to change)')) {
    let langName = targetLang === 'mr' ? 'मराठी' : targetLang === 'hi' ? 'हिन्दी' : 'English';
    let res = targetLang === 'mr'
      ? \`सक्रिय: \${langName} (बदलण्यासाठी टॅप करा)\`
      : targetLang === 'hi'
      ? \`सक्रिय: \${langName} (बदलने के लिए टैप करें)\`
      : \`Active: \${langName} (Tap to change)\`;
    translationCache.set(cacheKey, res);
    return \`\${leadingSpace}\${res}\${trailingSpace}\`;
  }

  // "{n} bottles left" / "{n} bags left"
  const leftMatch = trimmed.match(/^(\\d+)\\s+(bottles?|bags?|units?)\\s+left$/i);
  if (leftMatch) {
    const count = leftMatch[1];
    const unit = leftMatch[2].toLowerCase();
    const trUnit = WORD_MAP[unit]?.[targetLang === 'en' ? 'hi' : targetLang] || (targetLang === 'mr' ? 'नग' : targetLang === 'hi' ? 'इकाइयां' : unit);
    const trLeft = targetLang === 'mr' ? 'शिल्लक' : targetLang === 'hi' ? 'बचे हैं' : 'left';
    const res = targetLang === 'en'
      ? \`\${count} \${unit} left\`
      : \`\${count} \${trUnit} \${trLeft}\`;
    translationCache.set(cacheKey, res);
    return \`\${leadingSpace}\${res}\${trailingSpace}\`;
  }

  // "Pack: {pack} • Qty: {qty}"
  if (trimmed.startsWith('Pack:') && trimmed.includes('Qty:')) {
    if (targetLang === 'mr') {
      const res = trimmed.replace('Pack:', 'पॅक:').replace('Qty:', 'नग:');
      translationCache.set(cacheKey, res);
      return \`\${leadingSpace}\${res}\${trailingSpace}\`;
    }
    if (targetLang === 'hi') {
      const res = trimmed.replace('Pack:', 'पैक:').replace('Qty:', 'मात्रा:');
      translationCache.set(cacheKey, res);
      return \`\${leadingSpace}\${res}\${trailingSpace}\`;
    }
  }

  // "₹ {amount} / {unit}"
  const priceUnitMatch = trimmed.match(/^(₹\\s*\\d+[\\d,.]*)\\s*\\/\\s*([a-zA-Z]+)$/);
  if (priceUnitMatch) {
    const price = priceUnitMatch[1];
    const unit = priceUnitMatch[2].toLowerCase();
    const trUnit = targetLang === 'en' ? unit : (WORD_MAP[unit]?.[targetLang] || (DICTIONARY[unit]?.[targetLang] ?? unit));
    const res = \`\${price} / \${trUnit}\`;
    translationCache.set(cacheKey, res);
    return \`\${leadingSpace}\${res}\${trailingSpace}\`;
  }

  // "{n} products"
  const prodCountMatch = trimmed.match(/^(\\d+)\\s+products$/i);
  if (prodCountMatch) {
    const count = prodCountMatch[1];
    const res = targetLang === 'mr'
      ? \`\${count} उत्पादने\`
      : targetLang === 'hi'
      ? \`\${count} उत्पाद\`
      : \`\${count} products\`;
    translationCache.set(cacheKey, res);
    return \`\${leadingSpace}\${res}\${trailingSpace}\`;
  }

  // If target is English and input is already standard English (no Devanagari), return as-is
  if (targetLang === 'en' && !/[\\u0900-\\u097F]/.test(trimmed)) {
    translationCache.set(cacheKey, trimmed);
    return input;
  }

  // 5. Intelligent Token / Phrase replacement fallback for compound sentences
  let translatedText = trimmed;
  let replaced = false;

  for (const key of SORTED_WORD_KEYS) {
    if (translatedText.toLowerCase().includes(key)) {
      const regex = new RegExp(\`\\\\b\${key}\\\\b\`, 'gi');
      if (regex.test(translatedText)) {
        const replacement = targetLang === 'en' ? key : WORD_MAP[key][targetLang];
        if (replacement) {
          translatedText = translatedText.replace(regex, replacement);
          replaced = true;
        }
      }
    }
  }

  if (replaced) {
    translationCache.set(cacheKey, translatedText);
    return \`\${leadingSpace}\${translatedText}\${trailingSpace}\`;
  }

  // Default: return input unmodified
  translationCache.set(cacheKey, trimmed);
  return input;
}
`;

fs.writeFileSync('./src/services/translator.ts', code);
console.log('Successfully wrote src/services/translator.ts');
