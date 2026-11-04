// Complete Multilingual Translation Engine for Kisan Nursery / KrushiLink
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
  const hasDevanagari = /[\u0900-\u097F]/.test(p0) || /[\u0900-\u097F]/.test(p1);
  const isPriceOrUnit = /₹|\$|\d+/.test(p0) && /^(kg|g|gm|ton|quintal|bag|bottle|seedling|acre|guntha|liter|ltr|pack|unit)/i.test(p1.trim());
  return hasDevanagari && !isPriceOrUnit;
}

// Clean bilingual strings like "Categories / वर्गवारी" or "Tomato Seedlings (टोमॅटो रोपे)"
export function cleanBilingualString(text: string, lang: AppLanguage): string {
  if (!text || typeof text !== 'string') return text;
  const trimmed = text.trim();

  // Guard: do not alter language picker pills
  if (['मराठी', 'English', 'हिन्दी', 'हिंदी', 'EN', 'MR', 'HI'].includes(trimmed)) {
    return text;
  }

  // 1. Slash or Pipe separated pattern:
  // e.g. "Choose Your Role / भूमिका निवडा", "Farmer /\nशेतकरी", "सेटिंग्ज व खाते / Settings"
  if ((trimmed.includes('/') || trimmed.includes('|')) && !trimmed.includes('://')) {
    const isPriceOrRate = /₹|\$|\bper\b|\/\s*(kg|g|gm|ton|quintal|bag|bottle|seedling|plant|tray|acre|guntha|liter|ltr|pack|unit)\b/i.test(trimmed);
    if (!isPriceOrRate) {
      const splitRegex = /\s*[\/|]\s*|\s*\n\s*[\/|]\s*|\s*[\/|]\s*\n\s*/;
      const parts = trimmed.split(splitRegex).map(s => s.trim()).filter(Boolean);
      if (parts.length === 2) {
        const p0 = parts[0];
        const p1 = parts[1];
        const hasDev0 = /[\u0900-\u097F]/.test(p0);
        const hasDev1 = /[\u0900-\u097F]/.test(p1);
        const hasEng0 = /[a-zA-Z]/.test(p0);
        const hasEng1 = /[a-zA-Z]/.test(p1);

        if ((hasDev0 || hasDev1) && (hasEng0 || hasEng1)) {
          const engPart = (hasEng0 && !hasDev0) ? p0 : ((hasEng1 && !hasDev1) ? p1 : '');
          const devPart = (hasDev0 && !hasEng0) ? p0 : ((hasDev1 && !hasEng1) ? p1 : (hasDev0 ? p0 : p1));

          if (lang === 'en') {
            if (engPart) return engPart;
            if (devPart && (DEVANAGARI_MAP as any)[devPart]?.en) return (DEVANAGARI_MAP as any)[devPart].en;
            return engPart || devPart;
          }

          if (lang === 'mr') {
            if (devPart) return devPart;
            if (engPart && (DICTIONARY as any)[engPart.toLowerCase()]?.mr) return (DICTIONARY as any)[engPart.toLowerCase()].mr;
            return devPart || engPart;
          }

          if (lang === 'hi') {
            const lowerEng = engPart.toLowerCase();
            if (engPart && (DICTIONARY as any)[lowerEng]?.hi) return (DICTIONARY as any)[lowerEng].hi;
            if (devPart && (DEVANAGARI_MAP as any)[devPart]?.hi) return (DEVANAGARI_MAP as any)[devPart].hi;
            return devPart || engPart;
          }
        }
      }
    }
  }

  // 2. Parentheses bilingual pattern:
  // e.g. "उपलब्ध रोपे व वाण (Available Seedlings)", "Tomato Seedlings (टोमॅटो रोपे)", "All (सर्व - 42)"
  const parenMatch = trimmed.match(/^(.+?)\s*\((.+?)\)$/);
  if (parenMatch) {
    const outer = parenMatch[1].trim();
    const inner = parenMatch[2].trim();

    // Guard: do not discard price numbers, e.g. "₹1.80 / seedling (किमान 1,000)"
    if (outer.includes('₹') || outer.includes('$') || /^\s*₹?\s*\d/.test(outer)) {
      return text;
    }

    const hasDevOuter = /[\u0900-\u097F]/.test(outer);
    const hasDevInner = /[\u0900-\u097F]/.test(inner);
    const hasEngOuter = /[a-zA-Z]/.test(outer);
    const hasEngInner = /[a-zA-Z]/.test(inner);

    if ((hasDevOuter && hasEngInner) || (hasEngOuter && hasDevInner)) {
      const engPart = (hasEngOuter && !hasDevOuter) ? outer : ((hasEngInner && !hasDevInner) ? inner : '');
      const devPart = (hasDevOuter && !hasEngOuter) ? outer : ((hasDevInner && !hasEngInner) ? inner : (hasDevOuter ? outer : inner));

      const numMatch = inner.match(/-\s*(\d+)/) || outer.match(/-\s*(\d+)/);
      const suffix = numMatch ? ` (${numMatch[1]})` : '';

      if (lang === 'en') {
        const cleanEng = engPart.replace(/\s*-\s*\d+/, '').trim();
        if (cleanEng) return cleanEng + suffix;
        if (devPart && (DEVANAGARI_MAP as any)[devPart]?.en) return (DEVANAGARI_MAP as any)[devPart].en + suffix;
        return (engPart || devPart) + suffix;
      }

      if (lang === 'mr') {
        const cleanDev = devPart.replace(/\s*-\s*\d+/, '').trim();
        if (cleanDev) return cleanDev + suffix;
        if (engPart && (DICTIONARY as any)[engPart.toLowerCase()]?.mr) return (DICTIONARY as any)[engPart.toLowerCase()].mr + suffix;
        return (devPart || engPart) + suffix;
      }

      if (lang === 'hi') {
        const cleanEng = engPart.replace(/\s*-\s*\d+/, '').trim().toLowerCase();
        const cleanDev = devPart.replace(/\s*-\s*\d+/, '').trim();
        if (cleanEng && (DICTIONARY as any)[cleanEng]?.hi) return (DICTIONARY as any)[cleanEng].hi + suffix;
        if (cleanDev && (DEVANAGARI_MAP as any)[cleanDev]?.hi) return (DEVANAGARI_MAP as any)[cleanDev].hi + suffix;
        return (devPart || engPart) + suffix;
      }
    }
  }

  return text;
}

