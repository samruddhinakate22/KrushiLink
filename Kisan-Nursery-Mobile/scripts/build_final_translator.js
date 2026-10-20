const fs = require('fs');
const path = require('path');

const masterEn = require('./master_en_map.json');
const masterMr = require('./master_mr_map.json');
const wordMap = require('./word_map.json');
const allStrings = require('./all_strings.json');

console.log('Total allStrings:', allStrings.length);

const finalEnMap = { ...masterEn };
const finalMrMap = { ...masterMr };

// Helper to translate token by token
function translateTokens(text, lang) {
  let res = text;
  // Sort word keys by length descending
  const keys = Object.keys(wordMap).sort((a,b) => b.length - a.length);
  for (const k of keys) {
    if (k.length >= 3 && res.toLowerCase().includes(k)) {
      const reg = new RegExp('\\b' + k + '\\b', 'gi');
      if (reg.test(res)) {
        res = res.replace(reg, wordMap[k][lang] || k);
      }
    }
  }
  return res;
}

// For each string from the app
for (const str of allStrings) {
  const trimmed = str.trim();
  if (!trimmed || trimmed.length < 2) continue;

  // 1. Bilingual string check
  if (trimmed.includes(' / ')) {
    const parts = trimmed.split(' / ');
    if (parts.length === 2) {
      const enPart = parts[0].trim();
      const mrPart = parts[1].trim();

      if (/[a-zA-Z]/.test(enPart) && /[\u0900-\u097F]/.test(mrPart)) {
        // En key
        if (!finalEnMap[enPart.toLowerCase()]) {
          finalEnMap[enPart.toLowerCase()] = {
            mr: mrPart,
            hi: translateTokens(enPart, 'hi')
          };
        }
        // Mr key
        if (!finalMrMap[mrPart]) {
          finalMrMap[mrPart] = {
            en: enPart,
            hi: translateTokens(enPart, 'hi')
          };
        }
      }
    }
  }

  // 2. Pure Devanagari string
  if (/^[\u0900-\u097F\s.,!()•-]+$/.test(trimmed) && !finalMrMap[trimmed]) {
    // Generate fallback or check known phrases
    const enFallback = trimmed;
    finalMrMap[trimmed] = {
      en: enFallback,
      hi: trimmed
    };
  }

  // 3. Pure English string
  if (/^[A-Za-z0-9\s.,!()•%₹&'\\/+-]+$/.test(trimmed) && !finalEnMap[trimmed.toLowerCase()]) {
    const mr = translateTokens(trimmed, 'mr');
    const hi = translateTokens(trimmed, 'hi');
    if (mr !== trimmed || hi !== trimmed) {
      finalEnMap[trimmed.toLowerCase()] = { mr, hi };
    }
  }
}

console.log('Final EN dictionary keys:', Object.keys(finalEnMap).length);
console.log('Final MR dictionary keys:', Object.keys(finalMrMap).length);

fs.writeFileSync('./scripts/final_en_map.json', JSON.stringify(finalEnMap, null, 2));
fs.writeFileSync('./scripts/final_mr_map.json', JSON.stringify(finalMrMap, null, 2));
console.log('Saved to ./scripts/final_en_map.json and final_mr_map.json');