export const DICTIONARY: Record<string, { mr: string; hi: string; en?: string }> = {
  "home": {
    "mr": "मुख्यपृष्ठ",
    "hi": "होम"
  },
  "dashboard": {
    "mr": "डॅशबोर्ड",
    "hi": "डैशबोर्ड"
  },
  "catalog": {
    "mr": "कॅटलॉग",
    "hi": "कैटलॉग"
  },
  "products": {
    "mr": "उत्पादने",
    "hi": "उत्पाद"
  },
  "orders": {
    "mr": "ऑर्डर्स",
    "hi": "ऑर्डर्स"
  },
  "my orders": {
    "mr": "माझे ऑर्डर्स",
    "hi": "मेरे ऑर्डर्स"
  },
  "cart": {
    "mr": "खरेदी कार्ट",
    "hi": "कार्ट"
  },
  "my cart": {
    "mr": "माझी खरेदी कार्ट",
    "hi": "मेरी कार्ट"
  },
  "profile": {
    "mr": "प्रोफाइल",
    "hi": "प्रोफाइल"
  },
  "farmer profile": {
    "mr": "शेतकरी प्रोफाइल",
    "hi": "किसान प्रोफाइल"
  },
  "seller profile": {
    "mr": "विक्रेता प्रोफाइल",
    "hi": "विक्रेता प्रोफाइल"
  },
  "seller hub": {
    "mr": "विक्रेता केंद्र",
    "hi": "विक्रेता केंद्र"
  },
  "merchant hub": {
    "mr": "व्यापारी केंद्र",
    "hi": "व्यापारी केंद्र"
  },
  "merchant desk": {
    "mr": "व्यापारी मदत कक्ष",
    "hi": "व्यापारी सहायता डेस्क"
  },
  "farmer mode": {
    "mr": "शेतकरी सुविधा",
    "hi": "किसान मोड"
  },
  "inventory": {
    "mr": "साठा व्यवस्थापन",
    "hi": "स्टॉक प्रबंधन"
  },
  "sales": {
    "mr": "विक्री",
    "hi": "बिक्री"
  },
  "sales & earnings": {
    "mr": "विक्री आणि निव्वळ कमाई",
    "hi": "बिक्री और कमाई"
  },
  "sales reports": {
    "mr": "विक्री अहवाल",
    "hi": "बिक्री रिपोर्ट"
  },
  "approvals": {
    "mr": "मंजुरी स्थिती",
    "hi": "स्वीकृति स्थिति"
  },
  "add product": {
    "mr": "नवीन उत्पादन जोडा",
    "hi": "नया उत्पाद जोड़ें"
  },
  "add agri product": {
    "mr": "नवीन कृषी उत्पादन जोडा",
    "hi": "नया कृषि उत्पाद जोड़ें"
  },
  "notifications": {
    "mr": "सूचना",
    "hi": "सूचनाएं"
  },
  "settings": {
    "mr": "सेटिंग्ज",
    "hi": "सेटिंग्स"
  },
  "help & support": {
    "mr": "मदत आणि संपर्क",
    "hi": "सहायता और संपर्क"
  },
  "apmc help & support": {
    "mr": "एपीएमसी मदत आणि संपर्क",
    "hi": "एपीएमसी सहायता और संपर्क"
  },
  "logout": {
    "mr": "बाहेर पडा",
    "hi": "लॉग आउट"
  },
  "log out": {
    "mr": "बाहेर पडा",
    "hi": "लॉग आउट करें"
  },
  "log out account": {
    "mr": "खाते बंद करा (लॉग आउट)",
    "hi": "खाता लॉग आउट करें"
  },
  "sign in": {
    "mr": "साइन इन करा",
    "hi": "साइन इन करें"
  },
  "sign up": {
    "mr": "नवीन नोंदणी करा",
    "hi": "साइन अप करें"
  },
  "login": {
    "mr": "लॉगिन करा",
    "hi": "लॉगिन करें"
  },
  "register": {
    "mr": "नोंदणी करा",
    "hi": "पंजीकरण करें"
  },
  "create account": {
    "mr": "नवीन खाते तयार करा",
    "hi": "नया खाता बनाएं"
  },
  "welcome back!": {
    "mr": "पुन्हा स्वागत आहे!",
    "hi": "वापसी पर स्वागत है!"
  },
  "welcome back": {
    "mr": "पुन्हा स्वागत आहे",
    "hi": "वापसी पर स्वागत है"
  },
  "welcome": {
    "mr": "स्वागत आहे",
    "hi": "स्वागत है"
  },
  "reset password": {
    "mr": "पासवर्ड रीसेट करा",
    "hi": "पासवर्ड रीसेट करें"
  },
  "forgot password?": {
    "mr": "पासवर्ड विसरलात?",
    "hi": "पासवर्ड भूल गए?"
  },
  "forgot password": {
    "mr": "पासवर्ड विसरलात",
    "hi": "पासवर्ड भूल गए"
  },
  "enter otp": {
    "mr": "ओटीपी प्रविष्ट करा",
    "hi": "ओटीपी दर्ज करें"
  },
  "verify otp": {
    "mr": "ओटीपी पडताळणी करा",
    "hi": "ओटीपी सत्यापित करें"
  },
  "otp verification": {
    "mr": "ओटीपी पडताळणी",
    "hi": "ओटीपी सत्यापन"
  },
  "verify & continue": {
    "mr": "पडताळणी करा आणि पुढे जा",
    "hi": "सत्यापित करें और आगे बढ़ें"
  },
  "password": {
    "mr": "पासवर्ड",
    "hi": "पासवर्ड"
  },
  "new password": {
    "mr": "नवीन पासवर्ड",
    "hi": "नया पासवर्ड"
  },
  "confirm password": {
    "mr": "पासवर्डची खात्री करा",
    "hi": "पासवर्ड की पुष्टि करें"
  },
  "enter your name": {
    "mr": "आपले नाव प्रविष्ट करा",
    "hi": "अपना नाम दर्ज करें"
  },
  "enter mobile number": {
    "mr": "मोबाईल नंबर प्रविष्ट करा",
    "hi": "मोबाइल नंबर दर्ज करें"
  },
  "enter email": {
    "mr": "ईमेल प्रविष्ट करा",
    "hi": "ईमेल दर्ज करें"
  },
  "save profile updates": {
    "mr": "माहिती जतन करा",
    "hi": "प्रोफाइल सहेजें"
  },
  "categories": {
    "mr": "वर्गवारी",
    "hi": "श्रेणियाँ"
  },
  "seeds": {
    "mr": "बियाणे",
    "hi": "बीज"
  },
  "hybrid seeds": {
    "mr": "संकरित बियाणे",
    "hi": "हाइब्रिड बीज"
  },
  "fertilizers": {
    "mr": "खते",
    "hi": "उर्वरक"
  },
  "chemical fertilizers": {
    "mr": "रासायनिक खते",
    "hi": "रासायनिक उर्वरक"
  },
  "bio fertilizers": {
    "mr": "जैविक खते",
    "hi": "जैव उर्वरक"
  },
  "bio-fertilizers": {
    "mr": "जैविक खते",
    "hi": "जैव उर्वरक"
  },
  "pesticides": {
    "mr": "कीटकनाशके",
    "hi": "कीटनाशक"
  },
  "insecticides": {
    "mr": "कीटकनाशके",
    "hi": "कीटनाशक दवाएं"
  },
  "fungicides": {
    "mr": "बुरशीनाशके",
    "hi": "फफूंदनाशक"
  },
  "weedicides": {
    "mr": "तणनाशके",
    "hi": "खरपतवार नाशक"
  },
  "drip irrigation": {
    "mr": "ठिबक सिंचन",
    "hi": "ड्रिप सिंचाई"
  },
  "irrigation": {
    "mr": "सिंचन साधने",
    "hi": "सिंचाई उपकरण"
  },
  "farm tools": {
    "mr": "कृषी अवजारे",
    "hi": "कृषि उपकरण"
  },
  "tools": {
    "mr": "अवजारे",
    "hi": "उपकरण"
  },
  "organic": {
    "mr": "सेंद्रिय उत्पादने",
    "hi": "जैविक उत्पाद"
  },
  "organic manure": {
    "mr": "सेंद्रिय खत",
    "hi": "जैविक खाद"
  },
  "nursery saplings": {
    "mr": "रोपवाटिका रोपे",
    "hi": "नर्सरी पौधे"
  },
  "saplings": {
    "mr": "रोपे",
    "hi": "पौधे"
  },
  "seedling": {
    "mr": "रोप",
    "hi": "पौधा"
  },
  "seedlings": {
    "mr": "रोपे",
    "hi": "पौधे"
  },
  "crop protection": {
    "mr": "पीक संरक्षण",
    "hi": "फसल सुरक्षा"
  },
  "micronutrients": {
    "mr": "सूक्ष्म अन्नद्रव्ये",
    "hi": "सूक्ष्म पोषक तत्व"
  },
  "growth promoters": {
    "mr": "वाढ संवर्धके",
    "hi": "वृद्धि वर्धक"
  },
  "soil health": {
    "mr": "मातीचे आरोग्य",
    "hi": "मिट्टी का स्वास्थ्य"
  },
  "soil activator": {
    "mr": "माती सूक्ष्मजीव सक्रियक",
    "hi": "मृदा एक्टिवेटर"
  },
  "tomato": {
    "mr": "टोमॅटो",
    "hi": "टमाटर"
  },
  "onion": {
    "mr": "कांदा",
    "hi": "प्याज"
  },
  "cotton": {
    "mr": "कापूस",
    "hi": "कपास"
  },
  "wheat": {
    "mr": "गहू",
    "hi": "गेहूं"
  },
  "sugarcane": {
    "mr": "ऊस",
    "hi": "गन्ना"
  },
  "chilli": {
    "mr": "मिरची",
    "hi": "मिर्च"
  },
  "brinjal": {
    "mr": "वांगी",
    "hi": "बैंगन"
  },
  "soybean": {
    "mr": "सोयाबीन",
    "hi": "सोयाबीन"
  },
  "pomegranate": {
    "mr": "डाळिंब",
    "hi": "अनार"
  },
  "banana": {
    "mr": "केळी",
    "hi": "केला"
  },
  "rice": {
    "mr": "भात (तांदूळ)",
    "hi": "चावल (धान)"
  },
  "paddy": {
    "mr": "भात (धान)",
    "hi": "धान"
  },
  "potato": {
    "mr": "बटाटा",
    "hi": "आलू"
  },
  "turmeric": {
    "mr": "हळद",
    "hi": "हल्दी"
  },
  "ginger": {
    "mr": "आले",
    "hi": "अदरक"
  },
  "grapes": {
    "mr": "द्राक्षे",
    "hi": "अंगूर"
  },
  "maize": {
    "mr": "मका",
    "hi": "मक्का"
  },
  "garlic": {
    "mr": "लसूण",
    "hi": "लहसुन"
  },
  "papaya": {
    "mr": "पपई",
    "hi": "पपीता"
  },
  "guava": {
    "mr": "पेरू",
    "hi": "अमरूद"
  },
  "lemon": {
    "mr": "लिंबू",
    "hi": "नींबू"
  },
  "mango": {
    "mr": "आंबा",
    "hi": "आम"
  },
  "marigold": {
    "mr": "झेंडू",
    "hi": "गेंदा"
  },
  "rose": {
    "mr": "गुलाब",
    "hi": "गुलाब"
  },
  "cucumber": {
    "mr": "काकडी",
    "hi": "खीरा"
  },
  "capsicum": {
    "mr": "ढोबळी मिरची",
    "hi": "शिमला मिर्च"
  },
  "cauliflower": {
    "mr": "फ्लॉवर",
    "hi": "फूलगोभी"
  },
  "cabbage": {
    "mr": "कोबी",
    "hi": "पत्तागोभी"
  },
  "select cultivar": {
    "mr": "वाण निवडा",
    "hi": "किस्म चुनें"
  },
  "select variety": {
    "mr": "वाण निवडा",
    "hi": "किस्म चुनें"
  },
  "compare all": {
    "mr": "सर्व तुलना करा",
    "hi": "सभी तुलना करें"
  },
  "compare varieties": {
    "mr": "वाण तुलना करा",
    "hi": "किस्मों की तुलना करें"
  },
  "rootstock age": {
    "mr": "रूटस्टॉक (मूळ खोड) वय",
    "hi": "रूटस्टॉक आयु"
  },
  "soil fit": {
    "mr": "मातीची सुसंगतता",
    "hi": "मिट्टी अनुकूलता"
  },
  "season fit": {
    "mr": "हंगाम सुसंगतता",
    "hi": "मौसम अनुकूलता"
  },
  "nursery hub": {
    "mr": "रोपवाटिका केंद्र",
    "hi": "नर्सरी केंद्र"
  },
  "select & book": {
    "mr": "निवडा आणि बुक करा",
    "hi": "चुनें और बुक करें"
  },
  "option a": {
    "mr": "पर्याय अ",
    "hi": "विकल्प क"
  },
  "option b": {
    "mr": "पर्याय ब",
    "hi": "विकल्प ख"
  },
  "select option a": {
    "mr": "पर्याय अ निवडा",
    "hi": "विकल्प क चुनें"
  },
  "select option b": {
    "mr": "पर्याय ब निवडा",
    "hi": "विकल्प ख चुनें"
  },
  "agronomic specification matrix": {
    "mr": "कृषी तांत्रिक वैशिष्ट्ये तक्ता",
    "hi": "कृषि तकनीकी विनिर्देश तालिका"
  },
  "switch varieties from catalog": {
    "mr": "कॅटलॉगमधून दुसरे वाण निवडा",
    "hi": "कैटलॉग से दूसरी किस्म चुनें"
  },
  "sowing instructions": {
    "mr": "पेरणी मार्गदर्शन",
    "hi": "बुवाई निर्देश"
  },
  "germination rate": {
    "mr": "उगवण क्षमता",
    "hi": "अंकुरण दर"
  },
  "maturity duration": {
    "mr": "पक्वता कालावधी",
    "hi": "परिपक्वता अवधि"
  },
  "soil suitability": {
    "mr": "मातीची योग्यता",
    "hi": "मिट्टी उपयुक्तता"
  },
  "physical purity": {
    "mr": "भौतिक शुद्धता",
    "hi": "भौतिक शुद्धता"
  },
  "seed treatment": {
    "mr": "बीज प्रक्रिया",
    "hi": "बीज उपचार"
  },
  "crop type": {
    "mr": "पिकाचा प्रकार",
    "hi": "फसल का प्रकार"
  },
  "variety / hybrid": {
    "mr": "वाण / संकरित",
    "hi": "किस्म / हाइब्रिड"
  },
  "checkout": {
    "mr": "चेकआउट",
    "hi": "चेकआउट"
  },
  "proceed to checkout": {
    "mr": "खरेदीसाठी पुढे जा",
    "hi": "चेकआउट के लिए आगे बढ़ें"
  },
  "place order": {
    "mr": "ऑर्डर निश्चित करा",
    "hi": "ऑर्डर दें"
  },
  "book now": {
    "mr": "आता बुक करा",
    "hi": "अभी बुक करें"
  },
  "buy now": {
    "mr": "आता खरेदी करा",
    "hi": "अभी खरीदें"
  },
  "add to cart": {
    "mr": "कार्टमध्ये जोडा",
    "hi": "कार्ट में जोड़ें"
  },
  "added to cart": {
    "mr": "कार्टमध्ये जोडले!",
    "hi": "कार्ट में जोड़ा गया!"
  },
  "in stock": {
    "mr": "उपलब्ध",
    "hi": "उपलब्ध"
  },
  "out of stock": {
    "mr": "साठा संपला",
    "hi": "स्टॉक समाप्त"
  },
  "limited stock": {
    "mr": "मर्यादित साठा",
    "hi": "सीमित स्टॉक"
  },
  "total payable": {
    "mr": "एकूण देय रक्कम",
    "hi": "कुल देय राशि"
  },
  "total": {
    "mr": "एकूण",
    "hi": "कुल"
  },
  "subtotal": {
    "mr": "उप-एकूण",
    "hi": "उप-योग"
  },
  "discount": {
    "mr": "सवलत",
    "hi": "छूट"
  },
  "free": {
    "mr": "मोफत",
    "hi": "मुफ़्त"
  },
  "free delivery": {
    "mr": "मोफत वितरण",
    "hi": "मुफ़्त डिलीवरी"
  },
  "estimated delivery": {
    "mr": "अंदाजे वितरण",
    "hi": "अनुमानित डिलीवरी"
  },
  "farm delivery": {
    "mr": "शेतात पोहोच",
    "hi": "खेत पर डिलीवरी"
  },
  "express farm delivery by tomorrow": {
    "mr": "उद्यापर्यंत शेतात जलद पोहोच",
    "hi": "कल तक खेत पर एक्सप्रेस डिलीवरी"
  },
  "store pickup available today": {
    "mr": "आजच दुकानातून पिकअप उपलब्ध",
    "hi": "आज ही दुकान से पिकअप उपलब्ध"
  },
  "shop pickup": {
    "mr": "दुकान पिकअप",
    "hi": "दुकान पिकअप"
  },
  "delivering to": {
    "mr": "वितरण पत्ता",
    "hi": "डिलीवरी का पता"
  },
  "deliver here": {
    "mr": "येथे वितरित करा",
    "hi": "यहाँ डिलीवर करें"
  },
  "change": {
    "mr": "बदला",
    "hi": "बदलें"
  },
  "remove": {
    "mr": "काढून टाका",
    "hi": "हटाएं"
  },
  "save for later": {
    "mr": "नंतरसाठी जतन करा",
    "hi": "बाद के लिए सहेजें"
  },
  "continue shopping": {
    "mr": "आणखी खरेदी करा",
    "hi": "खरीदारी जारी रखें"
  },
  "your cart is empty": {
    "mr": "तुमची खरेदी कार्ट रिकामी आहे",
    "hi": "आपकी कार्ट खाली है"
  },
  "explore products": {
    "mr": "उत्पादने पहा",
    "hi": "उत्पाद देखें"
  },
  "order summary": {
    "mr": "ऑर्डर तपशील",
    "hi": "ऑर्डर सारांश"
  },
  "bill summary": {
    "mr": "बिल तपशील",
    "hi": "बिल सारांश"
  },
  "cash on delivery": {
    "mr": "डिलिव्हरीवर रोख (COD)",
    "hi": "डिलीवरी पर नकद (COD)"
  },
  "cash on delivery (cod)": {
    "mr": "डिलिव्हरीवर रोख (COD)",
    "hi": "डिलीवरी पर नकद (COD)"
  },
  "instant upi / qr": {
    "mr": "तातडीने यूपीआय / क्यूआर",
    "hi": "त्वरित यूपीआई / क्यूआर"
  },
  "kisan credit card": {
    "mr": "किसान क्रेडिट कार्ड (KCC)",
    "hi": "किसान क्रेडिट कार्ड (KCC)"
  },
  "payment method": {
    "mr": "पेमेंट पद्धत निवडा",
    "hi": "भुगतान विधि चुनें"
  },
  "delivery method": {
    "mr": "वितरण पद्धत निवडा",
    "hi": "डिलीवरी का प्रकार चुनें"
  },
  "view all": {
    "mr": "सर्व पहा",
    "hi": "सभी देखें"
  },
  "view all >": {
    "mr": "सर्व पहा >",
    "hi": "सभी देखें >"
  },
  "quick view": {
    "mr": "जलद दृश्य",
    "hi": "त्वरित दृश्य"
  },
  "filters": {
    "mr": "फिल्टर्स",
    "hi": "फ़िल्टर"
  },
  "search": {
    "mr": "शोधा",
    "hi": "खोजें"
  },
  "15-min price lock active": {
    "mr": "१५ मिनिटे दर हमी सक्रिय",
    "hi": "१५ मिनट मूल्य लॉक सक्रिय"
  },
  "price locked & stock reserved": {
    "mr": "दर निश्चित आणि साठा आरक्षित",
    "hi": "मूल्य लॉक और स्टॉक आरक्षित"
  },
  "govt certified": {
    "mr": "शासकीय प्रमाणित",
    "hi": "सरकारी प्रमाणित"
  },
  "govt subsidy verified": {
    "mr": "शासकीय अनुदान प्रमाणित",
    "hi": "सरकारी सब्सिडी सत्यापित"
  },
  "100% genuine": {
    "mr": "१००% अस्सल खात्री",
    "hi": "१००% असली और प्रामाणिक"
  },
  "icar certified": {
    "mr": "आयसीएआर प्रमाणित",
    "hi": "आईसीएआर प्रमाणित"
  },
  "escrow protected": {
    "mr": "एस्क्रो सुरक्षित व्यवहार",
    "hi": "एस्क्रो सुरक्षित"
  },
  "certified saplings": {
    "mr": "प्रमाणित रोपे",
    "hi": "प्रमाणित पौधे"
  },
  "pay on delivery": {
    "mr": "डिलिव्हरीवर पैसे द्या",
    "hi": "डिलीवरी पर भुगतान करें"
  },
  "easy return": {
    "mr": "सुलभ परतावा",
    "hi": "आसान वापसी"
  },
  "damaged goods": {
    "mr": "नुकसान भरपाई हमी",
    "hi": "क्षतिपूर्ति गारंटी"
  },
  "kisan verified": {
    "mr": "कृषी पडताळणीकृत",
    "hi": "किसान सत्यापित"
  },
  "pending": {
    "mr": "प्रलंबित",
    "hi": "लंबित"
  },
  "approved": {
    "mr": "मंजूर",
    "hi": "स्वीकृत"
  },
  "rejected": {
    "mr": "नाकारले",
    "hi": "अस्वीकृत"
  },
  "more info": {
    "mr": "माहिती आवश्यक",
    "hi": "अधिक जानकारी आवश्यक"
  },
  "in progress": {
    "mr": "सुरु आहे",
    "hi": "प्रगति पर है"
  },
  "confirmed": {
    "mr": "निश्चित झाले",
    "hi": "पुष्ट किया गया"
  },
  "ready for dispatch": {
    "mr": "वितरणासाठी तयार",
    "hi": "डिस्पैच के लिए तैयार"
  },
  "dispatched": {
    "mr": "रवाना झाले",
    "hi": "भेज दिया गया"
  },
  "in transit": {
    "mr": "वाहतुकीमध्ये आहे",
    "hi": "रास्ते में है"
  },
  "delivered": {
    "mr": "वितरित झाले",
    "hi": "डिलीवर किया गया"
  },
  "completed": {
    "mr": "पूर्ण झाले",
    "hi": "पूर्ण हुआ"
  },
  "cancelled": {
    "mr": "रद्द झाले",
    "hi": "रद्द किया गया"
  },
  "active": {
    "mr": "सक्रिय",
    "hi": "सक्रिय"
  },
  "inactive": {
    "mr": "निष्क्रिय",
    "hi": "निष्क्रिय"
  },
  "in review": {
    "mr": "तपासणी सुरु",
    "hi": "समीक्षाधीन"
  },
  "uploaded": {
    "mr": "अपलोड झाले",
    "hi": "अपलोड किया गया"
  },
  "verified": {
    "mr": "पडताळणी पूर्ण",
    "hi": "सत्यापित"
  },
  "draft": {
    "mr": "मसुदा",
    "hi": "प्रारूप"
  },
  "today's sales": {
    "mr": "आजची एकूण विक्री",
    "hi": "आज की कुल बिक्री"
  },
  "business summary": {
    "mr": "व्यवसाय आढावा",
    "hi": "व्यवसाय समीक्षा"
  },
  "total orders": {
    "mr": "एकूण ऑर्डर्स",
    "hi": "कुल ऑर्डर्स"
  },
  "new pending": {
    "mr": "नवीन प्रलंबित",
    "hi": "नए लंबित"
  },
  "new orders": {
    "mr": "नवीन ऑर्डर्स",
    "hi": "नए ऑर्डर्स"
  },
  "stock warnings": {
    "mr": "कमी साठा सूचना",
    "hi": "स्टॉक चेतावनी"
  },
  "critical stock alerts": {
    "mr": "महत्त्वाच्या साठा सूचना",
    "hi": "महत्वपूर्ण स्टॉक चेतावनी"
  },
  "quick restock": {
    "mr": "तात्काळ साठा वाढवा",
    "hi": "त्वरित रीस्टॉक करें"
  },
  "update stock": {
    "mr": "साठा अपडेट करा",
    "hi": "स्टॉक अपडेट करें"
  },
  "mark available": {
    "mr": "उपलब्ध करा",
    "hi": "उपलब्ध चिह्नित करें"
  },
  "recent orders": {
    "mr": "अलीकडील ऑर्डर्स",
    "hi": "हाल के ऑर्डर्स"
  },
  "top-selling agri inputs": {
    "mr": "सर्वाधिक खपाची कृषी उत्पादने",
    "hi": "शीर्ष बिकने वाले कृषि उत्पाद"
  },
  "this week": {
    "mr": "या आठवड्यात",
    "hi": "इस सप्ताह"
  },
  "this month": {
    "mr": "या महिन्यात",
    "hi": "इस महीने"
  },
  "high demand": {
    "mr": "उच्च मागणी",
    "hi": "अधिक मांग"
  },
  "fast moving": {
    "mr": "जलद विक्री",
    "hi": "तेजी से बिकने वाला"
  },
  "shop identity": {
    "mr": "कृषी केंद्र तपशील",
    "hi": "दुकान पहचान विवरण"
  },
  "owner name": {
    "mr": "मालकाचे नाव",
    "hi": "मालिक का नाम"
  },
  "registered mobile": {
    "mr": "नोंदणीकृत मोबाईल",
    "hi": "पंजीकृत मोबाइल"
  },
  "application id": {
    "mr": "अर्ज क्रमांक",
    "hi": "आवेदन संख्या"
  },
  "application details": {
    "mr": "भरलेला तपशील",
    "hi": "आवेदन विवरण"
  },
  "uploaded documents & licenses": {
    "mr": "अपलोड केलेली कागदपत्रे व परवाने",
    "hi": "अपलोड किए गए दस्तावेज़ और लाइसेंस"
  },
  "refresh status": {
    "mr": "स्थिती तपासा",
    "hi": "स्थिति ताज़ा करें"
  },
  "edit application": {
    "mr": "अर्ज संपादित करा",
    "hi": "आवेदन संपादित करें"
  },
  "seller support": {
    "mr": "विक्रेता मदत कक्ष",
    "hi": "विक्रेता सहायता"
  },
  "store administration": {
    "mr": "दुकान प्रशासन",
    "hi": "दुकान प्रशासन"
  },
  "edit shop details": {
    "mr": "दुकानाची माहिती बदला",
    "hi": "दुकान विवरण संपादित करें"
  },
  "manage business documents": {
    "mr": "व्यवसाय कागदपत्रे व्यवस्थापन",
    "hi": "व्यावसायिक दस्तावेज़ प्रबंधन"
  },
  "notification & sms alert settings": {
    "mr": "सूचना व एसएमएस सेटिंग्ज",
    "hi": "सूचना और एसएमएस सेटिंग्स"
  },
  "physical store address": {
    "mr": "दुकानाचा प्रत्यक्ष पत्ता",
    "hi": "दुकान का वास्तविक पता"
  },
  "calibrate location": {
    "mr": "स्थान अचूक करा",
    "hi": "स्थान अंशांकित करें"
  },
  "view on google maps": {
    "mr": "गुगल मॅप्सवर पहा",
    "hi": "गूगल मैप्स पर देखें"
  },
  "accept order": {
    "mr": "ऑर्डर स्वीकारा",
    "hi": "ऑर्डर स्वीकारें"
  },
  "reject": {
    "mr": "नाकारा",
    "hi": "अस्वीकार करें"
  },
  "track delivery": {
    "mr": "वितरण मागोवा",
    "hi": "डिलीवरी ट्रैक करें"
  },
  "stock adjustment dialog": {
    "mr": "साठा बदल संवाद",
    "hi": "स्टॉक समायोजन संवाद"
  },
  "verify pickup otp": {
    "mr": "पिकअप ओटीपी पडताळणी",
    "hi": "पिकअप ओटीपी सत्यापन"
  },
  "packaging & inventory": {
    "mr": "पॅकिंग आणि साठा तपशील",
    "hi": "पैकेजिंग और स्टॉक विवरण"
  },
  "pricing & tax structure": {
    "mr": "दर आणि कर रचना (₹)",
    "hi": "मूल्य और कर संरचना (₹)"
  },
  "itemized tax invoice breakdown": {
    "mr": "तपशीलवार कर बीजक (इन्व्हॉइस)",
    "hi": "मदवार कर इनवॉयस विवरण"
  },
  "financial statement": {
    "mr": "आर्थिक विवरण",
    "hi": "वित्तीय विवरण"
  },
  "estimated net payout": {
    "mr": "अंदाजे निव्वळ जमा रक्कम",
    "hi": "अनुमानित शुद्ध भुगतान"
  },
  "customer otp verification": {
    "mr": "ग्राहक ओटीपी पडताळणी",
    "hi": "ग्राहक ओटीपी सत्यापन"
  },
  "batch lot allocation and qr seal": {
    "mr": "बॅच वाटप आणि क्यूआर सील",
    "hi": "बैच आवंटन और क्यूआर सील"
  },
  "ai crop advisor": {
    "mr": "एआय पीक सल्लागार",
    "hi": "एआई फसल सलाहकार"
  },
  "precision agronomic crop matcher": {
    "mr": "अचूक कृषी पीक सल्लागार",
    "hi": "सटीक कृषि फसल सलाहकार"
  },
  "farm parameters": {
    "mr": "शेती निकष माहिती",
    "hi": "खेत मापदंड जानकारी"
  },
  "district / region": {
    "mr": "जिल्हा / परिसर",
    "hi": "ज़िला / क्षेत्र"
  },
  "farm land size (in acres)": {
    "mr": "शेतजमीन क्षेत्र (एकर)",
    "hi": "खेत का आकार (एकड़)"
  },
  "farm land size (in acres) *": {
    "mr": "शेतजमीन क्षेत्र (एकर) *",
    "hi": "खेत का आकार (एकड़) *"
  },
  "total farm land size (acres)": {
    "mr": "एकूण शेतजमीन क्षेत्र (एकर)",
    "hi": "कुल खेत का आकार (एकड़)"
  },
  "primary cultivated crops": {
    "mr": "मुख्य लागवड पिके",
    "hi": "प्रमुख फसलें"
  },
  "acres": {
    "mr": "एकर",
    "hi": "एकड़"
  },
  "soil type": {
    "mr": "मातीचा प्रकार",
    "hi": "मिट्टी का प्रकार"
  },
  "water source & irrigation": {
    "mr": "पाण्याचा स्त्रोत व सिंचन",
    "hi": "जल स्रोत और सिंचाई"
  },
  "preferred category": {
    "mr": "पसंतीची वर्गवारी",
    "hi": "पसंदीदा श्रेणी"
  },
  "estimated investment budget": {
    "mr": "अंदाजे भांडवली खर्च",
    "hi": "अनुमानित निवेश बजट"
  },
  "run realtime ai evaluation": {
    "mr": "एआय विश्लेषण सुरु करा",
    "hi": "एआई मूल्यांकन शुरू करें"
  },
  "match": {
    "mr": "योग्य वाण जुळणी",
    "hi": "उपयुक्तता मिलान"
  },
  "best season": {
    "mr": "उत्कृष्ट हंगाम",
    "hi": "सर्वोत्तम मौसम"
  },
  "expected yield": {
    "mr": "अपेक्षित उत्पादन",
    "hi": "अपेक्षित उपज"
  },
  "water need": {
    "mr": "पाण्याची गरज",
    "hi": "पानी की आवश्यकता"
  },
  "est. profit/acre": {
    "mr": "अंदाजे नफा / एकर",
    "hi": "अनुमानित लाभ / एकड़"
  },
  "book this seedling with escrow": {
    "mr": "एस्क्रो सुरक्षेसह हे रोप बुक करा",
    "hi": "एस्क्रो सुरक्षा के साथ यह पौधा बुक करें"
  },
  "preferred language": {
    "mr": "पसंतीची भाषा",
    "hi": "पसंदीदा भाषा"
  },
  "choose language": {
    "mr": "भाषा निवडा",
    "hi": "भाषा चुनें"
  },
  "english": {
    "mr": "English",
    "hi": "English"
  },
  "marathi": {
    "mr": "मराठी",
    "hi": "मराठी"
  },
  "hindi": {
    "mr": "हिन्दी",
    "hi": "हिन्दी"
  },
  "active:": {
    "mr": "सक्रिय भाषा:",
    "hi": "सक्रिय भाषा:"
  },
  "(tap to change)": {
    "mr": "(बदलण्यासाठी टॅप करा)",
    "hi": "(बदलने के लिए टैप करें)"
  },
  "save": {
    "mr": "जतन करा",
    "hi": "सहेजें"
  },
  "cancel": {
    "mr": "रद्द करा",
    "hi": "रद्द करें"
  },
  "submit": {
    "mr": "दाखल करा",
    "hi": "जमा करें"
  },
  "continue": {
    "mr": "पुढे जा",
    "hi": "आगे बढ़ें"
  },
  "back": {
    "mr": "मागे",
    "hi": "वापस"
  },
  "edit": {
    "mr": "संपादित करा",
    "hi": "संपादित करें"
  },
  "delete": {
    "mr": "हटवा",
    "hi": "हटाएं"
  },
  "ok": {
    "mr": "ठीक आहे",
    "hi": "ठीक है"
  },
  "done": {
    "mr": "पूर्ण",
    "hi": "संपन्न"
  },
  "confirm": {
    "mr": "निश्चित करा",
    "hi": "पुष्टि करें"
  },
  "apply": {
    "mr": "लागू करा",
    "hi": "लागू करें"
  },
  "clear": {
    "mr": "साफ करा",
    "hi": "साफ़ करें"
  },
  "loading...": {
    "mr": "लोड होत आहे...",
    "hi": "लोड हो रहा है..."
  },
  "call": {
    "mr": "कॉल करा",
    "hi": "कॉल करें"
  },
  "rate & review": {
    "mr": "अभिप्राय आणि रेटिंग",
    "hi": "रेटिंग और समीक्षा"
  },
  "namaste,": {
    "mr": "नमस्ते,",
    "hi": "नमस्ते,"
  },
  "track order": {
    "mr": "ऑर्डर मागोवा",
    "hi": "ऑर्डर ट्रैक करें"
  },
  "booking confirmed!": {
    "mr": "बुकिंग निश्चित झाली! 🌾",
    "hi": "बुकिंग कन्फर्म हो गई! 🌾"
  },
  "booking confirmed! 🌾": {
    "mr": "बुकिंग निश्चित झाली! 🌾",
    "hi": "बुकिंग कन्फर्म हो गई! 🌾"
  },
  "return to dashboard": {
    "mr": "डॅशबोर्डवर परत जा",
    "hi": "डैशबोर्ड पर लौटें"
  },
  "order identifier": {
    "mr": "ऑर्डर क्रमांक",
    "hi": "ऑर्डर पहचान संख्या"
  },
  "escrow active": {
    "mr": "एस्क्रो सक्रिय",
    "hi": "एस्क्रो सक्रिय"
  },
  "seedling cultivar:": {
    "mr": "रोपाचे वाण:",
    "hi": "पौधे की किस्म:"
  },
  "quantity booked:": {
    "mr": "बुक केलेले नग:",
    "hi": "बुक की गई मात्रा:"
  },
  "advance paid (20%):": {
    "mr": "आगाऊ रक्कम (२०%):",
    "hi": "अग्रिम भुगतान (२०%):"
  },
  "balance on farm delivery:": {
    "mr": "शेतावर देय उर्वरित रक्कम:",
    "hi": "खेत पर शेष देय राशि:"
  },
  "delivery destination:": {
    "mr": "वितरण पत्ता:",
    "hi": "डिलीवरी का पता:"
  },
  "tracking reference:": {
    "mr": "ट्रॅकिंग संदर्भ क्रमांक:",
    "hi": "ट्रैकिंग संदर्भ:"
  },
  "track order & live temperature": {
    "mr": "थेट तापमान व ऑर्डर मागोवा",
    "hi": "लाइव तापमान और ऑर्डर ट्रैक करें"
  },
  "fill your farm land details to generate scientifically optimal seedling recommendations with maximum profit yield.": {
    "mr": "Fill your farm जमीन तपशील to generate scientifically उत्कृष्ट seedling recommendations with maximum नफा yield.",
    "hi": "Fill your farm भूमि विवरण to generate scientifically इष्टतम seedling recommendations with maximum लाभ yield."
  },
  "your certified seedling batch has been secured with 20% advance locked in govt. escrow.": {
    "mr": "Your certified seedling batch has been secured with 20% advance locked in शासकीय. Escrow.",
    "hi": "Your certified seedling batch has been secured with 20% advance locked in सरकारी. Escrow."
  },
  "the nursery is preparing root-hardening and aerated transit crates for dispatch. you will receive sms & whatsapp updates.": {
    "mr": "The nursery is preparing मुळे-hardening and aerated transit crates for रवाना. You will receive SMS & WhatsApp updates.",
    "hi": "The nursery is preparing जड़ें-hardening and aerated transit crates for डिस्पैच. You will receive SMS & WhatsApp updates."
  },
  "search crop name, cultivar variety...": {
    "mr": "Search crop नाव, वाण वाण...",
    "hi": "Search crop नाम, किस्म किस्म..."
  },
  "items currently in cart have locked prices. jain drip lateral 100m in your saved list had a price update.": {
    "mr": "वस्तू currently in cart have locked prices. Jain Drip Lateral 100m in your जतन केलेले list had a price update.",
    "hi": "वस्तुएं currently in cart have locked prices. Jain Drip Lateral 100m in your सहेजे गए list had a price update."
  },
  "browse certified seeds, fertilizers, and agro tools directly from authorized dealers.": {
    "mr": "Browse certified seeds, fertilizers, and agro tools directly पासून authorized dealers.",
    "hi": "Browse certified seeds, fertilizers, and agro tools directly से authorized dealers."
  },
  "kisan coupon": {
    "mr": "कृषी सवलत कूपन",
    "hi": "Kisan Coupon"
  },
  "view all (4)": {
    "mr": "पहा सर्व (4)",
    "hi": "देखें सभी (4)"
  },
  "cash / upi available": {
    "mr": "रोख / यूपीआय उपलब्ध",
    "hi": "नकद / यूपीआई उपलब्ध"
  },
  "local agri delivery within 10km": {
    "mr": "Local Agri वितरण within 10km",
    "hi": "Local Agri डिलीवरी within 10km"
  },
  "applicable taxes (gst 0%)": {
    "mr": "Applicable Taxes (जीएसटी 0%)",
    "hi": "Applicable Taxes (जीएसटी 0%)"
  },
  "seeds/bio-fertilizers govt norms": {
    "mr": "Seeds/Bio-fertilizers शासकीय Norms",
    "hi": "Seeds/Bio-fertilizers सरकारी Norms"
  },
  "farmer": {
    "mr": "शेतकरी",
    "hi": "Farmer"
  },
  "add": {
    "mr": "खरेदी करा",
    "hi": "Add"
  },
  "3. confirmation": {
    "mr": "3. पुष्टीकरण",
    "hi": "3. पुष्टिकरण"
  },
  "fast route": {
    "mr": "जलद मार्ग",
    "hi": "तेज़ मार्ग"
  },
  "farm delivery /": {
    "mr": "Farm वितरण /",
    "hi": "Farm डिलीवरी /"
  },
  "shop pickup /": {
    "mr": "दुकान पिकअप /",
    "hi": "दुकान पिकअप /"
  },
  "home farm": {
    "mr": "घराची शेतजमीन",
    "hi": "Home Farm"
  },
  "gat no. 142, near someshwar temple, village niphad, taluka niphad, nashik, maharashtra - 422303": {
    "mr": "Gat No. 142, Near Someshwar Temple, गाव Niphad, तालुका Niphad, Nashik, Maharashtra - 422303",
    "hi": "Gat No. 142, Near Someshwar Temple, गांव Niphad, तहसील Niphad, Nashik, Maharashtra - 422303"
  },
  "opposite gram panchayat office • tractor road access available": {
    "mr": "Opposite Gram Panchayat Office • Tractor road access उपलब्ध",
    "hi": "Opposite Gram Panchayat Office • Tractor road access उपलब्ध"
  },
  "edit address": {
    "mr": "पत्ता बदला",
    "hi": "संपादित करें पता"
  },
  "gps geo-tagged": {
    "mr": "जीपीएस जिओ-टॅग केलेले",
    "hi": "जीपीएस जियो-टैग किया गया"
  },
  "+ add new delivery address": {
    "mr": "नवीन पत्ता जोडा",
    "hi": "+ Add नया डिलीवरी पता"
  },
  "patil krushi seva kendra (mahaagri verified)": {
    "mr": "Patil Krushi Seva Kendra (MahaAgri प्रमाणित)",
    "hi": "Patil Krushi Seva Kendra (MahaAgri सत्यापित)"
  },
  "patil krushi seva kendra (authorized dealer)": {
    "mr": "Patil Krushi Seva Kendra (Authorized विक्रेता)",
    "hi": "Patil Krushi Seva Kendra (Authorized डीलर)"
  },
  "price locked & stock reserved for this checkout session": {
    "mr": "Price Locked & साठा Reserved for this checkout session",
    "hi": "Price Locked & स्टॉक Reserved for this checkout session"
  },
  "secure": {
    "mr": "सुरक्षित",
    "hi": "सुरक्षित"
  },
  "cash on delivery (cod) /": {
    "mr": "रोख on वितरण (COD) /",
    "hi": "नकद on डिलीवरी (COD) /"
  },
  "most popular": {
    "mr": "सर्वाधिक लोकप्रिय",
    "hi": "सर्वाधिक लोकप्रिय"
  },
  "otp verification will be sent at delivery for secure handover": {
    "mr": "ओटीपी verification will be sent at वितरण for सुरक्षित हस्तांतरण",
    "hi": "ओटीपी verification will be sent at डिलीवरी for सुरक्षित सुपुर्दगी"
  },
  "instant upi / qr code": {
    "mr": "तातडीने यूपीआय / QR कोड",
    "hi": "तुरंत यूपीआई / QR कोड"
  },
  "extra ₹20 off": {
    "mr": "अतिरिक्त ₹20 सवलत",
    "hi": "अतिरिक्त ₹20 छूट"
  },
  "google pay, phonepe, paytm, bhim & any bank upi app": {
    "mr": "Google पेमेंट करा, PhonePe, Paytm, BHIM & Any Bank यूपीआय App",
    "hi": "Google भुगतान करें, PhonePe, Paytm, BHIM & Any Bank यूपीआई App"
  },
  "bhim upi": {
    "mr": "BHIM यूपीआय",
    "hi": "BHIM यूपीआई"
  },
  "kisan credit card (kcc) / rupay": {
    "mr": "Kisan Credit कार्ड (KCC) / RuPay",
    "hi": "Kisan Credit कार्ड (KCC) / RuPay"
  },
  "0% interest window": {
    "mr": "0% व्याज कालावधी",
    "hi": "0% ब्याज अवधि"
  },
  "govt subsidy dbt direct settlement": {
    "mr": "शासकीय अनुदान DBT थेट जमा रक्कम",
    "hi": "सरकारी सब्सिडी DBT सीधे भुगतान निपटान"
  },
  "govt linked": {
    "mr": "शासकीय जोडलेले",
    "hi": "सरकारी संबद्ध"
  },
  "auto-deduct eligible pm-kisan dbt subsidy balance (aadhaar linked)": {
    "mr": "Auto-deduct eligible PM-Kisan DBT अनुदान balance (आधार कार्ड जोडलेले)",
    "hi": "Auto-deduct eligible PM-Kisan DBT सब्सिडी balance (आधार कार्ड संबद्ध)"
  },
  "subtotal (2 items)": {
    "mr": "एकूण किंमत",
    "hi": "उप-योग (2 वस्तुएं)"
  },
  "agri subsidy promo ('kisankarip24')": {
    "mr": "Agri अनुदान Promo ('KISANKARIP24')",
    "hi": "Agri सब्सिडी Promo ('KISANKARIP24')"
  },
  "farm delivery charge": {
    "mr": "डिलिव्हरी शुल्क ₹80",
    "hi": "Farm डिलीवरी शुल्क"
  },
  "gst & agri cess (govt 0% exempt)": {
    "mr": "जीएसटी & Agri Cess (शासकीय 0% सूट)",
    "hi": "जीएसटी & Agri Cess (सरकारी 0% छूट)"
  },
  "krushilink farmer terms of service": {
    "mr": "KrushiLink Farmer अटी of सेवा",
    "hi": "KrushiLink Farmer शर्तें of सेवा"
  },
  "seed & fertilizer replacement policy": {
    "mr": "Seed & Fertilizer बदलून मिळणे धोरण",
    "hi": "Seed & Fertilizer प्रतिस्थापन नीति"
  },
  "100% secure checkout • bank grade ssl • duplicate order protection active": {
    "mr": "100% सुरक्षित Checkout • Bank Grade SSL • Duplicate ऑर्डर संरक्षण Active",
    "hi": "100% सुरक्षित Checkout • Bank Grade SSL • Duplicate ऑर्डर सुरक्षा Active"
  },
  "monsoon crop protection fest": {
    "mr": "पावसाळी (खरीप) Crop संरक्षण महोत्सव",
    "hi": "मानसून (खरीफ) Crop सुरक्षा महोत्सव"
  },
  "claim offer": {
    "mr": "ऑफर पहा",
    "hi": "Claim Offer"
  },
  "10% off": {
    "mr": "10% सवलत",
    "hi": "10% छूट"
  },
  "/ bottle (equivalent to 1 bag)": {
    "mr": "/ बाटली (Equivalent to 1 बॅग)",
    "hi": "/ बोतल (Equivalent to 1 बैग)"
  },
  "map view": {
    "mr": "नकाशा पहा",
    "hi": "नक्शा देखें"
  },
  "verified dealer": {
    "mr": "प्रमाणित विक्रेता",
    "hi": "सत्यापित डीलर"
  },
  "view shop": {
    "mr": "पहा दुकान",
    "hi": "देखें दुकान"
  },
  "1l pack": {
    "mr": "1L पॅक",
    "hi": "1L पैक"
  },
  "₹340 / pack": {
    "mr": "₹340 / पॅक",
    "hi": "₹340 / पैक"
  },
  "track your farm supplies & mandi delivery status": {
    "mr": "मागोवा घ्या your farm supplies & mandi वितरण status",
    "hi": "ट्रैक करें your farm supplies & mandi डिलीवरी status"
  },
  "active orders (2)": {
    "mr": "Active ऑर्डर्स (2)",
    "hi": "Active ऑर्डर्स (2)"
  },
  "live delivery update": {
    "mr": "थेट स्थिती",
    "hi": "लाइव डिलीवरी Update"
  },
  "rural dispatch vehicle is currently en route to niphad cluster. farm delivery expected by tomorrow.": {
    "mr": "Rural रवाना vehicle is currently en मार्ग to Niphad cluster. Farm वितरण expected by उद्या.",
    "hi": "Rural डिस्पैच vehicle is currently en मार्ग to Niphad cluster. Farm डिलीवरी expected by कल (आने वाला)."
  },
  "mahaagri verified": {
    "mr": "MahaAgri प्रमाणित",
    "hi": "MahaAgri सत्यापित"
  },
  "pay upon delivery": {
    "mr": "पेमेंट करा upon वितरण",
    "hi": "भुगतान करें upon डिलीवरी"
  },
  "contact seller": {
    "mr": "संपर्क Seller",
    "hi": "संपर्क Seller"
  },
  "processing /": {
    "mr": "प्रक्रिया सुरु आहे /",
    "hi": "प्रक्रिया जारी है /"
  },
  "payment verified": {
    "mr": "पेमेंट प्रमाणित",
    "hi": "भुगतान सत्यापित"
  },
  "view details": {
    "mr": "तपशील",
    "hi": "देखें विवरण"
  },
  "past order preview": {
    "mr": "मागील खरेदी",
    "hi": "Past ऑर्डर Preview"
  },
  "view all (5)": {
    "mr": "पहा सर्व (5)",
    "hi": "देखें सभी (5)"
  },
  "reorder": {
    "mr": "पुन्हा खरेदी करा",
    "hi": "Reorder"
  },
  "review seller": {
    "mr": "पुनरावलोकन Seller",
    "hi": "समीक्षा Seller"
  },
  "kisan call center": {
    "mr": "शेतकरी साहाय्य",
    "hi": "Kisan Call Center"
  },
  "search by order id, seed, fertilizer": {
    "mr": "शोध करा...",
    "hi": "Search by ऑर्डर ID, seed, fertilizer"
  },
  "product details": {
    "mr": "Product तपशील",
    "hi": "Product विवरण"
  },
  "100% genuine seed": {
    "mr": "अस्सल बियाणे",
    "hi": "100% Genuine Seed"
  },
  "govt subsidy": {
    "mr": "शासकीय अनुदान",
    "hi": "सरकारी सब्सिडी"
  },
  "182 reviews": {
    "mr": "182 अभिप्राय",
    "hi": "182 समीक्षाएं"
  },
  "incl. all taxes (gst 0%)": {
    "mr": "incl. सर्व taxes (जीएसटी 0%)",
    "hi": "incl. सभी taxes (जीएसटी 0%)"
  },
  "select pack size": {
    "mr": "पॅकेट आकार निवडा",
    "hi": "चुनें पैक आकार"
  },
  "max 10 packs per farmer quota": {
    "mr": "Max 10 packs प्रति farmer quota",
    "hi": "Max 10 packs प्रति farmer quota"
  },
  "express agri rural delivery direct to farm": {
    "mr": "Express Agri Rural वितरण थेट to farm",
    "hi": "Express Agri Rural डिलीवरी सीधे to farm"
  },
  "pick up from patil krushi seva kendra (1.4 km away)": {
    "mr": "Pick up पासून Patil Krushi Seva Kendra (1.4 km away)",
    "hi": "Pick up से Patil Krushi Seva Kendra (1.4 km away)"
  },
  "seller": {
    "mr": "विक्रेता",
    "hi": "Seller"
  },
  "312 reviews": {
    "mr": "312 अभिप्राय",
    "hi": "312 समीक्षाएं"
  },
  "1.4 km away • shop no. 14, apmc market yard, niphad": {
    "mr": "1.4 km away • दुकान No. 14, APMC Market Yard, Niphad",
    "hi": "1.4 km away • दुकान No. 14, APMC Market Yard, Niphad"
  },
  "cotton (कापूस": {
    "mr": "कपाशी)",
    "hi": "Cotton (कापूस"
  },
  "imidacloprid (sucking pest)": {
    "mr": "Imidacloprid (Sucking कीड)",
    "hi": "Imidacloprid (Sucking कीट)"
  },
  "150 - 165 days": {
    "mr": "150 - 165 दिवस",
    "hi": "150 - 165 दिन"
  },
  "medium to heavy black soil": {
    "mr": "मध्यम to भारी काळी माती",
    "hi": "मध्यम to भारी काली मिट्टी"
  },
  "7-day replacement guarantee": {
    "mr": "7-Day बदलून मिळणे Guarantee",
    "hi": "7-Day प्रतिस्थापन Guarantee"
  },
  "report inaccurate listing": {
    "mr": "चुकीची माहिती नोंदवा",
    "hi": "Report inaccurate listing"
  },
  "edit profile": {
    "mr": "प्रोफाईल बदला",
    "hi": "संपादित करें Profile"
  },
  "my orders /": {
    "mr": "My ऑर्डर्स /",
    "hi": "My ऑर्डर्स /"
  },
  "saved": {
    "mr": "जतन केलेले",
    "hi": "सहेजे गए"
  },
  "subsidy saved /": {
    "mr": "अनुदान जतन केलेले /",
    "hi": "सब्सिडी सहेजे गए /"
  },
  "account & farm settings": {
    "mr": "खाते आणि शेती माहिती",
    "hi": "ACCOUNT & FARM SETTINGS"
  },
  "saved delivery addresses": {
    "mr": "पत्ता व्यवस्थापन",
    "hi": "सहेजे गए डिलीवरी Addresses"
  },
  "payment methods & history": {
    "mr": "देयके आणि व्यवहार",
    "hi": "भुगतान Methods & History"
  },
  "upi, kisan credit card (kcc), pay on delivery": {
    "mr": "यूपीआय, Kisan Credit कार्ड (KCC), पेमेंट करा on वितरण",
    "hi": "यूपीआई, Kisan Credit कार्ड (KCC), भुगतान करें on डिलीवरी"
  },
  "my reviews & ratings": {
    "mr": "दिलेले अभिप्राय",
    "hi": "My समीक्षाएं & Ratings"
  },
  "3 shop reviews for local krushi seva kendras": {
    "mr": "3 दुकान अभिप्राय for local Krushi Seva Kendras",
    "hi": "3 दुकान समीक्षाएं for local Krushi Seva Kendras"
  },
  "help & trust": {
    "mr": "साहाय्य आणि सुरक्षा",
    "hi": "HELP & TRUST"
  },
  "kisan help & support": {
    "mr": "शेतकरी साहाय्य",
    "hi": "Kisan Help & Support"
  },
  "toll-free 1800-180-1551 • whatsapp advisory": {
    "mr": "Toll-Free 1800-180-1551 • WhatsApp सल्लागार",
    "hi": "Toll-Free 1800-180-1551 • WhatsApp सलाहकार"
  },
  "terms & privacy policy": {
    "mr": "नियम आणि अटी",
    "hi": "शर्तें & Privacy नीति"
  },
  "dedicated to india's annadata": {
    "mr": "बळीराजासाठी समर्पित",
    "hi": "Dedicated to India's Annadata"
  },
  "tap to take camera photo or pick from gallery": {
    "mr": "टॅप करा to take camera photo or pick पासून gallery",
    "hi": "टैप करें to take camera photo or pick से gallery"
  },
  "farmer full name": {
    "mr": "शेतकरी नाव",
    "hi": "Farmer पूरा नाम"
  },
  "mobile number": {
    "mr": "मोबाईल नंबर",
    "hi": "मोबाइल नंबर Number"
  },
  "farm size (acres)": {
    "mr": "जमीन (एकर)",
    "hi": "Farm आकार (Acres)"
  },
  "district": {
    "mr": "जिल्हा",
    "hi": "ज़िला"
  },
  "primary crops": {
    "mr": "मुख्य पिके",
    "hi": "Primary Crops"
  },
  "save changes": {
    "mr": "माहिती जतन करा",
    "hi": "सहेजें Changes"
  },
  "join krushilink to access verified seeds, fertilizers, mandi rates & doorstep delivery.": {
    "mr": "Join KrushiLink to access प्रमाणित seeds, fertilizers, mandi rates & doorstep वितरण.",
    "hi": "Join KrushiLink to access सत्यापित seeds, fertilizers, mandi rates & doorstep डिलीवरी."
  },
  "otp will be sent to verify this number": {
    "mr": "ओटीपी will be sent to verify this number",
    "hi": "ओटीपी will be sent to verify this number"
  },
  "verification otp will be sent to this email": {
    "mr": "Verification ओटीपी will be sent to this ईमेल",
    "hi": "Verification ओटीपी will be sent to this ईमेल"
  },
  "passwords match": {
    "mr": "पासवर्ड जुळले आहेत",
    "hi": "Passwords match"
  },
  "location & village details": {
    "mr": "पत्ता / स्थान & गाव तपशील",
    "hi": "स्थान & गांव विवरण"
  },
  "choose from pin list": {
    "mr": "निवडा पासून पिन list",
    "hi": "चुनें से पिन list"
  },
  "not in list? enter manually": {
    "mr": "स्वतः नाव लिहा",
    "hi": "Not in list? दर्ज करें manually"
  },
  "live farm address": {
    "mr": "शेताचा थेट पत्ता (Database Synced):",
    "hi": "लाइव Farm पता"
  },
  "preferred app language": {
    "mr": "पसंतीची भाषा",
    "hi": "पसंदीदा App भाषा"
  },
  "english (default)": {
    "mr": "English (मूळ)",
    "hi": "English (डिफ़ॉल्ट)"
  },
  "farm size": {
    "mr": "शेतीचे क्षेत्रफळ",
    "hi": "Farm आकार"
  },
  "primary crops grown": {
    "mr": "प्रमुख पिके",
    "hi": "Primary Crops Grown"
  },
  "select multi": {
    "mr": "निवडा multi",
    "hi": "चुनें multi"
  },
  "krushilink terms of service": {
    "mr": "KrushiLink अटी of सेवा",
    "hi": "KrushiLink शर्तें of सेवा"
  },
  "kisan privacy policy": {
    "mr": "Kisan Privacy धोरण",
    "hi": "Kisan Privacy नीति"
  },
  "create farmer account": {
    "mr": "खाते तयार करा",
    "hi": "Create Farmer Account"
  },
  "already registered?": {
    "mr": "आधीच खाते आहे का?",
    "hi": "Already registered?"
  },
  "login here": {
    "mr": "येथे लॉगिन करा",
    "hi": "Login here"
  },
  "select state": {
    "mr": "राज्य निवडा",
    "hi": "चुनें राज्य"
  },
  "no default selected • tap your state": {
    "mr": "No मूळ selected • टॅप करा your राज्य",
    "hi": "No डिफ़ॉल्ट selected • टैप करें your राज्य"
  },
  "select district": {
    "mr": "जिल्हा निवडा",
    "hi": "चुनें ज़िला"
  },
  "select village / taluka": {
    "mr": "निवडा गाव / तालुका",
    "hi": "चुनें गांव / तहसील"
  },
  "no automated places found for this pin code. please enter manually.": {
    "mr": "No automated places found for this पिन कोड. Please प्रविष्ट करा manually.",
    "hi": "No automated places found for this पिन कोड. Please दर्ज करें manually."
  },
  "not listed? enter manually": {
    "mr": "स्वतः नाव प्रविष्ट करा",
    "hi": "Not listed? दर्ज करें manually"
  },
  "e.g., ramesh tukaram patil": {
    "mr": "रमेश पाटील",
    "hi": "e.g., Ramesh Tukaram Patil"
  },
  "create strong password (min 8 char)": {
    "mr": "Create strong पासवर्ड (min 8 char)",
    "hi": "Create strong पासवर्ड (min 8 char)"
  },
  "re-enter password": {
    "mr": "Re-प्रविष्ट करा पासवर्ड",
    "hi": "Re-दर्ज करें पासवर्ड"
  },
  "enter village or taluka name": {
    "mr": "प्रविष्ट करा गाव or तालुका नाव",
    "hi": "दर्ज करें गांव or तहसील नाम"
  },
  "e.g., 5 acres": {
    "mr": "५ एकर",
    "hi": "e.g., 5 Acres"
  },
  "search district": {
    "mr": "जिल्हा शोधा...",
    "hi": "Search ज़िला"
  },
  "search village or taluka...": {
    "mr": "Search गाव or तालुका...",
    "hi": "Search गांव or तहसील..."
  },
  "shop details": {
    "mr": "कृषी केंद्र तपशील",
    "hi": "दुकान विवरण"
  },
  "mahaagri verified dealer": {
    "mr": "MahaAgri प्रमाणित विक्रेता",
    "hi": "MahaAgri सत्यापित डीलर"
  },
  "1.4 km from your farm": {
    "mr": "1.4 km पासून your farm",
    "hi": "1.4 km से your farm"
  },
  "shop no. 14, apmc market yard, niphad, nashik - 422303": {
    "mr": "दुकान No. 14, APMC Market Yard, Niphad, Nashik - 422303",
    "hi": "दुकान No. 14, APMC Market Yard, Niphad, Nashik - 422303"
  },
  "312 verified farmer reviews": {
    "mr": "312 प्रमाणित farmer अभिप्राय",
    "hi": "312 सत्यापित farmer समीक्षाएं"
  },
  "top rated in niphad tehsil": {
    "mr": "शीर्ष Rated in Niphad Tehsil",
    "hi": "शीर्ष Rated in Niphad Tehsil"
  },
  "call seller": {
    "mr": "संपर्क",
    "hi": "Call Seller"
  },
  "get directions": {
    "mr": "रस्ता दाखवा",
    "hi": "Get Directions"
  },
  "free farm delivery": {
    "mr": "Free Farm वितरण",
    "hi": "Free Farm डिलीवरी"
  },
  "soil test drop-off": {
    "mr": "माती चाचणी Drop-सवलत",
    "hi": "मिट्टी परीक्षण Drop-छूट"
  },
  "icar certified stock": {
    "mr": "ICAR Certified साठा",
    "hi": "ICAR Certified स्टॉक"
  },
  "in-stock products": {
    "mr": "In-साठा Products",
    "hi": "In-स्टॉक Products"
  },
  "showing 4 of 42 items": {
    "mr": "Showing 4 of 42 वस्तू",
    "hi": "Showing 4 of 42 वस्तुएं"
  },
  "✓ in stock": {
    "mr": "त्वरित उपलब्ध",
    "hi": "✓ In स्टॉक"
  },
  "farmer community reviews": {
    "mr": "Farmer Community अभिप्राय",
    "hi": "Farmer Community समीक्षाएं"
  },
  "verified fertilizer purchase": {
    "mr": "प्रमाणित Fertilizer Purchase",
    "hi": "सत्यापित Fertilizer Purchase"
  },
  "search in this shop (seeds, spray...)": {
    "mr": "Search in this दुकान (seeds, spray...)",
    "hi": "Search in this दुकान (seeds, spray...)"
  },
  "choose an account": {
    "mr": "निवडा an account",
    "hi": "चुनें an account"
  },
  "fast, secure google sign in synced in realtime with database.": {
    "mr": "जलद, सुरक्षित Google Sign In synced in realtime with database.",
    "hi": "तेज़, सुरक्षित Google Sign In synced in realtime with database."
  },
  "govt. icar audited & realtime db connected": {
    "mr": "शासकीय. ICAR Audited & Realtime DB Connected",
    "hi": "सरकारी. ICAR Audited & Realtime DB Connected"
  },
  "optimal season for root-hardened pomegranate & grafted mango rootstocks.": {
    "mr": "उत्कृष्ट हंगाम for मुळे-hardened pomegranate & grafted mango rootstocks.",
    "hi": "इष्टतम मौसम for जड़ें-hardened pomegranate & grafted mango rootstocks."
  },
  "choose crop": {
    "mr": "निवडा Crop",
    "hi": "चुनें Crop"
  },
  "verified cultivars": {
    "mr": "प्रमाणित Cultivars",
    "hi": "सत्यापित Cultivars"
  },
  "map & distance": {
    "mr": "नकाशा & Distance",
    "hi": "नक्शा & Distance"
  },
  "yield & root health": {
    "mr": "Yield & मुळे आरोग्य",
    "hi": "Yield & जड़ें स्वास्थ्य"
  },
  "live escrow track": {
    "mr": "थेट (लाईव्ह) Escrow मागोवा घ्या",
    "hi": "लाइव Escrow ट्रैक करें"
  },
  "verified hi-tech nurseries": {
    "mr": "प्रमाणित Hi-Tech Nurseries",
    "hi": "सत्यापित Hi-Tech Nurseries"
  },
  "govt. audited & icar certified partners": {
    "mr": "शासकीय. Audited & ICAR Certified Partners",
    "hi": "सरकारी. Audited & ICAR Certified Partners"
  },
  "govt. audited": {
    "mr": "शासकीय. Audited",
    "hi": "सरकारी. Audited"
  },
  "season ready seedlings": {
    "mr": "हंगाम Ready Seedlings",
    "hi": "मौसम Ready Seedlings"
  },
  "true-to-type root-hardened stock": {
    "mr": "True-to-Type मुळे-Hardened साठा",
    "hi": "True-to-Type जड़ें-Hardened स्टॉक"
  },
  "all crops": {
    "mr": "सर्व Crops",
    "hi": "सभी Crops"
  },
  "per sapling": {
    "mr": "प्रति Sapling",
    "hi": "प्रति Sapling"
  },
  "search crops, grafted varieties or nurseries...": {
    "mr": "Search crops, grafted वाण or nurseries...",
    "hi": "Search crops, grafted किस्में or nurseries..."
  },
  "agri-van live tracking": {
    "mr": "Agri-Van थेट (लाईव्ह) मागोवा",
    "hi": "Agri-Van लाइव ट्रैकिंग"
  },
  "live gps": {
    "mr": "थेट (लाईव्ह) जीपीएस",
    "hi": "लाइव जीपीएस"
  },
  "confirm delivery": {
    "mr": "डिलिव्हरी पूर्ण",
    "hi": "Confirm डिलीवरी"
  },
  "login to access verified agricultural inputs, live mandi rates, and shop orders.": {
    "mr": "Login to access प्रमाणित agricultural inputs, थेट (लाईव्ह) Mandi rates, and दुकान ऑर्डर्स.",
    "hi": "Login to access सत्यापित agricultural inputs, लाइव Mandi rates, and दुकान ऑर्डर्स."
  },
  "farmer name": {
    "mr": "शेतकऱ्याचे नाव",
    "hi": "Farmer नाम"
  },
  "your name will appear on the farmer dashboard & invoices": {
    "mr": "Your नाव will appear on the farmer dashboard & invoices",
    "hi": "Your नाम will appear on the farmer dashboard & invoices"
  },
  "mobile number or email": {
    "mr": "मोबाईल किंवा ईमेल",
    "hi": "मोबाइल नंबर Number or ईमेल"
  },
  "valid 10-digit mobile number or personal email required": {
    "mr": "वैध 10-digit मोबाईल नंबर number or personal ईमेल required",
    "hi": "वैध 10-digit मोबाइल नंबर number or personal ईमेल required"
  },
  "remember me": {
    "mr": "मला लक्षात ठेवा",
    "hi": "Remember Me"
  },
  "or continue with": {
    "mr": "किंवा यासह सुरू ठेवा",
    "hi": "Or continue with"
  },
  "continue with google": {
    "mr": "गुगलसह सुरू ठेवा",
    "hi": "Continue with Google"
  },
  "create an account": {
    "mr": "नवीन खाते तयार करा",
    "hi": "Create an Account"
  },
  "live db engine": {
    "mr": "थेट (लाईव्ह) DB Engine",
    "hi": "लाइव DB Engine"
  },
  "kisan verified secure login • 256-bit encrypted": {
    "mr": "Kisan प्रमाणित सुरक्षित Login • 256-bit Encrypted",
    "hi": "Kisan सत्यापित सुरक्षित Login • 256-bit Encrypted"
  },
  "role matched from sqlite database. ready for respective dashboard integration as per your next instructions.": {
    "mr": "Role matched पासून SQLite database. Ready for respective dashboard integration as प्रति your next instructions.",
    "hi": "Role matched से SQLite database. Ready for respective dashboard integration as प्रति your next instructions."
  },
  "continue to app": {
    "mr": "पुढे सुरू ठेवा",
    "hi": "Continue to App"
  },
  "e.g. rahul patil": {
    "mr": "राहुल पाटील",
    "hi": "e.g. Rahul Patil"
  },
  "total amount": {
    "mr": "एकूण रक्कम",
    "hi": "कुल राशि"
  },
  "certified rootstock": {
    "mr": "Certified रूटस्टॉक (मूळ खोड)",
    "hi": "Certified रूटस्टॉक"
  },
  "view catalog": {
    "mr": "पहा Catalog",
    "hi": "देखें Catalog"
  },
  "search nursery name, location, taluka...": {
    "mr": "Search nursery नाव, पत्ता / स्थान, तालुका...",
    "hi": "Search nursery नाम, स्थान, तहसील..."
  },
  "+ write a review": {
    "mr": "+ Write a पुनरावलोकन",
    "hi": "+ Write a समीक्षा"
  },
  "no reviews yet. be the first farmer to review this nursery!": {
    "mr": "No अभिप्राय yet. Be the first farmer to पुनरावलोकन this nursery!",
    "hi": "No समीक्षाएं yet. Be the first farmer to समीक्षा this nursery!"
  },
  "100% verified agriculture portal": {
    "mr": "100% प्रमाणित Agriculture Portal",
    "hi": "100% सत्यापित Agriculture Portal"
  },
  "tap or drag red pin to exact farm/shop spot": {
    "mr": "टॅप करा or drag तांबडी पिन to exact farm/दुकान spot",
    "hi": "टैप करें or drag लाल पिन to exact farm/दुकान spot"
  },
  "detected location": {
    "mr": "ओळखलेले ठिकाण:",
    "hi": "Detected स्थान"
  },
  "confirm location": {
    "mr": "स्थान निश्चित करा",
    "hi": "Confirm स्थान"
  },
  "advance 20% escrow amount": {
    "mr": "Advance 20% Escrow रक्कम",
    "hi": "Advance 20% Escrow राशि"
  },
  "select payment method": {
    "mr": "निवडा पेमेंट पद्धत",
    "hi": "चुनें भुगतान विधि"
  },
  "instant": {
    "mr": "तातडीने",
    "hi": "तुरंत"
  },
  "icar escrow security guarantee": {
    "mr": "ICAR Escrow सुरक्षा Guarantee",
    "hi": "ICAR Escrow सुरक्षा Guarantee"
  },
  "your advance payment is held safely in kisan nursery escrow and is not released to the nursery until you verify sapling root health and genuine cultivar authenticity at your farm.": {
    "mr": "Your advance पेमेंट is held safely in Kisan Nursery Escrow and is not released to the nursery until you verify sapling मुळे आरोग्य and genuine वाण authenticity at your farm.",
    "hi": "Your advance भुगतान is held safely in Kisan Nursery Escrow and is not released to the nursery until you verify sapling जड़ें स्वास्थ्य and genuine किस्म authenticity at your farm."
  },
  "saved farms": {
    "mr": "जतन केलेले Farms",
    "hi": "सहेजे गए Farms"
  },
  "farm & contact information": {
    "mr": "Farm & संपर्क माहिती",
    "hi": "Farm & संपर्क जानकारी"
  },
  "full name": {
    "mr": "पूर्ण नाव",
    "hi": "पूरा नाम"
  },
  "home / farm district": {
    "mr": "Home / Farm जिल्हा",
    "hi": "Home / Farm ज़िला"
  },
  "govt. icar audited nursery partner": {
    "mr": "शासकीय. ICAR Audited Nursery Partner",
    "hi": "सरकारी. ICAR Audited Nursery Partner"
  },
  "rate sapling quality & root health": {
    "mr": "Rate Sapling Quality & मुळे आरोग्य",
    "hi": "Rate Sapling Quality & जड़ें स्वास्थ्य"
  },
  "tap stars to rate your experience": {
    "mr": "टॅप करा तारे to rate your अनुभव",
    "hi": "टैप करें सितारे to rate your अनुभव"
  },
  "cultivar variety bought (optional)": {
    "mr": "वाण वाण Bought (Optional)",
    "hi": "किस्म किस्म Bought (Optional)"
  },
  "post verified review in realtime": {
    "mr": "प्रसिद्ध करा प्रमाणित पुनरावलोकन in Realtime",
    "hi": "पोस्ट करें सत्यापित समीक्षा in Realtime"
  },
  "describe root vitality, graft junction healing, packing crates, or transit temperature experience...": {
    "mr": "Describe मुळे सशक्तता, graft junction healing, packing crates, or transit तापमान अनुभव...",
    "hi": "Describe जड़ें जीवन शक्ति, graft junction healing, packing crates, or transit तापमान अनुभव..."
  },
  "security protocol": {
    "mr": "सुरक्षा",
    "hi": "सुरक्षा Protocol"
  },
  "reset your password": {
    "mr": "तुमचा पासवर्ड रीसेट करा",
    "hi": "Reset Your पासवर्ड"
  },
  "enter your registered email address to receive a secure one-time verification code.": {
    "mr": "प्रविष्ट करा your registered ईमेल पत्ता to receive a सुरक्षित one-time verification कोड.",
    "hi": "दर्ज करें your registered ईमेल पता to receive a सुरक्षित one-time verification कोड."
  },
  "1. request code": {
    "mr": "1. Request कोड",
    "hi": "1. Request कोड"
  },
  "2. enter otp": {
    "mr": "2. प्रविष्ट करा ओटीपी",
    "hi": "2. दर्ज करें ओटीपी"
  },
  "3. new password": {
    "mr": "3. नवीन पासवर्ड",
    "hi": "3. नया पासवर्ड"
  },
  "email otp": {
    "mr": "ईमेल ओटीपी",
    "hi": "ईमेल ओटीपी"
  },
  "we will transmit an instant 6-digit otp to this registered email profile. work/professional emails are rejected.": {
    "mr": "We will transmit an तातडीने 6-digit ओटीपी to this registered ईमेल profile. Work/professional emails are rejected.",
    "hi": "We will transmit an तुरंत 6-digit ओटीपी to this registered ईमेल profile. Work/professional emails are rejected."
  },
  "send verification code": {
    "mr": "पडताळणी कोड पाठवा",
    "hi": "भेजें Verification कोड"
  },
  "password reset is strictly enforced via real backend cryptographic tokens, email otp dispatch (smtp), and secure database hashing. no sms otp is used.": {
    "mr": "पासवर्ड reset is strictly enforced via real backend cryptographic tokens, ईमेल ओटीपी रवाना (SMTP), and सुरक्षित database hashing. No SMS ओटीपी is used.",
    "hi": "पासवर्ड reset is strictly enforced via real backend cryptographic tokens, ईमेल ओटीपी डिस्पैच (SMTP), and सुरक्षित database hashing. No SMS ओटीपी is used."
  },
  "back to login": {
    "mr": "लॉगिनकडे परत जा",
    "hi": "Back to Login"
  },
  "verify your email": {
    "mr": "Verify Your ईमेल",
    "hi": "Verify Your ईमेल"
  },
  "we have dispatched a 6-digit verification code to your registered email for secure identity validation.": {
    "mr": "We have dispatched a 6-digit verification कोड to your registered ईमेल for सुरक्षित identity validation.",
    "hi": "We have dispatched a 6-digit verification कोड to your registered ईमेल for सुरक्षित identity validation."
  },
  "enter 6-digit code": {
    "mr": "कोड प्रविष्ट करा",
    "hi": "दर्ज करें 6-Digit कोड"
  },
  "resend code": {
    "mr": "पुन्हा पाठवा",
    "hi": "पुनः भेजें कोड"
  },
  "change email": {
    "mr": "ईमेल बदला",
    "hi": "Change ईमेल"
  },
  "enforce security": {
    "mr": "Enforce सुरक्षा",
    "hi": "Enforce सुरक्षा"
  },
  "at least 8 characters": {
    "mr": "किमान ८ अक्षरे",
    "hi": "At least 8 characters"
  },
  "at least 1 uppercase letter (a-z)": {
    "mr": "एक मोठे अक्षर",
    "hi": "At least 1 uppercase letter (A-Z)"
  },
  "at least 1 lowercase letter (a-z)": {
    "mr": "एक लहान अक्षर",
    "hi": "At least 1 lowercase letter (a-z)"
  },
  "at least 1 number (0-9)": {
    "mr": "एक अंक",
    "hi": "At least 1 number (0-9)"
  },
  "at least 1 special symbol (!@#$%^&*)": {
    "mr": "एक विशेष चिन्ह",
    "hi": "At least 1 special symbol (!@#$%^&*)"
  },
  "save new password": {
    "mr": "पासवर्ड जतन करा",
    "hi": "सहेजें नया पासवर्ड"
  },
  "password changed successfully!": {
    "mr": "पासवर्ड Changed Successfully!",
    "hi": "पासवर्ड Changed Successfully!"
  },
  "your account password has been cryptographically updated and securely stored in the database. you can now login with your registered credentials.": {
    "mr": "Your account पासवर्ड has been cryptographically updated and securely stored in the database. You can now login with your registered credentials.",
    "hi": "Your account पासवर्ड has been cryptographically updated and securely stored in the database. You can now login with your registered credentials."
  },
  "proceed to login": {
    "mr": "लॉगिनकडे जा",
    "hi": "Proceed to Login"
  },
  "256-bit ssl encrypted • krushilink security protocol v2.4": {
    "mr": "256-Bit SSL Encrypted • KrushiLink सुरक्षा Protocol v2.4",
    "hi": "256-Bit SSL Encrypted • KrushiLink सुरक्षा Protocol v2.4"
  },
  "enter 8+ character strong password": {
    "mr": "प्रविष्ट करा 8+ character strong पासवर्ड",
    "hi": "दर्ज करें 8+ character strong पासवर्ड"
  },
  "re-enter your new password": {
    "mr": "Re-प्रविष्ट करा your नवीन पासवर्ड",
    "hi": "Re-दर्ज करें your नया पासवर्ड"
  },
  "farm delivery details": {
    "mr": "Farm वितरण तपशील",
    "hi": "Farm डिलीवरी विवरण"
  },
  "financial summary & escrow protection": {
    "mr": "Financial तपशील & Escrow संरक्षण",
    "hi": "Financial सारांश & Escrow सुरक्षा"
  },
  "aerated packaging & root cushioning": {
    "mr": "Aerated Packaging & मुळे Cushioning",
    "hi": "Aerated Packaging & जड़ें Cushioning"
  },
  "climate transit damage insurance": {
    "mr": "Climate Transit नुकसान Insurance",
    "hi": "Climate Transit क्षति Insurance"
  },
  "total estimated price": {
    "mr": "एकूण Estimated Price",
    "hi": "कुल Estimated Price"
  },
  "20% govt. escrow advance required": {
    "mr": "20% शासकीय. Escrow Advance Required",
    "hi": "20% सरकारी. Escrow Advance Required"
  },
  "account setup": {
    "mr": "खाते निवडा",
    "hi": "Account Setup"
  },
  "choose your role": {
    "mr": "भूमिका निवडा",
    "hi": "चुनें Your Role"
  },
  "select how you would like to use krushilink. each role has dedicated tools built for you.": {
    "mr": "निवडा how you would like to use KrushiLink. प्रत्येक role has dedicated tools built for you.",
    "hi": "चुनें how you would like to use KrushiLink. प्रत्येक role has dedicated tools built for you."
  },
  "genuine verified agricultural inputs with batch guarantee": {
    "mr": "Genuine प्रमाणित agricultural inputs with batch guarantee",
    "hi": "Genuine सत्यापित agricultural inputs with batch guarantee"
  },
  "live mandi market prices and expert crop advisory": {
    "mr": "थेट (लाईव्ह) Mandi market prices and expert crop सल्लागार",
    "hi": "लाइव Mandi market prices and expert crop सलाहकार"
  },
  "doorstep village delivery & digital receipts": {
    "mr": "Doorstep गाव वितरण & digital receipts",
    "hi": "Doorstep गांव डिलीवरी & digital receipts"
  },
  "continue as farmer": {
    "mr": "शेतकरी म्हणून पुढे जा",
    "hi": "Continue as Farmer"
  },
  "for shop owners & dealers": {
    "mr": "For दुकान Owners & Dealers",
    "hi": "For दुकान Owners & Dealers"
  },
  "gst / krushi kendra": {
    "mr": "जीएसटी / Krushi Kendra",
    "hi": "जीएसटी / Krushi Kendra"
  },
  "agri retailer & seller": {
    "mr": "कृषी केंद्र विक्रेता",
    "hi": "Agri Retailer & Seller"
  },
  "register your shop, list agricultural products, manage inventory, and fulfill customer orders across your district.": {
    "mr": "Register your दुकान, list agricultural products, manage inventory, and fulfill customer ऑर्डर्स across your जिल्हा.",
    "hi": "Register your दुकान, list agricultural products, manage inventory, and fulfill customer ऑर्डर्स across your ज़िला."
  },
  "receive local orders and provide direct billing": {
    "mr": "Receive local ऑर्डर्स and provide थेट billing",
    "hi": "Receive local ऑर्डर्स and provide सीधे billing"
  },
  "continue as seller": {
    "mr": "विक्रेता म्हणून नोंदणी करा",
    "hi": "Continue as Seller"
  },
  "krushilink kisan trust & safety protocol • 100% verified ecosystem": {
    "mr": "KrushiLink Kisan Trust & Safety Protocol • 100% प्रमाणित Ecosystem",
    "hi": "KrushiLink Kisan Trust & Safety Protocol • 100% सत्यापित Ecosystem"
  },
  "default": {
    "mr": "मूळ",
    "hi": "डिफ़ॉल्ट"
  },
  "add farm location": {
    "mr": "Add Farm पत्ता / स्थान",
    "hi": "Add Farm स्थान"
  },
  "taluka": {
    "mr": "तालुका",
    "hi": "तहसील"
  },
  "pincode (strictly 6 digits)": {
    "mr": "पिनकोड (Strictly 6 Digits)",
    "hi": "पिनकोड (Strictly 6 Digits)"
  },
  "pick on openstreetmap": {
    "mr": "नकाशावर स्थान निवडा",
    "hi": "Pick on OpenStreetMap"
  },
  "save farm location": {
    "mr": "जतन करा Farm पत्ता / स्थान",
    "hi": "सहेजें Farm स्थान"
  },
  "e.g. near canal gate, post pimpalgaon": {
    "mr": "e.g. Near Canal Gate, प्रसिद्ध करा Pimpalgaon",
    "hi": "e.g. Near Canal Gate, पोस्ट करें Pimpalgaon"
  },
  "demo state switcher": {
    "mr": "स्थिती पर्याय:",
    "hi": "DEMO राज्य SWITCHER"
  },
  "3. more info": {
    "mr": "3. अधिक माहिती",
    "hi": "3. अधिक जानकारी"
  },
  "(2 days ago)": {
    "mr": "(2 दिवस ago)",
    "hi": "(2 दिन ago)"
  },
  "dealer tier 1": {
    "mr": "विक्रेता श्रेणी 1",
    "hi": "डीलर श्रेणी 1"
  },
  "business classification": {
    "mr": "व्यवसाय Classification",
    "hi": "व्यवसाय Classification"
  },
  "retail agri-input dealer": {
    "mr": "किरकोळ विक्री Agri-Input विक्रेता",
    "hi": "खुदरा Agri-Input डीलर"
  },
  "gstin (verified format)": {
    "mr": "जीएसटी क्रमांक (प्रमाणित Format)",
    "hi": "जीएसटी नंबर (सत्यापित Format)"
  },
  "maharashtra agri tax entity": {
    "mr": "Maharashtra Agri कर (जीएसटी) Entity",
    "hi": "Maharashtra Agri कर (जीएसटी) Entity"
  },
  "registered shop location": {
    "mr": "दुकानाचा पत्ता",
    "hi": "Registered दुकान स्थान"
  },
  "niphad taluka • nashik agri circle": {
    "mr": "Niphad तालुका • Nashik Agri Circle",
    "hi": "Niphad तहसील • Nashik Agri Circle"
  },
  "settlement bank account": {
    "mr": "जमा रक्कम Bank Account",
    "hi": "भुगतान निपटान Bank Account"
  },
  "state bank of india (sbi)": {
    "mr": "राज्य Bank of India (SBI)",
    "hi": "राज्य Bank of India (SBI)"
  },
  "dbt linked": {
    "mr": "DBT जोडलेले",
    "hi": "DBT संबद्ध"
  },
  "fertilizer retail license": {
    "mr": "Fertilizer किरकोळ विक्री License",
    "hi": "Fertilizer खुदरा License"
  },
  "shop under verification • tap to inspect review status & clearance": {
    "mr": "दुकान Under Verification • टॅप करा to inspect पुनरावलोकन status & clearance",
    "hi": "दुकान Under Verification • टैप करें to inspect समीक्षा status & clearance"
  },
  "live": {
    "mr": "थेट (लाईव्ह)",
    "hi": "लाइव"
  },
  "real-time synchronized with active orders": {
    "mr": "Real-time synchronized with active ऑर्डर्स",
    "hi": "Real-time synchronized with active ऑर्डर्स"
  },
  "low": {
    "mr": "कमी",
    "hi": "कम"
  },
  "3 bottles left": {
    "mr": "3 बाटल्या शिल्लक",
    "hi": "3 बोतलें बचे हैं"
  },
  "8 bags left": {
    "mr": "8 बॅगा शिल्लक",
    "hi": "8 बैग बचे हैं"
  },
  "out of stock (0 units)": {
    "mr": "Out of साठा (0 units)",
    "hi": "Out of स्टॉक (0 units)"
  },
  "74 bags sold this week": {
    "mr": "74 बॅगा विक्री झाले चालू आठवडा",
    "hi": "74 बैग बिक गया इस सप्ताह"
  },
  "52 bottles sold this week": {
    "mr": "52 बाटल्या विक्री झाले चालू आठवडा",
    "hi": "52 बोतलें बिक गया इस सप्ताह"
  },
  "28 bundles sold this week": {
    "mr": "28 bundles विक्री झाले चालू आठवडा",
    "hi": "28 bundles बिक गया इस सप्ताह"
  },
  "irrigation season": {
    "mr": "Irrigation हंगाम",
    "hi": "Irrigation मौसम"
  },
  "mahaagri compliance note": {
    "mr": "MahaAgri Compliance नोंद",
    "hi": "MahaAgri Compliance टिप्पणी"
  },
  "apmc review mandate": {
    "mr": "APMC पुनरावलोकन MANDATE",
    "hi": "APMC समीक्षा MANDATE"
  },
  "pending review": {
    "mr": "Pending पुनरावलोकन",
    "hi": "Pending समीक्षा"
  },
  "active live": {
    "mr": "Active थेट (लाईव्ह)",
    "hi": "Active लाइव"
  },
  "capture crisp packaging photos with your camera or select from folders/gallery showing brand, batch details, and mandatory cib/rc markings.": {
    "mr": "Capture crisp packaging photos with your camera or निवडा पासून folders/gallery showing brand, batch तपशील, and mandatory CIB/RC markings.",
    "hi": "Capture crisp packaging photos with your camera or चुनें से folders/gallery showing brand, batch विवरण, and mandatory CIB/RC markings."
  },
  "basic details & category": {
    "mr": "Basic तपशील & Category",
    "hi": "Basic विवरण & Category"
  },
  "sku / internal batch code": {
    "mr": "SKU / Internal Batch कोड",
    "hi": "SKU / Internal Batch कोड"
  },
  "product description & usage": {
    "mr": "वर्णन आणि वापर पद्धती",
    "hi": "Product Description & Usage"
  },
  "unit": {
    "mr": "एकक",
    "hi": "Unit"
  },
  "low alert threshold": {
    "mr": "कमी सूचना Threshold",
    "hi": "कम चेतावनी Threshold"
  },
  "wholesale / bulk discount tier (optional)": {
    "mr": "घाऊक विक्री / Bulk Discount श्रेणी (Optional)",
    "hi": "थोक / Bulk Discount श्रेणी (Optional)"
  },
  "for orders above": {
    "mr": "for ऑर्डर्स above",
    "hi": "for ऑर्डर्स above"
  },
  "target crops": {
    "mr": "पिकांवर केलेली शिफारस",
    "hi": "Target Crops"
  },
  "save as draft": {
    "mr": "जतन करा as Draft",
    "hi": "सहेजें as Draft"
  },
  "+ add product": {
    "mr": "नवीन उत्पादन",
    "hi": "+ Add Product"
  },
  "total inventory value": {
    "mr": "एकूण INVENTORY VALUE",
    "hi": "कुल INVENTORY VALUE"
  },
  "critical low stock alerts": {
    "mr": "Critical कमी साठा सूचना",
    "hi": "Critical कम स्टॉक चेतावनी"
  },
  "3 bottles": {
    "mr": "3 बाटल्या",
    "hi": "3 बोतलें"
  },
  "farmer orders paused": {
    "mr": "Farmer ऑर्डर्स Paused",
    "hi": "Farmer ऑर्डर्स Paused"
  },
  "0 bottles (out of stock)": {
    "mr": "0 बाटल्या (OUT OF साठा)",
    "hi": "0 बोतलें (OUT OF स्टॉक)"
  },
  "restock now": {
    "mr": "मालसाठा भरपाई",
    "hi": "Restock Now"
  },
  "current stock": {
    "mr": "सध्याचे साठा",
    "hi": "वर्तमान स्टॉक"
  },
  "active for farmer orders": {
    "mr": "Active for Farmer ऑर्डर्स",
    "hi": "Active for Farmer ऑर्डर्स"
  },
  "ready / out for delivery": {
    "mr": "Ready / Out for वितरण",
    "hi": "Ready / Out for डिलीवरी"
  },
  "no orders in this status": {
    "mr": "No ऑर्डर्स in this status",
    "hi": "No ऑर्डर्स in this status"
  },
  "new incoming farmer orders will appear here dynamically in real time.": {
    "mr": "नवीन incoming farmer ऑर्डर्स will appear here dynamically in real time.",
    "hi": "नया incoming farmer ऑर्डर्स will appear here dynamically in real time."
  },
  "incl. gst/mandi": {
    "mr": "Incl. जीएसटी/Mandi",
    "hi": "Incl. जीएसटी/Mandi"
  },
  "view specs": {
    "mr": "पहा तपशील",
    "hi": "देखें विवरण"
  },
  "reject order": {
    "mr": "Reject ऑर्डर",
    "hi": "Reject ऑर्डर"
  },
  "accept": {
    "mr": "स्वीकारा",
    "hi": "Accept"
  },
  "mark packed & ready": {
    "mr": "पॅक झाले",
    "hi": "Mark Packed & Ready"
  },
  "verify pickup otp & handover": {
    "mr": "खात्री करून द्या",
    "hi": "Verify पिकअप ओटीपी & सुपुर्दगी"
  },
  "track van": {
    "mr": "मागोवा घ्या Van",
    "hi": "ट्रैक करें Van"
  },
  "upi verified": {
    "mr": "यूपीआय प्रमाणित",
    "hi": "यूपीआई सत्यापित"
  },
  "1. order placed by farmer": {
    "mr": "1. ऑर्डर Placed by Farmer",
    "hi": "1. ऑर्डर Placed by Farmer"
  },
  "2. order accepted (current step)": {
    "mr": "2. ऑर्डर Accepted (सध्याचे टप्पा)",
    "hi": "2. ऑर्डर Accepted (वर्तमान चरण)"
  },
  "3. processing & packing": {
    "mr": "3. प्रक्रिया सुरु आहे & Packing",
    "hi": "3. प्रक्रिया जारी है & Packing"
  },
  "4. ready for pickup / out for delivery": {
    "mr": "4. Ready for पिकअप / Out for वितरण",
    "hi": "4. Ready for पिकअप / Out for डिलीवरी"
  },
  "store notification sent via sms": {
    "mr": "दुकान notification sent via SMS",
    "hi": "दुकान notification sent via SMS"
  },
  "rate (qty)": {
    "mr": "Rate (नग)",
    "hi": "Rate (मात्रा)"
  },
  "1 unit (5% seed gst)": {
    "mr": "1 Unit (5% Seed जीएसटी)",
    "hi": "1 Unit (5% Seed जीएसटी)"
  },
  "1 bottle (5% fertilizer gst incl.)": {
    "mr": "1 बाटली (5% Fertilizer जीएसटी incl.)",
    "hi": "1 बोतल (5% Fertilizer जीएसटी incl.)"
  },
  "sellers cannot alter unpaid cod orders to paid without apmc cash reconciliation. cross-seller order modification strictly prevented.": {
    "mr": "Sellers cannot alter unpaid COD ऑर्डर्स to paid without APMC रोख reconciliation. Cross-seller ऑर्डर modification strictly prevented.",
    "hi": "Sellers cannot alter unpaid COD ऑर्डर्स to paid without APMC नकद reconciliation. Cross-seller ऑर्डर modification strictly prevented."
  },
  "financial statement (pdf/csv)": {
    "mr": "Financial अहवाल (PDF/CSV)",
    "hi": "Financial विवरण (PDF/CSV)"
  },
  "includes apmc levy & gst tax breakdown": {
    "mr": "Includes APMC levy & जीएसटी कर (जीएसटी) breakdown",
    "hi": "Includes APMC levy & जीएसटी कर (जीएसटी) breakdown"
  },
  "settlement active": {
    "mr": "जमा सुरू",
    "hi": "भुगतान निपटान Active"
  },
  "live db": {
    "mr": "थेट (लाईव्ह) DB",
    "hi": "लाइव DB"
  },
  "gross billing value": {
    "mr": "एकूण ढोबळ billing value",
    "hi": "सकल billing value"
  },
  "all-time orders": {
    "mr": "सर्व-Time ऑर्डर्स",
    "hi": "सभी-Time ऑर्डर्स"
  },
  "live cycle": {
    "mr": "थेट (लाईव्ह) Cycle",
    "hi": "लाइव Cycle"
  },
  "(-) payment gateway & tax charges": {
    "mr": "(-) पेमेंट Gateway & कर (जीएसटी) Charges",
    "hi": "(-) भुगतान Gateway & कर (जीएसटी) Charges"
  },
  "direct bank credit": {
    "mr": "थेट Bank Credit",
    "hi": "सीधे Bank Credit"
  },
  "weekly daily revenue & peak apmc flow": {
    "mr": "Weekly daily उत्पन्न & peak APMC flow",
    "hi": "Weekly daily राजस्व & peak APMC flow"
  },
  "state bank of india": {
    "mr": "राज्य Bank of India",
    "hi": "राज्य Bank of India"
  },
  "settlement cycle": {
    "mr": "जमा रक्कम Cycle",
    "hi": "भुगतान निपटान Cycle"
  },
  "instant payout ready": {
    "mr": "तातडीने जमा रक्कम Ready",
    "hi": "तुरंत भुगतान Ready"
  },
  "order fee inspection (detail drawer preview)": {
    "mr": "ऑर्डर Fee Inspection (Detail Drawer Preview)",
    "hi": "ऑर्डर Fee Inspection (Detail Drawer Preview)"
  },
  "platform service & sms fee": {
    "mr": "Platform सेवा & SMS Fee",
    "hi": "Platform सेवा & SMS Fee"
  },
  "net transfer to sbi a/c": {
    "mr": "निव्वळ Transfer to SBI A/C",
    "hi": "शुद्ध Transfer to SBI A/C"
  },
  "no-sales empty state simulation": {
    "mr": "No-Sales Empty राज्य Simulation",
    "hi": "No-Sales Empty राज्य Simulation"
  },
  "filter reset available": {
    "mr": "Filter reset उपलब्ध",
    "hi": "Filter reset उपलब्ध"
  },
  "shop photo (camera / files)": {
    "mr": "दुकान Photo (Camera / Files)",
    "hi": "दुकान Photo (Camera / Files)"
  },
  "govt mh verified premises • apmc registered": {
    "mr": "शासकीय MH प्रमाणित Premises • APMC Registered",
    "hi": "सरकारी MH सत्यापित Premises • APMC Registered"
  },
  "verified apmc merchant": {
    "mr": "शासनमान्य विक्रेता",
    "hi": "सत्यापित APMC व्यापारी"
  },
  "farmer reviews": {
    "mr": "Farmer अभिप्राय",
    "hi": "Farmer समीक्षाएं"
  },
  "orders fulfilled": {
    "mr": "ऑर्डर्स Fulfilled",
    "hi": "ऑर्डर्स Fulfilled"
  },
  "verified member": {
    "mr": "प्रमाणित Member",
    "hi": "सत्यापित Member"
  },
  "store open for farmer orders": {
    "mr": "दुकान उघडा for Farmer ऑर्डर्स",
    "hi": "दुकान खोलें for Farmer ऑर्डर्स"
  },
  "merchant security notice": {
    "mr": "व्यापारी सुरक्षा Notice",
    "hi": "व्यापारी सुरक्षा Notice"
  },
  "contact & location": {
    "mr": "संपर्क & पत्ता / स्थान",
    "hi": "संपर्क & स्थान"
  },
  "whatsapp / order pickup dispatch team": {
    "mr": "WhatsApp / ऑर्डर पिकअप रवाना team",
    "hi": "WhatsApp / ऑर्डर पिकअप डिस्पैच team"
  },
  "open interactive map": {
    "mr": "नकाशावर स्थान बदला",
    "hi": "खोलें Interactive नक्शा"
  },
  "business hours": {
    "mr": "व्यवसाय Hours",
    "hi": "व्यवसाय Hours"
  },
  "farmer feedback & trust": {
    "mr": "Farmer अभिप्राय & Trust",
    "hi": "Farmer प्रतिक्रिया & Trust"
  },
  "342 verified ratings": {
    "mr": "342 प्रमाणित ratings",
    "hi": "342 सत्यापित ratings"
  },
  "(niphad": {
    "mr": "निफाड)",
    "hi": "(Niphad"
  },
  "verified purchase • 45 bags urea & potash": {
    "mr": "प्रमाणित Purchase • 45 बॅगा Urea & Potash",
    "hi": "सत्यापित Purchase • 45 बैग Urea & Potash"
  },
  "(yeola": {
    "mr": "येवला)",
    "hi": "(Yeola"
  },
  "verified purchase • mahyco hybrid seeds": {
    "mr": "प्रमाणित Purchase • Mahyco Hybrid Seeds",
    "hi": "सत्यापित Purchase • Mahyco Hybrid Seeds"
  },
  "merchant self-service": {
    "mr": "व्यापारी Self-सेवा",
    "hi": "व्यापारी Self-सेवा"
  },
  "update shop name, owner, contact, address & photos": {
    "mr": "Update दुकान नाव, owner, संपर्क, पत्ता & photos",
    "hi": "Update दुकान नाम, owner, संपर्क, पता & photos"
  },
  "daily mandi price alerts, urgent order sms": {
    "mr": "Daily mandi price सूचना, urgent ऑर्डर SMS",
    "hi": "Daily mandi price चेतावनी, urgent ऑर्डर SMS"
  },
  "log out from seller account": {
    "mr": "सुरक्षित बाहेर पडा",
    "hi": "Log Out से Seller Account"
  },
  "live preview": {
    "mr": "थेट (लाईव्ह) Preview",
    "hi": "लाइव Preview"
  },
  "- reduce": {
    "mr": "Write-off (जावक)",
    "hi": "- Reduce"
  },
  "adjustment quantity (units": {
    "mr": "नग):",
    "hi": "समायोजन Quantity (Units"
  },
  "new total": {
    "mr": "नवीन एकूण",
    "hi": "नया कुल"
  },
  "confirm stock update": {
    "mr": "साठा अद्यतन करा",
    "hi": "Confirm स्टॉक Update"
  },
  "verify & handover": {
    "mr": "खात्री करा",
    "hi": "Verify & सुपुर्दगी"
  },
  "24 oct • paid online (upi remittance)": {
    "mr": "24 Oct • Paid ऑनलाइन (यूपीआय Remittance)",
    "hi": "24 Oct • Paid ऑनलाइन (यूपीआई Remittance)"
  },
  "2. order accepted & verified": {
    "mr": "2. ऑर्डर Accepted & प्रमाणित",
    "hi": "2. ऑर्डर Accepted & सत्यापित"
  },
  "close inspection drawer": {
    "mr": "बंद करा Inspection Drawer",
    "hi": "बंद करें Inspection Drawer"
  },
  "edit shop profile": {
    "mr": "संपादित करा दुकान Profile",
    "hi": "संपादित करें दुकान Profile"
  },
  "capture photos with camera or upload from files to verify your apmc storefront.": {
    "mr": "Capture photos with camera or upload पासून files to verify your APMC storefront.",
    "hi": "Capture photos with camera or upload से files to verify your APMC storefront."
  },
  "shop & license information": {
    "mr": "दुकान & License माहिती",
    "hi": "दुकान & License जानकारी"
  },
  "apmc license no": {
    "mr": "Mandi Code (परवाना क्रमांक)",
    "hi": "APMC लाइसेंस संख्या"
  },
  "save profile": {
    "mr": "माहिती जतन करा",
    "hi": "सहेजें Profile"
  },
  "stock": {
    "mr": "साठा",
    "hi": "स्टॉक"
  },
  "shop profile": {
    "mr": "दुकान Profile",
    "hi": "दुकान Profile"
  },
  "nano dap is a nanotechnology-based nitrogen and phosphorus formulation. ideal for foliar spray on cotton, soybean, onion...": {
    "mr": "Nano DAP is a nanotechnology-based nitrogen and phosphorus formulation. आदर्श for foliar spray on Cotton, Soybean, Onion...",
    "hi": "Nano DAP is a nanotechnology-based nitrogen and phosphorus formulation. आदर्श for foliar spray on Cotton, Soybean, Onion..."
  },
  "search by product name, sku, batch / barcode": {
    "mr": "Search by Product नाव, SKU, Batch / Barcode",
    "hi": "Search by Product नाम, SKU, Batch / Barcode"
  },
  "search order id, farmer...": {
    "mr": "Search ऑर्डर ID, Farmer...",
    "hi": "Search ऑर्डर ID, Farmer..."
  },
  "e.g. mh-nsk-4402 or gstin": {
    "mr": "e.g. MH-NSK-4402 or जीएसटी क्रमांक",
    "hi": "e.g. MH-NSK-4402 or जीएसटी नंबर"
  },
  "e.g. shop no. 14, apmc market yard, dindori road, nashik": {
    "mr": "e.g. दुकान No. 14, APMC Market Yard, Dindori Road, Nashik",
    "hi": "e.g. दुकान No. 14, APMC Market Yard, Dindori Road, Nashik"
  },
  "merchant onboarding": {
    "mr": "व्यापारी Onboarding",
    "hi": "व्यापारी Onboarding"
  },
  "step 1 of 2": {
    "mr": "टप्पा 1 of 2",
    "hi": "चरण 1 of 2"
  },
  "seller registration": {
    "mr": "Seller नोंदणी",
    "hi": "Seller पंजीकरण"
  },
  "register your agricultural shop or dealership on krushilink to reach over 45,000+ local farmers.": {
    "mr": "Register your agricultural दुकान or dealership on KrushiLink to reach over 45,000+ local farmers.",
    "hi": "Register your agricultural दुकान or dealership on KrushiLink to reach over 45,000+ local farmers."
  },
  "1. shop & business details (active)": {
    "mr": "1. दुकान & व्यवसाय तपशील (Active)",
    "hi": "1. दुकान & व्यवसाय विवरण (Active)"
  },
  "2. otp verification & admin review": {
    "mr": "2. ओटीपी Verification & Admin पुनरावलोकन",
    "hi": "2. ओटीपी Verification & Admin समीक्षा"
  },
  "otp will be sent to verify your business phone number": {
    "mr": "ओटीपी will be sent to verify your व्यवसाय फोन नंबर number",
    "hi": "ओटीपी will be sent to verify your व्यवसाय फ़ोन नंबर number"
  },
  "verification otp will be dispatched strictly to this email": {
    "mr": "Verification ओटीपी will be dispatched strictly to this ईमेल",
    "hi": "Verification ओटीपी will be dispatched strictly to this ईमेल"
  },
  "shop & business information": {
    "mr": "दुकान & व्यवसाय माहिती",
    "hi": "दुकान & व्यवसाय जानकारी"
  },
  "enter state department of agriculture license or gst number": {
    "mr": "प्रविष्ट करा राज्य Department of Agriculture License or जीएसटी Number",
    "hi": "दर्ज करें राज्य Department of Agriculture License or जीएसटी Number"
  },
  "shop address & location": {
    "mr": "दुकान पत्ता & पत्ता / स्थान",
    "hi": "दुकान पता & स्थान"
  },
  "realtime live location": {
    "mr": "Realtime थेट (लाईव्ह) पत्ता / स्थान",
    "hi": "Realtime लाइव स्थान"
  },
  "openstreetmap / gps picker": {
    "mr": "OpenStreetMap / जीपीएस Picker",
    "hi": "OpenStreetMap / जीपीएस Picker"
  },
  "business document uploads": {
    "mr": "व्यवसाय Document Uploads",
    "hi": "व्यवसाय Document Uploads"
  },
  "select file": {
    "mr": "फाइल निवडा",
    "hi": "चुनें File"
  },
  "click to upload shop establishment certificate or pan": {
    "mr": "Click to upload दुकान establishment certificate or पॅन कार्ड",
    "hi": "Click to upload दुकान establishment certificate or पैन कार्ड"
  },
  "verification notice": {
    "mr": "पडताळणी सूचना",
    "hi": "Verification Notice"
  },
  "krushilink merchant terms of service": {
    "mr": "KrushiLink व्यापारी अटी of सेवा",
    "hi": "KrushiLink व्यापारी शर्तें of सेवा"
  },
  "privacy policy": {
    "mr": "Privacy धोरण",
    "hi": "Privacy नीति"
  },
  "submit for verification": {
    "mr": "पडताळणीसाठी सादर करा",
    "hi": "Submit for Verification"
  },
  "authorized ag-tech platform • government of maharashtra agri-allied guidelines compliant": {
    "mr": "Authorized Ag-tech Platform • शासकीय of Maharashtra Agri-Allied Guidelines Compliant",
    "hi": "Authorized Ag-tech Platform • सरकारी of Maharashtra Agri-Allied Guidelines Compliant"
  },
  "select village / city": {
    "mr": "निवडा गाव / City",
    "hi": "चुनें गांव / City"
  },
  "e.g., suresh mansukh patil": {
    "mr": "सुरेश पाटील",
    "hi": "e.g., Suresh Mansukh Patil"
  },
  "patil krushi seva kendra": {
    "mr": "पाटील कृषी सेवा केंद्र",
    "hi": "Patil Krushi Seva Kendra"
  },
  "enter village or city name": {
    "mr": "प्रविष्ट करा गाव or city नाव",
    "hi": "दर्ज करें गांव or city नाम"
  },
  "shop no. 14, apmc market yard, station rd": {
    "mr": "दुकान No. 14, APMC Market Yard, Station Rd",
    "hi": "दुकान No. 14, APMC Market Yard, Station Rd"
  },
  "search village or city...": {
    "mr": "Search गाव or city...",
    "hi": "Search गांव or city..."
  },
  "register to discover certified seedlings and verified nurseries near you.": {
    "mr": "Register to discover certified seedlings and प्रमाणित nurseries near you.",
    "hi": "Register to discover certified seedlings and सत्यापित nurseries near you."
  },
  "for otp confirmation and dispatched sapling alerts": {
    "mr": "For ओटीपी पुष्टीकरण and dispatched sapling सूचना",
    "hi": "For ओटीपी पुष्टिकरण and dispatched sapling चेतावनी"
  },
  "email address": {
    "mr": "ईमेल पत्ता",
    "hi": "ईमेल पता"
  },
  "terms of service": {
    "mr": "अटी of सेवा",
    "hi": "शर्तें of सेवा"
  },
  "re-enter your password": {
    "mr": "Re-प्रविष्ट करा your पासवर्ड",
    "hi": "Re-दर्ज करें your पासवर्ड"
  },
  "v2.4 live": {
    "mr": "v2.4 थेट (लाईव्ह)",
    "hi": "v2.4 लाइव"
  },
  "tap to enter / welcome screen": {
    "mr": "टॅप करा to प्रविष्ट करा / Welcome Screen",
    "hi": "टैप करें to दर्ज करें / Welcome Screen"
  },
  "live gps & telemetry": {
    "mr": "थेट (लाईव्ह) जीपीएस & TELEMETRY",
    "hi": "लाइव जीपीएस & TELEMETRY"
  },
  "air humidity": {
    "mr": "Air आद्रता",
    "hi": "Air आर्द्रता"
  },
  "68% optimal": {
    "mr": "68% उत्कृष्ट",
    "hi": "68% इष्टतम"
  },
  "root health": {
    "mr": "मुळे आरोग्य",
    "hi": "जड़ें स्वास्थ्य"
  },
  "delivery milestones": {
    "mr": "वितरण Milestones",
    "hi": "डिलीवरी Milestones"
  },
  "escrow inspection protection": {
    "mr": "Escrow Inspection संरक्षण",
    "hi": "Escrow Inspection सुरक्षा"
  },
  "kisan verified network": {
    "mr": "Kisan प्रमाणित Network",
    "hi": "Kisan सत्यापित Network"
  },
  "your direct gateway to genuine inputs, transparent mandi prices, and doorstep agronomy support.": {
    "mr": "Your थेट gateway to genuine inputs, transparent Mandi prices, and doorstep agronomy support.",
    "hi": "Your सीधे gateway to genuine inputs, transparent Mandi prices, and doorstep agronomy support."
  },
  "find verified seed, pesticide & fertilizer dealers in your taluka / district.": {
    "mr": "Find प्रमाणित seed, pesticide & fertilizer dealers in your तालुका / जिल्हा.",
    "hi": "Find सत्यापित seed, pesticide & fertilizer dealers in your तहसील / ज़िला."
  },
  "compare products and prices.": {
    "mr": "तुलना करा products and prices.",
    "hi": "तुलना करें products and prices."
  },
  "transparent live mandi rates and retailer quotations for authentic crop inputs.": {
    "mr": "Transparent थेट (लाईव्ह) Mandi rates and retailer quotations for authentic crop inputs.",
    "hi": "Transparent लाइव Mandi rates and retailer quotations for authentic crop inputs."
  },
  "direct doorstep village delivery with certified manufacturer batch warranty.": {
    "mr": "थेट doorstep गाव वितरण with certified manufacturer batch warranty.",
    "hi": "सीधे doorstep गांव डिलीवरी with certified manufacturer batch warranty."
  },
  "get started": {
    "mr": "सुरू करा",
    "hi": "Get Started"
  },
  "kisan verified platform • govt. compliant agro-commerce": {
    "mr": "Kisan प्रमाणित Platform • शासकीय. Compliant Agro-Commerce",
    "hi": "Kisan सत्यापित Platform • सरकारी. Compliant Agro-Commerce"
  }
};

// Comprehensive Devanagari Master Reverse Dictionary (247 keys)
export const DEVANAGARI_MAP: Record<string, { en: string; hi: string; mr?: string }> = {
  "वर्गवारी": {
    "en": "Categories",
    "hi": "श्रेणियाँ"
  },
  "शेतात पोहोच": {
    "en": "Farm Delivery",
    "hi": "खेत पर डिलीवरी"
  },
  "पिकअप": {
    "en": "Shop Pickup",
    "hi": "दुकान पिकअप"
  },
  "माझी खरेदी कार्ट": {
    "en": "My Cart",
    "hi": "मेरी कार्ट"
  },
  "बिल तपशील": {
    "en": "Bill Details",
    "hi": "बिल सारांश"
  },
  "वितरण पत्ता": {
    "en": "Delivery Address",
    "hi": "डिलीवरी का पता"
  },
  "एकूण देय रक्कम": {
    "en": "Total Payable",
    "hi": "कुल देय राशि"
  },
  "एकूण देय रक्कम (सर्व करांसहित)": {
    "en": "Total Payable (All Taxes Included)",
    "hi": "कुल देय राशि (सभी करों सहित)"
  },
  "सर्व करांसहित एकूण रक्कम": {
    "en": "Total Amount (All Taxes Included)",
    "hi": "कुल राशि (सभी करों सहित)"
  },
  "पुढे जा": {
    "en": "Proceed",
    "hi": "आगे बढ़ें"
  },
  "बाहेर पडा": {
    "en": "Log Out",
    "hi": "लॉग आउट"
  },
  "सुरक्षित बाहेर पडा": {
    "en": "Secure Logout",
    "hi": "सुरक्षित लॉग आउट"
  },
  "दुकान ओळख माहिती": {
    "en": "Shop Identity",
    "hi": "दुकान पहचान"
  },
  "संपर्क आणि पत्ता": {
    "en": "Contact & Address",
    "hi": "संपर्क और पता"
  },
  "कागदपत्रे तपासणी यादी": {
    "en": "Document Checklist",
    "hi": "दस्तावेज़ सूची"
  },
  "स्थिती तपासा": {
    "en": "Check Status",
    "hi": "स्थिति जांचें"
  },
  "व्यवसाय आढावा": {
    "en": "Business Overview",
    "hi": "व्यवसाय समीक्षा"
  },
  "आजची एकूण विक्री": {
    "en": "Today's Total Sales",
    "hi": "आज की कुल बिक्री"
  },
  "साठा व्यवस्थापन": {
    "en": "Inventory Management",
    "hi": "स्टॉक प्रबंधन"
  },
  "नवीन ऑर्डर्स": {
    "en": "New Orders",
    "hi": "नए ऑर्डर्स"
  },
  "विक्री अहवाल": {
    "en": "Sales Reports",
    "hi": "बिक्री रिपोर्ट"
  },
  "मदत आणि संपर्क": {
    "en": "Help & Support",
    "hi": "सहायता और संपर्क"
  },
  "भाषा निवडा": {
    "en": "Choose Language",
    "hi": "भाषा चुनें"
  },
  "तुमच्या शेतासाठी शिफारस केलेली उत्पादने": {
    "en": "Recommended Products for Your Farm",
    "hi": "आपके खेत के लिए अनुशंसित उत्पाद"
  },
  "तुमच्या परिसरातील अधिकृत कृषी दुकाने": {
    "en": "Authorized Agri Shops in Your Area",
    "hi": "आपके क्षेत्र में अधिकृत कृषि दुकानें"
  },
  "सर्वाधिक पसंतीची उत्पादने": {
    "en": "Most Popular Products",
    "hi": "सर्वाधिक पसंदीदा उत्पाद"
  },
  "अलीकडे पाहिलेले": {
    "en": "Recently Viewed",
    "hi": "हाल ही में देखे गए"
  },
  "दुकानदार उपलब्ध साठा": {
    "en": "Store Available Stock",
    "hi": "दुकानदार उपलब्ध स्टॉक"
  },
  "शेतकऱ्यांचे अनुभव": {
    "en": "Farmer Reviews",
    "hi": "किसानों के अनुभव"
  },
  "वारंवार एकत्र": {
    "en": "Frequently Bought Together",
    "hi": "अक्सर एक साथ खरीदे जाने वाले"
  },
  "प्रलंबित": {
    "en": "Pending",
    "hi": "लंबित"
  },
  "मंजूर": {
    "en": "Approved",
    "hi": "स्वीकृत"
  },
  "माहिती आवश्यक": {
    "en": "More Info Needed",
    "hi": "अधिक जानकारी आवश्यक"
  },
  "नाकारले": {
    "en": "Rejected",
    "hi": "अस्वीकृत"
  },
  "कृषी केंद्र तपशील": {
    "en": "Agri Center Details",
    "hi": "कृषि केंद्र विवरण"
  },
  "शेतकरी": {
    "en": "Farmer",
    "hi": "किसान"
  },
  "विक्रेता": {
    "en": "Seller",
    "hi": "विक्रेता"
  },
  "नवीन उत्पादन जोडा": {
    "en": "Add New Product",
    "hi": "नया उत्पाद जोड़ें"
  },
  "माझे ऑर्डर्स": {
    "en": "My Orders",
    "hi": "मेरे ऑर्डर्स"
  },
  "कार्ट रिकामी आहे": {
    "en": "Cart is Empty",
    "hi": "कार्ट खाली है"
  },
  "उत्पादने पहा": {
    "en": "Explore Products",
    "hi": "उत्पाद देखें"
  },
  "कृषी सवलत कूपन": {
    "en": "Kisan Discount Coupon",
    "hi": "किसान छूट कूपन"
  },
  "वाहतूक खर्च": {
    "en": "Estimated Delivery",
    "hi": "परिवहन खर्च"
  },
  "आणखी खरेदी करा": {
    "en": "Continue Shopping",
    "hi": "और खरीदारी करें"
  },
  "ऑर्डर द्या": {
    "en": "Place Order",
    "hi": "ऑर्डर दें"
  },
  "ऑर्डर पूर्ण करा": {
    "en": "Complete Order",
    "hi": "ऑर्डर पूरा करें"
  },
  "दुकान पहा": {
    "en": "View Shop",
    "hi": "दुकान देखें"
  },
  "पेरणी मार्गदर्शन": {
    "en": "Sowing Guidance",
    "hi": "बुवाई मार्गदर्शन"
  },
  "डाउनलोड": {
    "en": "Download",
    "hi": "डाउनलोड"
  },
  "निव्वळ कमाई": {
    "en": "Net Earnings",
    "hi": "शुद्ध कमाई"
  },
  "आज": {
    "en": "Today",
    "hi": "आज"
  },
  "चालू आठवडा": {
    "en": "This Week",
    "hi": "इस सप्ताह"
  },
  "डिलिव्हरीवर रोख": {
    "en": "Cash on Delivery",
    "hi": "डिलीवरी पर नकद"
  },
  "नवीन पत्ता जोडा": {
    "en": "Add New Address",
    "hi": "नया पता जोड़ें"
  },
  "पत्ता बदला": {
    "en": "Edit Address",
    "hi": "पता बदलें"
  },
  "घराची शेतजमीन": {
    "en": "Home Farm",
    "hi": "गृह खेत"
  },
  "तयार करा": {
    "en": "Prepare",
    "hi": "तैयार करें"
  },
  "दुकानाची माहिती बदला": {
    "en": "Edit Shop Details",
    "hi": "दुकान विवरण संपादित करें"
  },
  "वाण": {
    "en": "Select Cultivar",
    "hi": "चुनें किस्म"
  },
  "वितरण पत्ता:": {
    "en": "Delivering to",
    "hi": "Delivering to"
  },
  "घर": {
    "en": "Home",
    "hi": "Home"
  },
  "शेतकरी सुविधा:": {
    "en": "Farmer Mode",
    "hi": "Farmer Mode"
  },
  "देय": {
    "en": "TOTAL",
    "hi": "कुल"
  },
  "खरेदी करा": {
    "en": "Add",
    "hi": "Add"
  },
  "वितरण निवडा": {
    "en": "Delivery Method",
    "hi": "डिलीवरी विधि"
  },
  "पेमेंट पद्धत निवडा": {
    "en": "Payment Method",
    "hi": "भुगतान विधि"
  },
  "एकूण किंमत": {
    "en": "Subtotal (2 items)",
    "hi": "उप-योग (2 वस्तुएं)"
  },
  "डिलिव्हरी शुल्क ₹80": {
    "en": "Farm Delivery Charge",
    "hi": "Farm डिलीवरी शुल्क"
  },
  "एकूण देय": {
    "en": "TOTAL",
    "hi": "कुल"
  },
  "कृषिलिंक": {
    "en": "कृषिलिंक",
    "hi": "कृषिलिंक"
  },
  "ऑफर पहा": {
    "en": "Claim Offer",
    "hi": "Claim Offer"
  },
  "उपलब्ध": {
    "en": "In Stock",
    "hi": "In स्टॉक"
  },
  "आमच्या कृषी सल्लागाराशी मोफत बोला": {
    "en": "आमच्या कृषी सल्लागाराशी मोफत बोला",
    "hi": "आमच्या कृषी सल्लागाराशी मोफत बोला"
  },
  "शेतकरी बाजारपेठ": {
    "en": "शेतकरी बाजारपेठ",
    "hi": "शेतकरी बाजारपेठ"
  },
  "माझी ऑर्डर्स": {
    "en": "My Orders",
    "hi": "My ऑर्डर्स"
  },
  "थेट स्थिती": {
    "en": "Live Delivery Update",
    "hi": "लाइव डिलीवरी Update"
  },
  "मार्गावर": {
    "en": "मार्गावर",
    "hi": "मार्गावर"
  },
  "तपशील पहा": {
    "en": "Track Order",
    "hi": "ट्रैक करें ऑर्डर"
  },
  "प्रक्रिया सुरु": {
    "en": "प्रक्रिया सुरु",
    "hi": "प्रक्रिया सुरु"
  },
  "तपशील": {
    "en": "View Details",
    "hi": "देखें विवरण"
  },
  "मागील खरेदी": {
    "en": "Past Order Preview",
    "hi": "Past ऑर्डर Preview"
  },
  "पोहोचवले": {
    "en": "Delivered",
    "hi": "Delivered"
  },
  "पुन्हा खरेदी करा": {
    "en": "Reorder",
    "hi": "Reorder"
  },
  "शेतकरी साहाय्य": {
    "en": "Kisan Call Center",
    "hi": "Kisan Call Center"
  },
  "शोध करा...": {
    "en": "Search by Order ID, seed, fertilizer",
    "hi": "Search by ऑर्डर ID, seed, fertilizer"
  },
  "उत्पादन तपशील": {
    "en": "उत्पादन तपशील",
    "hi": "उत्पादन तपशील"
  },
  "अस्सल बियाणे": {
    "en": "100% Genuine Seed",
    "hi": "100% Genuine Seed"
  },
  "₹100 बचत": {
    "en": "10% OFF",
    "hi": "10% छूट"
  },
  "पॅकेट आकार निवडा": {
    "en": "Select Pack Size",
    "hi": "चुनें पैक आकार"
  },
  "कपाशी)": {
    "en": "Cotton (कापूस",
    "hi": "Cotton (कापूस"
  },
  "चुकीची माहिती नोंदवा": {
    "en": "Report inaccurate listing",
    "hi": "Report inaccurate listing"
  },
  "डीएपी द्रव खत": {
    "en": "डीएपी द्रव खत",
    "hi": "डीएपी द्रव खत"
  },
  "जोडा": {
    "en": "Add",
    "hi": "Add"
  },
  "टाफगोर कीटकनाशक": {
    "en": "टाफगोर कीटकनाशक",
    "hi": "टाफगोर कीटकनाशक"
  },
  "कार्ट": {
    "en": "कार्ट",
    "hi": "कार्ट"
  },
  "खरेदी": {
    "en": "Buy Now",
    "hi": "Buy Now"
  },
  "माझे प्रोफाईल": {
    "en": "Profile",
    "hi": "Profile"
  },
  "प्रोफाईल बदला": {
    "en": "Edit Profile",
    "hi": "संपादित करें Profile"
  },
  "ऑर्डर्स": {
    "en": "ऑर्डर्स",
    "hi": "ऑर्डर्स"
  },
  "आवडीचे": {
    "en": "आवडीचे",
    "hi": "आवडीचे"
  },
  "बचत": {
    "en": "बचत",
    "hi": "बचत"
  },
  "खाते आणि शेती माहिती": {
    "en": "ACCOUNT & FARM SETTINGS",
    "hi": "ACCOUNT & FARM SETTINGS"
  },
  "पत्ता व्यवस्थापन": {
    "en": "Saved Delivery Addresses",
    "hi": "सहेजे गए डिलीवरी Addresses"
  },
  "देयके आणि व्यवहार": {
    "en": "Payment Methods & History",
    "hi": "भुगतान Methods & History"
  },
  "दिलेले अभिप्राय": {
    "en": "My Reviews & Ratings",
    "hi": "My समीक्षाएं & Ratings"
  },
  "साहाय्य आणि सुरक्षा": {
    "en": "HELP & TRUST",
    "hi": "HELP & TRUST"
  },
  "नियम आणि अटी": {
    "en": "Terms & Privacy Policy",
    "hi": "शर्तें & Privacy नीति"
  },
  "लॉग आउट": {
    "en": "Logout",
    "hi": "Logout"
  },
  "बळीराजासाठी समर्पित": {
    "en": "Dedicated to India's Annadata",
    "hi": "Dedicated to India's Annadata"
  },
  "शेतकरी नाव": {
    "en": "Farmer Full Name",
    "hi": "Farmer पूरा नाम"
  },
  "मोबाईल नंबर": {
    "en": "Mobile Number",
    "hi": "मोबाइल नंबर Number"
  },
  "जमीन (एकर)": {
    "en": "Farm Size (Acres)",
    "hi": "Farm आकार (Acres)"
  },
  "जिल्हा": {
    "en": "District",
    "hi": "ज़िला"
  },
  "मुख्य पिके": {
    "en": "Primary Crops",
    "hi": "Primary Crops"
  },
  "माहिती जतन करा": {
    "en": "Save Changes",
    "hi": "सहेजें Changes"
  },
  "मराठी": {
    "en": "मराठी",
    "hi": "मराठी"
  },
  "हिंदी": {
    "en": "हिंदी",
    "hi": "हिंदी"
  },
  "शेतकरी नवीन खाते तयार करा": {
    "en": "शेतकरी नवीन खाते तयार करा",
    "hi": "शेतकरी नवीन खाते तयार करा"
  },
  "वैयक्तिक माहिती आणि खात्याची माहिती": {
    "en": "वैयक्तिक माहिती आणि खात्याची माहिती",
    "hi": "वैयक्तिक माहिती आणि खात्याची माहिती"
  },
  "पासवर्ड जुळले आहेत": {
    "en": "Passwords match",
    "hi": "Passwords match"
  },
  "गाव व पत्त्याचा तपशील": {
    "en": "गाव व पत्त्याचा तपशील",
    "hi": "गाव व पत्त्याचा तपशील"
  },
  "स्वतः नाव लिहा": {
    "en": "Not in list? Enter manually",
    "hi": "Not in list? दर्ज करें manually"
  },
  "शेताचा थेट पत्ता (Database Synced):": {
    "en": "Live Farm Address",
    "hi": "लाइव Farm पता"
  },
  "शेतीविषयक माहिती (ऐच्छिक)": {
    "en": "शेतीविषयक माहिती (ऐच्छिक)",
    "hi": "शेतीविषयक माहिती (ऐच्छिक)"
  },
  "पसंतीची भाषा": {
    "en": "Preferred App Language",
    "hi": "पसंदीदा App भाषा"
  },
  "हिन्दी उपलब्ध": {
    "en": "हिन्दी उपलब्ध",
    "hi": "हिन्दी उपलब्ध"
  },
  "शेतीचे क्षेत्रफळ": {
    "en": "Farm Size",
    "hi": "Farm आकार"
  },
  "प्रमुख पिके": {
    "en": "Primary Crops Grown",
    "hi": "Primary Crops Grown"
  },
  "खाते तयार करा": {
    "en": "Create Farmer Account",
    "hi": "Create Farmer Account"
  },
  "आधीच खाते आहे का?": {
    "en": "Already registered?",
    "hi": "Already registered?"
  },
  "येथे लॉगिन करा": {
    "en": "Login here",
    "hi": "Login here"
  },
  "राज्य निवडा": {
    "en": "Select State",
    "hi": "चुनें राज्य"
  },
  "जिल्हा निवडा": {
    "en": "Select District",
    "hi": "चुनें ज़िला"
  },
  "स्वतः नाव प्रविष्ट करा": {
    "en": "Not listed? Enter manually",
    "hi": "Not listed? दर्ज करें manually"
  },
  "रमेश पाटील": {
    "en": "e.g., Ramesh Tukaram Patil",
    "hi": "e.g., Ramesh Tukaram Patil"
  },
  "५ एकर": {
    "en": "e.g., 5 Acres",
    "hi": "e.g., 5 Acres"
  },
  "जिल्हा शोधा...": {
    "en": "Search district",
    "hi": "Search ज़िला"
  },
  "स्थानिक कृषी सेवा केंद्र": {
    "en": "स्थानिक कृषी सेवा केंद्र",
    "hi": "स्थानिक कृषी सेवा केंद्र"
  },
  "संपर्क": {
    "en": "Call Seller",
    "hi": "Call Seller"
  },
  "रस्ता दाखवा": {
    "en": "Get Directions",
    "hi": "Get Directions"
  },
  "त्वरित उपलब्ध": {
    "en": "✓ In Stock",
    "hi": "✓ In स्टॉक"
  },
  "डिलिव्हरी पूर्ण": {
    "en": "Confirm Delivery",
    "hi": "Confirm डिलीवरी"
  },
  "हिन्दी": {
    "en": "हिन्दी",
    "hi": "हिन्दी"
  },
  "स्वागत आहे": {
    "en": "Welcome Back",
    "hi": "Welcome Back"
  },
  "शेतकऱ्याचे नाव": {
    "en": "Farmer Name",
    "hi": "Farmer नाम"
  },
  "मोबाईल किंवा ईमेल": {
    "en": "Mobile Number or Email",
    "hi": "मोबाइल नंबर Number or ईमेल"
  },
  "पासवर्ड": {
    "en": "Password",
    "hi": "पासवर्ड"
  },
  "मला लक्षात ठेवा": {
    "en": "Remember Me",
    "hi": "Remember Me"
  },
  "पासवर्ड विसरलात?": {
    "en": "Forgot Password?",
    "hi": "Forgot पासवर्ड?"
  },
  "लॉगिन करा": {
    "en": "Login",
    "hi": "Login"
  },
  "किंवा यासह सुरू ठेवा": {
    "en": "Or continue with",
    "hi": "Or continue with"
  },
  "गुगलसह सुरू ठेवा": {
    "en": "Continue with Google",
    "hi": "Continue with Google"
  },
  "नवीन खाते तयार करा": {
    "en": "Create an Account",
    "hi": "Create an Account"
  },
  "लॉगिन यशस्वी झाले आहे": {
    "en": "लॉगिन यशस्वी झाले आहे",
    "hi": "लॉगिन यशस्वी झाले आहे"
  },
  "पुढे सुरू ठेवा": {
    "en": "Continue to App",
    "hi": "Continue to App"
  },
  "राहुल पाटील": {
    "en": "e.g. Rahul Patil",
    "hi": "e.g. Rahul Patil"
  },
  "••••••••••": {
    "en": "••••••••••",
    "hi": "••••••••••"
  },
  "ओळखलेले ठिकाण:": {
    "en": "Detected Location",
    "hi": "Detected स्थान"
  },
  "स्थान निश्चित करा": {
    "en": "Confirm Location",
    "hi": "Confirm स्थान"
  },
  "• • • • • •": {
    "en": "• • • • • •",
    "hi": "• • • • • •"
  },
  "सुरक्षा": {
    "en": "Security Protocol",
    "hi": "सुरक्षा Protocol"
  },
  "तुमचा पासवर्ड रीसेट करा": {
    "en": "Reset Your Password",
    "hi": "Reset Your पासवर्ड"
  },
  "ओळख माहिती प्रविष्ट करा": {
    "en": "ओळख माहिती प्रविष्ट करा",
    "hi": "ओळख माहिती प्रविष्ट करा"
  },
  "पडताळणी कोड पाठवा": {
    "en": "Send Verification Code",
    "hi": "भेजें Verification कोड"
  },
  "लॉगिनकडे परत जा": {
    "en": "Back to Login",
    "hi": "Back to Login"
  },
  "तुमचा ईमेल पत्ता पडताळणी करा": {
    "en": "तुमचा ईमेल पत्ता पडताळणी करा",
    "hi": "तुमचा ईमेल पत्ता पडताळणी करा"
  },
  "बदला": {
    "en": "Change",
    "hi": "Change"
  },
  "कोड प्रविष्ट करा": {
    "en": "Enter 6-Digit Code",
    "hi": "दर्ज करें 6-Digit कोड"
  },
  "पुन्हा पाठवा": {
    "en": "Resend Code",
    "hi": "पुनः भेजें कोड"
  },
  "ईमेल बदला": {
    "en": "Change Email",
    "hi": "Change ईमेल"
  },
  "नवीन पासवर्ड तयार करा": {
    "en": "नवीन पासवर्ड तयार करा",
    "hi": "नवीन पासवर्ड तयार करा"
  },
  "किमान ८ अक्षरे": {
    "en": "At least 8 characters",
    "hi": "At least 8 characters"
  },
  "एक मोठे अक्षर": {
    "en": "At least 1 uppercase letter (A-Z)",
    "hi": "At least 1 uppercase letter (A-Z)"
  },
  "एक लहान अक्षर": {
    "en": "At least 1 lowercase letter (a-z)",
    "hi": "At least 1 lowercase letter (a-z)"
  },
  "एक अंक": {
    "en": "At least 1 number (0-9)",
    "hi": "At least 1 number (0-9)"
  },
  "एक विशेष चिन्ह": {
    "en": "At least 1 special symbol (!@#$%^&*)",
    "hi": "At least 1 special symbol (!@#$%^&*)"
  },
  "दोन्ही पासवर्ड जुळतात": {
    "en": "Passwords match",
    "hi": "Passwords match"
  },
  "पासवर्ड जतन करा": {
    "en": "Save New Password",
    "hi": "सहेजें नया पासवर्ड"
  },
  "पासवर्ड यशस्वीरीत्या बदलला आहे!": {
    "en": "पासवर्ड यशस्वीरीत्या बदलला आहे!",
    "hi": "पासवर्ड यशस्वीरीत्या बदलला आहे!"
  },
  "लॉगिनकडे जा": {
    "en": "Proceed to Login",
    "hi": "Proceed to Login"
  },
  "शेतकरी व कृषी सेवा केंद्र": {
    "en": "शेतकरी व कृषी सेवा केंद्र",
    "hi": "शेतकरी व कृषी सेवा केंद्र"
  },
  "खाते निवडा": {
    "en": "Account Setup",
    "hi": "Account Setup"
  },
  "भूमिका निवडा": {
    "en": "Choose Your Role",
    "hi": "चुनें Your Role"
  },
  "शेतकरी म्हणून पुढे जा": {
    "en": "Continue as Farmer",
    "hi": "Continue as Farmer"
  },
  "कृषी केंद्र विक्रेता": {
    "en": "Agri Retailer & Seller",
    "hi": "Agri Retailer & Seller"
  },
  "विक्रेता म्हणून नोंदणी करा": {
    "en": "Continue as Seller",
    "hi": "Continue as Seller"
  },
  "नकाशावर स्थान निवडा": {
    "en": "Pick on OpenStreetMap",
    "hi": "Pick on OpenStreetMap"
  },
  "स्थिती पर्याय:": {
    "en": "DEMO STATE SWITCHER",
    "hi": "DEMO राज्य SWITCHER"
  },
  "मालक:": {
    "en": "Owner Name",
    "hi": "Owner नाम"
  },
  "भरलेला तपशील": {
    "en": "Application Details",
    "hi": "Application विवरण"
  },
  "दुकानाचा पत्ता": {
    "en": "Registered Shop Location",
    "hi": "Registered दुकान स्थान"
  },
  "नवीन": {
    "en": "नवीन",
    "hi": "नवीन"
  },
  "सुरु": {
    "en": "In Progress",
    "hi": "In Progress"
  },
  "अलीकडील ऑर्डर्स": {
    "en": "RECENT ORDERS",
    "hi": "RECENT ऑर्डर्स"
  },
  "वितरण मागोवा": {
    "en": "Track Delivery",
    "hi": "ट्रैक करें डिलीवरी"
  },
  "सर्वाधिक विक्री": {
    "en": "TOP-SELLING AGRI INPUTS",
    "hi": "शीर्ष-SELLING AGRI INPUTS"
  },
  "मूलभूत माहिती आणि वर्गिकरण": {
    "en": "मूलभूत माहिती आणि वर्गिकरण",
    "hi": "मूलभूत माहिती आणि वर्गिकरण"
  },
  "वर्णन आणि वापर पद्धती": {
    "en": "Product Description & Usage",
    "hi": "Product Description & Usage"
  },
  "पॅकिंग आणि साठा तपशील": {
    "en": "पॅकिंग आणि साठा तपशील",
    "hi": "पॅकिंग आणि साठा तपशील"
  },
  "एकक": {
    "en": "Unit",
    "hi": "Unit"
  },
  "शासन कृषी परवाना प्रमाणीकरण": {
    "en": "शासन कृषी परवाना प्रमाणीकरण",
    "hi": "शासन कृषी परवाना प्रमाणीकरण"
  },
  "पिकांवर केलेली शिफारस": {
    "en": "Target Crops",
    "hi": "Target Crops"
  },
  "नवीन उत्पादन": {
    "en": "+ Add Product",
    "hi": "+ Add Product"
  },
  "या प्रकारामध्ये कोणतीही उत्पादने सापडली नाहीत. आपण नवीन उत्पादन जोडू शकता किंवा फिल्टर रीसेट करू शकता.": {
    "en": "या प्रकारामध्ये कोणतीही उत्पादने सापडली नाहीत. आपण नवीन उत्पादन जोडू शकता किंवा फिल्टर रीसेट करू शकता.",
    "hi": "या प्रकारामध्ये कोणतीही उत्पादने सापडली नाहीत. आपण नवीन उत्पादन जोडू शकता किंवा फिल्टर रीसेट करू शकता."
  },
  "कारवाई आवश्यक": {
    "en": "कारवाई आवश्यक",
    "hi": "कारवाई आवश्यक"
  },
  "मालसाठा भरपाई": {
    "en": "Restock Now",
    "hi": "Restock Now"
  },
  "साठा बदला": {
    "en": "Update Stock",
    "hi": "Update स्टॉक"
  },
  "स्वीकारा": {
    "en": "Accept",
    "hi": "Accept"
  },
  "पॅक झाले": {
    "en": "Mark Packed & Ready",
    "hi": "Mark Packed & Ready"
  },
  "खात्री करून द्या": {
    "en": "Verify Pickup OTP & Handover",
    "hi": "Verify पिकअप ओटीपी & सुपुर्दगी"
  },
  "विक्री आणि निव्वळ कमाई": {
    "en": "विक्री आणि निव्वळ कमाई",
    "hi": "विक्री आणि निव्वळ कमाई"
  },
  "जमा सुरू": {
    "en": "Settlement Active",
    "hi": "भुगतान निपटान Active"
  },
  "अंदाजे निव्वळ रक्कम": {
    "en": "अंदाजे निव्वळ रक्कम",
    "hi": "अंदाजे निव्वळ रक्कम"
  },
  "अलीकडील व्यवहार व शेतकरी तपशील": {
    "en": "अलीकडील व्यवहार व शेतकरी तपशील",
    "hi": "अलीकडील व्यवहार व शेतकरी तपशील"
  },
  "शासनमान्य विक्रेता": {
    "en": "Verified APMC Merchant",
    "hi": "सत्यापित APMC व्यापारी"
  },
  "माहिती बदला": {
    "en": "Edit Profile",
    "hi": "संपादित करें Profile"
  },
  "नकाशावर स्थान बदला": {
    "en": "Open Interactive Map",
    "hi": "खोलें Interactive नक्शा"
  },
  "निफाड)": {
    "en": "(Niphad",
    "hi": "(Niphad"
  },
  "येवला)": {
    "en": "(Yeola",
    "hi": "(Yeola"
  },
  "Write-off (जावक)": {
    "en": "- Reduce",
    "hi": "- Reduce"
  },
  "नग):": {
    "en": "Adjustment Quantity (Units",
    "hi": "समायोजन Quantity (Units"
  },
  "साठा अद्यतन करा": {
    "en": "Confirm Stock Update",
    "hi": "Confirm स्टॉक Update"
  },
  "खात्री करा": {
    "en": "Verify & Handover",
    "hi": "Verify & सुपुर्दगी"
  },
  "दुकानाची माहिती आणि परवाना अद्यतनित करा": {
    "en": "दुकानाची माहिती आणि परवाना अद्यतनित करा",
    "hi": "दुकानाची माहिती आणि परवाना अद्यतनित करा"
  },
  "Mandi Code (परवाना क्रमांक)": {
    "en": "APMC License No",
    "hi": "APMC लाइसेंस संख्या"
  },
  "Village (तालुका)": {
    "en": "Taluka",
    "hi": "तहसील"
  },
  "कृषी विक्रेता नोंदणी": {
    "en": "कृषी विक्रेता नोंदणी",
    "hi": "कृषी विक्रेता नोंदणी"
  },
  "मालकाची माहिती आणि खाते सुरक्षा": {
    "en": "मालकाची माहिती आणि खाते सुरक्षा",
    "hi": "मालकाची माहिती आणि खाते सुरक्षा"
  },
  "दुकानाची माहिती आणि परवाना तपशील": {
    "en": "दुकानाची माहिती आणि परवाना तपशील",
    "hi": "दुकानाची माहिती आणि परवाना तपशील"
  },
  "पत्ता आणि डिलिव्हरी कार्यक्षेत्र": {
    "en": "पत्ता आणि डिलिव्हरी कार्यक्षेत्र",
    "hi": "पत्ता आणि डिलिव्हरी कार्यक्षेत्र"
  },
  "परवाना कागदपत्रे व ओळखपत्र पुरावे": {
    "en": "परवाना कागदपत्रे व ओळखपत्र पुरावे",
    "hi": "परवाना कागदपत्रे व ओळखपत्र पुरावे"
  },
  "फाइल निवडा": {
    "en": "Select File",
    "hi": "चुनें File"
  },
  "पडताळणी सूचना": {
    "en": "Verification Notice",
    "hi": "Verification Notice"
  },
  "पडताळणीसाठी सादर करा": {
    "en": "Submit for Verification",
    "hi": "Submit for Verification"
  },
  "येथे लॉगिन करा ➔": {
    "en": "Login here",
    "hi": "Login here"
  },
  "सुरेश पाटील": {
    "en": "e.g., Suresh Mansukh Patil",
    "hi": "e.g., Suresh Mansukh Patil"
  },
  "••••••••••••••••": {
    "en": "••••••••••••••••",
    "hi": "••••••••••••••••"
  },
  "पाटील कृषी सेवा केंद्र": {
    "en": "Patil Krushi Seva Kendra",
    "hi": "Patil Krushi Seva Kendra"
  },
  "भारत अग्रीटेक नेटवर्क": {
    "en": "भारत अग्रीटेक नेटवर्क",
    "hi": "भारत अग्रीटेक नेटवर्क"
  },
  "कृषी लिंक": {
    "en": "कृषी लिंक",
    "hi": "कृषी लिंक"
  },
  "गाव ते बाजार थेट जोडणी": {
    "en": "गाव ते बाजार थेट जोडणी",
    "hi": "गाव ते बाजार थेट जोडणी"
  },
  "बियाणे व रोपे": {
    "en": "बियाणे व रोपे",
    "hi": "बियाणे व रोपे"
  },
  "सेंद्रिय व रासायनिक खते": {
    "en": "सेंद्रिय व रासायनिक खते",
    "hi": "सेंद्रिय व रासायनिक खते"
  },
  "कीटकनाशके": {
    "en": "कीटकनाशके",
    "hi": "कीटकनाशके"
  },
  "कृषी अवजारे व यंत्रे": {
    "en": "कृषी अवजारे व यंत्रे",
    "hi": "कृषी अवजारे व यंत्रे"
  },
  "विश्वसनीय • सुलभ • थेट शेतकरी बांधवांसाठी": {
    "en": "विश्वसनीय • सुलभ • थेट शेतकरी बांधवांसाठी",
    "hi": "विश्वसनीय • सुलभ • थेट शेतकरी बांधवांसाठी"
  },
  "सुरू करा": {
    "en": "Get Started",
    "hi": "Get Started"
  }
};

// Word token dictionary for compounding fallback
export const WORD_MAP: Record<string, { mr: string; hi: string }> = {
  "select": {
    "mr": "निवडा",
    "hi": "चुनें"
  },
  "choose": {
    "mr": "निवडा",
    "hi": "चुनें"
  },
  "cultivar": {
    "mr": "वाण",
    "hi": "किस्म"
  },
  "variety": {
    "mr": "वाण",
    "hi": "किस्म"
  },
  "varieties": {
    "mr": "वाण",
    "hi": "किस्में"
  },
  "option": {
    "mr": "पर्याय",
    "hi": "विकल्प"
  },
  "compare": {
    "mr": "तुलना करा",
    "hi": "तुलना करें"
  },
  "comparison": {
    "mr": "तुलना",
    "hi": "तुलना"
  },
  "matrix": {
    "mr": "तक्ता",
    "hi": "तालिका"
  },
  "specification": {
    "mr": "वैशिष्ट्ये",
    "hi": "विशेषताएं"
  },
  "specs": {
    "mr": "तपशील",
    "hi": "विवरण"
  },
  "rootstock": {
    "mr": "रूटस्टॉक (मूळ खोड)",
    "hi": "रूटस्टॉक"
  },
  "age": {
    "mr": "वय",
    "hi": "आयु"
  },
  "fit": {
    "mr": "योग्य",
    "hi": "उपयुक्त"
  },
  "season": {
    "mr": "हंगाम",
    "hi": "मौसम"
  },
  "hub": {
    "mr": "केंद्र",
    "hi": "केंद्र"
  },
  "switch": {
    "mr": "बदला",
    "hi": "बदलें"
  },
  "step": {
    "mr": "टप्पा",
    "hi": "चरण"
  },
  "review": {
    "mr": "पुनरावलोकन",
    "hi": "समीक्षा"
  },
  "pay": {
    "mr": "पेमेंट करा",
    "hi": "भुगतान करें"
  },
  "payment": {
    "mr": "पेमेंट",
    "hi": "भुगतान"
  },
  "confirmation": {
    "mr": "पुष्टीकरण",
    "hi": "पुष्टिकरण"
  },
  "confirmed": {
    "mr": "निश्चित झाले",
    "hi": "पुष्ट हुआ"
  },
  "delivery": {
    "mr": "वितरण",
    "hi": "डिलीवरी"
  },
  "method": {
    "mr": "पद्धत",
    "hi": "विधि"
  },
  "fast": {
    "mr": "जलद",
    "hi": "तेज़"
  },
  "route": {
    "mr": "मार्ग",
    "hi": "मार्ग"
  },
  "destination": {
    "mr": "मुक्कामाचे ठिकाण",
    "hi": "गंतव्य"
  },
  "address": {
    "mr": "पत्ता",
    "hi": "पता"
  },
  "edit": {
    "mr": "संपादित करा",
    "hi": "संपादित करें"
  },
  "gps": {
    "mr": "जीपीएस",
    "hi": "जीपीएस"
  },
  "geo-tagged": {
    "mr": "जिओ-टॅग केलेले",
    "hi": "जियो-टैग किया गया"
  },
  "pack": {
    "mr": "पॅक",
    "hi": "पैक"
  },
  "standard": {
    "mr": "प्रमाणित",
    "hi": "मानक"
  },
  "dose": {
    "mr": "मात्रा",
    "hi": "मात्रा"
  },
  "qty": {
    "mr": "नग",
    "hi": "मात्रा"
  },
  "bottle": {
    "mr": "बाटली",
    "hi": "बोतल"
  },
  "bottles": {
    "mr": "बाटल्या",
    "hi": "बोतलें"
  },
  "bag": {
    "mr": "बॅग",
    "hi": "बैग"
  },
  "bags": {
    "mr": "बॅगा",
    "hi": "बैग"
  },
  "packet": {
    "mr": "पाकीट",
    "hi": "पैकेट"
  },
  "packets": {
    "mr": "पाकिटे",
    "hi": "पैकेट"
  },
  "secure": {
    "mr": "सुरक्षित",
    "hi": "सुरक्षित"
  },
  "security": {
    "mr": "सुरक्षा",
    "hi": "सुरक्षा"
  },
  "popular": {
    "mr": "लोकप्रिय",
    "hi": "लोकप्रिय"
  },
  "most": {
    "mr": "सर्वाधिक",
    "hi": "सर्वाधिक"
  },
  "instant": {
    "mr": "तातडीने",
    "hi": "तुरंत"
  },
  "extra": {
    "mr": "अतिरिक्त",
    "hi": "अतिरिक्त"
  },
  "off": {
    "mr": "सवलत",
    "hi": "छूट"
  },
  "interest": {
    "mr": "व्याज",
    "hi": "ब्याज"
  },
  "window": {
    "mr": "कालावधी",
    "hi": "अवधि"
  },
  "settlement": {
    "mr": "जमा रक्कम",
    "hi": "भुगतान निपटान"
  },
  "direct": {
    "mr": "थेट",
    "hi": "सीधे"
  },
  "linked": {
    "mr": "जोडलेले",
    "hi": "संबद्ध"
  },
  "bill": {
    "mr": "बिल",
    "hi": "बिल"
  },
  "summary": {
    "mr": "तपशील",
    "hi": "सारांश"
  },
  "subtotal": {
    "mr": "उप-एकूण",
    "hi": "उप-योग"
  },
  "items": {
    "mr": "वस्तू",
    "hi": "वस्तुएं"
  },
  "item": {
    "mr": "वस्तू",
    "hi": "वस्तु"
  },
  "charge": {
    "mr": "शुल्क",
    "hi": "शुल्क"
  },
  "exempt": {
    "mr": "सूट",
    "hi": "छूट"
  },
  "terms": {
    "mr": "अटी",
    "hi": "शर्तें"
  },
  "service": {
    "mr": "सेवा",
    "hi": "सेवा"
  },
  "policy": {
    "mr": "धोरण",
    "hi": "नीति"
  },
  "replacement": {
    "mr": "बदलून मिळणे",
    "hi": "प्रतिस्थापन"
  },
  "inspector": {
    "mr": "तपासणी",
    "hi": "निरीक्षक"
  },
  "scenario": {
    "mr": "स्थिती",
    "hi": "परिदृश्य"
  },
  "scenarios": {
    "mr": "स्थिती पर्याय",
    "hi": "परिदृश्य"
  },
  "test": {
    "mr": "चाचणी",
    "hi": "परीक्षण"
  },
  "tap": {
    "mr": "टॅप करा",
    "hi": "टैप करें"
  },
  "state": {
    "mr": "राज्य",
    "hi": "राज्य"
  },
  "processing": {
    "mr": "प्रक्रिया सुरु आहे",
    "hi": "प्रक्रिया जारी है"
  },
  "failed": {
    "mr": "अयशस्वी",
    "hi": "असफल"
  },
  "total": {
    "mr": "एकूण",
    "hi": "कुल"
  },
  "payable": {
    "mr": "देय",
    "hi": "देय"
  },
  "amount": {
    "mr": "रक्कम",
    "hi": "राशि"
  },
  "place": {
    "mr": "निश्चित करा",
    "hi": "दें"
  },
  "order": {
    "mr": "ऑर्डर",
    "hi": "ऑर्डर"
  },
  "orders": {
    "mr": "ऑर्डर्स",
    "hi": "ऑर्डर्स"
  },
  "greeting": {
    "mr": "अभिवादन",
    "hi": "अभिवादन"
  },
  "namaste": {
    "mr": "नमस्ते",
    "hi": "नमस्ते"
  },
  "view": {
    "mr": "पहा",
    "hi": "देखें"
  },
  "all": {
    "mr": "सर्व",
    "hi": "सभी"
  },
  "more": {
    "mr": "अधिक",
    "hi": "अधिक"
  },
  "details": {
    "mr": "तपशील",
    "hi": "विवरण"
  },
  "verified": {
    "mr": "प्रमाणित",
    "hi": "सत्यापित"
  },
  "subsidy": {
    "mr": "अनुदान",
    "hi": "सब्सिडी"
  },
  "govt": {
    "mr": "शासकीय",
    "hi": "सरकारी"
  },
  "government": {
    "mr": "शासकीय",
    "hi": "सरकारी"
  },
  "fest": {
    "mr": "महोत्सव",
    "hi": "महोत्सव"
  },
  "protection": {
    "mr": "संरक्षण",
    "hi": "सुरक्षा"
  },
  "monsoon": {
    "mr": "पावसाळी (खरीप)",
    "hi": "मानसून (खरीफ)"
  },
  "kharif": {
    "mr": "खरीप",
    "hi": "खरीफ"
  },
  "rabi": {
    "mr": "रब्बी",
    "hi": "रबी"
  },
  "soil": {
    "mr": "माती",
    "hi": "मिट्टी"
  },
  "water": {
    "mr": "पाणी",
    "hi": "पानी"
  },
  "health": {
    "mr": "आरोग्य",
    "hi": "स्वास्थ्य"
  },
  "vitality": {
    "mr": "सशक्तता",
    "hi": "जीवन शक्ति"
  },
  "root": {
    "mr": "मुळे",
    "hi": "जड़ें"
  },
  "roots": {
    "mr": "मुळे",
    "hi": "जड़ें"
  },
  "drainage": {
    "mr": "निचरा",
    "hi": "जल निकासी"
  },
  "organic": {
    "mr": "सेंद्रिय",
    "hi": "जैविक"
  },
  "carbon": {
    "mr": "कर्ब",
    "hi": "कार्बन"
  },
  "content": {
    "mr": "प्रमाण",
    "hi": "मात्रा"
  },
  "ph": {
    "mr": "सामू (pH)",
    "hi": "पीएच (pH)"
  },
  "balanced": {
    "mr": "संतुलित",
    "hi": "संतुलित"
  },
  "ideal": {
    "mr": "आदर्श",
    "hi": "आदर्श"
  },
  "optimal": {
    "mr": "उत्कृष्ट",
    "hi": "इष्टतम"
  },
  "advisory": {
    "mr": "सल्लागार",
    "hi": "सलाहकार"
  },
  "weather": {
    "mr": "हवामान",
    "hi": "मौसम"
  },
  "forecast": {
    "mr": "अंदाज",
    "hi": "पूर्वानुमान"
  },
  "temperature": {
    "mr": "तापमान",
    "hi": "तापमान"
  },
  "humidity": {
    "mr": "आद्रता",
    "hi": "आर्द्रता"
  },
  "rainfall": {
    "mr": "पाऊस",
    "hi": "बारिश"
  },
  "rain": {
    "mr": "पाऊस",
    "hi": "बारिश"
  },
  "advisories": {
    "mr": "सल्ले",
    "hi": "सलाह"
  },
  "alert": {
    "mr": "सूचना",
    "hi": "चेतावनी"
  },
  "alerts": {
    "mr": "सूचना",
    "hi": "चेतावनी"
  },
  "pest": {
    "mr": "कीड",
    "hi": "कीट"
  },
  "disease": {
    "mr": "रोग",
    "hi": "रोग"
  },
  "resistance": {
    "mr": "प्रतिकारशक्ती",
    "hi": "प्रतिरोधक क्षमता"
  },
  "high": {
    "mr": "जास्त",
    "hi": "उच्च"
  },
  "low": {
    "mr": "कमी",
    "hi": "कम"
  },
  "medium": {
    "mr": "मध्यम",
    "hi": "मध्यम"
  },
  "heavy": {
    "mr": "भारी",
    "hi": "भारी"
  },
  "black": {
    "mr": "काळी",
    "hi": "काली"
  },
  "red": {
    "mr": "तांबडी",
    "hi": "लाल"
  },
  "loamy": {
    "mr": "गाळाची",
    "hi": "दोमट"
  },
  "sandy": {
    "mr": "वाळूमिश्रित",
    "hi": "बलुई"
  },
  "clay": {
    "mr": "चिकणमाती",
    "hi": "चिकनी मिट्टी"
  },
  "sowing": {
    "mr": "पेरणी",
    "hi": "बुवाई"
  },
  "planting": {
    "mr": "लागवड",
    "hi": "रोपण"
  },
  "harvest": {
    "mr": "कापणी",
    "hi": "कटाई"
  },
  "harvesting": {
    "mr": "काढणी",
    "hi": "कटाई"
  },
  "growth": {
    "mr": "वाढ",
    "hi": "वृद्धि"
  },
  "spacing": {
    "mr": "अंतर",
    "hi": "दूरी"
  },
  "germination": {
    "mr": "उगवण क्षमता",
    "hi": "अंकुरण क्षमता"
  },
  "purity": {
    "mr": "शुद्धता",
    "hi": "शुद्धता"
  },
  "physical": {
    "mr": "भौतिक",
    "hi": "भौतिक"
  },
  "treatment": {
    "mr": "प्रक्रिया",
    "hi": "उपचार"
  },
  "maturity": {
    "mr": "पक्वता",
    "hi": "परिपक्वता"
  },
  "duration": {
    "mr": "कालावधी",
    "hi": "अवधि"
  },
  "days": {
    "mr": "दिवस",
    "hi": "दिन"
  },
  "months": {
    "mr": "महिने",
    "hi": "महीने"
  },
  "month": {
    "mr": "महिना",
    "hi": "महीना"
  },
  "year": {
    "mr": "वर्ष",
    "hi": "वर्ष"
  },
  "years": {
    "mr": "वर्षे",
    "hi": "वर्ष"
  },
  "experience": {
    "mr": "अनुभव",
    "hi": "अनुभव"
  },
  "reviews": {
    "mr": "अभिप्राय",
    "hi": "समीक्षाएं"
  },
  "rating": {
    "mr": "रेटिंग",
    "hi": "रेटिंग"
  },
  "stars": {
    "mr": "तारे",
    "hi": "सितारे"
  },
  "star": {
    "mr": "तारा",
    "hi": "सितारा"
  },
  "feedback": {
    "mr": "अभिप्राय",
    "hi": "प्रतिक्रिया"
  },
  "post": {
    "mr": "प्रसिद्ध करा",
    "hi": "पोस्ट करें"
  },
  "save": {
    "mr": "जतन करा",
    "hi": "सहेजें"
  },
  "saved": {
    "mr": "जतन केलेले",
    "hi": "सहेजे गए"
  },
  "locations": {
    "mr": "पत्ते",
    "hi": "स्थान"
  },
  "location": {
    "mr": "पत्ता / स्थान",
    "hi": "स्थान"
  },
  "current": {
    "mr": "सध्याचे",
    "hi": "वर्तमान"
  },
  "default": {
    "mr": "मूळ",
    "hi": "डिफ़ॉल्ट"
  },
  "set": {
    "mr": "निश्चित करा",
    "hi": "सेट करें"
  },
  "remove": {
    "mr": "काढून टाका",
    "hi": "हटाएं"
  },
  "delete": {
    "mr": "हटवा",
    "hi": "हटाएं"
  },
  "cancel": {
    "mr": "रद्द करा",
    "hi": "रद्द करें"
  },
  "close": {
    "mr": "बंद करा",
    "hi": "बंद करें"
  },
  "open": {
    "mr": "उघडा",
    "hi": "खोलें"
  },
  "yes": {
    "mr": "होय",
    "hi": "हाँ"
  },
  "no": {
    "mr": "नाही",
    "hi": "नहीं"
  },
  "ok": {
    "mr": "ठीक आहे",
    "hi": "ठीक है"
  },
  "done": {
    "mr": "पूर्ण",
    "hi": "संपन्न"
  },
  "success": {
    "mr": "यशस्वी",
    "hi": "सफल"
  },
  "error": {
    "mr": "त्रुटी",
    "hi": "त्रुटि"
  },
  "warning": {
    "mr": "सूचना",
    "hi": "चेतावनी"
  },
  "info": {
    "mr": "माहिती",
    "hi": "जानकारी"
  },
  "information": {
    "mr": "माहिती",
    "hi": "जानकारी"
  },
  "contact": {
    "mr": "संपर्क",
    "hi": "संपर्क"
  },
  "phone": {
    "mr": "फोन नंबर",
    "hi": "फ़ोन नंबर"
  },
  "mobile": {
    "mr": "मोबाईल नंबर",
    "hi": "मोबाइल नंबर"
  },
  "email": {
    "mr": "ईमेल",
    "hi": "ईमेल"
  },
  "name": {
    "mr": "नाव",
    "hi": "नाम"
  },
  "full name": {
    "mr": "पूर्ण नाव",
    "hi": "पूरा नाम"
  },
  "first name": {
    "mr": "पहिले नाव",
    "hi": "पहला नाम"
  },
  "last name": {
    "mr": "आडनाव",
    "hi": "उपनाम"
  },
  "village": {
    "mr": "गाव",
    "hi": "गांव"
  },
  "taluka": {
    "mr": "तालुका",
    "hi": "तहसील"
  },
  "district": {
    "mr": "जिल्हा",
    "hi": "ज़िला"
  },
  "pincode": {
    "mr": "पिनकोड",
    "hi": "पिनकोड"
  },
  "pin": {
    "mr": "पिन",
    "hi": "पिन"
  },
  "size": {
    "mr": "क्षेत्र / आकार",
    "hi": "आकार"
  },
  "land": {
    "mr": "जमीन",
    "hi": "भूमि"
  },
  "area": {
    "mr": "क्षेत्रफळ",
    "hi": "क्षेत्रफल"
  },
  "password": {
    "mr": "पासवर्ड",
    "hi": "पासवर्ड"
  },
  "new password": {
    "mr": "नवीन पासवर्ड",
    "hi": "नया पासवर्ड"
  },
  "confirm password": {
    "mr": "पासवर्डची खात्री करा",
    "hi": "पासवर्ड की पुष्टि करें"
  },
  "enter": {
    "mr": "प्रविष्ट करा",
    "hi": "दर्ज करें"
  },
  "code": {
    "mr": "कोड",
    "hi": "कोड"
  },
  "otp": {
    "mr": "ओटीपी",
    "hi": "ओटीपी"
  },
  "resend": {
    "mr": "पुन्हा पाठवा",
    "hi": "पुनः भेजें"
  },
  "send": {
    "mr": "पाठवा",
    "hi": "भेजें"
  },
  "received": {
    "mr": "मिळाला",
    "hi": "प्राप्त हुआ"
  },
  "check": {
    "mr": "तपासा",
    "hi": "जांचें"
  },
  "track": {
    "mr": "मागोवा घ्या",
    "hi": "ट्रैक करें"
  },
  "tracking": {
    "mr": "मागोवा",
    "hi": "ट्रैकिंग"
  },
  "live": {
    "mr": "थेट (लाईव्ह)",
    "hi": "लाइव"
  },
  "map": {
    "mr": "नकाशा",
    "hi": "नक्शा"
  },
  "pickup": {
    "mr": "पिकअप",
    "hi": "पिकअप"
  },
  "dispatch": {
    "mr": "रवाना",
    "hi": "डिस्पैच"
  },
  "handover": {
    "mr": "हस्तांतरण",
    "hi": "सुपुर्दगी"
  },
  "cash": {
    "mr": "रोख",
    "hi": "नकद"
  },
  "online": {
    "mr": "ऑनलाइन",
    "hi": "ऑनलाइन"
  },
  "card": {
    "mr": "कार्ड",
    "hi": "कार्ड"
  },
  "upi": {
    "mr": "यूपीआय",
    "hi": "यूपीआई"
  },
  "wallet": {
    "mr": "वॉलेट",
    "hi": "वॉलेट"
  },
  "net banking": {
    "mr": "नेट बँकिंग",
    "hi": "नेट बैंकिंग"
  },
  "invoice": {
    "mr": "बीजक (इन्व्हॉइस)",
    "hi": "चालान (इनवॉयस)"
  },
  "receipt": {
    "mr": "पावती",
    "hi": "रसीद"
  },
  "statement": {
    "mr": "अहवाल",
    "hi": "विवरण"
  },
  "tax": {
    "mr": "कर (GST)",
    "hi": "कर (GST)"
  },
  "gst": {
    "mr": "जीएसटी",
    "hi": "जीएसटी"
  },
  "gstin": {
    "mr": "जीएसटी क्रमांक",
    "hi": "जीएसटी नंबर"
  },
  "pan": {
    "mr": "पॅन कार्ड",
    "hi": "पैन कार्ड"
  },
  "aadhaar": {
    "mr": "आधार कार्ड",
    "hi": "आधार कार्ड"
  },
  "license no": {
    "mr": "परवाना क्रमांक",
    "hi": "लाइसेंस संख्या"
  },
  "registration": {
    "mr": "नोंदणी",
    "hi": "पंजीकरण"
  },
  "business": {
    "mr": "व्यवसाय",
    "hi": "व्यवसाय"
  },
  "shop": {
    "mr": "दुकान",
    "hi": "दुकान"
  },
  "store": {
    "mr": "दुकान",
    "hi": "दुकान"
  },
  "merchant": {
    "mr": "व्यापारी",
    "hi": "व्यापारी"
  },
  "dealer": {
    "mr": "विक्रेता",
    "hi": "डीलर"
  },
  "tier": {
    "mr": "श्रेणी",
    "hi": "श्रेणी"
  },
  "wholesale": {
    "mr": "घाऊक विक्री",
    "hi": "थोक"
  },
  "retail": {
    "mr": "किरकोळ विक्री",
    "hi": "खुदरा"
  },
  "stock": {
    "mr": "साठा",
    "hi": "स्टॉक"
  },
  "adjustment": {
    "mr": "बदल / समायोजन",
    "hi": "समायोजन"
  },
  "movement": {
    "mr": "हालचाल",
    "hi": "आवाजाही"
  },
  "inward": {
    "mr": "आवक साठा",
    "hi": "आवक स्टॉक"
  },
  "outward": {
    "mr": "जावक साठा",
    "hi": "जावक स्टॉक"
  },
  "writeoff": {
    "mr": "नुकसान नोंद (Write-off)",
    "hi": "राइट-ऑफ"
  },
  "note": {
    "mr": "नोंद",
    "hi": "टिप्पणी"
  },
  "reason": {
    "mr": "कारण",
    "hi": "कारण"
  },
  "damage": {
    "mr": "नुकसान",
    "hi": "क्षति"
  },
  "expiry": {
    "mr": "मुदत समाप्ती",
    "hi": "समाप्ति तिथि"
  },
  "expired": {
    "mr": "मुदत संपली",
    "hi": "समाप्त"
  },
  "valid": {
    "mr": "वैध",
    "hi": "वैध"
  },
  "till": {
    "mr": "पर्यंत",
    "hi": "तक"
  },
  "from": {
    "mr": "पासून",
    "hi": "से"
  },
  "to": {
    "mr": "पर्यंत",
    "hi": "तक"
  },
  "today": {
    "mr": "आज",
    "hi": "आज"
  },
  "yesterday": {
    "mr": "काल",
    "hi": "कल (बीता हुआ)"
  },
  "tomorrow": {
    "mr": "उद्या",
    "hi": "कल (आने वाला)"
  },
  "week": {
    "mr": "आठवडा",
    "hi": "सप्ताह"
  },
  "this week": {
    "mr": "चालू आठवडा",
    "hi": "इस सप्ताह"
  },
  "this month": {
    "mr": "चालू महिना",
    "hi": "इस महीने"
  },
  "gross": {
    "mr": "एकूण ढोबळ",
    "hi": "सकल"
  },
  "net": {
    "mr": "निव्वळ",
    "hi": "शुद्ध"
  },
  "earnings": {
    "mr": "कमाई",
    "hi": "कमाई"
  },
  "payout": {
    "mr": "जमा रक्कम",
    "hi": "भुगतान"
  },
  "revenue": {
    "mr": "उत्पन्न",
    "hi": "राजस्व"
  },
  "margin": {
    "mr": "नफा प्रमाण (मार्जिन)",
    "hi": "मार्जिन"
  },
  "profit": {
    "mr": "नफा",
    "hi": "लाभ"
  },
  "loss": {
    "mr": "तोटा",
    "hi": "हानि"
  },
  "demand": {
    "mr": "मागणी",
    "hi": "मांग"
  },
  "supply": {
    "mr": "पुरवठा",
    "hi": "आपूर्ति"
  },
  "trending": {
    "mr": "सर्वाधिक पसंती",
    "hi": "ट्रेंडिंग"
  },
  "bestseller": {
    "mr": "सर्वाधिक विक्री",
    "hi": "बेस्टसेलर"
  },
  "top": {
    "mr": "शीर्ष",
    "hi": "शीर्ष"
  },
  "new": {
    "mr": "नवीन",
    "hi": "नया"
  },
  "old": {
    "mr": "जुने",
    "hi": "पुराना"
  },
  "available": {
    "mr": "उपलब्ध",
    "hi": "उपलब्ध"
  },
  "unavailable": {
    "mr": "अनुपलब्ध",
    "hi": "अनुपलब्ध"
  },
  "sold": {
    "mr": "विक्री झाले",
    "hi": "बिक गया"
  },
  "left": {
    "mr": "शिल्लक",
    "hi": "बचे हैं"
  },
  "only": {
    "mr": "फक्त",
    "hi": "केवल"
  },
  "per": {
    "mr": "प्रति",
    "hi": "प्रति"
  },
  "each": {
    "mr": "प्रत्येक",
    "hi": "प्रत्येक"
  },
  "language": {
    "mr": "भाषा",
    "hi": "भाषा"
  },
  "languages": {
    "mr": "भाषा",
    "hi": "भाषाएं"
  },
  "preferred": {
    "mr": "पसंतीची",
    "hi": "पसंदीदा"
  },
  "marathi": {
    "mr": "मराठी",
    "hi": "मराठी"
  },
  "hindi": {
    "mr": "हिन्दी",
    "hi": "हिन्दी"
  },
  "english": {
    "mr": "English",
    "hi": "English"
  }
};

// Pre-sorted token keys by length descending
const SORTED_WORD_KEYS = Object.keys(WORD_MAP).sort((a, b) => b.length - a.length);


// Additional Domain Vocabulary Merged Cleanly
const EXTRA_DICTIONARY: Record<string, { mr: string; hi: string; en?: string }> = {

  "crop disease detection": { "mr": "पीक रोग निदान", "hi": "फसल रोग पहचान" },
  "upload crop photograph": { "mr": "पिकाचा फोटो अपलोड करा", "hi": "फसल की तस्वीर अपलोड करें" },
  "select crop category": { "mr": "पिकाचा वर्ग निवडा", "hi": "फसल श्रेणी चुनें" },
  "tap to upload leaf photo": { "mr": "पानाचा फोटो अपलोड करण्यासाठी टॅप करा", "hi": "पत्ती की तस्वीर अपलोड करने के लिए टैप करें" },
  "take photo": { "mr": "फोटो काढा", "hi": "फोटो लें" },
  "from gallery": { "mr": "गॅलरीतून निवडा", "hi": "गैलरी से चुनें" },
  "diagnose crop disease": { "mr": "पीक रोग निदान करा", "hi": "फसल रोग जांचें" },
  "diagnosis results": { "mr": "निदान निकाल", "hi": "निदान परिणाम" },
  "high confidence": { "mr": "उच्च अचूकता", "hi": "उच्च सटीकता" },
  "identified crop": { "mr": "ओळखलेले पीक", "hi": "पहचानी गई फसल" },
  "detected condition": { "mr": "आढळलेला रोग / स्थिती", "hi": "पाया गया रोग / स्थिति" },
  "bacterial blight": { "mr": "तेल्या रोग (बॅक्टेरियल ब्लाइट)", "hi": "बैक्टीरियल ब्लाइट (तेलिया रोग)" },
  "prevention & cultural practices": { "mr": "प्रतिबंधात्मक आणि मशागत उपाय", "hi": "रोकथाम और कृषि प्रबंधन उपाय" },
  "approved agronomic advisory": { "mr": "प्रमाणित कृषी तज्ज्ञ सल्ला", "hi": "मान्यता प्राप्त कृषि सलाहकार निर्देश" },
  "download advisory pdf & share with kendra": { "mr": "सल्लागार PDF डाउनलोड करा व केंद्राशी शेअर करा", "hi": "सलाहकार पीडीएफ डाउनलोड करें और केंद्र से साझा करें" },
  "scan another leaf": { "mr": "दुसरे पान स्कॅन करा", "hi": "दूसरी पत्ती स्कैन करें" },
  "guidelines for accurate ai leaf diagnosis": { "mr": "अचूक एआय पानांच्या निदानासाठी मार्गदर्शक सूचना", "hi": "सटीक एआई पत्ती निदान के लिए दिशानिर्देश" },
  "close-up on affected lesions": { "mr": "बाधित भागाचा क्लोज-अप फोटो", "hi": "प्रभावित हिस्से का क्लोज-अप" },
  "natural daylight (no glare)": { "mr": "नैसर्गिक सूर्यप्रकाश (चमक टाळा)", "hi": "प्राकृतिक दिन का प्रकाश (चकाचौंध से बचें)" },
  "inspect both leaf surfaces": { "mr": "पानांच्या दोन्ही बाजू तपासा", "hi": "पत्ती के दोनों पृष्ठों की जांच करें" },
  "single leaf focus": { "mr": "एकाच पानावर लक्ष केंद्रित करा", "hi": "एकल पत्ती पर ध्यान दें" },
  "supported pathogen library": { "mr": "समर्थित रोगजंतू ग्रंथालय", "hi": "समर्थित रोगजनक लाइब्रेरी" },
  "choose your role": { "mr": "भूमिका निवडा", "hi": "अपनी भूमिका चुनें" },
  "select how you would like to use krushilink. each role has dedicated tools built for you.": { "mr": "कृषी लिंक कसे वापरायचे ते निवडा. प्रत्येक भूमिकेसाठी खास साधने तयार केली आहेत.", "hi": "चुनें कि आप कृषिलिंक का उपयोग कैसे करना चाहते हैं। प्रत्येक भूमिका के लिए समर्पित उपकरण हैं।" },
  "account setup": { "mr": "खाते सेटअप", "hi": "खाता सेटअप" },
  "for cultivators & growers": { "mr": "शेतकरी व बागायतदारांसाठी", "hi": "किसानों और उत्पादकों के लिए" },
  "most popular": { "mr": "सर्वात लोकप्रिय", "hi": "सबसे लोकप्रिय" },
  "farmer": { "mr": "शेतकरी", "hi": "किसान" },
  "discover and purchase seeds, fertilizers, pesticides, tools, and other agricultural products directly at transparent rates.": { "mr": "बियाणे, खते, कीटकनाशके, औजारे आणि इतर कृषी उत्पादने थेट पारदर्शक दराने शोधा आणि खरेदी करा.", "hi": "पारदर्शी दरों पर सीधे बीज, उर्वरक, कीटनाशक, उपकरण और अन्य कृषि उत्पाद खोजें और खरीदें।" },
  "genuine verified agricultural inputs with batch guarantee": { "mr": "बॅच हमीसह अस्सल प्रमाणित कृषी निविष्ठा", "hi": "बैच गारंटी के साथ वास्तविक प्रमाणित कृषि उत्पाद" },
  "live mandi market prices and expert crop advisory": { "mr": "थेट बाजार भाव आणि तज्ज्ञ पीक सल्ला", "hi": "लाइव मंडी भाव और विशेषज्ञ फसल सलाह" },
  "doorstep village delivery & digital receipts": { "mr": "गावात घरपोच डिलिव्हरी आणि डिजिटल पावत्या", "hi": "गांव में घर तक डिलीवरी और डिजिटल रसीदें" },
  "continue as farmer": { "mr": "शेतकरी म्हणून पुढे जा", "hi": "किसान के रूप में आगे बढ़ें" },
  "for shop owners & dealers": { "mr": "दुकानदार आणि डीलर्ससाठी", "hi": "दुकानदारों और डीलरों के लिए" },
  "gst / krushi kendra": { "mr": "जीएसटी / कृषी केंद्र", "hi": "जीएसटी / कृषि केंद्र" },
  "agri retailer & seller": { "mr": "कृषी केंद्र विक्रेता", "hi": "कृषि केंद्र विक्रेता" },
  "register your shop, list agricultural products, manage inventory, and fulfill customer orders across your district.": { "mr": "आपले दुकान नोंदवा, कृषी उत्पादने सूचीबद्ध करा, साठा व्यवस्थापित करा आणि ग्राहकांच्या ऑर्डर्स पूर्ण करा.", "hi": "अपनी दुकान पंजीकृत करें, कृषि उत्पादों को सूचीबद्ध करें, इन्वेंट्री प्रबंधित करें और ऑर्डर पूरे करें।" },
  "manage digital inventory (seeds, fertilizers, pesticides, machinery)": { "mr": "डिजिटल साठा व्यवस्थापन (बियाणे, खते, कीटकनाशके, यंत्रसामग्री)", "hi": "डिजिटल इन्वेंट्री प्रबंधन (बीज, उर्वरक, कीटनाशक, मशीनरी)" },
  "receive local orders and provide direct billing": { "mr": "स्थानिक ऑर्डर्स मिळवा आणि थेट बिलिंग द्या", "hi": "स्थानीय ऑर्डर प्राप्त करें और सीधा बिलिंग प्रदान करें" },
  "expand customer reach across surrounding villages": { "mr": "आसपासच्या गावांमध्ये ग्राहकांपर्यंत पोहोच वाढवा", "hi": "आसपास के गांवों में ग्राहकों तक पहुंच बढ़ाएं" },
  "continue as seller": { "mr": "विक्रेता म्हणून पुढे जा", "hi": "विक्रेता के रूप में आगे बढ़ें" },
  "for plant nurseries & polyhouses": { "mr": "रोपवाटिका आणि पॉलीहाऊससाठी", "hi": "पौधशाला और पॉलीहाउस के लिए" },
  "seedlings & saplings": { "mr": "रोपे आणि कलमे", "hi": "पौधे और कलमें" },
  "nursery owner": { "mr": "रोपवाटिका चालक", "hi": "नर्सरी मालिक" },
  "register your plant nursery, list vegetable seedlings, grafted fruit saplings, manage pre-bookings, and schedule bulk farm dispatches.": { "mr": "आपली रोपवाटिका नोंदवा, भाजीपाला रोपे, फळझाडे कलमे सूचीबद्ध करा, पूर्व-बुकिंग व्यवस्थापित करा आणि शेतावर पाठवणीचे नियोजन करा.", "hi": "अपनी पौधशाला पंजीकृत करें, सब्जी पौधे, फलदार कलमें सूचीबद्ध करें, पूर्व-बुकिंग प्रबंधित करें।" },
  "continue as nursery owner": { "mr": "रोपवाटिका चालक म्हणून पुढे जा", "hi": "नर्सरी मालिक के रूप में आगे बढ़ें" },
  "manage plants": { "mr": "रोपे व्यवस्थापन", "hi": "पौध प्रबंधन" },
  "booking details": { "mr": "बुकिंग तपशील", "hi": "बुकिंग विवरण" },
  "ordered seedlings & trays": { "mr": "ऑर्डर केलेली रोपे आणि ट्रे", "hi": "ऑर्डर किए गए पौधे और ट्रे" },
  "fulfillment & logistics schedule": { "mr": "डिलिव्हरी व वाहतूक वेळापत्रक", "hi": "वितरण और लॉजिस्टिक्स शेड्यूल" },
  "payment breakdown": { "mr": "पेमेंट तपशील", "hi": "भुगतान विवरण" },
  "total order value": { "mr": "एकूण ऑर्डर मूल्य", "hi": "कुल ऑर्डर मूल्य" },
  "advance token received": { "mr": "अग्रिम टोकन रक्कम प्राप्त", "hi": "अग्रिम टोकन राशि प्राप्त" },
  "balance due at pickup": { "mr": "पिकअपवेळी देय बाकी", "hi": "पिकअप के समय शेष देय" },
  "order lifecycle timeline": { "mr": "ऑर्डर प्रगती टाइमलाइन", "hi": "ऑर्डर जीवनचक्र टाइमलाइन" },
  "nursery stock verification": { "mr": "रोपवाटिका साठा पडताळणी", "hi": "नर्सरी स्टॉक सत्यापन" },
  "hardening & crate preparation": { "mr": "हार्डनिंग आणि क्रेट तयारी", "hi": "हार्डनिंग और क्रेट तैयारी" },
  "ready at gate & otp verification": { "mr": "गेटवर तयार आणि ओटीपी पडताळणी", "hi": "गेट पर तैयार और ओटीपी सत्यापन" },
  "handover complete & settlement": { "mr": "हस्तांतरण पूर्ण आणि सेटलमेंट", "hi": "सुपुर्दगी पूर्ण और सेटलमेंट" },
  "suggest batch date": { "mr": "बॅच तारीख सुचवा", "hi": "बैच तिथि सुझाएं" },
  "print delivery challan": { "mr": "डिलिव्हरी चलन प्रिंट करा", "hi": "डिलीवरी चालान प्रिंट करें" },
  "reject": { "mr": "अस्वीकार करा", "hi": "अस्वीकार करें" },
  "accept & lock stock": { "mr": "स्वीकारा आणि साठा लॉक करा", "hi": "स्वीकारें और स्टॉक लॉक करें" },
  "settings": { "mr": "सेटिंग्ज", "hi": "सेटिंग्स" },
  "account & security": { "mr": "खाते आणि सुरक्षा", "hi": "खाता और सुरक्षा" },
  "licenses & verification": { "mr": "परवाने आणि पडताळणी", "hi": "लाइसेंस और सत्यापन" },
  "operational alerts": { "mr": "कार्यरत सूचना व इशारे", "hi": "ऑपरेशनल अलर्ट" },
  "support & legal": { "mr": "मदत आणि कायदेशीर", "hi": "सहायता और कानूनी" },
  "account actions": { "mr": "खाते कृती", "hi": "खाता कार्रवाई" },
  "logout": { "mr": "लॉगआउट करा", "hi": "लॉग आउट" },
  "favorite nurseries": { "mr": "जतन केलेल्या रोपवाटिका", "hi": "सहेजी गई नर्सरी" },
  "available seedlings": { "mr": "उपलब्ध रोपे व वाण", "hi": "उपलब्ध पौधे व किस्में" },
  "fulfillment option": { "mr": "रोपे मिळण्याची पद्धत", "hi": "पौध प्राप्ति विधि" },
  "seedling summary": { "mr": "निवडलेली रोपे सारांश", "hi": "चुने हुए पौधों का विवरण" },
  "advance calculation": { "mr": "अग्रिम रक्कम गणना", "hi": "अग्रिम राशि गणना" },
  "my nursery bookings": { "mr": "माझी रोपे बुकिंग", "hi": "मेरी पौध बुकिंग" },
  "progress timeline": { "mr": "ऑर्डर प्रगती ट्रॅकर", "hi": "प्रगति टाइमलाइन" },
  "active varieties": { "mr": "सक्रिय जाती", "hi": "सक्रिय किस्में" },
  "add plant": { "mr": "नवीन रोप जोडा", "hi": "पौधा जोड़ें" },
  "total stock": { "mr": "एकूण साठा", "hi": "कुल स्टॉक" },
  "paused": { "mr": "स्थगित", "hi": "रोका गया" },
  "alert": { "mr": "इशारा", "hi": "अलर्ट" },
  "restock batch": { "mr": "नवीन बॅच", "hi": "नया बैच" },
  "update alert limit": { "mr": "अलर्ट मर्यादा बदला", "hi": "अलर्ट सीमा बदलें" },
  "edit details": { "mr": "तपशील संपादित करा", "hi": "विवरण संपादित करें" },
  "re-activate": { "mr": "पुन्हा सक्रिय करा", "hi": "पुनः सक्रिय करें" },
  "call farmer": { "mr": "शेतकऱ्याला कॉल करा", "hi": "किसान को कॉल करें" },
  "call nursery": { "mr": "कॉल करा", "hi": "कॉल करें" },
  "whatsapp inquiry": { "mr": "व्हॉट्सअॅप चौकशी", "hi": "व्हाट्सएप पूछताछ" },
  "visit polyhouse": { "mr": "पॉलीहाऊस भेट", "hi": "पॉलीहाउस जाएं" },
  "book slot": { "mr": "आगाऊ बुक करा", "hi": "अग्रिम बुक करें" },
  "fulfillment options": { "mr": "डिलिव्हरी व पिकअप सुविधा", "hi": "वितरण और पिकअप विकल्प" },
  "farmer reviews": { "mr": "शेतकरी अभिप्राय व अनुभव", "hi": "किसान समीक्षा और अनुभव" },
  "browse plants": { "mr": "सर्व रोपे पहा", "hi": "पौधे देखें" },
  "pickup date": { "mr": "पिकअप तारीख निवडा", "hi": "पिकअप तिथि चुनें" },
  "time slot selection": { "mr": "पिकअप वेळ स्लॉट", "hi": "समय स्लॉट चुनें" },
  "terms & policy": { "mr": "रद्द धोरण व रोपांची हमी", "hi": "रद्द नीति और पौधे की गारंटी" },
  "pay advance": { "mr": "बुकिंग निश्चित करा", "hi": "अग्रिम भुगतान करें" },
  "live synced": { "mr": "गेट डिलिव्हरी समक्रमित", "hi": "लाइव सिंक" },
  "reserved plants": { "mr": "बुक केलेली रोपे", "hi": "आरक्षित पौधे" },
  "view details": { "mr": "तपशील पहा", "hi": "विवरण देखें" },
  "directions / gate": { "mr": "दिशा / गेट", "hi": "दिशा / गेट" },
  "ready today": { "mr": "पिकअपसाठी सज्ज", "hi": "आज तैयार" },
  "show gate pass / qr": { "mr": "गेट पास / QR दाखवा", "hi": "गेट पास / क्यूआर दिखाएं" },
  "browse nurseries": { "mr": "नवीन रोपे शोधा", "hi": "नर्सरी खोजें" },
  "farmer advisory": { "mr": "शेतकर्‍यासाठी महत्वाची सूचना", "hi": "किसान के लिए महत्वपूर्ण सूचना" },
  "plant details": { "mr": "नोंदणीकृत रोपवाटिका तपशील", "hi": "पौधे का विवरण" },
  "need help?": { "mr": "मदत पाहिजे का?", "hi": "मदद चाहिए?" },
  "edit profile details": { "mr": "तपशील बदला", "hi": "प्रोफ़ाइल संपादित करें" },
  "change password": { "mr": "पासवर्ड बदला", "hi": "पासवर्ड बदलें" },
  "active device": { "mr": "सक्रिय उपकरण", "hi": "सक्रिय उपकरण" },
  "re-upload documents": { "mr": "कागदपत्र नव्याने पुन्हा अपलोड करा", "hi": "दस्तावेज़ फिर से अपलोड करें" },
  "nursery help desk": { "mr": "रोपवाटिका सहायता केंद्र", "hi": "नर्सरी सहायता केंद्र" },
  "privacy policy & payment security": { "mr": "गोपनीयता धोरण व पेमेंट सुरक्षा", "hi": "गोपनीयता नीति और भुगतान सुरक्षा" },
  "request account deletion": { "mr": "खाते बंद करण्याची विनंती", "hi": "खाता हटाने का अनुरोध" },
};
Object.assign(DICTIONARY, EXTRA_DICTIONARY);

const EXTRA_DEVANAGARI_MAP: Record<string, { en: string; hi: string; mr?: string }> = {

  "पीक रोग निदान": { "en": "Crop Disease Detection", "hi": "फसल रोग पहचान" },
  "पिकाचा फोटो अपलोड करा": { "en": "Upload Crop Photograph", "hi": "फसल की तस्वीर अपलोड करें" },
  "निदान निकाल": { "en": "Diagnosis Results", "hi": "निदान परिणाम" },
  "तेल्या रोग": { "en": "Bacterial Blight", "hi": "तेलिया रोग" },
  "प्रतिबंधात्मक आणि मशागत उपाय": { "en": "Prevention & Cultural Practices", "hi": "रोकथाम और कृषि प्रबंधन उपाय" },
  "प्रमाणित कृषी तज्ज्ञ सल्ला": { "en": "Approved Agronomic Advisory", "hi": "मान्यता प्राप्त कृषि सलाहकार निर्देश" },
  "दुसरे पान स्कॅन करा": { "en": "Scan Another Leaf", "hi": "दूसरी पत्ती स्कैन करें" },
  "समर्थित रोगजंतू ग्रंथालय": { "en": "Supported Pathogen Library", "hi": "समर्थित रोगजनक लाइब्रेरी" },
  "भूमिका निवडा": { "en": "Choose Your Role", "hi": "अपनी भूमिका चुनें" },
  "खाते निवडा": { "en": "Account Setup", "hi": "खाता सेटअप" },
  "खाते सेटअप": { "en": "Account Setup", "hi": "खाता सेटअप" },
  "शेतकरी": { "en": "Farmer", "hi": "किसान" },
  "शेतकरी म्हणून पुढे जा": { "en": "Continue as Farmer", "hi": "किसान के रूप में आगे बढ़ें" },
  "कृषी केंद्र विक्रेता": { "en": "Agri Retailer & Seller", "hi": "कृषि केंद्र विक्रेता" },
  "विक्रेता म्हणून नोंदणी करा": { "en": "Continue as Seller", "hi": "विक्रेता के रूप में पंजीकरण करें" },
  "विक्रेता म्हणून पुढे जा": { "en": "Continue as Seller", "hi": "विक्रेता के रूप में आगे बढ़ें" },
  "रोपवाटिका चालक": { "en": "Nursery Owner", "hi": "नर्सरी मालिक" },
  "रोपवाटिका चालक म्हणून पुढे जा": { "en": "Continue as Nursery Owner", "hi": "नर्सरी मालिक के रूप में आगे बढ़ें" },
  "रोपे व्यवस्थापन": { "en": "Manage Plants", "hi": "पौध प्रबंधन" },
  "बुकिंग तपशील": { "en": "Booking Details", "hi": "बुकिंग विवरण" },
  "सेटिंग्ज व खाते": { "en": "Settings & Account", "hi": "सेटिंग्स और खाता" },
  "रोपवाटिका शोधा": { "en": "Discover Nurseries", "hi": "नर्सरी खोजें" },
  "उपलब्ध रोपे व वाण": { "en": "Available Seedlings", "hi": "उपलब्ध पौधे व किस्में" },
  "रोपे मिळण्याची पद्धत": { "en": "Fulfillment Option", "hi": "पौध प्राप्ति विधि" },
  "निवडलेली रोपे": { "en": "Selected Seedlings", "hi": "चुने हुए पौधे" },
  "किंमत तपशील व टोकन अनामत": { "en": "Advance Calculation", "hi": "कीमत विवरण व अग्रिम" },
  "माझी रोपे बुकिंग": { "en": "My Nursery Bookings", "hi": "मेरी पौध बुकिंग" },
  "ऑर्डर प्रगती ट्रॅकर": { "en": "Order Progress Tracker", "hi": "ऑर्डर प्रगति ट्रैकर" },
  "जतन केलेल्या रोपवाटिका": { "en": "Saved Favorite Nurseries", "hi": "सहेजी गई पसंदीदा नर्सरी" },
  "नवीन रोपे शोधा": { "en": "Discover Nurseries", "hi": "नई नर्सरी खोजें" },
  "रोपे ब्राऊज करा": { "en": "Browse Plants", "hi": "पौधे ब्राउज़ करें" },
  "रोपे पहा": { "en": "View Plants", "hi": "पौधे देखें" },
  "तपशील पहा": { "en": "View Details", "hi": "विवरण देखें" },
  "रोपवाटिका पहा": { "en": "View Nursery", "hi": "नर्सरी देखें" },
  "साठा बदला": { "en": "Update Stock", "hi": "स्टॉक बदलें" },
  "नवीन बॅच": { "en": "New Batch", "hi": "नया बैच" },
  "सक्रिय करा": { "en": "Re-activate", "hi": "सक्रिय करें" },
  "अस्वीकार करा": { "en": "Reject", "hi": "अस्वीकार करें" },
  "नाकारा": { "en": "Reject", "hi": "अस्वीकार करें" },
  "स्वीकारा": { "en": "Accept & Lock Stock", "hi": "स्वीकार करें" },
  "स्वीकारा आणि साठा लॉक करा": { "en": "Accept & Lock Stock", "hi": "स्वीकारें और स्टॉक लॉक करें" },
  "बॅच तारीख सुचवा": { "en": "Suggest Batch Date", "hi": "बैच तिथि सुझाएं" },
  "डिलिव्हरी चलन प्रिंट करा": { "en": "Print Delivery Challan", "hi": "डिलीवरी चालान प्रिंट करें" },
  "कॉल करा": { "en": "Call Nursery", "hi": "कॉल करें" },
  "व्हॉट्सअॅप चौकशी": { "en": "WhatsApp Inquiry", "hi": "व्हाट्सएप पूछताछ" },
  "पॉलीहाऊस भेट": { "en": "Visit Polyhouse", "hi": "पॉलीहाउस जाएं" },
  "आगाऊ बुक करा": { "en": "Book Slot", "hi": "अग्रिम बुक करें" },
  "बुकिंग निश्चित करा": { "en": "Confirm Booking", "hi": "बुकिंग कन्फर्म करें" },
  "गेट पास / QR दाखवा": { "en": "Show Gate Pass / QR", "hi": "गेट पास / क्यूआर दिखाएं" },
  "दिशा / गेट": { "en": "Directions / Gate", "hi": "दिशा / गेट" },
  "ट्रॅक करा": { "en": "Track Order", "hi": "ट्रैक करें" },
  "खाते आणि सुरक्षा": { "en": "Account & Security", "hi": "खाता और सुरक्षा" },
  "खाते व संपर्क माहिती संपादन": { "en": "Edit Account & Contact Info", "hi": "खाता व संपर्क जानकारी संपादित करें" },
  "पासवर्ड बदला": { "en": "Change Password", "hi": "पासवर्ड बदलें" },
  "दुहेरी सुरक्षा (2FA)": { "en": "Two-Factor Auth (2FA)", "hi": "दोहरी सुरक्षा (2FA)" },
  "सक्रिय उपकरण": { "en": "Active Device", "hi": "सक्रिय उपकरण" },
  "कागदपत्रे व परवाना": { "en": "Licenses & Verification", "hi": "दस्तावेज़ और लाइसेंस" },
  "रोपवाटिका परवाना व सातबारा उतारा": { "en": "Nursery License & 7/12 Extract", "hi": "नर्सरी लाइसेंस और 7/12 उतारा" },
  "बँक खाते व सुरक्षित रक्कम": { "en": "Bank Account & Escrow Payouts", "hi": "बैंक खाता और सुरक्षित भुगतान" },
  "उद्योग आधार / GSTIN नोंदणी": { "en": "Udyog Aadhaar / GSTIN Registration", "hi": "उद्योग आधार / जीएसटी पंजीकरण" },
  "कागदपत्र नव्याने पुन्हा अपलोड करा": { "en": "Re-upload Documents", "hi": "दस्तावेज़ फिर से अपलोड करें" },
  "सूचना प्राधान्ये": { "en": "Operational Alerts", "hi": "अलर्ट और सूचनाएं" },
  "शेतकरी नवीन बुकिंग सूचना": { "en": "New Booking Push Alerts", "hi": "नई बुकिंग पुश अलर्ट" },
  "SMS व WhatsApp पिकअप स्मरणपत्रे": { "en": "SMS & WhatsApp Pickup Reminders", "hi": "एसएमएस व व्हाट्सएप पिकअप रिमाइंडर" },
  "कमी रोपे साठा इशारा": { "en": "Stock Shortfall Alert", "hi": "कम स्टॉक अलर्ट" },
  "गेट डिलिव्हरी रिंगटोन": { "en": "Gate Pass Sound", "hi": "गेट पास रिंगटोन" },
  "मदत आणि नियम": { "en": "Support & Legal", "hi": "सहायता और नियम" },
  "रोपवाटिका सहायता केंद्र": { "en": "Nursery Help Desk", "hi": "नर्सरी सहायता केंद्र" },
  "WhatsApp कृषी तज्ज्ञ सल्ला": { "en": "WhatsApp Agri Expert Advisory", "hi": "व्हाट्सएप कृषि विशेषज्ञ सलाह" },
  "नियम व रोपवाटिका विक्रेता करार": { "en": "Terms & Nursery Seller Agreement", "hi": "नियम और नर्सरी विक्रेता समझौता" },
  "गोपनीयता धोरण व पेमेंट सुरक्षा": { "en": "Privacy Policy & Payment Security", "hi": "गोपनीयता नीति और भुगतान सुरक्षा" },
  "खाते कृती व नियंत्रण": { "en": "Account Actions", "hi": "खाता कार्रवाई व नियंत्रण" },
  "लॉगआउट करा": { "en": "Logout", "hi": "लॉग आउट करें" },
  "खाते बंद करण्याची विनंती": { "en": "Request Account Deletion", "hi": "खाता बंद करने का अनुरोध" },
  "हार्डनिंग व सज्‍जता सुरू": { "en": "Preparing & Hardening In Progress", "hi": "हार्डनिंग व तैयारी शुरू" },
  "बुकिंग प्राप्त": { "en": "Booking Received", "hi": "बुकिंग प्राप्त" },
  "बुकिंग निश्चित व टोकन प्राप्त": { "en": "Confirmed & Token Received", "hi": "बुकिंग कन्फर्म व टोकन प्राप्त" },
  "रोपे सज्‍जता व हार्डनिंग": { "en": "Preparing & Hardening", "hi": "पौधे तैयार व हार्डनिंग" },
  "पिकअपसाठी सज्‍ज": { "en": "Ready for Pickup", "hi": "पिकअप के लिए तैयार" },
  "डिलिव्हरी पूर्ण": { "en": "Delivery Completed", "hi": "डिलीवरी पूर्ण" },
  "पिकअप तपशील": { "en": "Pickup Details", "hi": "पिकअप विवरण" },
  "शेतकर्‍यासाठी महत्वाची सूचना": { "en": "Important Notice for Farmer", "hi": "किसान के लिए महत्वपूर्ण सूचना" },
  "नोंदणीकृत रोपवाटिका तपशील": { "en": "Registered Nursery Details", "hi": "पंजीकृत नर्सरी विवरण" },
  "टोमॅटो रोपे": { "en": "Tomato Seedlings", "hi": "टमाटर के पौधे" },
  "मिरची रोपे": { "en": "Chili Seedlings", "hi": "मिर्च के पौधे" },
  "केसर आंबा कलमे": { "en": "Kesar Mango Grafts", "hi": "केसर आम कलम" },
  "गावरान कांदा रोपे": { "en": "Red Onion Seedlings", "hi": "गावरान प्याज के पौधे" },
  "जी-९ केळी": { "en": "Grand Naine Banana", "hi": "जी-9 केला" },
};
Object.assign(DEVANAGARI_MAP, EXTRA_DEVANAGARI_MAP);


export function translateText(input: any, targetLang: AppLanguage = currentAppLanguage): any {
  if (typeof input !== 'string') return input;
  if (!input || input.trim() === '') return input;

  const trimmed = input.trim();
  const leadingSpace = input.substring(0, input.indexOf(trimmed));
  const trailingSpace = input.substring(input.indexOf(trimmed) + trimmed.length);

  const cacheKey = `${targetLang}:::${trimmed}`;
  if (translationCache.has(cacheKey)) {
    return `${leadingSpace}${translationCache.get(cacheKey)!}${trailingSpace}`;
  }

  // 1. Bilingual cleanup first
  const cleaned = cleanBilingualString(trimmed, targetLang);
  if (cleaned !== trimmed) {
    const result = `${leadingSpace}${cleaned}${trailingSpace}`;
    translationCache.set(cacheKey, cleaned);
    return result;
  }

  const lower = trimmed.toLowerCase();

  // 2. Exact match in master dictionary
  if (DICTIONARY[lower] && DICTIONARY[lower][targetLang]) {
    const res = DICTIONARY[lower][targetLang]!;
    translationCache.set(cacheKey, res);
    return `${leadingSpace}${res}${trailingSpace}`;
  }

  // 3. Devanagari reverse mapping (if input was Marathi)
  if (DEVANAGARI_MAP[trimmed] && DEVANAGARI_MAP[trimmed][targetLang]) {
    const res = DEVANAGARI_MAP[trimmed][targetLang]!;
    translationCache.set(cacheKey, res);
    return `${leadingSpace}${res}${trailingSpace}`;
  }

  // 4. Dynamic Pattern Matching
  // "Active: mr (Tap to change)" or "Active: English (Tap to change)"
  if (lower.startsWith('active:') && lower.includes('(tap to change)')) {
    let langName = targetLang === 'mr' ? 'मराठी' : targetLang === 'hi' ? 'हिन्दी' : 'English';
    let res = targetLang === 'mr'
      ? `सक्रिय: ${langName} (बदलण्यासाठी टॅप करा)`
      : targetLang === 'hi'
      ? `सक्रिय: ${langName} (बदलने के लिए टैप करें)`
      : `Active: ${langName} (Tap to change)`;
    translationCache.set(cacheKey, res);
    return `${leadingSpace}${res}${trailingSpace}`;
  }

  // "{n} bottles left" / "{n} bags left"
  const leftMatch = trimmed.match(/^(\d+)\s+(bottles?|bags?|units?)\s+left$/i);
  if (leftMatch) {
    const count = leftMatch[1];
    const unit = leftMatch[2].toLowerCase();
    const trUnit = WORD_MAP[unit]?.[targetLang === 'en' ? 'hi' : targetLang] || (targetLang === 'mr' ? 'नग' : targetLang === 'hi' ? 'इकाइयां' : unit);
    const trLeft = targetLang === 'mr' ? 'शिल्लक' : targetLang === 'hi' ? 'बचे हैं' : 'left';
    const res = targetLang === 'en'
      ? `${count} ${unit} left`
      : `${count} ${trUnit} ${trLeft}`;
    translationCache.set(cacheKey, res);
    return `${leadingSpace}${res}${trailingSpace}`;
  }

  // "Pack: {pack} • Qty: {qty}"
  if (trimmed.startsWith('Pack:') && trimmed.includes('Qty:')) {
    if (targetLang === 'mr') {
      const res = trimmed.replace('Pack:', 'पॅक:').replace('Qty:', 'नग:');
      translationCache.set(cacheKey, res);
      return `${leadingSpace}${res}${trailingSpace}`;
    }
    if (targetLang === 'hi') {
      const res = trimmed.replace('Pack:', 'पैक:').replace('Qty:', 'मात्रा:');
      translationCache.set(cacheKey, res);
      return `${leadingSpace}${res}${trailingSpace}`;
    }
  }

  // "₹ {amount} / {unit}"
  const priceUnitMatch = trimmed.match(/^(₹\s*\d+[\d,.]*)\s*\/\s*([a-zA-Z]+)$/);
  if (priceUnitMatch) {
    const price = priceUnitMatch[1];
    const unit = priceUnitMatch[2].toLowerCase();
    const trUnit = targetLang === 'en' ? unit : (WORD_MAP[unit]?.[targetLang] || (DICTIONARY[unit]?.[targetLang] ?? unit));
    const res = `${price} / ${trUnit}`;
    translationCache.set(cacheKey, res);
    return `${leadingSpace}${res}${trailingSpace}`;
  }

  // "{n} products"
  const prodCountMatch = trimmed.match(/^(\d+)\s+products$/i);
  if (prodCountMatch) {
    const count = prodCountMatch[1];
    const res = targetLang === 'mr'
      ? `${count} उत्पादने`
      : targetLang === 'hi'
      ? `${count} उत्पाद`
      : `${count} products`;
    translationCache.set(cacheKey, res);
    return `${leadingSpace}${res}${trailingSpace}`;
  }

  // If target is English and input is already standard English (no Devanagari), return as-is
  if (targetLang === 'en' && !/[\u0900-\u097F]/.test(trimmed)) {
    translationCache.set(cacheKey, trimmed);
    return input;
  }

  // 5. High-speed O(1) Token-based dictionary lookup for compound sentences
  const tokens = trimmed.split(/(\s+|[.,!?;:()/-]+)/);
  let replaced = false;
  const translatedTokens = tokens.map((tok) => {
    const lowerTok = tok.toLowerCase();
    if (WORD_MAP[lowerTok]) {
      const entry = WORD_MAP[lowerTok];
      if (targetLang === 'mr' || targetLang === 'hi') {
        replaced = true;
        return entry[targetLang];
      }
      if (targetLang === 'en') {
        replaced = true;
        return tok;
      }
    }
    if (DICTIONARY[lowerTok]) {
      const entry = DICTIONARY[lowerTok];
      if (targetLang === 'en') {
        replaced = true;
        return entry.en || tok;
      }
      if (targetLang === 'mr' || targetLang === 'hi') {
        replaced = true;
        return entry[targetLang];
      }
    }
    return tok;
  });

  if (replaced) {
    const translatedText = translatedTokens.join('');
    translationCache.set(cacheKey, translatedText);
    return `${leadingSpace}${translatedText}${trailingSpace}`;
  }

  // Default: return input unmodified
  translationCache.set(cacheKey, trimmed);
  return input;
}
