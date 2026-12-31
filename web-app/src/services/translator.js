// Centralized Multilingual Translation Engine for KrushiLink Web App
// Supports English ('en' - default), Marathi ('mr'), and Hindi ('hi')

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English', locale: 'en-IN' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', locale: 'mr-IN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', locale: 'hi-IN' },
];

export const DEFAULT_LANGUAGE = 'en';
export const LANGUAGE_STORAGE_KEY = 'krushilink_lang';

export const DICTIONARY = {
  // =========================================================
  // 1. Brand, Navigation & Common UI
  // =========================================================
  "appName": { en: "KrushiLink", mr: "कृषी लिंक", hi: "कृषि लिंक" },
  "tagline": {
    en: "Certified Agrarian Marketplace & Direct Escrow Platform",
    mr: "प्रमाणित रोपे, खते आणि थेट एस्क्रो सुरक्षित बाजारपेठ",
    hi: "प्रमाणित पौधे, खाद और सीधा एस्क्रो सुरक्षित बाजार"
  },
  "brandTagline": {
    en: "Connecting Farmers • Empowering Agriculture",
    mr: "शेतकरी व कृषी सेवा केंद्र • शेती सक्षमीकरण",
    hi: "किसान व कृषि सेवा केंद्र • कृषि सशक्तिकरण"
  },
  "home": { en: "Home", mr: "मुख्यपृष्ठ", hi: "होम" },
  "marketplace": { en: "Marketplace", mr: "बाजारपेठ", hi: "बाज़ार" },
  "publicMarketplace": { en: "Public Marketplace", mr: "सार्वजनिक बाजारपेठ", hi: "सार्वजनिक बाज़ार" },
  "catalog": { en: "Catalog & Products", mr: "उत्पादने व रोपे", hi: "उत्पाद और पौधे" },
  "nearbyNurseries": { en: "Nearby Agro Centers", mr: "जवळच्या रोपवाटिका व कृषी केंद्रे", hi: "पास की नर्सरी व कृषि केंद्र" },
  "cropDiseaseNav": { en: "Crop Disease Detection", mr: "पीक रोग निदान", hi: "फसल रोग निदान" },
  "agriShopsNav": { en: "Agri Shops", mr: "कृषी दुकाने", hi: "कृषि दुकानें" },
  "compareVarieties": { en: "Compare Varieties", mr: "वाण तुलना", hi: "किस्म तुलना" },
  "smartRecommendations": { en: "Smart Recommendations", mr: "स्मार्ट शिफारसी", hi: "स्मार्ट सिफ़ारिशें" },
  "myOrders": { en: "My Orders", mr: "माझे ऑर्डर्स", hi: "मेरे ऑर्डर" },
  "orders": { en: "Orders", mr: "ऑर्डर्स", hi: "ऑर्डर" },
  "customerOrders": { en: "Customer Orders", mr: "ग्राहक ऑर्डर्स", hi: "ग्राहक ऑर्डर" },
  "profile": { en: "My Profile", mr: "माझे प्रोफाईल", hi: "मेरी प्रोफ़ाइल" },
  "myDashboard": { en: "My Dashboard", mr: "माझा डॅशबोर्ड", hi: "मेरा डैशबोर्ड" },
  "farmerDashboard": { en: "Farmer Dashboard", mr: "शेतकरी डॅशबोर्ड", hi: "किसान डैशबोर्ड" },
  "sellerDashboard": { en: "Seller Dashboard", mr: "विक्रेता डॅशबोर्ड", hi: "विक्रेता डैशबोर्ड" },
  "nurseryDashboard": { en: "My Nursery Dashboard", mr: "रोपवाटिका डॅशबोर्ड", hi: "नर्सरी डैशबोर्ड" },
  "adminDashboard": { en: "Admin Dashboard", mr: "प्रशासक डॅशबोर्ड", hi: "व्यवस्थापक डैशबोर्ड" },
  "myNursery": { en: "My Nursery", mr: "माझी रोपवाटिका", hi: "मेरी नर्सरी" },
  "seedlingInventory": { en: "Seedling Inventory", mr: "रोपे साठा", hi: "पौध स्टॉक" },
  "inventory": { en: "Inventory", mr: "साठा व्यवस्थापन", hi: "इन्वेंट्री" },
  "settings": { en: "Settings", mr: "सेटिंग्ज", hi: "सेटिंग्स" },
  "dashboard": { en: "Dashboard", mr: "डॅशबोर्ड", hi: "डैशबोर्ड" },
  "managementPortal": { en: "Management Portal", mr: "व्यवस्थापन पोर्टल", hi: "प्रबंधन पोर्टल" },
  "cart": { en: "Cart", mr: "खरेदी सूची", hi: "कार्ट" },
  "login": { en: "Sign In", mr: "लॉगिन करा", hi: "लॉगिन करें" },
  "signup": { en: "Sign Up", mr: "नोंदणी करा", hi: "पंजीकरण करें" },
  "registerBtn": { en: "Register", mr: "नोंदणी करा", hi: "पंजीकरण करें" },
  "getStarted": { en: "Get Started", mr: "सुरू करा", hi: "शुरू करें" },
  "logout": { en: "Logout", mr: "बाहेर पडा", hi: "लॉगआउट" },
  "back": { en: "Back", mr: "मागे", hi: "वापस" },
  "close": { en: "Close", mr: "बंद करा", hi: "बंद करें" },
  "closeNavigation": { en: "Close navigation", mr: "मेनू बंद करा", hi: "मेनू बंद करें" },
  "save": { en: "Save", mr: "जतन करा", hi: "सहेजें" },
  "saving": { en: "Saving...", mr: "जतन होत आहे...", hi: "सहेजा जा रहा है..." },
  "cancel": { en: "Cancel", mr: "रद्द करा", hi: "रद्द करें" },
  "confirm": { en: "Confirm", mr: "पुष्टी करा", hi: "पुष्टि करें" },
  "delete": { en: "Delete", mr: "हटवा", hi: "हटाएं" },
  "remove": { en: "Remove", mr: "काढा", hi: "हटाएं" },
  "edit": { en: "Edit", mr: "संपादित करा", hi: "संपादित करें" },
  "add": { en: "Add", mr: "जोडा", hi: "जोड़ें" },
  "update": { en: "Update", mr: "अद्ययावत करा", hi: "अपडेट करें" },
  "submit": { en: "Submit", mr: "सबमिट करा", hi: "सबमिट करें" },
  "apply": { en: "Apply", mr: "लागू करा", hi: "लागू करें" },
  "reset": { en: "Reset", mr: "रीसेट करा", hi: "रीसेट करें" },
  "refresh": { en: "Refresh", mr: "रिफ्रेश करा", hi: "रिफ्रेश करें" },
  "search": { en: "Search", mr: "शोधा", hi: "खोजें" },
  "filter": { en: "Filter", mr: "फिल्टर", hi: "फ़िल्टर" },
  "clearFilters": { en: "Clear Filters", mr: "फिल्टर काढा", hi: "फ़िल्टर हटाएं" },
  "viewAll": { en: "View All", mr: "सर्व पहा", hi: "सभी देखें" },
  "viewDetails": { en: "View Details", mr: "तपशील पहा", hi: "विवरण देखें" },
  "viewProducts": { en: "View Products", mr: "उत्पादने पहा", hi: "उत्पाद देखें" },
  "loading": { en: "Loading...", mr: "लोड होत आहे...", hi: "लोड हो रहा है..." },
  "retry": { en: "Retry", mr: "पुन्हा प्रयत्न करा", hi: "पुनः प्रयास करें" },
  "yes": { en: "Yes", mr: "होय", hi: "हाँ" },
  "no": { en: "No", mr: "नाही", hi: "नहीं" },
  "active": { en: "Active", mr: "सक्रिय", hi: "सक्रिय" },
  "inactive": { en: "Inactive", mr: "निष्क्रिय", hi: "निष्क्रिय" },
  "language": { en: "Language", mr: "भाषा", hi: "भाषा" },
  "selectLanguage": { en: "Select Language", mr: "भाषा निवडा", hi: "भाषा चुनें" },
  "escrowMotherStockBadge": {
    en: "ICAR Mother Stock",
    mr: "ICAR प्रमाणित मूळ साठा",
    hi: "ICAR प्रमाणित मदर स्टॉक"
  },
  "userFallback": { en: "User", mr: "वापरकर्ता", hi: "उपयोगकर्ता" },
  "lowCount": { en: "{count} low", mr: "{count} कमी", hi: "{count} कम" },
  "allDistricts": { en: "All Districts", mr: "सर्व जिल्हे", hi: "सभी जिले" },
  "selectDistrict": { en: "Select District", mr: "जिल्हा निवडा", hi: "जिला चुनें" },
  "selectState": { en: "Select State", mr: "राज्य निवडा", hi: "राज्य चुनें" },
  "maharashtra": { en: "Maharashtra", mr: "महाराष्ट्र", hi: "महाराष्ट्र" },
  "actions": { en: "Actions", mr: "कृती", hi: "कार्रवाई" },
  "statusLabel": { en: "Status", mr: "स्थिती", hi: "स्थिति" },
  "dateLabel": { en: "Date", mr: "दिनांक", hi: "तारीख" },
  "quantityLabel": { en: "Quantity", mr: "प्रमाण", hi: "मात्रा" },
  "priceLabel": { en: "Price", mr: "किंमत", hi: "कीमत" },
  "totalLabel": { en: "Total", mr: "एकूण", hi: "कुल" },
  "phoneLabel": { en: "Phone", mr: "मोबाईल", hi: "मोबाइल" },
  "emailLabel": { en: "Email", mr: "ईमेल", hi: "ईमेल" },
  "addressLabel": { en: "Address", mr: "पत्ता", hi: "पता" },
  "optional": { en: "Optional", mr: "ऐच्छिक", hi: "वैकल्पिक" },
  "required": { en: "Required", mr: "आवश्यक", hi: "आवश्यक" },
  "items": { en: "items", mr: "वस्तू", hi: "आइटम" },
  "item": { en: "item", mr: "वस्तू", hi: "आइटम" },
  "noDataFound": { en: "No data found.", mr: "माहिती आढळली नाही.", hi: "कोई जानकारी नहीं मिली।" },

  // Error Boundary
  "appRecoveryTitle": { en: "Application Recovery", mr: "ॲप्लिकेशन पुनर्प्राप्ती", hi: "ऐप्लिकेशन रिकवरी" },
  "appRecoveryDesc": {
    en: "We encountered an unexpected interface issue. Click below to safely restore your session and return to KrushiLink Home.",
    mr: "इंटरफेसमध्ये अनपेक्षित तांत्रिक अडचण आली आहे. तुमचे सेशन सुरक्षितपणे पूर्ववत करून मुख्यपृष्ठावर जाण्यासाठी खाली क्लिक करा.",
    hi: "इंटरफ़ेस में एक अप्रत्याशित तकनीकी समस्या आई है। अपना सत्र सुरक्षित रूप से पुनर्स्थापित करने और होम पेज पर लौटने के लिए नीचे क्लिक करें।"
  },
  "restoreReloadHome": {
    en: "Restore & Reload Home",
    mr: "पूर्ववत करा व मुख्यपृष्ठ पुन्हा उघडा",
    hi: "पुनर्स्थापित करें और होम पुनः लोड करें"
  },

  // =========================================================
  // 2. Role Names & Workspace Switcher
  // =========================================================
  "roleFarmer": { en: "Farmer", mr: "शेतकरी", hi: "किसान" },
  "roleSeller": { en: "Agri Retailer", mr: "कृषी विक्रेता", hi: "कृषि विक्रेता" },
  "roleNurseryOwner": { en: "Nursery Owner", mr: "रोपवाटिका मालक", hi: "नर्सरी मालिक" },
  "roleAdmin": { en: "Admin", mr: "प्रशासक", hi: "एडमिन" },
  "roleSellerFull": { en: "Nursery / Agri Dealer", mr: "रोपवाटिका / इनपुट विक्रेता", hi: "नर्सरी / इनपुट विक्रेता" },
  "roleAdminFull": { en: "Govt. Admin", mr: "शासकीय प्रशासक", hi: "शासकीय व्यवस्थापक" },
  "workspaces": { en: "Workspaces", mr: "कार्यक्षेत्रे", hi: "कार्यक्षेत्र" },
  "switchWorkspace": { en: "Switch Workspace", mr: "कार्यक्षेत्र बदला", hi: "कार्यक्षेत्र बदलें" },
  "completeSetup": { en: "Complete Setup", mr: "नोंदणी पूर्ण करा", hi: "पंजीकरण पूरा करें" },
  "brandNursery": { en: "KrushiLink Nursery", mr: "कृषी लिंक रोपवाटिका", hi: "कृषि लिंक नर्सरी" },
  "brandAgriShop": { en: "KrushiLink Agri Shop", mr: "कृषी लिंक कृषी केंद्र", hi: "कृषि लिंक कृषि दुकान" },
  "badgeCertifiedNursery": { en: "Govt. Certified Nursery", mr: "शासकीय प्रमाणित रोपवाटिका", hi: "सरकारी प्रमाणित नर्सरी" },
  "badgeInputDealer": { en: "MahaAgri Input Dealer", mr: "महाकृषी निविष्ठा विक्रेता", hi: "महाकृषि इनपुट डीलर" },
  "certifiedNurseryFallback": { en: "Certified Nursery", mr: "प्रमाणित रोपवाटिका", hi: "प्रमाणित नर्सरी" },
  "agriDealerFallback": { en: "Agri Dealer", mr: "कृषी विक्रेता", hi: "कृषि डीलर" },
  "plantNurseryFallback": { en: "Plant Nursery", mr: "रोपवाटिका", hi: "पौधशाला / नर्सरी" },
  "workspaceFallback": { en: "Workspace", mr: "कार्यक्षेत्र", hi: "कार्यक्षेत्र" },

  // =========================================================
  // 3. Categories & Common Agricultural Terms
  // =========================================================
  "all": { en: "All", mr: "सर्व", hi: "सभी" },
  "fruitCrops": { en: "Fruit Crops", mr: "फळबागा कलमे", hi: "फलदार पौधे" },
  "vegetables": { en: "Vegetables", mr: "भाजीपाला रोपे", hi: "सब्ज़ी पौधे" },
  "seeds": { en: "Certified Seeds", mr: "प्रमाणित बियाणे", hi: "प्रमाणित बीज" },
  "fertilizers": { en: "Fertilizers", mr: "खते व सूक्ष्म अन्नद्रव्ये", hi: "खाद व पोषक तत्व" },
  "forestry": { en: "Forestry", mr: "वनशेती व इमारती लाकूड", hi: "वानिकी पौधे" },
  "pesticides": { en: "Pesticides", mr: "कीटकनाशके", hi: "कीटनाशक" },
  "cashCrops": { en: "Cash Crops", mr: "नगदी पिके", hi: "नकदी फसलें" },
  "grains": { en: "Grains & Pulses", mr: "धान्य व कडधान्ये", hi: "अनाज व दालें" },
  "equipment": { en: "Tools & Irrigation", mr: "अवजारे व सिंचन", hi: "उपकरण व सिंचाई" },
  "searchPlaceholder": {
    en: "Search saplings, hybrid varieties, fertilizers or dealers...",
    mr: "रोपे, संकरित वाण, खते किंवा रोपवाटिका शोधा...",
    hi: "पौधे, संकरित किस्में, खाद या नर्सरी खोजें..."
  },
  "certified": { en: "Govt. Certified", mr: "शासकीय प्रमाणित", hi: "सरकारी प्रमाणित" },
  "verifiedBadge": { en: "ICAR & NSC Certified", mr: "ICAR व NSC प्रमाणित", hi: "ICAR व NSC प्रमाणित" },
  "escrowGuarantee": {
    en: "100% Kisan Escrow Deposit Protection",
    mr: "१००% एस्क्रो देयक सुरक्षितता",
    hi: "100% एस्क्रो भुगतान सुरक्षा"
  },
  "addToCart": { en: "Add to Cart", mr: "कार्टमध्ये जोडा", hi: "कार्ट में जोड़ें" },
  "buyNow": { en: "Instant Booking", mr: "त्वरित बुक करा", hi: "तुरंत बुक करें" },
  "pricePerPlant": { en: "Price per Plant", mr: "प्रति रोप दर", hi: "प्रति पौधा दर" },
  "pricePerUnit": { en: "Price per Unit", mr: "प्रति नग दर", hi: "प्रति इकाई दर" },
  "availableStock": { en: "Available Stock", mr: "उपलब्ध साठा", hi: "उपलब्ध स्टॉक" },
  "minOrderQty": { en: "Min Order", mr: "किमान ऑर्डर", hi: "न्यूनतम ऑर्डर" },
  "rootHealth": { en: "Root Health Grade", mr: "मूळ आरोग्य दर्जा", hi: "जड़ गुणवत्ता स्तर" },
  "soilFit": { en: "Soil Fit", mr: "माती अनुकूलता", hi: "मिट्टी अनुकूलता" },
  "season": { en: "Season", mr: "हंगाम", hi: "मौसम / सीज़न" },
  "ageMonths": { en: "Plant Age", mr: "रोपाचे वय", hi: "पौधे की आयु" },
  "reviews": { en: "Farmer Reviews", mr: "शेतकरी अभिप्राय", hi: "किसान समीक्षाएं" },
  "leaveReview": { en: "Leave Review", mr: "अभिप्राय नोंदवा", hi: "समीक्षा दें" },
  "trackOrder": { en: "Track Order", mr: "थेट ट्रॅक करा", hi: "लाइव ट्रैक करें" },
  "district": { en: "District", mr: "जिल्हा", hi: "जिला" },
  "state": { en: "State", mr: "राज्य", hi: "राज्य" },
  "taluka": { en: "Taluka / Village", mr: "तालुका / गाव", hi: "तालुका / गांव" },
  "pincode": { en: "Pincode", mr: "पिनकोड", hi: "पिनकोड" },
  "selectLocation": { en: "Pick on Map", mr: "नकाशावर स्थान निवडा", hi: "नक्शे पर स्थान चुनें" },
  "orderConfirmed": { en: "Booking Confirmed!", mr: "ऑर्डर निश्चित झाले!", hi: "बुकिंग की पुष्टि हुई!" },
  "advanceDeposit": { en: "20% Kisan Escrow Deposit", mr: "२०% एस्क्रो अग्रिम ठेव", hi: "20% एस्क्रो अग्रिम जमा" },
  "payAtDelivery": { en: "Balance on Delivery", mr: "पोहोचल्यावर उर्वरित देयक", hi: "डिलीवरी पर शेष भुगतान" },
  "startingAt": { en: "Starting at", mr: "किमान दर", hi: "न्यूनतम दर" },
  "inStock": { en: "In Stock", mr: "साठा उपलब्ध", hi: "स्टॉक में" },
  "lowStock": { en: "Low Stock", mr: "कमी साठा", hi: "कम स्टॉक" },
  "outOfStock": { en: "Out of Stock", mr: "साठा संपला", hi: "स्टॉक समाप्त" },
  "stockUnits": { en: "Units", mr: "नग", hi: "इकाइयां" },

  // =========================================================
  // 4. Compare Varieties
  // =========================================================
  "selectCropPrompt": { en: "Select a Crop to Compare Varieties", mr: "तुलना करण्यासाठी प्रथम पीक निवडा", hi: "तुलना के लिए पहले फसल चुनें" },
  "selectCropLabel": { en: "Select Crop", mr: "पीक निवडा", hi: "फसल चुनें" },
  "selectCropPlaceholder": { en: "-- Select a Crop (e.g. Wheat, Onion, Tomato) --", mr: "-- पीक निवडा (उदा. गहू, कांदा, टोमॅटो) --", hi: "-- फसल चुनें (उदा. गेहूं, प्याज, टमाटर) --" },
  "chooseVarietiesToCompare": { en: "Choose Varieties to Compare", mr: "तुलना करण्यासाठी वाण निवडा", hi: "तुलना के लिए किस्में चुनें" },
  "selectAtLeastTwoVarieties": { en: "Select at least 2 varieties to compare", mr: "तुलना करण्यासाठी किमान २ वाण निवडा", hi: "तुलना के लिए कम से कम 2 किस्में चुनें" },
  "selectOneMoreVariety": { en: "Select at least 1 more variety to compare", mr: "तुलना सुरू करण्यासाठी आणखी किमान १ वाण निवडा", hi: "तुलना शुरू करने के लिए कम से कम 1 और किस्म चुनें" },
  "maxFourVarietiesNote": { en: "You can compare up to 4 varieties", mr: "तुम्ही जास्तीत जास्त ४ वाणांची तुलना करू शकता", hi: "आप अधिकतम 4 किस्मों की तुलना कर सकते हैं" },
  "noVarietiesForCrop": { en: "No varieties found for this crop", mr: "या पिकासाठी कोणतेही वाण आढळले नाही", hi: "इस फसल के लिए कोई किस्म उपलब्ध नहीं है" },
  "sameCropRule": { en: "All selected varieties must belong to the same crop", mr: "निवडलेले सर्व वाण एकाच पिकाचे असावेत", hi: "चयनित सभी किस्में एक ही फसल की होनी चाहिए" },
  "changeCrop": { en: "Change Crop", mr: "पीक बदला", hi: "फसल बदलें" },
  "newComparison": { en: "New Comparison", mr: "नवीन तुलना", hi: "नई तुलना" },
  "comparingVarietiesFor": { en: "Comparing Varieties for:", mr: "या पिकाच्या वाणांची तुलना:", hi: "इस फसल की किस्मों की तुलना:" },
  "cultivarAttributes": { en: "Cultivar Attributes", mr: "वाण वैशिष्ट्ये व निकष", hi: "किस्म विशेषताएं और मापदंड" },
  "cropDuration": { en: "Crop Duration (Days)", mr: "पिकाचा कालावधी (दिवस)", hi: "फसल अवधि (दिन)" },
  "days": { en: "Days", mr: "दिवस", hi: "दिन" },
  "waterRequirements": { en: "Water Requirements", mr: "पाण्याची गरज", hi: "पानी की आवश्यकता" },
  "expectedYield": { en: "Expected Yield (Tons/Acre)", mr: "अपेक्षित उत्पादन (टन/एकर)", hi: "अपेक्षित उत्पादन (टन/एकड़)" },
  "diseaseResistance": { en: "Disease Resistance & Traits", mr: "रोगप्रतिकारकता व गुणधर्म", hi: "रोग प्रतिरोधकता व विशेषताएं" },
  "notAvailable": { en: "Not available", mr: "उपलब्ध नाही", hi: "उपलब्ध नहीं" },
  "compareNow": { en: "Compare Varieties", mr: "वाण तुलना करा", hi: "किस्म तुलना करें" },

  // =========================================================
  // 5. Landing Page & Features
  // =========================================================
  "landingHeroBadge": {
    en: "Kisan Verified Agro Ecosystem • Maharashtra",
    mr: "किसान प्रमाणित कृषी परिसंस्था • महाराष्ट्र",
    hi: "किसान प्रमाणित कृषि इकोसिस्टम • महाराष्ट्र"
  },
  "landingHeroTitle": {
    en: "Everything Agriculture, Connected.",
    mr: "शेतीशी संबंधित सर्व काही, आता एकत्र.",
    hi: "कृषि से जुड़ा सब कुछ, अब एक साथ।"
  },
  "landingHeroSubtitle": {
    en: "Your direct gateway to genuine inputs, transparent Mandi prices, and doorstep agronomy support.",
    mr: "अस्सल कृषी निविष्ठा, पारदर्शक बाजारभाव आणि थेट बांधावर तज्ज्ञ कृषी सल्ल्यासाठी आपले व्यासपीठ.",
    hi: "असली कृषि इनपुट, पारदर्शी मंडी भाव और सीधे खेत तक विशेषज्ञ कृषि सलाह के लिए आपका सीधा माध्यम।"
  },
  "landingPrimaryCta": { en: "Get Started", mr: "सुरू करा", hi: "शुरू करें" },
  "landingMicroCopy": {
    en: "New user? Select role to register as Farmer or Input Seller",
    mr: "नवीन वापरकर्ता? शेतकरी किंवा कृषी केंद्र विक्रेता म्हणून नोंदणी करा",
    hi: "नए उपयोगकर्ता? किसान या कृषि केंद्र विक्रेता के रूप में पंजीकरण करें"
  },
  "landingSecondaryCta": {
    en: "I Already Have an Account",
    mr: "माझे आधीच खाते आहे",
    hi: "मेरा पहले से खाता है"
  },
  "landingVerifiedNetwork": {
    en: "Kisan Verified Network",
    mr: "किसान प्रमाणित नेटवर्क",
    hi: "किसान प्रमाणित नेटवर्क"
  },
  "signInButton": { en: "Sign In", mr: "लॉगिन करा", hi: "लॉगिन करें" },
  "landingCard1Title": {
    en: "Discover trusted agricultural shops.",
    mr: "विश्वासार्ह कृषी दुकाने आणि रोपवाटिका शोधा.",
    hi: "विश्वसनीय कृषि दुकानें और नर्सरी खोजें।"
  },
  "landingCard1Desc": {
    en: "Find verified seed, pesticide & fertilizer dealers in your taluka / district.",
    mr: "आपल्या तालुका किंवा जिल्ह्यातील प्रमाणित बियाणे, खते आणि कीटकनाशक विक्रेते शोधा.",
    hi: "अपने तालुका या जिले में प्रमाणित बीज, खाद और कीटनाशक विक्रेता खोजें।"
  },
  "landingCard2Title": {
    en: "Compare products and prices.",
    mr: "उत्पादने आणि दरांची तुलना करा.",
    hi: "उत्पादों और कीमतों की तुलना करें।"
  },
  "landingCard2Desc": {
    en: "Transparent live Mandi rates and retailer quotations for authentic crop inputs.",
    mr: "अस्सल कृषी निविष्ठांसाठी थेट बाजारभाव आणि विक्रेत्यांच्या पारदर्शक दरांची तुलना करा.",
    hi: "असली कृषि इनपुट के लिए पारदर्शी लाइव मंडी भाव और विक्रेताओं की दरों की तुलना करें।"
  },
  "landingCard3Title": {
    en: "Buy agricultural essentials conveniently.",
    mr: "शेतीसाठी लागणाऱ्या वस्तू सोयीस्करपणे खरेदी करा.",
    hi: "खेती की आवश्यक वस्तुएं आसानी से खरीदें।"
  },
  "landingCard3Desc": {
    en: "Direct doorstep village delivery with certified manufacturer batch warranty.",
    mr: "प्रमाणित उत्पादक बॅच हमीसह थेट आपल्या गावात बांधावर पोहोच.",
    hi: "प्रमाणित निर्माता बैच गारंटी के साथ सीधे अपने गांव तक डिलीवरी।"
  },
  "exploreFeaturesSectionBadge": {
    en: "KrushiLink Platform Features",
    mr: "कृषी लिंक मुख्य वैशिष्ट्ये",
    hi: "कृषि लिंक मुख्य विशेषताएं"
  },
  "exploreFeaturesSectionTitle": {
    en: "Explore KrushiLink Features",
    mr: "कृषी लिंक वैशिष्ट्ये एक्सप्लोर करा",
    hi: "कृषि लिंक विशेषताएं एक्सप्लोर करें"
  },
  "exploreFeaturesSectionSubtitle": {
    en: "Direct access to certified nurseries, agricultural shops, disease diagnostics, smart recommendations, and inventory management.",
    mr: "प्रमाणित रोपवाटिका, कृषी दुकाने, पीक रोग निदान, स्मार्ट शिफारसी आणि साठा व्यवस्थापनासाठी थेट सुविधा.",
    hi: "प्रमाणित नर्सरी, कृषि दुकानें, फसल रोग निदान, स्मार्ट सिफ़ारिशें और इन्वेंट्री प्रबंधन की सीधी सुविधा।"
  },
  "feature1Title": { en: "Find Trusted Nurseries", mr: "विश्वासार्ह रोपवाटिका शोधा", hi: "विश्वसनीय नर्सरी खोजें" },
  "feature1Desc": {
    en: "Discover nurseries and browse available seedlings, crop varieties, prices, and locations.",
    mr: "रोपवाटिका शोधा आणि उपलब्ध रोपे, पिकांचे वाण, दर आणि स्थाने तपासा.",
    hi: "नर्सरी खोजें और उपलब्ध पौधे, फसलों की किस्में, दर और स्थान देखें।"
  },
  "feature1Badge": {
    en: "Public Directory • No Login Required",
    mr: "सार्वजनिक निर्देशिका • लॉगिन आवश्यक नाही",
    hi: "सार्वजनिक निर्देशिका • लॉगिन आवश्यक नहीं"
  },
  "feature1Action": { en: "Browse Nurseries", mr: "रोपवाटिका पहा", hi: "नर्सरी देखें" },
  "feature2Title": { en: "Find Agricultural Shops", mr: "कृषी सेवा केंद्रे व दुकाने शोधा", hi: "कृषि दुकानें और केंद्र खोजें" },
  "feature2Desc": {
    en: "Explore agricultural retailers, seed suppliers, fertilizer suppliers, and other supported agricultural sellers.",
    mr: "कृषी विक्रेते, प्रमाणित बियाणे पुरवठादार, खत विक्रेते आणि अधिकृत कृषी दुकाने शोधा.",
    hi: "कृषि विक्रेता, प्रमाणित बीज आपूर्तिकर्ता, खाद विक्रेता और अधिकृत कृषि दुकानें खोजें।"
  },
  "feature2Badge": {
    en: "Verified Input Dealers • Live Stock",
    mr: "प्रमाणित कृषी विक्रेते • थेट साठा",
    hi: "प्रमाणित कृषि विक्रेता • लाइव स्टॉक"
  },
  "feature2Action": { en: "Explore Agricultural Shops", mr: "कृषी दुकाने पहा", hi: "कृषि दुकानें देखें" },
  "feature3Title": { en: "Crop Disease Detection", mr: "पीक रोग निदान", hi: "फसल रोग पहचान" },
  "feature3Desc": {
    en: "Upload a crop photograph to identify possible diseases and explore supported treatment recommendations.",
    mr: "रोगाचे निदान करण्यासाठी आणि उपचारांच्या शिफारसी मिळवण्यासाठी पिकाचा फोटो अपलोड करा.",
    hi: "संभावित रोगों की पहचान और उपचार सुझावों के लिए फसल का फोटो अपलोड करें।"
  },
  "feature3Badge": {
    en: "AI Diagnostic Route • Authentic Guidance",
    mr: "AI निदान सुविधा • अस्सल मार्गदर्शन",
    hi: "AI निदान सुविधा • प्रामाणिक मार्गदर्शन"
  },
  "feature3Action": { en: "Diagnose Crop Disease", mr: "पीक रोग निदान करा", hi: "फसल रोग निदान करें" },
  "feature4Title": { en: "Smart Nursery Recommendations", mr: "स्मार्ट रोपवाटिका शिफारसी", hi: "स्मार्ट नर्सरी सिफ़ारिशें" },
  "feature4Desc": {
    en: "Find suitable nurseries based on crop requirements, quantity, budget, location, and available seedlings.",
    mr: "पिकांची गरज, रोपांची संख्या, अंदाजपत्रक, स्थान आणि उपलब्ध साठ्यानुसार योग्य रोपवाटिका मिळवा.",
    hi: "फसल आवश्यकता, मात्रा, बजट, स्थान और उपलब्ध पौधों के आधार पर उपयुक्त नर्सरी खोजें।"
  },
  "feature4Badge": {
    en: "Farmer Flow • Real Database Matching",
    mr: "शेतकरी सुविधा • थेट डेटाबेस जुळणी",
    hi: "किसान सुविधा • वास्तविक डेटाबेस मिलान"
  },
  "feature4Action": { en: "Get Recommendations", mr: "शिफारसी मिळवा", hi: "सिफ़ारिशें प्राप्त करें" },
  "feature5Title": { en: "Inventory Management", mr: "साठा व्यवस्थापन", hi: "इन्वेंट्री प्रबंधन" },
  "feature5Desc": {
    en: "Allow nursery owners and agricultural sellers to manage their own products, prices, availability, and stock.",
    mr: "रोपवाटिका चालक आणि कृषी विक्रेत्यांना उत्पादने, दर, उपलब्धता आणि साठा व्यवस्थापित करू द्या.",
    hi: "नर्सरी मालिकों और कृषि विक्रेताओं को अपने उत्पाद, दर, उपलब्धता और स्टॉक प्रबंधित करने दें।"
  },
  "feature5Badge": {
    en: "Protected Portal • Sellers & Nursery Owners",
    mr: "सुरक्षित पोर्टल • विक्रेते व रोपवाटिका चालक",
    hi: "सुरक्षित पोर्टल • विक्रेता व नर्सरी मालिक"
  },
  "feature5Action": { en: "Manage Inventory", mr: "साठा व्यवस्थापित करा", hi: "इन्वेंट्री प्रबंधित करें" },
  "backToWelcome": { en: "Back to Welcome Page", mr: "मुख्य पृष्ठावर परत जा", hi: "मुख्य पृष्ठ पर वापस जाएं" },

  // Marketplace Section
  "marketplaceSectionBadge": { en: "Direct Agrarian Marketplace", mr: "थेट कृषी बाजारपेठ", hi: "सीधा कृषि बाज़ार" },
  "marketplaceSectionTitle": { en: "Explore KrushiLink", mr: "कृषी लिंक एक्सप्लोर करा", hi: "कृषि लिंक एक्सप्लोर करें" },
  "marketplaceSectionSubtitle": {
    en: "Search and browse nurseries, seed suppliers, and agricultural retailers with available inventory.",
    mr: "रोपवाटिका, बियाणे पुरवठादार आणि उपलब्ध साठ्यासह कृषी दुकाने शोधा.",
    hi: "नर्सरी, बीज आपूर्तिकर्ता और उपलब्ध स्टॉक वाली कृषि दुकानें खोजें।"
  },
  "marketplaceSearchPlaceholder": {
    en: "Search nurseries, crops, seeds, fertilizers, or agricultural shops...",
    mr: "रोपवाटिका, पिके, बियाणे, खते किंवा कृषी दुकाने शोधा...",
    hi: "नर्सरी, फसलें, बीज, खाद या कृषि दुकानें खोजें..."
  },
  "categoryNurseriesTitle": { en: "Nurseries", mr: "रोपवाटिका", hi: "नर्सरी" },
  "categoryNurseriesDesc": {
    en: "Certified fruit crop saplings, vegetable seedlings, and ICAR audited mother stock.",
    mr: "प्रमाणित फळबागा कलमे, भाजीपाला रोपे आणि शासकीय हमीचा मूळ साठा.",
    hi: "प्रमाणित फलदार पौधे, सब्ज़ी पौध और सरकारी गारंटी का मदर स्टॉक।"
  },
  "categorySeedsTitle": { en: "Seed Suppliers", mr: "बियाणे पुरवठादार", hi: "बीज आपूर्तिकर्ता" },
  "categorySeedsDesc": {
    en: "High-germination hybrid seeds, cash crop seeds, and government-tested cultivars.",
    mr: "उच्च उगवणक्षमता असलेली संकरित बियाणे, नगदी पिके आणि प्रमाणित वाण.",
    hi: "उच्च अंकुरण क्षमता वाले संकरित बीज, नकदी फसलें और प्रमाणित किस्में।"
  },
  "categoryRetailersTitle": { en: "Agricultural Retailers", mr: "कृषी सेवा केंद्रे व विक्रेते", hi: "कृषि खुदरा विक्रेता व दुकानें" },
  "categoryRetailersDesc": {
    en: "Authorized APMC dealers, fertilizer suppliers, crop protection, and irrigation tools.",
    mr: "अधिकृत कृषी केंद्र, खत पुरवठादार, कीटकनाशके आणि ठिबक सिंचन साधने.",
    hi: "अधिकृत कृषि केंद्र, खाद आपूर्तिकर्ता, कीटनाशक और ड्रिप सिंचाई उपकरण।"
  },
  "featuredNurseriesTitle": { en: "Featured Nurseries", mr: "प्रमुख प्रमाणित रोपवाटिका", hi: "प्रमुख प्रमाणित नर्सरी" },
  "featuredNurseriesSubtitle": {
    en: "Plant propagation centers and nursery sapling providers.",
    mr: "नोंदणीकृत रोपवाटिका व रोपे पुरवठादार केंद्र.",
    hi: "पंजीकृत पौधशाला केंद्र और पौध आपूर्तिकर्ता।"
  },
  "popularShopsTitle": { en: "Popular Agricultural Shops", mr: "लोकप्रिय कृषी सेवा केंद्रे व दुकाने", hi: "लोकप्रिय कृषि दुकानें व केंद्र" },
  "popularShopsSubtitle": {
    en: "Agricultural input dealers, seed retailers, and fertilizer distributors.",
    mr: "कृषी निविष्ठा विक्रेते, बियाणे आणि खत पुरवठादार.",
    hi: "कृषि इनपुट विक्रेता, बीज और खाद वितरक।"
  },
  "browseProductsTitle": { en: "Browse Agricultural Products", mr: "कृषी उत्पादने व रोपे पहा", hi: "कृषि उत्पाद और पौधे देखें" },
  "browseProductsSubtitle": {
    en: "Available crops, seeds, and agricultural supplies from registered centers.",
    mr: "नोंदणीकृत केंद्रांकडे उपलब्ध पिके, बियाणे आणि कृषी उत्पादने.",
    hi: "पंजीकृत केंद्रों पर उपलब्ध फसलें, बीज और कृषि सामग्री।"
  },

  // How It Works
  "howItWorksTitle": { en: "How KrushiLink Works", mr: "कृषी लिंक कसे कार्य करते?", hi: "कृषि लिंक कैसे काम करता है?" },
  "howItWorksSubtitle": {
    en: "A unified platform connecting farmers, nursery owners, and agri shop sellers.",
    mr: "शेतकरी, रोपवाटिका चालक आणि कृषी केंद्र विक्रेत्यांना जोडणारे एकात्मिक डिजिटल व्यासपीठ.",
    hi: "किसानों, नर्सरी मालिकों और कृषि दुकान विक्रेताओं को जोड़ने वाला एकीकृत डिजिटल मंच।"
  },
  "howStep1Title": { en: "1. Choose Your Role", mr: "१. आपली भूमिका निवडा", hi: "1. अपनी भूमिका चुनें" },
  "howStep1Desc": {
    en: "Farmer, Nursery Owner, or Agri Shop Seller.",
    mr: "शेतकरी, रोपवाटिका चालक किंवा कृषी केंद्र विक्रेता.",
    hi: "किसान, नर्सरी मालिक या कृषि दुकान विक्रेता।"
  },
  "howStep2Title": { en: "2. For Farmers", mr: "२. शेतकऱ्यांसाठी", hi: "2. किसानों के लिए" },
  "howStep2Desc": {
    en: "Find seeds and plants, get crop advisory, detect crop diseases, and order agricultural products.",
    mr: "प्रमाणित बियाणे व रोपे शोधा, पीक सल्ला घ्या, पीक रोग निदान करा आणि कृषी उत्पादने मागवा.",
    hi: "प्रमाणित बीज व पौधे खोजें, फसल सलाह लें, फसल रोग पहचानें और कृषि उत्पाद ऑर्डर करें।"
  },
  "howStep3Title": { en: "3. For Nursery Owners", mr: "३. रोपवाटिका चालकांसाठी", hi: "3. नर्सरी मालिकों के लिए" },
  "howStep3Desc": {
    en: "List plants and saplings, manage inventory, and connect with farmers.",
    mr: "कलमे व रोपे सूचीत नोंदवा, साठा व्यवस्थापन करा आणि थेट शेतकऱ्यांशी जोडा.",
    hi: "पौधे व कलमें सूचीबद्ध करें, इन्वेंट्री प्रबंधित करें और किसानों से सीधे जुड़ें।"
  },
  "howStep4Title": { en: "4. For Agri Shop Sellers", mr: "४. कृषी केंद्र विक्रेत्यांसाठी", hi: "4. कृषि दुकान विक्रेताओं के लिए" },
  "howStep4Desc": {
    en: "Showcase agricultural products, manage inventory, receive orders, and reach more farmers.",
    mr: "कृषी उत्पादने प्रदर्शित करा, साठा सांभाळा, थेट ऑर्डर्स स्वीकारा आणि अधिक शेतकऱ्यांपर्यंत पोहोचा.",
    hi: "कृषि उत्पाद प्रदर्शित करें, इन्वेंट्री संभालें, ऑर्डर प्राप्त करें और अधिक किसानों तक पहुंचें।"
  },
  "landingTrustPlatform": {
    en: "Kisan Verified Platform • Govt. Compliant Agro-Commerce",
    mr: "किसान प्रमाणित व्यासपीठ • शासकीय नियमानुकूल कृषी व्यापार",
    hi: "किसान प्रमाणित मंच • शासकीय नियमानुकूल कृषि व्यापार"
  },

  // =========================================================
  // 6. Role Selection Page (Single canonical set - NO duplicates!)
  // =========================================================
  "roleStepBadge": { en: "Step 1: Choose Your Role", mr: "पायरी १: आपली भूमिका निवडा", hi: "चरण 1: अपनी भूमिका चुनें" },
  "roleHeading": { en: "Welcome to KrushiLink", mr: "कृषी लिंकवर आपले स्वागत आहे", hi: "कृषि लिंक पर आपका स्वागत है" },
  "roleSubheading": {
    en: "Select your role to proceed to the designated registration page and connect with Maharashtra's verified agrarian network.",
    mr: "नोंदणीसाठी आपली भूमिका निवडा आणि महाराष्ट्रातील प्रमाणित कृषी नेटवर्कशी थेट जोडले जा.",
    hi: "पंजीकरण के लिए अपनी भूमिका चुनें और महाराष्ट्र के प्रमाणित कृषि नेटवर्क से सीधे जुड़ें।"
  },
  "roleMostPopular": { en: "Most Popular", mr: "सर्वात लोकप्रिय", hi: "सबसे लोकप्रिय" },
  "roleGstBadge": { en: "GST / Krushi Kendra", mr: "GST / कृषी केंद्र", hi: "GST / कृषि केंद्र" },
  "roleFarmerTitle": { en: "Farmer / Producer", mr: "शेतकरी / उत्पादक", hi: "किसान / उत्पादक" },
  "roleFarmerSubtitle": {
    en: "Direct access to certified saplings, genuine fertilizers, Mandi rates, and AI agronomy advisory.",
    mr: "प्रमाणित रोपे, खते, थेट बाजारभाव आणि बांधावर तज्ज्ञ कृषी सल्ला.",
    hi: "प्रमाणित पौधे, खाद, मंडी भाव और सीधे खेत पर विशेषज्ञ कृषि सलाह।"
  },
  "roleFarmerDesc": {
    en: "Discover and purchase seeds, fertilizers, pesticides, tools, and other agricultural products directly at transparent rates.",
    mr: "प्रमाणित बियाणे, खते, कीटकनाशके, अवजारे आणि इतर कृषी उत्पादने थेट पारदर्शक दराने खरेदी करा.",
    hi: "प्रमाणित बीज, खाद, कीटनाशक, औजार और अन्य कृषि उत्पाद सीधे पारदर्शी दरों पर खरीदें।"
  },
  "roleFarmerTag": { en: "Free Registration • 100% Escrow", mr: "मोफत नोंदणी • १००% एस्क्रो", hi: "निःशुल्क पंजीकरण • 100% एस्क्रो" },
  "roleFarmerFeature1": {
    en: "Direct ICAR & NSC certified sapling & seed bookings",
    mr: "ICAR व NSC प्रमाणित रोपांची थेट खरेदी",
    hi: "ICAR व NSC प्रमाणित पौधों की सीधी खरीद"
  },
  "roleFarmerFeature2": {
    en: "20% Kisan Escrow Deposit — balance on delivery inspection",
    mr: "२०% एस्क्रो अग्रिम ठेव — पडताळणीनंतर उर्वरित देयक",
    hi: "20% एस्क्रो अग्रिम जमा — जांच के बाद शेष भुगतान"
  },
  "roleFarmerFeature3": {
    en: "Instant AI Crop Disease Detection & soil recommendations",
    mr: "त्वरित AI पीक रोग निदान आणि माती सल्ला",
    hi: "त्वरित AI फसल रोग निदान और मिट्टी सलाह"
  },
  "roleContinueFarmer": { en: "Register as Farmer", mr: "शेतकरी म्हणून नोंदणी करा", hi: "किसान के रूप में पंजीकरण करें" },
  "roleSellerTitle": { en: "Agri Retailer & Seller", mr: "कृषी केंद्र विक्रेता", hi: "कृषि केंद्र विक्रेता" },
  "roleSellerTag": { en: "For Shop Owners & Dealers", mr: "दुकानदार व विक्रेत्यांसाठी", hi: "दुकानदारों और डीलरों के लिए" },
  "roleSellerDesc": {
    en: "Register your shop, list agricultural products, manage inventory, and fulfill customer orders across your district.",
    mr: "आपल्या दुकानाची नोंदणी करा, उत्पादने जोडा, साठा व्यवस्थापित करा आणि जिल्ह्यातील ग्राहकांच्या मागण्या पूर्ण करा.",
    hi: "अपनी दुकान पंजीकृत करें, उत्पाद सूचीबद्ध करें, इन्वेंट्री प्रबंधित करें और जिले भर में ग्राहकों के ऑर्डर पूरे करें।"
  },
  "roleSellerFeature1": {
    en: "Manage digital inventory (Seeds, Fertilizers, Pesticides, Machinery)",
    mr: "डिजिटल साठा व्यवस्थापन (बियाणे, खते, कीटकनाशके, अवजारे)",
    hi: "डिजिटल इन्वेंट्री प्रबंधन (बीज, खाद, कीटनाशक, उपकरण)"
  },
  "roleSellerFeature2": {
    en: "Receive local orders and provide direct billing",
    mr: "स्थानिक ऑर्डर्स मिळवा आणि थेट बिलिंग सुविधा द्या",
    hi: "स्थानीय ऑर्डर प्राप्त करें और सीधी बिलिंग प्रदान करें"
  },
  "roleSellerFeature3": {
    en: "Expand customer reach across surrounding villages",
    mr: "आसपासच्या गावांपर्यंत आपला ग्राहकवर्ग वाढवा",
    hi: "आसपास के गांवों तक अपने ग्राहकों का विस्तार करें"
  },
  "roleContinueSeller": { en: "Continue as Seller", mr: "विक्रेता म्हणून पुढे जा", hi: "विक्रेता के रूप में आगे बढ़ें" },
  "roleAgriShopTitle": { en: "Agri Shop Seller / Input Dealer", mr: "कृषी सेवा केंद्र / इनपुट विक्रेता", hi: "कृषि सेवा केंद्र / इनपुट विक्रेता" },
  "roleAgriShopSubtitle": {
    en: "Sell certified seeds, fertilizers, and agrochemicals to verified local farmers with digital inventory.",
    mr: "बियाणे, खते व कृषी निविष्ठा थेट शेतकऱ्यांना विका आणि डिजिटल साठा व्यवस्थापित करा.",
    hi: "बीज, उर्वरक व कृषि इनपुट सीधे किसानों को बेचें और डिजिटल स्टॉक प्रबंधित करें।"
  },
  "roleAgriShopTag": { en: "Agri Input Dealer", mr: "कृषी इनपुट विक्रेता", hi: "कृषि इनपुट विक्रेता" },
  "roleAgriShopFeature1": {
    en: "Real-time seeds, fertilizer & pesticide inventory tracking",
    mr: "बियाणे, खत व कीटकनाशक थेट साठा व्यवस्थापन",
    hi: "बीज, खाद व कीटनाशक सीधा स्टॉक प्रबंधन"
  },
  "roleAgriShopFeature2": {
    en: "Direct local farmer orders & farm-gate delivery dispatch",
    mr: "शेतकऱ्यांकडून थेट स्थानिक ऑर्डर्स व डिलिव्हरी नियोजन",
    hi: "किसानों से सीधे स्थानीय ऑर्डर व डिलीवरी योजना"
  },
  "roleAgriShopFeature3": {
    en: "Automated GST invoices & secure bank escrow settlements",
    mr: "GST बिलिंग व थेट बँक खात्यात सुरक्षित जमा",
    hi: "GST बिलिंग व सीधे बैंक खाते में सुरक्षित भुगतान"
  },
  "roleContinueAgriShop": { en: "Register as Agri Shop Seller", mr: "कृषी दुकानदार म्हणून नोंदणी करा", hi: "कृषि दुकानदार के रूप में पंजीकरण करें" },
  "roleNurseryTitle": { en: "Plant Nursery Owner / Breeder", mr: "प्रमाणित रोपवाटिका मालक", hi: "प्रमाणित नर्सरी संचालक" },
  "roleNurserySubtitle": {
    en: "List certified fruit grafts, forestry seedlings, and take bulk pre-orders across Maharashtra.",
    mr: "आपल्या रोपवाटिकेतील प्रमाणित फळझाडे व कलमे संपूर्ण महाराष्ट्रातील शेतकऱ्यांना विका.",
    hi: "अपनी नर्सरी के प्रमाणित फलदार पौधे व कलमें पूरे महाराष्ट्र में बेचें।"
  },
  "roleNurseryTag": { en: "Certified Plant Nursery", mr: "प्रमाणित रोपवाटिका", hi: "प्रमाणित नर्सरी" },
  "roleNurseryFeature1": {
    en: "Official Govt. Nursery License & Mother Stock graft badge",
    mr: "शासकीय रोपवाटिका परवाना व कलमे दर्जा प्रमाणीकरण",
    hi: "सरकारी नर्सरी लाइसेंस व कलम गुणवत्ता प्रमाणीकरण"
  },
  "roleNurseryFeature2": {
    en: "Seasonal pre-order bookings & batch maturity schedules",
    mr: "हंगामी पूर्व-ऑर्डर्स व बॅच-निहाय रोपे ट्रॅकिंग",
    hi: "सीज़नल प्री-ऑर्डर व बैच-वार पौधा विकास ट्रैकिंग"
  },
  "roleNurseryFeature3": {
    en: "Guaranteed 20% advance bank escrow lock upon booking",
    mr: "२०% सुरक्षित बँक एस्क्रो अग्रिम ठेव हमी",
    hi: "20% सुरक्षित बैंक एस्क्रो अग्रिम जमा गारंटी"
  },
  "roleContinueNursery": { en: "Register as Nursery Owner", mr: "रोपवाटिका मालक म्हणून नोंदणी करा", hi: "नर्सरी संचालक के रूप में पंजीकरण करें" },
  "roleVerificationRequired": {
    en: "Requires active Agriculture Department License / GSTIN for listing",
    mr: "नोंदणीसाठी कृषी विभाग परवाना / GSTIN आवश्यक आहे",
    hi: "पंजीकरण के लिए कृषि विभाग लाइसेंस / GSTIN आवश्यक है"
  },
  "roleAdminNotice": {
    en: "Govt. Agricultural Officer and ICAR Inspector access is available by invitation only.",
    mr: "शासकीय कृषी अधिकारी व विद्यापीठ तज्ज्ञ लॉगिन केवळ निमंत्रणाद्वारे उपलब्ध आहे.",
    hi: "शासकीय कृषि अधिकारी व विश्वविद्यालय विशेषज्ञ लॉगिन केवल निमंत्रण द्वारा उपलब्ध है।"
  },
  "roleTrustProtocol": {
    en: "MahaAgri Audited & Bank Escrow Security Protocol",
    mr: "महाराष्ट्र कृषी विभाग मानके व एस्क्रो सुरक्षितता लागू",
    hi: "महाराष्ट्र कृषि विभाग मानक व एस्क्रो सुरक्षा लागू"
  },
  "alreadyHaveAccountQuestion": {
    en: "Already have an account?",
    mr: "आधीच खाते आहे का?",
    hi: "क्या पहले से खाता है?"
  },
  "loginAction": { en: "Sign In Here", mr: "येथे लॉगिन करा", hi: "यहाँ लॉगिन करें" },

  // =========================================================
  // 7. Footer Translations
  // =========================================================
  "footerAbout": {
    en: "India's premier certified agrarian marketplace connecting farmers directly with audited nurseries and fertilizer suppliers with 100% advance deposit escrow protection.",
    mr: "शेतकऱ्यांना थेट प्रमाणित रोपवाटिका आणि खत पुरवठादारांशी जोडणारी आणि १००% एस्क्रो अग्रिम ठेव संरक्षण देणारी भारतातील अग्रगण्य कृषी बाजारपेठ.",
    hi: "किसानों को सीधे प्रमाणित नर्सरी और उर्वरक आपूर्तिकर्ताओं से जोड़ने वाला और 100% एस्क्रो अग्रिम सुरक्षा प्रदान करने वाला भारत का प्रमुख कृषि मंच।"
  },
  "footerServices": { en: "Direct Agrarian Services", mr: "थेट कृषी सेवा", hi: "सीधी कृषि सेवाएं" },
  "fruitSaplings": { en: "Certified Fruit Saplings", mr: "प्रमाणित फळबागा कलमे", hi: "प्रमाणित फलदार पौधे" },
  "vegSeedlings": { en: "Hybrid Vegetable Seedlings", mr: "संकरित भाजीपाला रोपे", hi: "संकरित सब्ज़ी पौधे" },
  "osmNurseryLocator": { en: "OpenStreetMap Nursery Locator", mr: "जवळच्या रोपवाटिका नकाशा", hi: "पास की नर्सरी नक्शा" },
  "cultivarCompare": { en: "Cultivar Variety Comparison", mr: "वाण तुलना साधन", hi: "किस्म तुलना साधन" },
  "footerAgroCenters": { en: "Certified Agro Centers", mr: "प्रमाणित कृषी केंद्रे", hi: "प्रमाणित कृषि केंद्र" },
  "footerSupportTrust": { en: "Kisan Support & Trust", mr: "शेतकरी मदत व सुरक्षा", hi: "किसान सहायता और सुरक्षा" },
  "kisanHelpline": { en: "Toll Free: 1800-233-0244", mr: "टोल फ्री: १८००-२३३-०२४४", hi: "टोल फ्री: 1800-233-0244" },
  "escrowBankProtected": {
    en: "Escrow Security: 100% Bank Protected",
    mr: "एस्क्रो सुरक्षा: १००% बँक सुरक्षित",
    hi: "एस्क्रो सुरक्षा: 100% बैंक सुरक्षित"
  },
  "icarNscRecognized": { en: "ICAR & NSC Recognized", mr: "ICAR व NSC मान्यताप्राप्त", hi: "ICAR व NSC मान्यता प्राप्त" },
  "footerCopyright": {
    en: "© 2026 KrushiLink. All rights reserved. MahaAgri & ICAR Affiliated Platform.",
    mr: "© २०२६ कृषी लिंक. सर्व हक्क राखीव. महाकृषी व ICAR संलग्न व्यासपीठ.",
    hi: "© 2026 कृषि लिंक। सर्वाधिकार सुरक्षित। महाकृषि व ICAR संबद्ध मंच।"
  },
  "privacyPolicy": { en: "Privacy Policy", mr: "गोपनीयता धोरण", hi: "गोपनीयता नीति" },
  "termsEscrow": { en: "Terms of Escrow", mr: "एस्क्रो अटी व नियम", hi: "एस्क्रो नियम व शर्तें" },
  "plantQuarantine": { en: "Plant Quarantine Standards", mr: "रोप क्वारंटाईन मानके", hi: "पौधा संगरोध मानक" },

  // =========================================================
  // 8. Authentication, Reset Password & Force Password Change
  // =========================================================
  "resetPasswordTitle": { en: "Reset Password", mr: "पासवर्ड रीसेट करा", hi: "पासवर्ड रीसेट करें" },
  "resetPasswordSubtitle": {
    en: "Follow the 4-step verified recovery process to reset your KrushiLink credentials.",
    mr: "आपल्या खात्याचा पासवर्ड सुरक्षितपणे रीसेट करण्यासाठी ४-टप्प्यांची प्रक्रिया पूर्ण करा.",
    hi: "अपने खाते का पासवर्ड सुरक्षित रूप से रीसेट करने के लिए 4-चरणीय प्रक्रिया पूरी करें।"
  },
  "step1RequestCode": { en: "1. Request Code", mr: "१. कोड मागवा", hi: "1. कोड मंगवाएं" },
  "step2VerifyOtp": { en: "2. Verify Code", mr: "२. कोड पडताळा", hi: "2. कोड सत्यापित करें" },
  "step3NewPassword": { en: "3. New Password", mr: "३. नवीन पासवर्ड", hi: "3. नया पासवर्ड" },
  "step4Success": { en: "4. Complete", mr: "४. पूर्ण", hi: "4. पूर्ण" },
  "registeredEmailLabel": { en: "Registered Personal Email", mr: "नोंदणीकृत वैयक्तिक ईमेल", hi: "पंजीकृत व्यक्तिगत ईमेल" },
  "registeredEmailPlaceholder": {
    en: "e.g. rahul@farmer.in or ramesh@gmail.com",
    mr: "उदा. rahul@farmer.in किंवा ramesh@gmail.com",
    hi: "उदा. rahul@farmer.in या ramesh@gmail.com"
  },
  "sendVerificationCodeBtn": { en: "Send Verification Code", mr: "पडताळणी कोड पाठवा", hi: "सत्यापन कोड भेजें" },
  "codeSentNotice": {
    en: "A 6-digit verification code has been dispatched to:",
    mr: "६-अंकी पडताळणी कोड पाठवला गेला आहे:",
    hi: "6-अंकीय सत्यापन कोड भेजा गया है:"
  },
  "enter6DigitCode": { en: "Enter 6-Digit Verification Code", mr: "६-अंकी पडताळणी कोड टाका", hi: "6-अंकीय सत्यापन कोड दर्ज करें" },
  "verifyCodeBtn": { en: "Verify Code", mr: "कोड पडताळा", hi: "कोड सत्यापित करें" },
  "resendCodeIn": { en: "Resend code in", mr: "पुन्हा कोड पाठवण्यासाठी वेळ", hi: "पुनः कोड भेजें" },
  "resendCodeBtn": { en: "Resend Code", mr: "नवीन कोड पाठवा", hi: "नया कोड भेजें" },
  "newPasswordLabel": { en: "New Password", mr: "नवीन पासवर्ड", hi: "नया पासवर्ड" },
  "currentPasswordLabel": { en: "Current / Temporary Password", mr: "सध्याचा / तात्पुरता पासवर्ड", hi: "वर्तमान / अस्थायी पासवर्ड" },
  "confirmPasswordLabel": { en: "Confirm New Password", mr: "नवीन पासवर्ड पुष्टी", hi: "नए पासवर्ड की पुष्टि करें" },
  "passwordCriteriaTitle": { en: "Password Requirements:", mr: "पासवर्ड सुरक्षिततेच्या अटी:", hi: "पासवर्ड सुरक्षा आवश्यकताएं:" },
  "reqMinChars": { en: "At least 8 characters", mr: "किमान ८ अक्षरे", hi: "कम से कम 8 अक्षर" },
  "reqUppercase": { en: "At least one uppercase letter (A-Z)", mr: "किमान एक मोठे अक्षर (A-Z)", hi: "कम से कम एक बड़ा अक्षर (A-Z)" },
  "reqLowercase": { en: "At least one lowercase letter (a-z)", mr: "किमान एक लहान अक्षर (a-z)", hi: "कम से कम एक छोटा अक्षर (a-z)" },
  "reqDigit": { en: "At least one number (0-9)", mr: "किमान एक अंक (0-9)", hi: "कम से कम एक अंक (0-9)" },
  "reqSymbol": { en: "At least one special symbol (!@#$%^&*)", mr: "किमान एक विशेष चिन्ह (!@#$%^&*)", hi: "कम से कम एक विशेष चिह्न (!@#$%^&*)" },
  "reqMatch": { en: "Both passwords match", mr: "दोन्ही पासवर्ड जुळतात", hi: "दोनों पासवर्ड मेल खाते हैं" },
  "updatePasswordBtn": { en: "Update Password", mr: "पासवर्ड अपडेट करा", hi: "पासवर्ड अपडेट करें" },
  "passwordResetSuccessTitle": { en: "Password Reset Successfully!", mr: "पासवर्ड यशस्वीरित्या बदलला!", hi: "पासवर्ड सफलतापूर्वक बदला गया!" },
  "passwordResetSuccessDesc": {
    en: "Your account password has been updated. You can now sign in with your new credentials.",
    mr: "आपला पासवर्ड सुरक्षितपणे अपडेट केला आहे. आता आपण नवीन पासवर्डने लॉगिन करू शकता.",
    hi: "आपका पासवर्ड सुरक्षित रूप से अपडेट कर दिया गया है। अब आप नए पासवर्ड से लॉगिन कर सकते हैं।"
  },
  "proceedToSignInBtn": { en: "Proceed to Sign In", mr: "आता लॉगिन करा", hi: "अब लॉगिन करें" },
  "backToLogin": { en: "Back to Sign In", mr: "लॉगिन पृष्ठावर परत जा", hi: "लॉगिन पर वापस जाएं" },
  "phase2RegistrationNotice": { en: "Registration Screen (Phase 2)", mr: "नोंदणी स्क्रीन (टप्पा २)", hi: "पंजीकरण स्क्रीन (चरण 2)" },
  "setPermanentPassword": { en: "Set Permanent Password", mr: "कायमस्वरूपी पासवर्ड सेट करा", hi: "स्थायी पासवर्ड सेट करें" },
  "setPermanentPasswordSubtitle": {
    en: "Setting a new permanent password is required",
    mr: "नवीन कायमस्वरूपी पासवर्ड तयार करणे अनिवार्य आहे",
    hi: "नया स्थायी पासवर्ड सेट करना अनिवार्य है"
  },
  "forcePasswordInfo": {
    en: "For your account security, please replace your temporary password with a strong personal password before accessing your dashboard.",
    mr: "आपल्या खात्याच्या सुरक्षिततेसाठी, डॅशबोर्ड वापरण्यापूर्वी कृपया तात्पुरता पासवर्ड बदलून मजबूत वैयक्तिक पासवर्ड तयार करा.",
    hi: "अपने खाते की सुरक्षा के लिए, डैशबोर्ड एक्सेस करने से पहले कृपया अपना अस्थायी पासवर्ड बदलकर एक मजबूत व्यक्तिगत पासवर्ड सेट करें।"
  },
  "changePasswordFailed": {
    en: "Failed to change password. Please check your current password.",
    mr: "पासवर्ड बदलण्यात अपयश आले. कृपया सध्याचा पासवर्ड तपासा.",
    hi: "पासवर्ड बदलने में विफल। कृपया अपना वर्तमान पासवर्ड जांचें।"
  },
  "savingPassword": { en: "Updating Password...", mr: "पासवर्ड अपडेट होत आहे...", hi: "पासवर्ड अपडेट हो रहा है..." },
  "saveContinueDashboard": { en: "Save Password & Continue", mr: "पासवर्ड जतन करा व पुढे जा", hi: "पासवर्ड सहेजें और आगे बढ़ें" },

  // Auth Modal
  "authModalLoginTitle": { en: "Farmer Login", mr: "शेतकरी लॉगिन", hi: "किसान लॉगिन" },
  "authModalRegisterTitle": { en: "New Farmer Registration", mr: "नवीन शेतकरी नोंदणी", hi: "नया किसान पंजीकरण" },
  "authModalOtpTitle": { en: "Verify OTP Code", mr: "OTP पडताळणी", hi: "OTP सत्यापन" },
  "mobileNumberLabel": { en: "Mobile Number", mr: "मोबाईल नंबर", hi: "मोबाइल नंबर" },
  "mobileNumberPlaceholder": { en: "e.g. 9822011223", mr: "उदा. 9822011223", hi: "उदा. 9822011223" },
  "fullNameLabel": { en: "Full Name", mr: "पूर्ण नाव", hi: "पूरा नाम" },
  "fullNamePlaceholder": { en: "e.g. Ramesh Patil", mr: "उदा. रमेश पाटील", hi: "उदा. रमेश पाटिल" },
  "sendOtpBtn": { en: "Send OTP", mr: "OTP पाठवा", hi: "OTP भेजें" },
  "verifyAndLoginBtn": { en: "Verify & Login", mr: "पडताळणी करा आणि लॉगिन करा", hi: "सत्यापित करें और लॉगिन करें" },
  "dontHaveAccount": { en: "Don't have an account?", mr: "खाते नाही का?", hi: "खाता नहीं है?" },
  "registerNow": { en: "Register Now", mr: "नोंदणी करा", hi: "पंजीकरण करें" },
  "otpSentTo": { en: "OTP sent to", mr: "OTP पाठवला आहे:", hi: "OTP भेजा गया:" },
  "changeNumber": { en: "Change Number", mr: "नंबर बदला", hi: "नंबर बदलें" },
  "enterValidMobile": { en: "Please enter a valid 10-digit mobile number.", mr: "कृपया १० अंकी वैध मोबाईल नंबर टाका.", hi: "कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें।" },
  "enterValidOtp": { en: "Please enter a valid 6-digit OTP.", mr: "कृपया ६ अंकी वैध OTP टाका.", hi: "कृपया 6 अंकों का वैध OTP दर्ज करें।" },
  "enterFullName": { en: "Please enter your full name.", mr: "कृपया आपले पूर्ण नाव टाका.", hi: "कृपया अपना पूरा नाम दर्ज करें।" },
  "otpSendFailed": { en: "Failed to send OTP. Please try again.", mr: "OTP पाठवता आला नाही. कृपया पुन्हा प्रयत्न करा.", hi: "OTP भेजने में विफल। कृपया पुनः प्रयास करें।" },
  "otpVerifyFailed": { en: "Invalid OTP. Please check and try again.", mr: "चुकीचा OTP. कृपया तपासून पुन्हा प्रयत्न करा.", hi: "अमान्य OTP। कृपया जांच कर पुनः प्रयास करें।" },
  "registrationSuccess": { en: "Registration completed successfully!", mr: "नोंदणी यशस्वीरित्या पूर्ण झाली!", hi: "पंजीकरण सफलतापूर्वक पूरा हुआ!" },
  "loginSuccess": { en: "Logged in successfully!", mr: "लॉगिन यशस्वी झाले!", hi: "लॉगिन सफल हुआ!" },

  // =========================================================
  // 9. Admin Dashboard
  // =========================================================
  "adminTribunalBadge": {
    en: "State Agro Accreditation Tribunal",
    mr: "राज्य कृषी मान्यता प्राधिकरण",
    hi: "राज्य कृषि मान्यता न्यायाधिकरण"
  },
  "adminTitle": {
    en: "KrushiLink Regulatory & Admin Governance",
    mr: "कृषी लिंक नियामक व प्रशासक नियंत्रण केंद्र",
    hi: "कृषि लिंक नियामक व प्रशासनिक नियंत्रण केंद्र"
  },
  "adminSubtitle": {
    en: "MahaAgri / ICAR Certified Vendor License Audits • Escrow Release Overseer • Plant Quarantine Compliance",
    mr: "महाकृषी / ICAR प्रमाणित विक्रेता परवाना तपासणी • एस्क्रो नियंत्रण • रोप क्वारंटाईन पालन",
    hi: "महाकृषि / ICAR प्रमाणित विक्रेता लाइसेंस जांच • एस्क्रो निगरानी • पौधा संगरोध अनुपालन"
  },
  "pendingVerification": { en: "Pending Verification", mr: "पडताळणी प्रलंबित", hi: "सत्यापन लंबित" },
  "approvedVendors": { en: "Approved Vendors", mr: "मंजूर विक्रेते", hi: "स्वीकृत विक्रेता" },
  "disputes": { en: "Disputes", mr: "तक्रारी", hi: "विवाद" },
  "vendorMarkedAs": { en: "Vendor marked as: {status}", mr: "विक्रेता स्थिती अद्ययावत: {status}", hi: "विक्रेता स्थिति अपडेट: {status}" },
  "verificationUpdatedLocally": {
    en: "Verification updated locally: {status}",
    mr: "पडताळणी स्थानिकरीत्या अद्ययावत: {status}",
    hi: "सत्यापन स्थानीय रूप से अपडेट: {status}"
  },
  "totalFarmers": { en: "Total Farmers", mr: "एकूण शेतकरी", hi: "कुल किसान" },
  "certifiedNurseries": { en: "Certified Nurseries", mr: "प्रमाणित रोपवाटिका", hi: "प्रमाणित नर्सरी" },
  "totalOrders": { en: "Total Orders", mr: "एकूण ऑर्डर्स", hi: "कुल ऑर्डर" },
  "platformGmv": { en: "Platform GMV", mr: "एकूण व्यापार", hi: "कुल व्यापार (GMV)" },
  "escrowLocked": { en: "Escrow Locked", mr: "सुरक्षित एस्क्रो रक्कम", hi: "एस्क्रो में सुरक्षित राशि" },
  "approve": { en: "Approve", mr: "मंजूर करा", hi: "स्वीकृत करें" },
  "reject": { en: "Reject", mr: "नाकारा", hi: "अस्वीकृत करें" },
  "ownerLabel": { en: "Owner", mr: "मालक", hi: "मालिक" },
  "licenseNo": { en: "License No.", mr: "परवाना क्र.", hi: "लाइसेंस संख्या" },
  "appliedOn": { en: "Applied On", mr: "अर्ज दिनांक", hi: "आवेदन तिथि" },
  "speciality": { en: "Speciality", mr: "विशेषता", hi: "विशेषता" },
  "noVendorsInCategory": { en: "No vendors found in this category.", mr: "या विभागात कोणतेही विक्रेते आढळले नाहीत.", hi: "इस श्रेणी में कोई विक्रेता नहीं मिला।" },

  // =========================================================
  // 10. Dynamic Backend Status Mapping
  // =========================================================
  "status_pending": { en: "Pending", mr: "प्रलंबित", hi: "लंबित" },
  "status_pending_review": { en: "Pending Review", mr: "तपासणी प्रलंबित", hi: "समीक्षा लंबित" },
  "status_pending_approval": { en: "Pending Approval", mr: "मंजुरी प्रलंबित", hi: "अनुमोदन लंबित" },
  "status_approved": { en: "Approved", mr: "मंजूर", hi: "स्वीकृत" },
  "status_rejected": { en: "Rejected", mr: "नाकारले", hi: "अस्वीकृत" },
  "status_active": { en: "Active", mr: "सक्रिय", hi: "सक्रिय" },
  "status_inactive": { en: "Inactive", mr: "निष्क्रिय", hi: "निष्क्रिय" },
  "status_booking_confirmed": { en: "Booking Confirmed", mr: "बुकिंग निश्चित", hi: "बुकिंग की पुष्टि" },
  "status_confirmed": { en: "Confirmed", mr: "निश्चित", hi: "पुष्ट" },
  "status_accepted": { en: "Accepted", mr: "स्वीकारले", hi: "स्वीकृत" },
  "status_processing": { en: "Processing", mr: "प्रक्रियेत", hi: "प्रक्रिया में" },
  "status_preparing": { en: "Preparing", mr: "तयारी सुरू", hi: "तैयारी जारी" },
  "status_packed": { en: "Packed", mr: "पॅक केलेले", hi: "पैक किया गया" },
  "status_ready": { en: "Ready", mr: "तयार", hi: "तैयार" },
  "status_ready_for_pickup": { en: "Ready for Pickup", mr: "पिकअपसाठी तयार", hi: "पिकअप के लिए तैयार" },
  "status_dispatched": { en: "Dispatched", mr: "पाठवले", hi: "भेजा गया" },
  "status_shipped": { en: "Shipped", mr: "रवाना", hi: "रवाना" },
  "status_in_transit": { en: "In Transit", mr: "मार्गावर", hi: "रास्ते में" },
  "status_out_for_delivery": { en: "Out for Delivery", mr: "वितरणासाठी रवाना", hi: "डिलीवरी के लिए निकला" },
  "status_delivered": { en: "Delivered", mr: "पोहोचले", hi: "वितरित" },
  "status_completed": { en: "Completed", mr: "पूर्ण", hi: "पूर्ण" },
  "status_cancelled": { en: "Cancelled", mr: "रद्द", hi: "रद्द" },
  "status_canceled": { en: "Cancelled", mr: "रद्द", hi: "रद्द" },
  "status_returned": { en: "Returned", mr: "परत केले", hi: "वापस किया गया" },
  "status_refunded": { en: "Refunded", mr: "परतावा झाला", hi: "रिफंड किया गया" },
  "status_paid": { en: "Paid", mr: "भरले", hi: "भुगतान किया गया" },
  "status_paid_escrow_secured": { en: "Paid (Escrow Secured)", mr: "भरले (एस्क्रो सुरक्षित)", hi: "भुगतान पूर्ण (एस्क्रो सुरक्षित)" },
  "status_escrow_held": { en: "Escrow Held", mr: "एस्क्रोमध्ये सुरक्षित", hi: "एस्क्रो में सुरक्षित" },
  "status_pending_cash_at_shop": { en: "Pending Cash at Shop", mr: "दुकानात रोख प्रलंबित", hi: "दुकान पर नकद लंबित" },
  "status_pending_cash_on_delivery": { en: "Pending Cash on Delivery", mr: "वितरणावर रोख प्रलंबित", hi: "डिलीवरी पर नकद लंबित" },
  "status_cash_on_delivery": { en: "Cash on Delivery", mr: "वितरणावर रोख (COD)", hi: "डिलीवरी पर नकद (COD)" },
  "status_store_pickup": { en: "Store Pickup", mr: "दुकानातून पिकअप", hi: "दुकान से पिकअप" },
  "status_home_delivery": { en: "Home Delivery", mr: "घरपोच वितरण", hi: "होम डिलीवरी" },
  "status_online": { en: "Online", mr: "ऑनलाइन", hi: "ऑनलाइन" },
  "status_unpaid": { en: "Unpaid", mr: "बाकी", hi: "अवैतनिक" },
  "status_partial": { en: "Partially Paid", mr: "अंशतः भरले", hi: "आंशिक भुगतान" },
  "status_in_stock": { en: "In Stock", mr: "साठा उपलब्ध", hi: "स्टॉक में" },
  "status_low_stock": { en: "Low Stock", mr: "कमी साठा", hi: "कम स्टॉक" },
  "status_out_of_stock": { en: "Out of Stock", mr: "साठा संपला", hi: "स्टॉक समाप्त" },
  "status_incomplete_profile": { en: "Profile Incomplete", mr: "प्रोफाईल अपूर्ण", hi: "प्रोफ़ाइल अधूरी" },

  // =========================================================
  // 11. Common API & Validation Messages
  // =========================================================
  "err_network": {
    en: "Unable to connect to the KrushiLink server. Please check your connection and try again.",
    mr: "कृषी लिंक सर्व्हरशी संपर्क होऊ शकला नाही. कृपया इंटरनेट तपासून पुन्हा प्रयत्न करा.",
    hi: "कृषि लिंक सर्वर से संपर्क नहीं हो सका। कृपया अपना कनेक्शन जांचें और पुनः प्रयास करें।"
  },
  "err_auth_required": {
    en: "Authentication required. Please sign in to continue.",
    mr: "पुढे जाण्यासाठी लॉगिन करणे आवश्यक आहे.",
    hi: "आगे बढ़ने के लिए लॉगिन करना आवश्यक है।"
  },
  "err_invalid_credentials": {
    en: "Incorrect email, phone number, or password. Please verify and try again.",
    mr: "ईमेल, मोबाईल नंबर किंवा पासवर्ड चुकीचा आहे. कृपया तपासून पुन्हा प्रयत्न करा.",
    hi: "ईमेल, मोबाइल नंबर या पासवर्ड गलत है। कृपया जांच कर पुनः प्रयास करें।"
  },
  "err_otp_expired": {
    en: "OTP has expired. Please request a new code.",
    mr: "OTP ची वेळ संपली आहे. कृपया नवीन कोड मागवा.",
    hi: "OTP की समय सीमा समाप्त हो गई है। कृपया नया कोड मंगवाएं।"
  },
  "err_otp_invalid": {
    en: "Invalid OTP code. Please check and try again.",
    mr: "चुकीचा OTP कोड. कृपया तपासून पुन्हा प्रयत्न करा.",
    hi: "अमान्य OTP कोड। कृपया जांच कर पुनः प्रयास करें।"
  },
  "err_user_not_found": {
    en: "No account found with this email or mobile number.",
    mr: "या ईमेल किंवा मोबाईल नंबरशी संबंधित खाते आढळले नाही.",
    hi: "इस ईमेल या मोबाइल नंबर से कोई खाता नहीं मिला।"
  },
  "err_already_registered": {
    en: "An account with this email or mobile number already exists.",
    mr: "या ईमेल किंवा मोबाईल नंबरने आधीच खाते नोंदणीकृत आहे.",
    hi: "इस ईमेल या मोबाइल नंबर से खाता पहले से पंजीकृत है।"
  },
  "err_session_expired": {
    en: "Your session has expired. Please sign in again.",
    mr: "तुमचे सेशन संपले आहे. कृपया पुन्हा लॉगिन करा.",
    hi: "आपका सत्र समाप्त हो गया है। कृपया पुनः लॉगिन करें।"
  },
  "err_forbidden": {
    en: "Access denied. You do not have permission for this action.",
    mr: "प्रवेश नाकारला. या कृतीसाठी आपल्याला परवानगी नाही.",
    hi: "पहुंच अस्वीकृत। आपको इस कार्य की अनुमति नहीं है।"
  },
  "err_server": {
    en: "Something went wrong on the server. Please try again later.",
    mr: "सर्व्हरवर तांत्रिक अडचण आली. कृपया काही वेळाने पुन्हा प्रयत्न करा.",
    hi: "सर्वर पर तकनीकी समस्या आई। कृपया कुछ देर बाद पुनः प्रयास करें।"
  },
  "err_generic": {
    en: "Operation failed. Please try again.",
    mr: "क्रिया पूर्ण होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.",
    hi: "प्रक्रिया पूरी नहीं हो सकी। कृपया पुनः प्रयास करें।"
  },

  // =========================================================
  // 12. Authentication & Registration Views (auth_*)
  // =========================================================
  "auth_backToLanding": { en: "Back to Landing Page", mr: "मुख्य पृष्ठावर परत जा", hi: "मुख्य पृष्ठ पर वापस जाएं" },
  "auth_backToRoleSelection": { en: "Back to Role Selection", mr: "भूमिका निवडीकडे परत जा", hi: "भूमिका चयन पर वापस जाएं" },
  "auth_brandFarmersCenters": { en: "Farmers & Agri Centers", mr: "शेतकरी व कृषी सेवा केंद्र", hi: "किसान व कृषि सेवा केंद्र" },
  "auth_ruralAgriPlatform": { en: "Rural Agri Platform", mr: "ग्रामीण कृषी व्यासपीठ", hi: "ग्रामीण कृषि मंच" },
  "auth_roleMultiSelectHint": { en: "You can select multiple roles (e.g. Nursery + Agri Shop). Complete your primary role registration first, then switch and set up remaining roles right from your dashboard.", mr: "तुम्ही एकापेक्षा जास्त भूमिका (उदा. रोपवाटिका + कृषी केंद्र) निवडू शकता. पहिल्या भूमिकेची नोंदणी पूर्ण झाल्यावर थेट डॅशबोर्डवरून उर्वरित भूमिकांची नोंदणी करता येईल.", hi: "आप एक से अधिक भूमिकाएं (जैसे नर्सरी + कृषि केंद्र) चुन सकते हैं। पहले अपनी मुख्य भूमिका का पंजीकरण पूरा करें, फिर डैशबोर्ड से शेष भूमिकाओं को सेटअप करें।" },
  "auth_rolesSelectedLabel": { en: "{count} Roles Selected", mr: "{count} भूमिका निवडल्या", hi: "{count} भूमिकाएं चयनित" },
  "auth_primaryRegistration": { en: "Primary Registration", mr: "पहिली नोंदणी", hi: "प्राथमिक पंजीकरण" },
  "auth_proceedToRegistration": { en: "Proceed to Registration", mr: "नोंदणी सुरू करा", hi: "पंजीकरण शुरू करें" },
  "auth_primaryBadge": { en: "Primary", mr: "प्राथमिक", hi: "प्राथमिक" },
  "auth_selectedBadge": { en: "Selected", mr: "निवडले", hi: "चयनित" },
  "auth_selectBadge": { en: "Select", mr: "निवडा", hi: "चुनें" },
  "auth_registerFirstFarmer": { en: "Register First as Farmer", mr: "प्रथम शेतकरी नोंदणी करा", hi: "पहले किसान पंजीकरण करें" },
  "auth_setPrimaryFarmer": { en: "Set Farmer as Primary & Register", mr: "शेतकरी प्राथमिक निवडून नोंदणी करा", hi: "किसान को प्राथमिक चुनकर पंजीकरण करें" },
  "auth_registerFirstSeller": { en: "Register First as Agri Shop", mr: "प्रथम कृषी केंद्र नोंदणी करा", hi: "पहले कृषि केंद्र पंजीकरण करें" },
  "auth_setPrimarySeller": { en: "Set Agri Shop as Primary & Register", mr: "कृषी केंद्र प्राथमिक निवडून नोंदणी करा", hi: "कृषि केंद्र को प्राथमिक चुनकर पंजीकरण करें" },
  "auth_registerFirstNursery": { en: "Register First as Nursery", mr: "प्रथम रोपवाटिका नोंदणी करा", hi: "पहले नर्सरी पंजीकरण करें" },
  "auth_setPrimaryNursery": { en: "Set Nursery as Primary & Register", mr: "रोपवाटिका प्राथमिक निवडून नोंदणी करा", hi: "नर्सरी को प्राथमिक चुनकर पंजीकरण करें" },
  "auth_welcomeBack": { en: "Welcome Back", mr: "पुन्हा स्वागत आहे", hi: "वापस स्वागत है" },
  "auth_loginSubtitle": { en: "Login to access verified agricultural inputs, live Mandi rates, and shop orders.", mr: "प्रमाणित कृषी निविष्ठा, थेट बाजारभाव आणि दुकानाच्या ऑर्डर्स पाहण्यासाठी Login करा.", hi: "प्रमाणित कृषि इनपुट, लाइव मंडी भाव और दुकान के ऑर्डर देखने के लिए Login करें।" },
  "auth_chooseWorkspace": { en: "Choose Workspace", mr: "कार्यक्षेत्र निवडा", hi: "कार्यक्षेत्र चुनें" },
  "auth_workspaceSeller": { en: "Agri Shop", mr: "कृषी केंद्र", hi: "कृषि केंद्र" },
  "auth_workspaceNursery": { en: "Nursery", mr: "रोपवाटिका", hi: "नर्सरी" },
  "auth_workspaceFarmer": { en: "Farmer", mr: "शेतकरी", hi: "किसान" },
  "auth_nameHelper": { en: "Your name will appear on your dashboard and invoices", mr: "तुमचे नाव डॅशबोर्ड आणि बिलांवर दिसेल", hi: "आपका नाम डैशबोर्ड और बिलों पर दिखाई देगा" },
  "auth_mobileOrEmailLabel": { en: "Mobile Number or Email", mr: "मोबाईल नंबर किंवा ईमेल", hi: "मोबाइल नंबर या ईमेल" },
  "auth_mobileOrEmailHelper": { en: "Valid 10-digit mobile number or personal email required", mr: "वैध १०-अंकी मोबाईल नंबर किंवा वैयक्तिक ईमेल आवश्यक आहे", hi: "वैध 10-अंकीय मोबाइल नंबर या व्यक्तिगत ईमेल आवश्यक है" },
  "auth_passwordLabel": { en: "Password", mr: "पासवर्ड", hi: "पासवर्ड" },
  "auth_showPassword": { en: "Show password", mr: "पासवर्ड दाखवा", hi: "पासवर्ड दिखाएं" },
  "auth_hidePassword": { en: "Hide password", mr: "पासवर्ड लपवा", hi: "पासवर्ड छिपाएं" },
  "auth_rememberMe": { en: "Remember Me", mr: "मला लक्षात ठेवा", hi: "मुझे याद रखें" },
  "auth_forgotPassword": { en: "Forgot Password?", mr: "पासवर्ड विसरलात?", hi: "पासवर्ड भूल गए?" },
  "auth_redirectPasswordReset": { en: "Redirecting to KrushiLink secure password reset.", mr: "कृषी लिंकच्या सुरक्षित पासवर्ड रीसेट पृष्ठावर नेत आहे.", hi: "कृषि लिंक के सुरक्षित पासवर्ड रीसेट पृष्ठ पर भेजा जा रहा है।" },
  "auth_loginBtn": { en: "Login", mr: "लॉगिन करा", hi: "लॉगिन करें" },
  "auth_orContinueWith": { en: "Or continue with", mr: "किंवा यासह सुरू ठेवा", hi: "या इसके साथ जारी रखें" },
  "auth_newToKrushiLink": { en: "New to KrushiLink?", mr: "कृषी लिंकवर नवीन आहात का?", hi: "कृषि लिंक पर नए हैं?" },
  "auth_createAccount": { en: "Create an Account", mr: "नवीन खाते तयार करा", hi: "नया खाता बनाएं" },
  "auth_secureLoginBadge": { en: "Kisan Verified Secure Login • 256-bit Encrypted", mr: "किसान प्रमाणित सुरक्षित Login • 256-bit एन्क्रिप्टेड", hi: "किसान प्रमाणित सुरक्षित Login • 256-bit एन्क्रिप्टेड" },
  "auth_footerCopyright": { en: "KrushiLink Agritech Digital Infrastructure © 2025", mr: "कृषी लिंक ॲग्रीटेक डिजिटल पायाभूत सुविधा © २०२५", hi: "कृषि लिंक एग्रीटेक डिजिटल अवसंरचना © 2025" },
  "auth_loginSuccessTitle": { en: "Login Successful!", mr: "Login यशस्वी झाले!", hi: "Login सफल हुआ!" },
  "auth_loginSuccessSub": { en: "Your account has been verified securely.", mr: "तुमचे खाते सुरक्षितपणे पडताळले गेले आहे.", hi: "आपका खाता सुरक्षित रूप से सत्यापित हो गया है।" },
  "auth_matchedAccount": { en: "Matched Database Account:", mr: "जुळलेले डेटाबेस खाते:", hi: "मिलान किया गया डेटाबेस खाता:" },
  "auth_verifiedUser": { en: "Verified User", mr: "प्रमाणित वापरकर्ता", hi: "सत्यापित उपयोगकर्ता" },
  "auth_identifiedRole": { en: "Identified Role: {role}", mr: "ओळखलेली भूमिका: {role}", hi: "पहचानी गई भूमिका: {role}" },
  "auth_roleMatchedNote": { en: "Your role has been matched from the database. You are ready to proceed to your dashboard.", mr: "तुमची भूमिका डेटाबेसवरून जुळली आहे. तुम्ही डॅशबोर्डवर पुढे जाण्यास तयार आहात.", hi: "आपकी भूमिका डेटाबेस से मेल खा गई है। आप अपने डैशबोर्ड पर आगे बढ़ने के लिए तैयार हैं।" },
  "auth_continueToApp": { en: "Continue to Dashboard", mr: "डॅशबोर्डवर पुढे जा", hi: "डैशबोर्ड पर आगे बढ़ें" },
  "auth_googleChooseAccount": { en: "Choose an account", mr: "खाते निवडा", hi: "एक खाता चुनें" },
  "auth_googleContinueTo": { en: "to continue to", mr: "यामध्ये पुढे जाण्यासाठी:", hi: "इसमें जारी रखने के लिए:" },
  "auth_googleUseAnother": { en: "Use another account", mr: "दुसरे खाते वापरा", hi: "किसी अन्य खाते का उपयोग करें" },
  "auth_verifyYourOtp": { en: "Verify Your OTP", mr: "OTP पडताळणी करा", hi: "अपना OTP सत्यापित करें" },
  "auth_otpSentDesc": { en: "Enter the 6-digit verification code sent to", mr: "खालील पत्त्यावर पाठवलेला ६-अंकी पडताळणी कोड टाका:", hi: "नीचे दिए गए पते पर भेजा गया 6-अंकीय सत्यापन कोड दर्ज करें:" },
  "auth_confirmProceed": { en: "Confirm & Proceed", mr: "पुष्टी करा व पुढे जा", hi: "पुष्टि करें और आगे बढ़ें" },
  "auth_resendOtpIn": { en: "Resend OTP in {seconds}s", mr: "{seconds} सेकंदात पुन्हा OTP पाठवा", hi: "{seconds} सेकंड में OTP पुनः भेजें" },
  "auth_chooseStrongPassword": { en: "Choose a strong password matching KrushiLink security guidelines.", mr: "कृषी लिंक सुरक्षा मानकांनुसार मजबूत पासवर्ड निवडा.", hi: "कृषि लिंक सुरक्षा दिशानिर्देशों के अनुसार एक मजबूत पासवर्ड चुनें।" },
  "auth_supportedDomainsHint": { en: "Supported personal domains: @gmail.com, @yahoo.com, @outlook.com, @farmer.in, etc.", mr: "समर्थित वैयक्तिक ईमेल डोमेन: @gmail.com, @yahoo.com, @outlook.com, @farmer.in इ.", hi: "समर्थित व्यक्तिगत ईमेल डोमेन: @gmail.com, @yahoo.com, @outlook.com, @farmer.in आदि।" },
  "auth_passwordEncryptedNotice": { en: "Your password has been encrypted and verified against the KrushiLink authentication server.", mr: "तुमचा पासवर्ड सुरक्षितपणे एन्क्रिप्ट करून कृषी लिंक सर्व्हरवर पडताळला गेला आहे.", hi: "आपका पासवर्ड एन्क्रिप्ट कर कृषि लिंक प्रमाणीकरण सर्वर पर सत्यापित कर दिया गया है।" },
  "auth_resetCodeResent": { en: "A fresh 6-digit verification code has been dispatched to {email}", mr: "{email} वर नवीन ६-अंकी पडताळणी कोड पाठवण्यात आला आहे.", hi: "{email} पर एक नया 6-अंकीय सत्यापन कोड भेजा गया है।" },
  "auth_errEnterEmail": { en: "Please enter your registered email address.", mr: "कृपया आपला नोंदणीकृत ईमेल पत्ता प्रविष्ट करा.", hi: "कृपया अपना पंजीकृत ईमेल पता दर्ज करें।" },
  "auth_errInvalidEmailFormat": { en: "Please enter a valid email address format.", mr: "कृपया वैध ईमेल पत्ता प्रविष्ट करा.", hi: "कृपया वैध ईमेल पता प्रारूप दर्ज करें।" },
  "auth_errWorkEmailNotAllowed": { en: "Work or professional email domain '@{domain}' is not allowed. Please use a personal email address (e.g. @gmail.com, @yahoo.com, @farmer.in).", mr: "व्यावसायिक ईमेल डोमेन '@{domain}' ला परवानगी नाही. कृपया वैयक्तिक ईमेल वापरा (उदा. @gmail.com, @yahoo.com, @farmer.in).", hi: "कार्य या पेशेवर ईमेल डोमेन '@{domain}' की अनुमति नहीं है। कृपया व्यक्तिगत ईमेल पता (जैसे @gmail.com, @yahoo.com, @farmer.in) उपयोग करें।" },
  "auth_errMobile10Digits": { en: "Mobile number must be strictly 10 digits.", mr: "मोबाईल नंबर नेमका १० अंकी असावा.", hi: "मोबाइल नंबर ठीक 10 अंकों का होना चाहिए।" },
  "auth_errMobileStartDigit": { en: "Mobile number must start with 6, 7, 8, or 9.", mr: "मोबाईल नंबर ६, ७, ८ किंवा ९ ने सुरू झाला पाहिजे.", hi: "मोबाइल नंबर 6, 7, 8 या 9 से शुरू होना चाहिए।" },
  "auth_errEnterIdentifier": { en: "Please enter your registered 10-digit mobile number or personal email.", mr: "कृपया आपला नोंदणीकृत १०-अंकी मोबाईल नंबर किंवा वैयक्तिक ईमेल प्रविष्ट करा.", hi: "कृपया अपना पंजीकृत 10-अंकीय मोबाइल नंबर या व्यक्तिगत ईमेल दर्ज करें।" },
  "auth_errEnterPassword": { en: "Please enter your account password.", mr: "कृपया आपल्या खात्याचा पासवर्ड प्रविष्ट करा.", hi: "कृपया अपने खाते का पासवर्ड दर्ज करें।" },
  "auth_loginFailed": { en: "Login failed. Please check your credentials and try again.", mr: "Login अयशस्वी झाले. कृपया तपशील तपासून पुन्हा प्रयत्न करा.", hi: "Login विफल रहा। कृपया अपना विवरण जांच कर पुनः प्रयास करें।" },
  "auth_googleAuthFailed": { en: "Google authentication failed.", mr: "Google प्रमाणीकरण अयशस्वी झाले.", hi: "Google प्रमाणीकरण विफल रहा।" },
  "auth_errEnter6DigitOtp": { en: "Please enter the complete 6-digit OTP code.", mr: "कृपया पूर्ण ६-अंकी OTP कोड प्रविष्ट करा.", hi: "कृपया पूरा 6-अंकीय OTP कोड दर्ज करें।" },
  "auth_errInvalidOtp": { en: "Invalid or expired OTP. Please try again.", mr: "चुकीचा किंवा मुदत संपलेला OTP. कृपया पुन्हा प्रयत्न करा.", hi: "अमान्य या समय-सीमा समाप्त OTP। कृपया पुनः प्रयास करें।" },
  "auth_errOtpVerifyFailed": { en: "OTP verification failed.", mr: "OTP पडताळणी अयशस्वी झाली.", hi: "OTP सत्यापन विफल रहा।" },
  "auth_errOtpResendFailed": { en: "Failed to resend OTP. Please try again later.", mr: "OTP पुन्हा पाठवता आला नाही. कृपया काही वेळाने प्रयत्न करा.", hi: "OTP पुनः भेजने में विफल। कृपया बाद में पुनः प्रयास करें।" },
  "auth_errSendCodeFailed": { en: "Failed to dispatch verification code. Please try again.", mr: "पडताळणी कोड पाठवता आला नाही. कृपया पुन्हा प्रयत्न करा.", hi: "सत्यापन कोड भेजने में विफल। कृपया पुनः प्रयास करें।" },
  "auth_errSatisfyPasswordCriteria": { en: "Please satisfy all password criteria before proceeding.", mr: "पुढे जाण्यापूर्वी कृपया पासवर्डच्या सर्व अटी पूर्ण करा.", hi: "आगे बढ़ने से पहले कृपया पासवर्ड की सभी शर्तें पूरी करें।" },
  "auth_errPasswordUpdateFailed": { en: "Password update failed. Please try again.", mr: "पासवर्ड अपडेट अयशस्वी झाले. कृपया पुन्हा प्रयत्न करा.", hi: "पासवर्ड अपडेट विफल रहा। कृपया पुनः प्रयास करें।" },
  "auth_farmerRegBadge": { en: "Farmer Registration", mr: "शेतकरी नोंदणी", hi: "किसान पंजीकरण" },
  "auth_farmerModeTag": { en: "Farmer Mode", mr: "शेतकरी भूमिका", hi: "किसान मोड" },
  "auth_farmerRegTitle": { en: "Create Farmer Account", mr: "शेतकरी खाते तयार करा", hi: "किसान खाता बनाएं" },
  "auth_farmerRegAccent": { en: "Direct Access to Certified Inputs & Markets", mr: "प्रमाणित निविष्ठा व बाजारपेठेशी थेट जोडणी", hi: "प्रमाणित इनपुट और बाज़ार तक सीधी पहुंच" },
  "auth_farmerRegDesc": { en: "Register to access ICAR certified grafts, transparent APMC rates, weather advisory, and doorstep village delivery.", mr: "ICAR प्रमाणित कलमे, पारदर्शक APMC बाजारभाव, हवामान सल्ला आणि थेट गावात घरपोच वितरण मिळवण्यासाठी नोंदणी करा.", hi: "ICAR प्रमाणित कलमों, पारदर्शी APMC भाव, मौसम सलाह और गांव तक सीधी डिलीवरी के लिए पंजीकरण करें।" },
  "auth_secPersonalInfo": { en: "1. Personal Information", mr: "१. वैयक्तिक माहिती", hi: "1. व्यक्तिगत जानकारी" },
  "auth_farmerFullName": { en: "Farmer Full Name", mr: "शेतकऱ्याचे पूर्ण नाव", hi: "किसान का पूरा नाम" },
  "auth_mobileHelper": { en: "Strictly 10 digits starting with 6, 7, 8, or 9", mr: "६, ७, ८ किंवा ९ ने सुरू होणारा नेमका १०-अंकी नंबर", hi: "6, 7, 8 या 9 से शुरू होने वाला ठीक 10 अंकों का नंबर" },
  "auth_compulsoryEmail": { en: "Compulsory Email", mr: "अनिवार्य ईमेल पत्ता", hi: "अनिवार्य ईमेल पता" },
  "auth_otpEmailHelper": { en: "Verification OTP will be dispatched to this email address", mr: "पडताळणी OTP या ईमेल पत्त्यावर पाठवला जाईल", hi: "सत्यापन OTP इस ईमेल पते पर भेजा जाएगा" },
  "auth_secSecurityPassword": { en: "2. Security & Password", mr: "२. पासवर्ड सुरक्षा", hi: "2. सुरक्षा और पासवर्ड" },
  "auth_createPassword": { en: "Create Password", mr: "पासवर्ड तयार करा", hi: "पासवर्ड बनाएं" },
  "auth_confirmPassword": { en: "Confirm Password", mr: "पासवर्ड पुष्टी करा", hi: "पासवर्ड की पुष्टि करें" },
  "auth_passwordStrength": { en: "Strength:", mr: "मजबूती:", hi: "मजबूती:" },
  "auth_pwWeak": { en: "Weak", mr: "कमकुवत", hi: "कमज़ोर" },
  "auth_pwFair": { en: "Fair", mr: "मध्यम", hi: "सामान्य" },
  "auth_pwGood": { en: "Good", mr: "चांगले", hi: "अच्छा" },
  "auth_pwStrong": { en: "Strong", mr: "मजबूत", hi: "मजबूत" },
  "auth_passwordsMatch": { en: "Passwords match", mr: "पासवर्ड जुळले", hi: "पासवर्ड मेल खाते हैं" },
  "auth_secFarmLocation": { en: "3. Farm Location & Address", mr: "३. शेताचा पत्ता", hi: "3. खेत का स्थान और पता" },
  "auth_pinLookupHelper": { en: "Live postal lookup will fetch villages & taluka", mr: "PIN कोड टाकल्यावर गाव व तालुका आपोआप शोधले जातील", hi: "PIN कोड डालने पर गांव और तालुका अपने आप आ जाएंगे" },
  "auth_villageOrTaluka": { en: "Village or Taluka", mr: "गाव किंवा तालुका", hi: "गांव या तालुका" },
  "auth_selectVillage": { en: "Select Village", mr: "गाव निवडा", hi: "गांव चुनें" },
  "auth_otherBtn": { en: "Other", mr: "इतर", hi: "अन्य" },
  "auth_listBtn": { en: "List", mr: "यादी", hi: "सूची" },
  "auth_farmAddressLabel": { en: "Farm Address (Landmark / Gat No.)", mr: "शेताचा सविस्तर पत्ता (खूण / गट नंबर)", hi: "खेत का विस्तृत पता (पहचान चिह्न / खसरा नंबर)" },
  "auth_secFarmDetails": { en: "4. Farm Details & Primary Crops", mr: "४. शेती तपशील व मुख्य पिके", hi: "4. खेत विवरण और मुख्य फसलें" },
  "auth_farmSizeLabel": { en: "Farm Size (in Acres)", mr: "शेताचे क्षेत्र (एकरमध्ये)", hi: "खेत का आकार (एकड़ में)" },
  "auth_primaryCropsLabel": { en: "Primary Crops (Select all that apply)", mr: "मुख्य पिके (लागू असलेली सर्व निवडा)", hi: "मुख्य फसलें (सभी लागू विकल्प चुनें)" },
  "auth_cropOnion": { en: "Onion", mr: "कांदा", hi: "प्याज" },
  "auth_cropGrapes": { en: "Grapes", mr: "द्राक्षे", hi: "अंगूर" },
  "auth_cropWheat": { en: "Wheat", mr: "गहू", hi: "गेहूं" },
  "auth_cropSoybean": { en: "Soybean", mr: "सोयाबीन", hi: "सोयाबीन" },
  "auth_cropCotton": { en: "Cotton", mr: "कापूस", hi: "कपास" },
  "auth_cropSugarcane": { en: "Sugarcane", mr: "ऊस", hi: "गन्ना" },
  "auth_cropTomato": { en: "Tomato", mr: "टोमॅटो", hi: "टमाटर" },
  "auth_cropPomegranate": { en: "Pomegranate", mr: "डाळिंब", hi: "अनार" },
  "auth_farmerTermsPrefix": { en: "I agree to the", mr: "मी", hi: "मैं" },
  "auth_farmerTermsLink": { en: "KrushiLink Terms of Service", mr: "कृषी लिंक सेवा अटी", hi: "कृषि लिंक सेवा की शर्तों" },
  "auth_farmerTermsSuffix": { en: ", Privacy Policy, and ICAR audited mother stock graft authenticity standards.", mr: ", गोपनीयता धोरण आणि ICAR प्रमाणित मातृवृक्ष कलम मानकांशी सहमत आहे.", hi: ", गोपनीयता नीति और ICAR प्रमाणित मदर स्टॉक कलम मानकों से सहमत हूं।" },
  "auth_completingSetup": { en: "Completing Setup...", mr: "नोंदणी पूर्ण होत आहे...", hi: "सेटअप पूरा हो रहा है..." },
  "auth_creatingFarmerAccount": { en: "Creating Farmer Account...", mr: "शेतकरी खाते तयार होत आहे...", hi: "किसान खाता बन रहा है..." },
  "auth_completeSetupOpenDash": { en: "Complete Setup & Open Dashboard", mr: "नोंदणी पूर्ण करा व डॅशबोर्ड सुरू करा", hi: "सेटअप पूरा करें और डैशबोर्ड खोलें" },
  "auth_createFarmerAccountBtn": { en: "Create Farmer Account", mr: "शेतकरी खाते तयार करा", hi: "किसान खाता बनाएं" },
  "auth_signInExisting": { en: "Sign In to Existing Account", mr: "विद्यमान खात्यात Login करा", hi: "मौजूदा खाते में Login करें" },
  "auth_verifyFarmerEmail": { en: "Verify Farmer Email", mr: "शेतकरी ईमेल पडताळणी", hi: "किसान ईमेल सत्यापन" },
  "auth_otpDispatchedTo": { en: "We have dispatched a 6-digit verification code to", mr: "आम्ही ६-अंकी पडताळणी कोड खालील ईमेलवर पाठवला आहे:", hi: "हमने नीचे दिए गए ईमेल पर 6-अंकीय सत्यापन कोड भेजा है:" },
  "auth_verifyAndContinue": { en: "Verify & Continue", mr: "पडताळणी करा व पुढे जा", hi: "सत्यापित करें और आगे बढ़ें" },
  "auth_didntReceiveCode": { en: "Didn't receive the code?", mr: "कोड मिळाला नाही का?", hi: "कोड नहीं मिला?" },
  "auth_resendInSec": { en: "Resend in {seconds}s", mr: "{seconds} सेकंदात पुन्हा पाठवा", hi: "{seconds} सेकंड में पुनः भेजें" },
  "auth_errFarmerSetupFailed": { en: "Failed to complete farmer setup.", mr: "शेतकरी नोंदणी पूर्ण करण्यात अपयश आले.", hi: "किसान सेटअप पूरा करने में विफल।" },
  "auth_errEnterFullName": { en: "Please enter your full name.", mr: "कृपया आपले पूर्ण नाव प्रविष्ट करा.", hi: "कृपया अपना पूरा नाम दर्ज करें।" },
  "auth_errEmailCompulsory": { en: "Email address is compulsory. Verification OTP will be sent to this email.", mr: "ईमेल पत्ता अनिवार्य आहे. पडताळणी OTP या ईमेलवर पाठवला जाईल.", hi: "ईमेल पता अनिवार्य है। सत्यापन OTP इसी ईमेल पर भेजा जाएगा।" },
  "auth_errPwMinLength": { en: "Password must be at least 8 characters long.", mr: "पासवर्ड किमान ८ अक्षरांचा असावा.", hi: "पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।" },
  "auth_errPwUppercase": { en: "Password must contain at least one uppercase letter (A-Z).", mr: "पासवर्डमध्ये किमान एक मोठे अक्षर (A-Z) असावे.", hi: "पासवर्ड में कम से कम एक बड़ा अक्षर (A-Z) होना चाहिए।" },
  "auth_errPwLowercase": { en: "Password must contain at least one lowercase letter (a-z).", mr: "पासवर्डमध्ये किमान एक लहान अक्षर (a-z) असावे.", hi: "पासवर्ड में कम से कम एक छोटा अक्षर (a-z) होना चाहिए।" },
  "auth_errPwNumber": { en: "Password must contain at least one number (0-9).", mr: "पासवर्डमध्ये किमान एक अंक (0-9) असावा.", hi: "पासवर्ड में कम से कम एक अंक (0-9) होना चाहिए।" },
  "auth_errPwSymbol": { en: "Password must contain at least one special symbol (!@#$%^&*).", mr: "पासवर्डमध्ये किमान एक विशेष चिन्ह (!@#$%^&*) असावे.", hi: "पासवर्ड में कम से कम एक विशेष चिह्न (!@#$%^&*) होना चाहिए।" },
  "auth_errPwMismatch": { en: "Passwords do not match.", mr: "दोन्ही पासवर्ड जुळत नाहीत.", hi: "दोनों पासवर्ड मेल नहीं खाते।" },
  "auth_errSelectState": { en: "Please select your State.", mr: "कृपया आपले राज्य निवडा.", hi: "कृपया अपना राज्य चुनें।" },
  "auth_errSelectDistrict": { en: "Please select your District.", mr: "कृपया आपला जिल्हा निवडा.", hi: "कृपया अपना जिला चुनें।" },
  "auth_errValidPincode": { en: "Please enter a valid 6-digit PIN code.", mr: "कृपया वैध ६-अंकी PIN कोड प्रविष्ट करा.", hi: "कृपया वैध 6-अंकीय PIN कोड दर्ज करें।" },
  "auth_errSelectVillage": { en: "Please select or enter your Village or Taluka.", mr: "कृपया आपले गाव किंवा तालुका निवडा किंवा प्रविष्ट करा.", hi: "कृपया अपना गांव या तालुका चुनें या दर्ज करें।" },
  "auth_errAcceptTerms": { en: "Please accept the Terms of Service to proceed.", mr: "पुढे जाण्यासाठी कृपया सेवा अटी मान्य करा.", hi: "आगे बढ़ने के लिए कृपया सेवा की शर्तें स्वीकार करें।" },
  "auth_errRegFailed": { en: "Registration failed. Please check your details and try again.", mr: "नोंदणी अयशस्वी झाली. कृपया तपशील तपासून पुन्हा प्रयत्न करा.", hi: "पंजीकरण विफल रहा। कृपया अपना विवरण जांच कर पुनः प्रयास करें।" },
  "auth_sellerRegBadge": { en: "Agri Shop Seller Registration", mr: "कृषी सेवा केंद्र नोंदणी", hi: "कृषि सेवा केंद्र पंजीकरण" },
  "auth_sellerModeTag": { en: "Agri Shop Seller", mr: "कृषी सेवा केंद्र", hi: "कृषि सेवा केंद्र" },
  "auth_sellerRegTitle": { en: "Register Agri Input Shop", mr: "कृषी सेवा केंद्र नोंदणी", hi: "कृषि इनपुट दुकान पंजीकरण" },
  "auth_sellerRegAccent": { en: "Verified Input Dealer Onboarding", mr: "अधिकृत कृषी निविष्ठा विक्रेता नोंदणी", hi: "अधिकृत कृषि इनपुट विक्रेता पंजीकरण" },
  "auth_sellerRegDesc": { en: "Sell certified seeds, fertilizers, pesticides, and tools directly to thousands of verified farmers with digital order management.", mr: "डिजिटल ऑर्डर व्यवस्थापनासह प्रमाणित बियाणे, खते, कीटकनाशके आणि अवजारे थेट हजारो प्रमाणित शेतकऱ्यांना विका.", hi: "डिजिटल ऑर्डर प्रबंधन के साथ प्रमाणित बीज, खाद, कीटनाशक और उपकरण सीधे हजारों सत्यापित किसानों को बेचें।" },
  "auth_secOwnerContact": { en: "1. Owner & Contact Information", mr: "१. मालक व संपर्क माहिती", hi: "1. मालिक और संपर्क जानकारी" },
  "auth_ownerFullName": { en: "Owner Full Name", mr: "मालकाचे पूर्ण नाव", hi: "मालिक का पूरा नाम" },
  "auth_businessMobile": { en: "Business Mobile Number", mr: "व्यावसायिक मोबाईल नंबर", hi: "व्यावसायिक मोबाइल नंबर" },
  "auth_businessEmail": { en: "Business Email", mr: "व्यावसायिक ईमेल पत्ता", hi: "व्यावसायिक ईमेल पता" },
  "auth_secShopDetails": { en: "3. Shop & Business Details", mr: "३. दुकान व व्यवसाय तपशील", hi: "3. दुकान और व्यवसाय विवरण" },
  "auth_shopLegalName": { en: "Shop Legal Name", mr: "दुकानाचे अधिकृत नाव", hi: "दुकान का कानूनी नाम" },
  "auth_agriLicenseGstin": { en: "Agri License / GSTIN", mr: "कृषी परवाना / GSTIN", hi: "कृषि लाइसेंस / GSTIN" },
  "auth_productCategoriesLabel": { en: "Product Categories Sold", mr: "विक्री केली जाणारी उत्पादने", hi: "बेची जाने वाली उत्पाद श्रेणियां" },
  "auth_catSeeds": { en: "Seeds & Seedlings", mr: "बियाणे व रोपे", hi: "बीज और पौधे" },
  "auth_catFertilizers": { en: "Fertilizers & Nutrients", mr: "खते व सूक्ष्म अन्नद्रव्ये", hi: "खाद और पोषक तत्व" },
  "auth_catProtection": { en: "Crop Protection", mr: "कीटकनाशके व पीक संरक्षण", hi: "कीटनाशक और फसल सुरक्षा" },
  "auth_catIrrigation": { en: "Irrigation & Drip", mr: "सिंचन व ठिबक", hi: "सिंचाई और ड्रिप" },
  "auth_catTools": { en: "Agri Tools & Equipment", mr: "कृषी अवजारे व उपकरणे", hi: "कृषि उपकरण और औज़ार" },
  "auth_catFeed": { en: "Feed & Bio-Inputs", mr: "पशुखाद्य व जैविक निविष्ठा", hi: "पशु आहार और जैव-इनपुट" },
  "auth_secShopLocation": { en: "4. Shop Location & Address", mr: "४. दुकानाचा पत्ता", hi: "4. दुकान का स्थान और पता" },
  "auth_villageOrCity": { en: "Village or City", mr: "गाव किंवा शहर", hi: "गांव या शहर" },
  "auth_selectVillageCity": { en: "Select Village/City", mr: "गाव/शहर निवडा", hi: "गांव/शहर चुनें" },
  "auth_shopAddressLabel": { en: "Shop Full Street Address", mr: "दुकानाचा संपूर्ण पत्ता", hi: "दुकान का पूरा पता" },
  "auth_sellerVerifyReqTitle": { en: "MahaAgri / APMC Verification Requirement:", mr: "महाकृषी / APMC पडताळणी आवश्यक:", hi: "महाकृषि / APMC सत्यापन आवश्यक:" },
  "auth_sellerVerifyReqDesc": { en: "All new seller accounts require state license verification before inventory can be published to local farmers.", mr: "स्थानिक शेतकऱ्यांसाठी साठा प्रकाशित करण्यापूर्वी सर्व नवीन विक्रेत्यांच्या राज्य परवान्याची पडताळणी आवश्यक आहे.", hi: "स्थानीय किसानों के लिए स्टॉक प्रकाशित करने से पहले सभी नए विक्रेता खातों के राज्य लाइसेंस का सत्यापन आवश्यक है।" },
  "auth_sellerTermsPrefix": { en: "I agree to the", mr: "मी", hi: "मैं" },
  "auth_sellerTermsLink": { en: "Merchant Terms of Service", mr: "विक्रेता सेवा अटी", hi: "विक्रेता सेवा की शर्तों" },
  "auth_sellerTermsSuffix": { en: ", Fertilizers & Seeds Control Order compliance, and KrushiLink digital escrow guidelines.", mr: ", खत व बियाणे नियंत्रण आदेश आणि कृषी लिंक डिजिटल एस्क्रो मार्गदर्शक तत्त्वांशी सहमत आहे.", hi: ", उर्वरक व बीज नियंत्रण आदेश अनुपालन और कृषि लिंक डिजिटल एस्क्रो दिशानिर्देशों से सहमत हूं।" },
  "auth_registeringShop": { en: "Registering Agri Shop...", mr: "कृषी केंद्र नोंदणी होत आहे...", hi: "कृषि दुकान पंजीकृत हो रही है..." },
  "auth_registerShopBtn": { en: "Register Agri Shop", mr: "कृषी केंद्र नोंदणी करा", hi: "कृषि दुकान पंजीकृत करें" },
  "auth_verifyBusinessEmail": { en: "Verify Business Email", mr: "व्यावसायिक ईमेल पडताळणी", hi: "व्यावसायिक ईमेल सत्यापन" },
  "auth_errShopNameRequired": { en: "Please enter Shop or Business Name.", mr: "कृपया दुकानाचे किंवा व्यवसायाचे नाव प्रविष्ट करा.", hi: "कृपया दुकान या व्यवसाय का नाम दर्ज करें।" },
  "auth_errSellerLicenseRequired": { en: "Please enter Fertilizer, Seed, or Pesticide License / GST Number.", mr: "कृपया खत, बियाणे किंवा कीटकनाशक परवाना / GST क्रमांक प्रविष्ट करा.", hi: "कृपया खाद, बीज या कीटनाशक लाइसेंस / GST नंबर दर्ज करें।" },
  "auth_errShopAddressRequired": { en: "Please enter Shop Physical Address.", mr: "कृपया दुकानाचा प्रत्यक्ष पत्ता प्रविष्ट करा.", hi: "कृपया दुकान का पूरा पता दर्ज करें।" },
  "auth_errSellerSetupFailed": { en: "Failed to complete seller setup.", mr: "विक्रेता नोंदणी पूर्ण करण्यात अपयश आले.", hi: "विक्रेता सेटअप पूरा करने में विफल।" },
  "auth_errOwnerNameRequired": { en: "Please enter Owner's Full Name.", mr: "कृपया मालकाचे पूर्ण नाव प्रविष्ट करा.", hi: "कृपया मालिक का पूरा नाम दर्ज करें।" },
  "auth_errBusinessEmailRequired": { en: "Business Email is required. All verification OTPs are dispatched strictly to email.", mr: "व्यावसायिक ईमेल आवश्यक आहे. सर्व पडताळणी OTP केवळ ईमेलवर पाठवले जातात.", hi: "व्यावसायिक ईमेल आवश्यक है। सभी सत्यापन OTP केवल ईमेल पर भेजे जाते हैं।" },
  "auth_errSelectCategory": { en: "Please select at least one Product Category.", mr: "कृपया किमान एक उत्पादन श्रेणी निवडा.", hi: "कृपया कम से कम एक उत्पाद श्रेणी चुनें।" },
  "auth_errSelectVillageCity": { en: "Please select or enter Village or City.", mr: "कृपया गाव किंवा शहर निवडा किंवा प्रविष्ट करा.", hi: "कृपया गांव या शहर चुनें या दर्ज करें।" },
  "auth_errMerchantTerms": { en: "Please agree to Merchant Terms of Service and Fertilizer/Seeds compliance.", mr: "कृपया विक्रेता सेवा अटी आणि खत/बियाणे नियमपालनास संमती द्या.", hi: "कृपया विक्रेता सेवा की शर्तों और खाद/बीज अनुपालन से सहमत हों।" },
  "auth_errSellerRegFailed": { en: "Seller registration failed. Please check your details and try again.", mr: "विक्रेता नोंदणी अयशस्वी झाली. कृपया तपशील तपासून पुन्हा प्रयत्न करा.", hi: "विक्रेता पंजीकरण विफल रहा। कृपया अपना विवरण जांच कर पुनः प्रयास करें।" },
  "auth_nurseryRegBadge": { en: "Certified Nursery Registration", mr: "प्रमाणित रोपवाटिका नोंदणी", hi: "प्रमाणित नर्सरी पंजीकरण" },
  "auth_nurseryModeTag": { en: "MahaAgri Grafts • Nursery Owner", mr: "महाकृषी कलमे • रोपवाटिका मालक", hi: "महाकृषि कलमें • नर्सरी मालिक" },
  "auth_nurseryRegTitle": { en: "Register Certified Plant Nursery", mr: "प्रमाणित रोपवाटिका नोंदणी", hi: "प्रमाणित नर्सरी पंजीकरण" },
  "auth_nurseryRegAccent": { en: "MahaAgri Certified Grafts & Saplings", mr: "महाकृषी प्रमाणित कलमे व रोपे", hi: "महाकृषि प्रमाणित कलमें व पौधे" },
  "auth_nurseryRegDesc": { en: "List authenticated saplings, ICAR grafted fruit varieties, and polyhouse seedlings with advance booking and escrow security.", mr: "आगाऊ बुकिंग आणि एस्क्रो सुरक्षिततेसह प्रमाणित रोपे, ICAR कलमी फळझाडे आणि पॉलीहाऊस रोपे नोंदवा.", hi: "अग्रिम बुकिंग और एस्क्रो सुरक्षा के साथ प्रमाणित पौधे, ICAR कलमी फल किस्में और पॉलीहाउस पौध सूचीबद्ध करें।" },
  "auth_secNurseryOwnerDetails": { en: "1. Nursery Owner Details", mr: "१. रोपवाटिका मालकाची माहिती", hi: "1. नर्सरी मालिक का विवरण" },
  "auth_contactMobile": { en: "Contact Mobile Number", mr: "संपर्क मोबाईल नंबर", hi: "संपर्क मोबाइल नंबर" },
  "auth_registeredEmail": { en: "Registered Email", mr: "नोंदणीकृत ईमेल पत्ता", hi: "पंजीकृत ईमेल पता" },
  "auth_secNurseryDetails": { en: "3. Nursery Licensing & Specialization", mr: "३. रोपवाटिका परवाना व तपशील", hi: "3. नर्सरी लाइसेंस और विवरण" },
  "auth_nurseryLegalName": { en: "Nursery Legal Name", mr: "रोपवाटिकेचे अधिकृत नाव", hi: "नर्सरी का कानूनी नाम" },
  "auth_nurseryLicenseNo": { en: "MahaAgri / Hort License No.", mr: "महाकृषी / फलोत्पादन परवाना क्र.", hi: "महाकृषि / बागवानी लाइसेंस सं." },
  "auth_propagationArea": { en: "Propagation Area (Polyhouse / Net-shed)", mr: "रोपनिर्मिती क्षेत्र (पॉलीहाऊस / शेडनेट)", hi: "पौध तैयार करने का क्षेत्र (पॉलीहाउस / शेडनेट)" },
  "auth_secNurseryLocation": { en: "4. Nursery Location & Pickup Point", mr: "४. रोपवाटिका पत्ता व पिकअप ठिकाण", hi: "4. नर्सरी का स्थान और पिकअप बिंदु" },
  "auth_selectVillageTaluka": { en: "Select Village/Taluka", mr: "गाव/तालुका निवडा", hi: "गांव/तालुका चुनें" },
  "auth_nurseryAddressLabel": { en: "Nursery Farm Full Address (Gat No. / Highway Landmark)", mr: "रोपवाटिकेचा संपूर्ण पत्ता (गट नं. / महामार्ग खूण)", hi: "नर्सरी का पूरा पता (खसरा नं. / हाईवे पहचान)" },
  "auth_nurseryProtocolTitle": { en: "MahaAgri Mother Stock Protocol:", mr: "महाकृषी मातृवृक्ष नियमावली:", hi: "महाकृषि मदर स्टॉक प्रोटोकॉल:" },
  "auth_nurseryProtocolDesc": { en: "All nursery plant listings undergo root-health and mother orchard authentication before sapling dispatch escrow payments are released.", mr: "रोपे रवाना करण्यापूर्वी आणि एस्क्रो देयक सोडण्यापूर्वी सर्व रोपांची मूळ आरोग्य व मातृवृक्ष बाग पडताळणी केली जाते.", hi: "पौधे भेजने से पहले और एस्क्रो भुगतान जारी करने से पहले सभी पौधों की जड़ स्वास्थ्य और मदर ऑर्चर्ड की पुष्टि की जाती है।" },
  "auth_nurseryTermsPrefix": { en: "I certify true mother stock orchard pedigree and agree to the", mr: "मी अस्सल मातृवृक्ष बागेची हमी देतो आणि", hi: "मैं प्रामाणिक मदर स्टॉक ऑर्चर्ड की पुष्टि करता हूं और" },
  "auth_nurseryTermsLink": { en: "KrushiLink Nursery Escrow Protocol", mr: "कृषी लिंक रोपवाटिका एस्क्रो नियमावली", hi: "कृषि लिंक नर्सरी एस्क्रो प्रोटोकॉल" },
  "auth_nurseryTermsSuffix": { en: " and Phytosanitary regulations.", mr: " तसेच वनस्पती आरोग्य नियमांशी सहमत आहे.", hi: " और फाइटोसैनिटरी नियमों से सहमत हूं।" },
  "auth_registeringNursery": { en: "Registering Certified Nursery...", mr: "प्रमाणित रोपवाटिका नोंदणी होत आहे...", hi: "प्रमाणित नर्सरी पंजीकृत हो रही है..." },
  "auth_registerNurseryBtn": { en: "Register Certified Nursery", mr: "प्रमाणित रोपवाटिका नोंदणी करा", hi: "प्रमाणित नर्सरी पंजीकृत करें" },
  "auth_verifyNurseryEmail": { en: "Verify Nursery Email", mr: "रोपवाटिका ईमेल पडताळणी", hi: "नर्सरी ईमेल सत्यापन" },
  "auth_errNurseryNameRequired": { en: "Please enter Nursery Legal Name.", mr: "कृपया रोपवाटिकेचे अधिकृत नाव प्रविष्ट करा.", hi: "कृपया नर्सरी का कानूनी नाम दर्ज करें।" },
  "auth_errNurseryLicenseRequired": { en: "Please enter MahaAgri Nursery License or Horticulture Registration Number.", mr: "कृपया महाकृषी रोपवाटिका परवाना किंवा फलोत्पादन नोंदणी क्रमांक प्रविष्ट करा.", hi: "कृपया महाकृषि नर्सरी लाइसेंस या बागवानी पंजीकरण संख्या दर्ज करें।" },
  "auth_errNurseryAddressRequired": { en: "Please enter Nursery Physical Address.", mr: "कृपया रोपवाटिकेचा प्रत्यक्ष पत्ता प्रविष्ट करा.", hi: "कृपया नर्सरी का पूरा पता दर्ज करें।" },
  "auth_errNurserySetupFailed": { en: "Failed to complete nursery setup.", mr: "रोपवाटिका नोंदणी पूर्ण करण्यात अपयश आले.", hi: "नर्सरी सेटअप पूरा करने में विफल।" },
  "auth_errNurseryOwnerNameRequired": { en: "Please enter Nursery Owner's Full Name.", mr: "कृपया रोपवाटिका मालकाचे पूर्ण नाव प्रविष्ट करा.", hi: "कृपया नर्सरी मालिक का पूरा नाम दर्ज करें।" },
  "auth_errNurseryTerms": { en: "Please agree to the MahaAgri Mother Stock Certification & Escrow Protocol.", mr: "कृपया महाकृषी मातृवृक्ष प्रमाणन व एस्क्रो नियमावलीस संमती द्या.", hi: "कृपया महाकृषि मदर स्टॉक प्रमाणन और एस्क्रो प्रोटोकॉल से सहमत हों।" },
  "auth_errNurseryRegFailed": { en: "Nursery registration failed. Please check your details and try again.", mr: "रोपवाटिका नोंदणी अयशस्वी झाली. कृपया तपशील तपासून पुन्हा प्रयत्न करा.", hi: "नर्सरी पंजीकरण विफल रहा। कृपया अपना विवरण जांच कर पुनः प्रयास करें।" },

  // =========================================================
  // 13. Public Landing & Farmer Core Views (fc_*)
  // =========================================================
  "fc_member": { en: "Member", mr: "सदस्य", hi: "सदस्य" },
  "fc_registeredInputDealer": { en: "Registered Input Dealer", mr: "नोंदणीकृत कृषी निविष्ठा विक्रेता", hi: "पंजीकृत कृषि इनपुट विक्रेता" },
  "fc_verifiedFarmer": { en: "Verified Farmer", mr: "प्रमाणित शेतकरी", hi: "सत्यापित किसान" },
  "fc_browseProductsCatalog": { en: "Browse Products Catalog", mr: "उत्पादने व बियाणे कॅटलॉग पहा", hi: "उत्पाद और बीज कैटलॉग देखें" },
  "fc_heroImageAlt": { en: "Farmer in lush agricultural fields with wheat crop", mr: "हिरव्यागार गव्हाच्या शेतात उभा शेतकरी", hi: "हरे-भरे गेहूं के खेत में खड़ा किसान" },
  "fc_aboutKrushiLink": { en: "About KrushiLink", mr: "कृषी लिंक बद्दल", hi: "कृषि लिंक के बारे में" },
  "fc_aboutHeading": { en: "Direct Agrarian Commerce & Verified Input Marketplace", mr: "विश्वासार्ह कृषी निविष्ठा आणि थेट शेतकरी बाजारपेठ", hi: "विश्वसनीय कृषि इनपुट और प्रत्यक्ष किसान बाज़ार" },
  "fc_quickFilters": { en: "Quick Filters:", mr: "जलद फिल्टर:", hi: "त्वरित फ़िल्टर:" },
  "fc_chipSeeds": { en: "Seeds", mr: "बियाणे", hi: "बीज" },
  "fc_chipFertilizers": { en: "Fertilizers", mr: "खते", hi: "खाद" },
  "fc_browseByCategory": { en: "Browse by Category", mr: "वर्गवारीनुसार एक्सप्लोर करा", hi: "श्रेणी के अनुसार देखें" },
  "fc_browseByCategorySubtitle": { en: "Select verified providers based on your agricultural requirements.", mr: "आपल्या शेतीच्या गरजेनुसार अधिकृत केंद्र व पुरवठादार निवडा.", hi: "अपनी खेती की आवश्यकता के अनुसार अधिकृत केंद्र और आपूर्तिकर्ता चुनें।" },
  "fc_centersLabel": { en: "Centers", mr: "केंद्रे", hi: "केंद्र" },
  "fc_seedsAndCultivars": { en: "Seeds & Cultivars", mr: "बियाणे व वाण", hi: "बीज और किस्में" },
  "fc_browseSeedSuppliers": { en: "Browse Seed Suppliers", mr: "प्रमाणित बियाणे पहा", hi: "प्रमाणित बीज देखें" },
  "fc_registeredShopsCount": { en: "Shops", mr: "नोंदणीकृत दुकाने", hi: "पंजीकृत दुकानें" },
  "fc_fertilizersAndNutrients": { en: "Fertilizers & Nutrients", mr: "खते व सूक्ष्म अन्नद्रव्ये", hi: "खाद और पोषक तत्व" },
  "fc_fertilizerBannerDesc": { en: "Looking for fertilizers & crop nutrition? Browse registered fertilizer distributors & IFFCO Nano inputs directly in our verified shop catalog.", mr: "खते व सूक्ष्म अन्नद्रव्ये हवी आहेत? अधिकृत खत पुरवठादार आणि IFFCO नॅनो निविष्ठा आमच्या प्रमाणित कृषी केंद्र निर्देशिकेत उपलब्ध आहेत.", hi: "खाद और फसल पोषक तत्व चाहिए? अधिकृत खाद वितरक और IFFCO नैनो इनपुट हमारे सत्यापित कृषि केंद्र कैटलॉग में उपलब्ध हैं।" },
  "fc_browseFertilizerSuppliers": { en: "Browse Fertilizer Suppliers", mr: "खत पुरवठादार पहा", hi: "खाद आपूर्तिकर्ता देखें" },
  "fc_loadingCatalogProducts": { en: "Loading certified catalog products...", mr: "प्रमाणित उत्पादने लोड होत आहेत...", hi: "प्रमाणित उत्पाद लोड हो रहे हैं..." },
  "fc_availableLabel": { en: "Available", mr: "उपलब्ध", hi: "उपलब्ध" },
  "fc_minShort": { en: "Min", mr: "किमान", hi: "न्यूनतम" },
  "fc_unitDefault": { en: "unit", mr: "नग", hi: "इकाई" },
  "fc_unitPlant": { en: "plant", mr: "रोप", hi: "पौधा" },
  "fc_unitPacket": { en: "packet", mr: "पाकीट", hi: "पैकेट" },
  "fc_unitBag": { en: "bag", mr: "गोणी", hi: "बोरी" },
  "fc_unitBottle": { en: "bottle", mr: "बाटली", hi: "बोतल" },
  "fc_unitTray": { en: "tray", mr: "ट्रे", hi: "ट्रे" },
  "fc_unitKg": { en: "kg", mr: "किलो", hi: "किलो" },
  "fc_unitGram": { en: "g", mr: "ग्रॅम", hi: "ग्राम" },
  "fc_unitLiter": { en: "liter", mr: "लिटर", hi: "लीटर" },
  "fc_loadingVerifiedNurseries": { en: "Loading verified nurseries...", mr: "प्रमाणित रोपवाटिका लोड होत आहेत...", hi: "सत्यापित नर्सरी लोड हो रही हैं..." },
  "fc_noNurseriesMatch": { en: "No nurseries found matching your search.", mr: "आपल्या शोधाशी जुळणाऱ्या कोणत्याही रोपवाटिका आढळल्या नाहीत.", hi: "आपकी खोज से मेल खाने वाली कोई नर्सरी नहीं मिली।" },
  "fc_verifiedCenter": { en: "Verified Center", mr: "प्रमाणित केंद्र", hi: "सत्यापित केंद्र" },
  "fc_registeredCenter": { en: "Registered Center", mr: "नोंदणीकृत केंद्र", hi: "पंजीकृत केंद्र" },
  "fc_availableSeedlingsCount": { en: "{count} available seedlings", mr: "{count} रोपे उपलब्ध", hi: "{count} पौधे उपलब्ध" },
  "fc_fromPricePerSeedling": { en: "From ₹{price} / seedling", mr: "₹{price} पासून / रोप", hi: "₹{price} से / पौधा" },
  "fc_viewInventory": { en: "View Inventory", mr: "साठा पहा", hi: "स्टॉक देखें" },
  "fc_loadingAgriShops": { en: "Loading registered agricultural shops...", mr: "नोंदणीकृत कृषी दुकाने लोड होत आहेत...", hi: "पंजीकृत कृषि दुकानें लोड हो रही हैं..." },
  "fc_noShopsMatch": { en: "No agricultural shops found matching your search.", mr: "आपल्या शोधाशी जुळणारी कोणतीही कृषी दुकाने आढळली नाहीत.", hi: "आपकी खोज से मेल खाने वाली कोई कृषि दुकान नहीं मिली।" },
  "fc_verifiedDealer": { en: "Verified Dealer", mr: "अधिकृत विक्रेता", hi: "सत्यापित विक्रेता" },
  "fc_agriShopBadge": { en: "Agri Shop", mr: "कृषी दुकान", hi: "कृषि दुकान" },
  "fc_licShort": { en: "Lic", mr: "परवाना", hi: "लाइसेंस" },
  "fc_categoriesLabel": { en: "Categories", mr: "विभाग", hi: "श्रेणियां" },
  "fc_defaultShopCategories": { en: "Seeds, Fertilizers & Crop Protection", mr: "बियाणे, खते व पीक संरक्षण", hi: "बीज, खाद और फसल सुरक्षा" },
  "fc_shopStockSummary": { en: "{count} product(s) in catalog • {stock} units in stock", mr: "कॅटलॉगमध्ये {count} उत्पादने • {stock} नग साठा उपलब्ध", hi: "कैटलॉग में {count} उत्पाद • {stock} इकाइयां स्टॉक में" },
  "fc_browseStock": { en: "Browse Stock", mr: "साठा पहा", hi: "स्टॉक देखें" },
  "fc_roleRestrictionTitle": { en: "Role Authorization Notice: Farmer Account", mr: "भूमिका अधिकृतता सूचना: शेतकरी खाते", hi: "भूमिका प्राधिकरण सूचना: किसान खाता" },
  "fc_roleRestrictionDesc": { en: "You are currently signed in with a Farmer account ({name}). Inventory management is reserved exclusively for registered Nursery Owners and Agricultural Retailers / Input Sellers.", mr: "आपण सध्या शेतकरी ({name}) म्हणून लॉगिन आहात. साठा व्यवस्थापन केवळ शासकीय नोंदणीकृत रोपवाटिका चालक आणि कृषी केंद्र विक्रेत्यांसाठी राखीव आहे.", hi: "आप वर्तमान में किसान ({name}) के रूप में लॉगिन हैं। इन्वेंट्री प्रबंधन केवल पंजीकृत नर्सरी मालिकों और कृषि केंद्र विक्रेताओं के लिए आरक्षित है।" },
  "fc_supportedWebRoles": { en: "Supported Web Roles:", mr: "समर्थित वेब भूमिका:", hi: "समर्थित वेब भूमिकाएं:" },
  "fc_roleAgriRetailerFull": { en: "Agri Retailer / Input Seller", mr: "कृषी विक्रेता / निविष्ठा विक्रेता", hi: "कृषि विक्रेता / इनपुट विक्रेता" },
  "fc_roleDescFarmerShort": { en: "Browse verified nurseries, order saplings & fertilizers, escrow protected delivery.", mr: "प्रमाणित रोपवाटिका शोधा, रोपे व खते मागवा आणि एस्क्रो सुरक्षित वितरण मिळवा.", hi: "सत्यापित नर्सरी देखें, पौधे व खाद ऑर्डर करें और एस्क्रो सुरक्षित डिलीवरी पाएं।" },
  "fc_roleDescSellerShort": { en: "Manage inventory, seeds, fertilizers, pricing & orders.", mr: "साठा, बियाणे, खते, दर आणि ऑर्डर्स व्यवस्थापित करा.", hi: "इन्वेंट्री, बीज, खाद, कीमतें और ऑर्डर प्रबंधित करें।" },
  "fc_roleDescNurseryShort": { en: "Manage sapling batches, ICAR root-hardened stock & mother orchard listings.", mr: "रोपांच्या बॅच, ICAR प्रमाणित साठा आणि मूळ बागेच्या नोंदी व्यवस्थापित करा.", hi: "पौधों के बैच, ICAR प्रमाणित स्टॉक और मदर ऑर्चर्ड सूची प्रबंधित करें।" },
  "fc_switchToSellerAccount": { en: "Switch to Seller / Nursery Account", mr: "विक्रेता किंवा रोपवाटिका खात्यात स्विच करा", hi: "विक्रेता या नर्सरी खाते में बदलें" },
  "fc_returnToFarmerHome": { en: "Return to Farmer Home", mr: "शेतकरी मुख्यपृष्ठावर जा", hi: "किसान होम पर जाएं" },
  "fc_protectedInventoryTitle": { en: "Protected Inventory Management Portal", mr: "सुरक्षित साठा व्यवस्थापन पोर्टल", hi: "संरक्षित इन्वेंट्री प्रबंधन पोर्टल" },
  "fc_protectedInventoryDesc": { en: "Access to manage crop listings, live stock quantities, seedling prices, and dispatch fulfillment is restricted to authorized Nursery Owners and Agricultural Retailers / Input Sellers.", mr: "रोपवाटिका चालक आणि कृषी केंद्र विक्रेत्यांना उत्पादने, दर, उपलब्ध साठा आणि वितरण व्यवस्थापित करण्यासाठी अधिकृत लॉगिन आवश्यक आहे.", hi: "फसल सूची, लाइव स्टॉक मात्रा, पौधों के दाम और डिस्पैच प्रबंधन केवल अधिकृत नर्सरी मालिकों और कृषि केंद्र विक्रेताओं के लिए उपलब्ध है।" },
  "fc_roleGateNurseryDesc": { en: "Manage grafted saplings, varieties, root grade and stock.", mr: "कलमे, वाण, मूळ आरोग्य दर्जा आणि साठा व्यवस्थापित करा.", hi: "कलमी पौधे, किस्में, जड़ गुणवत्ता और स्टॉक प्रबंधित करें।" },
  "fc_roleGateSellerDesc": { en: "Manage seeds, fertilizers, pesticides, tools and pricing.", mr: "बियाणे, खते, कीटकनाशके, अवजारे आणि दर व्यवस्थापित करा.", hi: "बीज, खाद, कीटनाशक, उपकरण और कीमतें प्रबंधित करें।" },
  "fc_roleGateFarmerDesc": { en: "Explore public catalogs and place escrow orders (no seller access).", mr: "सार्वजनिक कॅटलॉग पहा आणि एस्क्रो ऑर्डर्स नोंदवा (विक्रेता प्रवेश नाही).", hi: "सार्वजनिक कैटलॉग देखें और एस्क्रो ऑर्डर दें (विक्रेता प्रवेश नहीं)।" },
  "fc_signInAsSeller": { en: "Sign In as Seller / Nursery", mr: "विक्रेता किंवा रोपवाटिका म्हणून साइन इन करा", hi: "विक्रेता या नर्सरी के रूप में साइन इन करें" },
  "fc_registerNewBusiness": { en: "Register New Business", mr: "नवीन व्यवसाय नोंदणी करा", hi: "नया व्यवसाय पंजीकृत करें" },
  "fc_catAllProducts": { en: "All Products", mr: "सर्व उत्पादने", hi: "सभी उत्पाद" },
  "fc_farmerHeroBadge": { en: "ICAR & MahaAgri Certified Agrarian Network", mr: "ICAR व महाकृषी प्रमाणित कृषी नेटवर्क", hi: "ICAR और महाकृषि प्रमाणित कृषि नेटवर्क" },
  "fc_escrowSecurityBadge": { en: "100% Escrow Protected", mr: "१००% एस्क्रो सुरक्षा", hi: "100% एस्क्रो सुरक्षा" },
  "fc_farmerHeroTitle": { en: "Direct Certified Nurseries & Escrow-Protected Marketplace for Farmers", mr: "शेतकऱ्यांसाठी थेट प्रमाणित रोपवाटिका व एस्क्रो सुरक्षित बाजारपेठ", hi: "किसानों के लिए सीधी प्रमाणित नर्सरी और एस्क्रो सुरक्षित बाज़ार" },
  "fc_farmerHeroSubtitle": { en: "Order virus-free certified saplings, hybrid vegetable seedlings, seeds, and nano fertilizers directly from audited government-certified centers with 100% advance deposit escrow protection.", mr: "शासकीय प्रमाणित केंद्रांकडून रोगमुक्त कलमे, संकरित भाजीपाला रोपे, प्रमाणित बियाणे आणि नॅनो खते थेट १००% एस्क्रो अग्रिम ठेव संरक्षणासह मागवा.", hi: "सरकारी प्रमाणित केंद्रों से रोगमुक्त पौधे, संकरित सब्ज़ी पौध, प्रमाणित बीज और नैनो खाद सीधे 100% एस्क्रो अग्रिम भुगतान सुरक्षा के साथ ऑर्डर करें।" },
  "fc_smartNurseryMatch": { en: "Smart Nursery Match", mr: "स्मार्ट रोपवाटिका जुळणी", hi: "स्मार्ट नर्सरी मिलान" },
  "fc_smartMatchDesc": { en: "Custom stock & budget matching", mr: "साठा व अंदाजपत्रकानुसार अचूक जुळणी", hi: "स्टॉक और बजट के अनुसार सटीक मिलान" },
  "fc_exploreCatalogSaplings": { en: "Explore Catalog & Saplings", mr: "उत्पादने व रोपे पहा", hi: "कैटलॉग और पौधे देखें" },
  "fc_interactiveOsmDesc": { en: "Interactive OpenStreetMap", mr: "परस्परसंवादी OpenStreetMap नकाशा", hi: "इंटरैक्टिव OpenStreetMap नक्शा" },
  "fc_compareVarietiesDesc": { en: "Yield, price & blight resistance", mr: "उत्पादन, दर व रोगप्रतिकारकता", hi: "उपज, कीमत और रोग प्रतिरोधकता" },
  "fc_myOrdersTracking": { en: "My Orders & Tracking", mr: "माझे ऑर्डर्स व ट्रॅकिंग", hi: "मेरे ऑर्डर और ट्रैकिंग" },
  "fc_liveColdChainGps": { en: "Live Cold-Chain GPS Tracking", mr: "थेट कोल्ड-चेन GPS ट्रॅकिंग", hi: "लाइव कोल्ड-चेन GPS ट्रैकिंग" },
  "fc_verifiedNurseriesInDistrict": { en: "Verified Nurseries & Input Centers in {district}", mr: "{district} जिल्ह्यातील प्रमाणित रोपवाटिका व कृषी केंद्रे", hi: "{district} जिले में सत्यापित नर्सरी और कृषि केंद्र" },
  "fc_verifiedNurseriesSubtitle": { en: "Government audited centers with ICAR certified mother trees and official seed license", mr: "ICAR प्रमाणित मूळ झाडे आणि अधिकृत बियाणे परवाना असलेली शासकीय तपासणीकृत केंद्रे", hi: "ICAR प्रमाणित मातृ वृक्ष और आधिकारिक बीज लाइसेंस वाले सरकारी जांचकृत केंद्र" },
  "fc_viewMapAllCenters": { en: "View Map & All Centers", mr: "नकाशा व सर्व केंद्रे पहा", hi: "नक्शा और सभी केंद्र देखें" },
  "fc_apmcVerifiedDealer": { en: "MahaAgri APMC Verified Dealer", mr: "महाकृषी APMC प्रमाणित विक्रेता", hi: "महाकृषि APMC सत्यापित विक्रेता" },
  "fc_certifiedSaplingsInputs": { en: "Certified Saplings & Inputs", mr: "प्रमाणित रोपे व कृषी निविष्ठा", hi: "प्रमाणित पौधे और कृषि इनपुट" },
  "fc_viewShopArrow": { en: "View Shop →", mr: "दुकान पहा →", hi: "दुकान देखें →" },
  "fc_trendingSaplingsTitle": { en: "Trending Certified Saplings & Agronomic Inputs", mr: "लोकप्रिय प्रमाणित रोपे व कृषी निविष्ठा", hi: "लोकप्रिय प्रमाणित पौधे और कृषि इनपुट" },
  "fc_trendingSaplingsSubtitle": { en: "Hardened tap roots, high-germination hybrid seeds & DBT-subsidized fertilizers", mr: "सशक्त मुळे असलेली रोपे, उच्च उगवणक्षम संकरित बियाणे आणि DBT अनुदानित खते", hi: "मज़बूत जड़ों वाले पौधे, उच्च अंकुरण संकरित बीज और DBT अनुदानित खाद" },
  "fc_fullCatalogCount": { en: "Full Catalog ({count} items)", mr: "संपूर्ण कॅटलॉग ({count} उत्पादने)", hi: "पूरा कैटलॉग ({count} उत्पाद)" },
  "fc_gradeACertified": { en: "Grade A+ Certified", mr: "ग्रेड A+ प्रमाणित", hi: "ग्रेड A+ प्रमाणित" },
  "fc_kisanCertifiedCenterFallback": { en: "Kisan Certified Agro Center", mr: "किसान प्रमाणित कृषी केंद्र", hi: "किसान प्रमाणित कृषि केंद्र" },
  "fc_varietyLabel": { en: "Variety", mr: "वाण", hi: "किस्म" },
  "fc_certifiedVarietyFallback": { en: "Certified Variety", mr: "प्रमाणित वाण", hi: "प्रमाणित किस्म" },
  "fc_escrowGuaranteeTitle": { en: "100% Kisan Escrow Deposit Guarantee", mr: "१००% शासकीय एस्क्रो हमी", hi: "100% किसान एस्क्रो जमा गारंटी" },
  "fc_escrowGuaranteeDesc": { en: "Pay only 20% advance to lock your batch. Your funds are held securely in bank escrow and only released to the nursery after you inspect root vigor upon physical farm delivery.", mr: "तुमची बॅच आरक्षित करण्यासाठी फक्त २०% अग्रिम रक्कम भरा. तुमची रक्कम बँक एस्क्रोमध्ये सुरक्षित ठेवली जाते आणि प्रत्यक्ष शेतात रोपांची तपासणी केल्यानंतरच रोपवाटिकेला दिली जाते.", hi: "अपना बैच सुरक्षित करने के लिए केवल 20% अग्रिम भुगतान करें। आपकी राशि बैंक एस्क्रो में सुरक्षित रहती है और खेत पर डिलीवरी के समय जड़ों की जांच के बाद ही नर्सरी को जारी की जाती है।" },
  "fc_pillarMotherStockDesc": { en: "100% disease-free true-to-type mother plants.", mr: "१००% रोगमुक्त आणि अस्सल मूळ रोपे.", hi: "100% रोगमुक्त और शुद्ध मातृ पौधे।" },
  "fc_pillarReplacementTitle": { en: "Free Replacement:", mr: "मोफत बदली हमी:", hi: "मुफ़्त प्रतिस्थापन:" },
  "fc_pillarReplacementDesc": { en: "15-day plant mortality replacement guarantee.", mr: "रोपे दगावल्यास १५ दिवसांची मोफत बदली हमी.", hi: "पौधा सूखने पर 15 दिनों की मुफ़्त प्रतिस्थापन गारंटी।" },
  "fc_pillarColdChainTitle": { en: "Cold-Chain Courier:", mr: "कोल्ड-चेन वाहतूक:", hi: "कोल्ड-चेन डिलीवरी:" },
  "fc_pillarColdChainDesc": { en: "Temperature monitored transit to farm.", mr: "तापमान नियंत्रित वाहनातून थेट शेतात वितरण.", hi: "तापमान नियंत्रित वाहन से सीधे खेत तक परिवहन।" },
  "fc_catalogHeading": { en: "KrushiLink Agrarian Catalog", mr: "कृषी लिंक उत्पादने व रोपे कॅटलॉग", hi: "कृषि लिंक उत्पाद और पौध कैटलॉग" },
  "fc_catalogSubtitle": { en: "Certified fruit saplings, hybrid vegetable seedlings, certified seeds and nano fertilizers", mr: "प्रमाणित फळबागा कलमे, संकरित भाजीपाला रोपे, प्रमाणित बियाणे आणि नॅनो खते", hi: "प्रमाणित फलदार पौधे, संकरित सब्ज़ी पौध, प्रमाणित बीज और नैनो खाद" },
  "fc_clearAllFiltersCount": { en: "Clear All Filters ({count})", mr: "सर्व फिल्टर काढा ({count})", hi: "सभी फ़िल्टर हटाएं ({count})" },
  "fc_clearAllFilters": { en: "Clear All Filters", mr: "सर्व फिल्टर काढा", hi: "सभी फ़िल्टर हटाएं" },
  "fc_catalogSearchPlaceholder": { en: "Search crop, variety, nursery...", mr: "पीक, वाण, रोपवाटिका शोधा...", hi: "फसल, किस्म, नर्सरी खोजें..." },
  "fc_allVarieties": { en: "All Varieties", mr: "सर्व वाण", hi: "सभी किस्में" },
  "fc_allPrices": { en: "All Prices", mr: "सर्व दर", hi: "सभी कीमतें" },
  "fc_priceUnder10": { en: "Under ₹10", mr: "₹१० पेक्षा कमी", hi: "₹10 से कम" },
  "fc_price10To50": { en: "₹10 – ₹50", mr: "₹१० ते ₹५०", hi: "₹10 से ₹50" },
  "fc_price50To150": { en: "₹50 – ₹150", mr: "₹५० ते ₹१५०", hi: "₹50 से ₹150" },
  "fc_priceAbove150": { en: "Above ₹150", mr: "₹१५० पेक्षा जास्त", hi: "₹150 से अधिक" },
  "fc_sortFeatured": { en: "Sort: Featured", mr: "क्रमवारी: वैशिष्ट्यपूर्ण", hi: "क्रम: प्रमुख" },
  "fc_sortPriceAsc": { en: "Price: Low to High", mr: "किंमत: कमी ते जास्त", hi: "कीमत: कम से अधिक" },
  "fc_sortPriceDesc": { en: "Price: High to Low", mr: "किंमत: जास्त ते कमी", hi: "कीमत: अधिक से कम" },
  "fc_sortStockDesc": { en: "Highest Stock", mr: "सर्वात जास्त साठा", hi: "सर्वाधिक स्टॉक" },
  "fc_sortRatingDesc": { en: "Nursery Rating", mr: "रोपवाटिका रेटिंग", hi: "नर्सरी रेटिंग" },
  "fc_inStockOnly": { en: "In Stock Only", mr: "फक्त उपलब्ध साठा", hi: "केवल स्टॉक में उपलब्ध" },
  "fc_showingAuthenticatedProducts": { en: "Showing {count} authenticated products", mr: "{count} प्रमाणित उत्पादने दाखवत आहे", hi: "{count} प्रमाणित उत्पाद दिखाए जा रहे हैं" },
  "fc_inDistrictFilter": { en: "in {district}", mr: "{district} जिल्ह्यात", hi: "{district} जिले में" },
  "fc_underCategoryFilter": { en: "under {category}", mr: "{category} विभागात", hi: "{category} श्रेणी में" },
  "fc_varietyFilterLabel": { en: "variety: {variety}", mr: "वाण: {variety}", hi: "किस्म: {variety}" },
  "fc_loadingCertifiedCatalog": { en: "Loading certified catalog...", mr: "प्रमाणित कॅटलॉग लोड होत आहे...", hi: "प्रमाणित कैटलॉग लोड हो रहा है..." },
  "fc_noProductsMatch": { en: "No products match your criteria", mr: "आपल्या निकषांशी जुळणारी उत्पादने आढळली नाहीत", hi: "आपके मानदंडों से मेल खाने वाले कोई उत्पाद नहीं मिले" },
  "fc_tryAdjustingFilters": { en: "Try switching category, price range, or district filter.", mr: "कृपया वर्ग, दर श्रेणी किंवा जिल्हा फिल्टर बदलून पुन्हा प्रयत्न करा.", hi: "कृपया श्रेणी, कीमत सीमा या जिला फ़िल्टर बदलकर पुनः प्रयास करें।" },
  "fc_certifiedShort": { en: "Certified", mr: "प्रमाणित", hi: "प्रमाणित" },
  "fc_storePickupOnly": { en: "Store Pickup Only", mr: "फक्त दुकानातून पिकअप", hi: "केवल दुकान से पिकअप" },
  "fc_homeDeliveryOnly": { en: "Home Delivery Only", mr: "फक्त घरपोच वितरण", hi: "केवल होम डिलीवरी" },
  "fc_pickupAndDelivery": { en: "Pickup & Delivery", mr: "पिकअप व वितरण", hi: "पिकअप और डिलीवरी" },
  "fc_freeDelivery": { en: "Free Delivery", mr: "मोफत वितरण", hi: "मुफ़्त डिलीवरी" },
  "fc_cashAccepted": { en: "Cash Accepted", mr: "रोख रक्कम स्वीकार्य", hi: "नकद स्वीकार्य" },
  "fc_myFarmPlot": { en: "My Farm Plot", mr: "माझा शेत गट", hi: "मेरा खेत प्लॉट" },
  "fc_profileUpdatedSuccess": { en: "Profile updated successfully!", mr: "प्रोफाईल यशस्वीरित्या अद्ययावत झाले!", hi: "प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई!" },
  "fc_profileUpdateError": { en: "Profile update error: {error}", mr: "प्रोफाईल अद्ययावत करताना त्रुटी: {error}", hi: "प्रोफ़ाइल अपडेट करने में त्रुटि: {error}" },
  "fc_locationSavedSuccess": { en: "Farm delivery location saved!", mr: "शेताचा वितरण पत्ता जतन झाला!", hi: "खेत का डिलीवरी पता सहेजा गया!" },
  "fc_locationSaveError": { en: "Failed to save location: {error}", mr: "पत्ता जतन करता आला नाही: {error}", hi: "स्थान सहेजने में विफल: {error}" },
  "fc_confirmRemoveLocation": { en: "Remove this saved farm location?", mr: "हा जतन केलेला शेताचा पत्ता काढायचा का?", hi: "क्या इस सहेजे गए खेत के पते को हटाना है?" },
  "fc_aadhaarDbtVerified": { en: "Aadhaar & DBT Verified", mr: "आधार व DBT प्रमाणित", hi: "आधार और DBT सत्यापित" },
  "fc_roleLabel": { en: "Role", mr: "भूमिका", hi: "भूमिका" },
  "fc_talukaShort": { en: "Taluka", mr: "तालुका", hi: "तालुका" },
  "fc_editProfile": { en: "Edit Profile", mr: "प्रोफाईल संपादित करा", hi: "प्रोफ़ाइल संपादित करें" },
  "fc_totalLandHolding": { en: "TOTAL LAND HOLDING", mr: "एकूण शेतजमीन", hi: "कुल कृषि भूमि" },
  "fc_acresUnit": { en: "Acres", mr: "एकर", hi: "एकड़" },
  "fc_primaryCropsCultivated": { en: "PRIMARY CROPS CULTIVATED", mr: "घेतली जाणारी प्रमुख पिके", hi: "उगाई जाने वाली मुख्य फसलें" },
  "fc_subsidyEligibility": { en: "SUBSIDY ELIGIBILITY", mr: "अनुदान पात्रता", hi: "सब्सिडी पात्रता" },
  "fc_activeMahaDbtLinked": { en: "Active (MahaDBT Linked)", mr: "सक्रिय (MahaDBT संलग्न)", hi: "सक्रिय (MahaDBT लिंक)" },
  "fc_savedFarmLocations": { en: "Saved Farm Delivery Locations", mr: "जतन केलेले शेत वितरण पत्ते", hi: "सहेजे गए खेत डिलीवरी पते" },
  "fc_savedFarmLocationsDesc": { en: "Add precise farm delivery coordinates on OpenStreetMap so nursery transport can reach directly to your field", mr: "रोपवाटिकेची वाहतूक थेट आपल्या शेतात पोहोचण्यासाठी OpenStreetMap वर अचूक स्थान जोडा", hi: "नर्सरी का वाहन सीधे आपके खेत तक पहुंच सके इसके लिए OpenStreetMap पर सटीक स्थान जोड़ें" },
  "fc_addFarmLocationOsm": { en: "Add Farm Location via OSM", mr: "OpenStreetMap द्वारे पत्ता जोडा", hi: "OpenStreetMap से पता जोड़ें" },
  "fc_noSavedLocations": { en: "No saved farm locations yet. Click 'Add Farm Location' to pin your farm plot on OpenStreetMap.", mr: "अद्याप कोणतेही शेत पत्ते जतन केलेले नाहीत. OpenStreetMap वर पत्ता जोडण्यासाठी वरील बटणावर क्लिक करा.", hi: "अभी तक कोई खेत पता सहेजा नहीं गया है। OpenStreetMap पर अपना खेत पिन करने के लिए ऊपर क्लिक करें।" },
  "fc_defaultFarmPlotBadge": { en: "DEFAULT FARM PLOT", mr: "मुख्य शेत गट", hi: "मुख्य खेत प्लॉट" },
  "fc_farmPlotBadge": { en: "FARM PLOT", mr: "शेत गट", hi: "खेत प्लॉट" },
  "fc_notificationsAlerts": { en: "Notifications & Alerts", mr: "सूचना व अलर्ट्स", hi: "सूचनाएं और अलर्ट" },
  "fc_noNewNotifications": { en: "No new notifications.", mr: "कोणत्याही नवीन सूचना नाहीत.", hi: "कोई नई सूचना नहीं है।" },
  "fc_editFarmerProfile": { en: "Edit Farmer Profile", mr: "शेतकरी प्रोफाईल संपादित करा", hi: "किसान प्रोफ़ाइल संपादित करें" },
  "fc_totalLandHoldingInput": { en: "Total Land Holding (Acres):", mr: "एकूण शेतजमीन (एकर):", hi: "कुल कृषि भूमि (एकड़):" },
  "fc_primaryCropsLabel": { en: "Primary Crops", mr: "प्रमुख पिके", hi: "मुख्य फसलें" },
  "fc_saveProfile": { en: "Save Profile", mr: "प्रोफाईल जतन करा", hi: "प्रोफ़ाइल सहेजें" },
  "fc_signInToViewOrders": { en: "Sign In to View Your Orders", mr: "ऑर्डर्स पाहण्यासाठी साइन इन करा", hi: "अपने ऑर्डर देखने के लिए साइन इन करें" },
  "fc_signInToViewOrdersDesc": { en: "Please sign in to your account to view your bookings and tracking.", mr: "कृपया आपल्या ऑर्डर्स आणि ट्रॅकिंग पाहण्यासाठी खात्यात लॉगिन करा.", hi: "कृपया अपनी बुकिंग और ट्रैकिंग देखने के लिए खाते में लॉगिन करें।" },
  "fc_ordersEscrowSubtitle": { en: "All bookings backed by 100% Kisan Escrow Deposit Guarantee with Live Delivery Tracking", mr: "सर्व ऑर्डर्सना १००% एस्क्रो अग्रिम ठेव हमी आणि थेट वितरण ट्रॅकिंग संरक्षण", hi: "सभी बुकिंग 100% किसान एस्क्रो जमा गारंटी और लाइव डिलीवरी ट्रैकिंग द्वारा सुरक्षित" },
  "fc_refreshRealTime": { en: "Refresh Real-Time", mr: "थेट रिफ्रेश करा", hi: "रियल-टाइम रिफ्रेश करें" },
  "fc_loadingBookings": { en: "Loading your verified bookings...", mr: "तुमचे प्रमाणित ऑर्डर्स लोड होत आहेत...", hi: "आपकी सत्यापित बुकिंग लोड हो रही हैं..." },
  "fc_noActiveBookings": { en: "No active bookings found", mr: "कोणतीही सक्रिय नोंदणी आढळली नाही", hi: "कोई सक्रिय बुकिंग नहीं मिली" },
  "fc_noActiveBookingsDesc": { en: "Explore certified saplings in the catalog or try our AI Crop Recommendation.", mr: "कॅटलॉगमधून प्रमाणित रोपे पहा किंवा आमच्या AI पीक सल्लागाराचा वापर करा.", hi: "कैटलॉग में प्रमाणित पौधे देखें या हमारे AI फसल सलाहकार का उपयोग करें।" },
  "fc_orderNumberLabel": { en: "Order #{num}", mr: "ऑर्डर क्र. #{num}", hi: "ऑर्डर #{num}" },
  "fc_statusNewOrder": { en: "New Order", mr: "नवीन ऑर्डर", hi: "नया ऑर्डर" },
  "fc_escrowProtected": { en: "Escrow Protected", mr: "एस्क्रो सुरक्षित", hi: "एस्क्रो सुरक्षित" },
  "fc_saplingsUnits": { en: "saplings/units", mr: "रोपे/नग", hi: "पौधे/इकाइयां" },
  "fc_deliveryDistrict": { en: "Delivery District", mr: "वितरण जिल्हा", hi: "डिलीवरी जिला" },
  "fc_destinationLabel": { en: "Destination", mr: "पत्ता", hi: "पता" },
  "fc_advanceEscrowPaid": { en: "Advance Escrow Paid", mr: "अग्रिम एस्क्रो भरले", hi: "अग्रिम एस्क्रो भुगतान" },
  "fc_bookedOn": { en: "Booked on", mr: "नोंदणी दिनांक", hi: "बुकिंग तिथि" },
  "fc_liveTrackOsm": { en: "Live Track on OpenStreetMap", mr: "OpenStreetMap वर थेट ट्रॅक करा", hi: "OpenStreetMap पर लाइव ट्रैक करें" },
  "fc_stepOrderBooked": { en: "Order Booked", mr: "ऑर्डर नोंदवली", hi: "ऑर्डर बुक हुआ" },
  "fc_stepRootInspected": { en: "Root Inspected", mr: "मुळांची तपासणी पूर्ण", hi: "जड़ जांच पूर्ण" },
  "fc_stepRootInspection": { en: "Root Inspection", mr: "मुळांची तपासणी", hi: "जड़ जांच" },
  "fc_stepInTransit": { en: "In Cold-Chain Transit", mr: "कोल्ड-चेन मार्गावर", hi: "कोल्ड-चेन रास्ते में" },
  "fc_stepTransit": { en: "Transit", mr: "वाहतूक", hi: "परिवहन" },
  "fc_stepFarmDelivered": { en: "Farm Delivered", mr: "शेतात वितरण पूर्ण", hi: "खेत पर डिलीवरी पूर्ण" },
  "fc_stepFarmDelivery": { en: "Farm Delivery", mr: "शेतात वितरण", hi: "खेत पर डिलीवरी" },

  // =========================================================
  // 14. Farmer Features, Cart, Maps & Modals (ff_*)
  // =========================================================
  "ff_cartTitle": { en: "Farmer Cart ({count})", mr: "शेतकरी खरेदी सूची ({count})", hi: "किसान कार्ट ({count})" },
  "ff_escrowProtectedBadge": { en: "100% Kisan Escrow Protected", mr: "१००% किसान एस्क्रो सुरक्षित", hi: "100% किसान एस्क्रो सुरक्षित" },
  "ff_priceLockBanner": { en: "Gov Subsidy & Special Rate Price Locked:", mr: "शासकीय अनुदान व विशेष दर सुरक्षित:", hi: "सरकारी सब्सिडी और विशेष दर सुरक्षित:" },
  "ff_cartEmptyTitle": { en: "Your cart is empty", mr: "तुमची खरेदी सूची रिकामी आहे", hi: "आपका कार्ट खाली है" },
  "ff_cartEmptyDesc": { en: "Add certified saplings or agri-inputs from the catalog.", mr: "कॅटलॉगमधून प्रमाणित रोपे किंवा कृषी निविष्ठा जोडा.", hi: "कैटलॉग से प्रमाणित पौधे या कृषि इनपुट जोड़ें।" },
  "ff_subsidyOff": { en: "-₹{amount} Subsidy", mr: "-₹{amount} अनुदान", hi: "-₹{amount} सब्सिडी" },
  "ff_couponApplied": { en: "Coupon Applied:", mr: "कूपन लागू झाले:", hi: "कूपन लागू हुआ:" },
  "ff_couponPlaceholder": { en: "Coupon code (KISANKARIP24)", mr: "कूपन कोड (KISANKARIP24)", hi: "कूपन कोड (KISANKARIP24)" },
  "ff_invalidCoupon": { en: "Invalid coupon code. Try KISANKARIP24 or FARMER2025", mr: "अवैध कूपन कोड. KISANKARIP24 किंवा FARMER2025 वापरून पहा", hi: "अमान्य कूपन कोड। KISANKARIP24 या FARMER2025 आज़माएं" },
  "ff_productSubtotal": { en: "Product Subtotal", mr: "उत्पादनांची एकूण रक्कम", hi: "उत्पाद उप-योग" },
  "ff_directSubsidy": { en: "MahaAgri Direct Subsidy", mr: "महाकृषी थेट अनुदान", hi: "महाकृषि प्रत्यक्ष सब्सिडी" },
  "ff_couponDiscount": { en: "Coupon Discount ({code})", mr: "कूपन सवलत ({code})", hi: "कूपन छूट ({code})" },
  "ff_sellersInCart": { en: "Sellers in Cart", mr: "कार्टमधील विक्रेते", hi: "कार्ट में विक्रेता" },
  "ff_independentHubOne": { en: "1 Independent Hub", mr: "१ स्वतंत्र केंद्र", hi: "1 स्वतंत्र केंद्र" },
  "ff_independentHubMany": { en: "{count} Independent Hubs", mr: "{count} स्वतंत्र केंद्रे", hi: "{count} स्वतंत्र केंद्र" },
  "ff_estimatedTotal": { en: "Estimated Total", mr: "अंदाजे एकूण देय", hi: "अनुमानित कुल राशि" },
  "ff_youAreSaving": { en: "🎉 You are saving ₹{amount} on this order!", mr: "🎉 या ऑर्डरवर तुमची ₹{amount} बचत होत आहे!", hi: "🎉 इस ऑर्डर पर आपकी ₹{amount} की बचत हो रही है!" },
  "ff_placeOrderTotal": { en: "Place Order (₹{amount})", mr: "ऑर्डर करा (₹{amount})", hi: "ऑर्डर करें (₹{amount})" },
  "ff_signInEscrowNote": { en: "Sign In required to select delivery preferences & activate Kisan Escrow protection", mr: "वितरण पर्याय निवडण्यासाठी व किसान एस्क्रो सुरक्षा सुरू करण्यासाठी लॉगिन आवश्यक आहे", hi: "डिलीवरी विकल्प चुनने और किसान एस्क्रो सुरक्षा सक्रिय करने के लिए लॉगिन आवश्यक है" },
  "ff_authRequiredAlert": { en: "Authentication required. Please sign in to confirm order booking.", mr: "ऑर्डर बुकिंग निश्चित करण्यासाठी कृपया प्रथम लॉगिन करा.", hi: "ऑर्डर बुकिंग की पुष्टि के लिए कृपया पहले लॉगिन करें।" },
  "ff_enterAddressAlert": { en: "Please enter or pick a farm delivery address for your home delivery items.", mr: "कृपया घरपोच वितरणासाठी शेताचा पत्ता लिहा किंवा नकाशावर निवडा.", hi: "कृपया होम डिलीवरी वस्तुओं के लिए खेत का पता दर्ज करें या नक्शे पर चुनें।" },
  "ff_belowMinDeliveryAlert": { en: "One or more sellers have not reached their minimum order subtotal for Home Delivery. Please adjust order or switch to Store Pickup.", mr: "एक किंवा अधिक विक्रेत्यांसाठी घरपोच वितरणाची किमान ऑर्डर रक्कम पूर्ण झालेली नाही. कृपया ऑर्डर बदला किंवा दुकानातून पिकअप निवडा.", hi: "एक या अधिक विक्रेताओं के लिए होम डिलीवरी की न्यूनतम ऑर्डर राशि पूरी नहीं हुई है। कृपया ऑर्डर समायोजित करें या दुकान से पिकअप चुनें।" },
  "ff_cartEmptyAlert": { en: "Your cart is empty.", mr: "तुमची खरेदी सूची रिकामी आहे.", hi: "आपका कार्ट खाली है।" },
  "ff_insufficientStock": { en: "Insufficient stock for \"{name}\". Only {count} available in stock.", mr: "\"{name}\" साठी पुरेसा साठा नाही. फक्त {count} उपलब्ध आहेत.", hi: "\"{name}\" के लिए पर्याप्त स्टॉक नहीं है। केवल {count} उपलब्ध हैं।" },
  "ff_orderCreateFailed": { en: "Failed to create order on server", mr: "सर्व्हरवर ऑर्डर नोंदवता आली नाही", hi: "सर्वर पर ऑर्डर नहीं बनाया जा सका" },
  "ff_orderBookingFailed": { en: "Order booking failed. Please try again: {error}", mr: "ऑर्डर बुकिंग अयशस्वी झाले. कृपया पुन्हा प्रयत्न करा: {error}", hi: "ऑर्डर बुकिंग विफल रही। कृपया पुनः प्रयास करें: {error}" },
  "ff_escrowBookingTitle": { en: "Kisan Escrow Protected Booking", mr: "किसान एस्क्रो सुरक्षित बुकिंग", hi: "किसान एस्क्रो सुरक्षित बुकिंग" },
  "ff_escrowBookingSubtitle": { en: "Government audited nurseries & shops • Configure fulfilment and payment preferences independently per seller", mr: "शासकीय प्रमाणित रोपवाटिका व दुकाने • प्रत्येक विक्रेत्यासाठी वितरण व पेमेंट पर्याय स्वतंत्रपणे निवडा", hi: "सरकारी प्रमाणित नर्सरी और दुकानें • प्रत्येक विक्रेता के लिए डिलीवरी और भुगतान विकल्प अलग से चुनें" },
  "ff_bookingConfirmedSecured": { en: "BOOKING CONFIRMED & SECURED", mr: "बुकिंग निश्चित व सुरक्षित", hi: "बुकिंग की पुष्टि और सुरक्षित" },
  "ff_bookingRef": { en: "Booking #{ref}", mr: "बुकिंग क्र. #{ref}", hi: "बुकिंग क्र. #{ref}" },
  "ff_bookingRegisteredDesc": { en: "Your booking has been registered across {count} verified agricultural seller(s).", mr: "तुमची बुकिंग {count} प्रमाणित कृषी विक्रेत्यांकडे नोंदवली गेली आहे.", hi: "आपकी बुकिंग {count} प्रमाणित कृषि विक्रेताओं के पास दर्ज की गई है।" },
  "ff_orderRef": { en: "Order Ref:", mr: "ऑर्डर संदर्भ:", hi: "ऑर्डर संदर्भ:" },
  "ff_trackingLabel": { en: "Tracking:", mr: "ट्रॅकिंग:", hi: "ट्रैकिंग:" },
  "ff_paymentLabel": { en: "Payment:", mr: "पेमेंट:", hi: "भुगतान:" },
  "ff_advancePaid": { en: "Advance Paid:", mr: "अग्रिम रक्कम भरली:", hi: "अग्रिम भुगतान:" },
  "ff_balanceDue": { en: "Balance Due:", mr: "उर्वरित देय:", hi: "शेष देय:" },
  "ff_pickupCounter": { en: "Pickup Counter:", mr: "पिकअप काउंटर:", hi: "पिकअप काउंटर:" },
  "ff_deliveryAddressLabel": { en: "Delivery Address:", mr: "वितरण पत्ता:", hi: "डिलीवरी पता:" },
  "ff_doneGoHome": { en: "Done", mr: "पूर्ण झाले", hi: "पूर्ण" },
  "ff_fetchingSellerSettings": { en: "Fetching verified seller preferences & delivery policies...", mr: "प्रमाणित विक्रेत्यांचे वितरण व पेमेंट पर्याय लोड होत आहेत...", hi: "प्रमाणित विक्रेताओं की डिलीवरी व भुगतान नीतियां लोड हो रही हैं..." },
  "ff_sectionSellerPrefs": { en: "1. Seller Fulfilment & Payment Preferences ({count}):", mr: "१. विक्रेत्यानुसार वितरण व पेमेंट पर्याय ({count}):", hi: "1. विक्रेता अनुसार डिलीवरी और भुगतान विकल्प ({count}):" },
  "ff_sellerCountOne": { en: "1 seller", mr: "१ विक्रेता", hi: "1 विक्रेता" },
  "ff_sellerCountMany": { en: "{count} sellers", mr: "{count} विक्रेते", hi: "{count} विक्रेता" },
  "ff_productCountOne": { en: "1 product", mr: "१ उत्पादन", hi: "1 उत्पाद" },
  "ff_productCountMany": { en: "{count} products", mr: "{count} उत्पादने", hi: "{count} उत्पाद" },
  "ff_subtotalLabel": { en: "Subtotal:", mr: "उप-एकूण:", hi: "उप-योग:" },
  "ff_fulfilmentMethodLabel": { en: "Fulfilment Method:", mr: "वितरण पद्धत:", hi: "वितरण तरीका:" },
  "ff_storePickup": { en: "Store Pickup", mr: "दुकानातून पिकअप", hi: "दुकान से पिकअप" },
  "ff_freeZeroDelivery": { en: "Free (₹0 Delivery)", mr: "मोफत (₹० वितरण शुल्क)", hi: "मुफ़्त (₹0 डिलीवरी)" },
  "ff_homeDelivery": { en: "Home Delivery", mr: "घरपोच वितरण", hi: "होम डिलीवरी" },
  "ff_deliveryFeePlus": { en: "+₹{fee} fee", mr: "+₹{fee} शुल्क", hi: "+₹{fee} शुल्क" },
  "ff_freeDelivery": { en: "Free Delivery", mr: "मोफत वितरण", hi: "मुफ़्त डिलीवरी" },
  "ff_storePickupOnlyDesc": { en: "Store Pickup Only (Customer visits shop for collection)", mr: "फक्त दुकानातून पिकअप (ग्राहक दुकानातून वस्तू घेतील)", hi: "केवल दुकान से पिकअप (ग्राहक दुकान से सामान लेंगे)" },
  "ff_homeDeliveryOnlyDesc": { en: "Home Delivery Only (Direct dispatch to farm • ₹{fee})", mr: "फक्त घरपोच वितरण (थेट शेतावर पाठवले जाईल • ₹{fee})", hi: "केवल होम डिलीवरी (सीधे खेत पर डिलीवरी • ₹{fee})" },
  "ff_pickupAddressLabel": { en: "Pickup Address:", mr: "पिकअप पत्ता:", hi: "पिकअप पता:" },
  "ff_pickupHoursLabel": { en: "Hours:", mr: "वेळ:", hi: "समय:" },
  "ff_defaultPickupAddress": { en: "Shop Front Counter, APMC Market Yard", mr: "दुकानाचा मुख्य काउंटर, APMC बाजार समिती", hi: "दुकान का मुख्य काउंटर, APMC मंडी परिसर" },
  "ff_defaultPickupHours": { en: "9:00 AM - 7:00 PM (Mon-Sat)", mr: "सकाळी ९:०० - सायं ७:०० (सोम-शनि)", hi: "सुबह 9:00 - शाम 7:00 (सोम-शनि)" },
  "ff_minDeliveryWarning": { en: "Min order for Home Delivery from this seller is ₹{min}. Subtotal: ₹{subtotal}.", mr: "या विक्रेत्याकडून घरपोच वितरणासाठी किमान ऑर्डर ₹{min} आवश्यक आहे. सध्याची रक्कम: ₹{subtotal}.", hi: "इस विक्रेता से होम डिलीवरी के लिए न्यूनतम ऑर्डर ₹{min} है। वर्तमान उप-योग: ₹{subtotal}।" },
  "ff_paymentMethodLabel": { en: "Payment Method:", mr: "पेमेंट पद्धत:", hi: "भुगतान माध्यम:" },
  "ff_onlineEscrow": { en: "Online Escrow", mr: "ऑनलाइन एस्क्रो", hi: "ऑनलाइन एस्क्रो" },
  "ff_cashAtShop": { en: "Cash at Shop", mr: "दुकानात रोख", hi: "दुकान पर नकद" },
  "ff_cashOnDelivery": { en: "Cash on Delivery", mr: "वितरणावर रोख", hi: "डिलीवरी पर नकद" },
  "ff_onlineEscrowOnly": { en: "Online Escrow Only", mr: "फक्त ऑनलाइन एस्क्रो", hi: "केवल ऑनलाइन एस्क्रो" },
  "ff_cashAtShopOnly": { en: "Cash at Shop Only", mr: "फक्त दुकानात रोख", hi: "केवल दुकान पर नकद" },
  "ff_cashOnDeliveryOnly": { en: "Cash on Delivery Only", mr: "फक्त वितरणावर रोख", hi: "केवल डिलीवरी पर नकद" },
  "ff_advance20Option": { en: "20% Advance (₹{amount})", mr: "२०% अग्रिम (₹{amount})", hi: "20% अग्रिम (₹{amount})" },
  "ff_full100Option": { en: "100% Full (₹{amount})", mr: "१००% पूर्ण (₹{amount})", hi: "100% पूर्ण (₹{amount})" },
  "ff_cashPayUponCollection": { en: "💵 Pay full amount of ₹{amount} in cash upon store collection. ₹0 advance due now.", mr: "💵 दुकानातून वस्तू घेताना पूर्ण ₹{amount} रोख भरा. आत्ता ₹० अग्रिम देय.", hi: "💵 दुकान से सामान लेते समय पूरी ₹{amount} राशि नकद दें। अभी ₹0 अग्रिम देय।" },
  "ff_cashPayUponDelivery": { en: "💵 Pay full amount of ₹{amount} in cash upon farm delivery. ₹0 advance due now.", mr: "💵 शेतावर वितरण मिळाल्यावर पूर्ण ₹{amount} रोख भरा. आत्ता ₹० अग्रिम देय.", hi: "💵 खेत पर डिलीवरी मिलने पर पूरी ₹{amount} राशि नकद दें। अभी ₹0 अग्रिम देय।" },
  "ff_farmDeliveryAddressLabel": { en: "Farm Delivery Address *:", mr: "शेताचा वितरण पत्ता *:", hi: "खेत का डिलीवरी पता *:" },
  "ff_pickOnOsm": { en: "Pick on OpenStreetMap", mr: "OpenStreetMap वर निवडा", hi: "OpenStreetMap पर चुनें" },
  "ff_deliveryAddressPlaceholder": { en: "Enter Gat Number, Village, Taluka, District, Pincode", mr: "गट नंबर, गाव, तालुका, जिल्हा, पिनकोड टाका", hi: "खसरा/गट संख्या, गांव, तालुका, जिला, पिनकोड दर्ज करें" },
  "ff_contactMobileLabel": { en: "Contact Mobile:", mr: "संपर्क मोबाईल नंबर:", hi: "संपर्क मोबाइल नंबर:" },
  "ff_checkoutSummaryTitle": { en: "Checkout Summary ({count} items)", mr: "चेकआउट सारांश ({count} वस्तू)", hi: "चेकआउट सारांश ({count} आइटम)" },
  "ff_itemsAmount": { en: "Items: ₹{amount}", mr: "वस्तू: ₹{amount}", hi: "आइटम: ₹{amount}" },
  "ff_storePickupZero": { en: "Store Pickup (₹0)", mr: "दुकानातून पिकअप (₹०)", hi: "दुकान से पिकअप (₹0)" },
  "ff_deliveryPlus": { en: "Delivery (+₹{fee})", mr: "वितरण (+₹{fee})", hi: "डिलीवरी (+₹{fee})" },
  "ff_cashOnHandover": { en: "Cash on Handover", mr: "ताबा घेताना रोख", hi: "हैंडओवर पर नकद" },
  "ff_onlineAdvanceAmount": { en: "Online Advance: ₹{amount}", mr: "ऑनलाइन अग्रिम: ₹{amount}", hi: "ऑनलाइन अग्रिम: ₹{amount}" },
  "ff_productsSubtotal": { en: "Products Subtotal:", mr: "उत्पादनांची उप-एकूण:", hi: "उत्पाद उप-योग:" },
  "ff_totalDeliveryFees": { en: "Total Delivery Fees:", mr: "एकूण वितरण शुल्क:", hi: "कुल डिलीवरी शुल्क:" },
  "ff_freeZero": { en: "Free (₹0)", mr: "मोफत (₹०)", hi: "मुफ़्त (₹0)" },
  "ff_totalSavingsDiscount": { en: "Total Savings / Discount:", mr: "एकूण बचत / सवलत:", hi: "कुल बचत / छूट:" },
  "ff_totalCartValue": { en: "Total Cart Value:", mr: "एकूण कार्ट मूल्य:", hi: "कुल कार्ट मूल्य:" },
  "ff_totalDueNow": { en: "Total Due Right Now:", mr: "आत्ता भरावयाची एकूण रक्कम:", hi: "अभी देय कुल राशि:" },
  "ff_balanceDueDeliveryPickup": { en: "Balance Due on Delivery/Pickup:", mr: "वितरण/पिकअपवेळी उर्वरित देय:", hi: "डिलीवरी/पिकअप पर शेष देय:" },
  "ff_escrowGuaranteeNote": { en: "KrushiLink Guarantee: Advance is held safely in escrow until you inspect roots & varieties.", mr: "कृषी लिंक हमी: तुम्ही रोपांची मुळे व वाण तपासेपर्यंत अग्रिम रक्कम एस्क्रोमध्ये सुरक्षित ठेवली जाते.", hi: "कृषि लिंक गारंटी: आपके द्वारा जड़ों और किस्मों की जांच करने तक अग्रिम राशि एस्क्रो में सुरक्षित रहती है।" },
  "ff_confirmingOrder": { en: "Confirming Order Booking...", mr: "ऑर्डर बुकिंग निश्चित होत आहे...", hi: "ऑर्डर बुकिंग की पुष्टि हो रही है..." },
  "ff_minDeliverySubtotalRequired": { en: "Min. Delivery Subtotal Required", mr: "वितरणासाठी किमान ऑर्डर आवश्यक", hi: "डिलीवरी हेतु न्यूनतम ऑर्डर आवश्यक" },
  "ff_confirmCashBooking": { en: "Confirm Cash Booking (₹{amount})", mr: "रोख बुकिंग निश्चित करा (₹{amount})", hi: "नकद बुकिंग की पुष्टि करें (₹{amount})" },
  "ff_confirmAndPayAdvance": { en: "Confirm & Pay Advance ₹{amount}", mr: "पुष्टी करा व अग्रिम भरा ₹{amount}", hi: "पुष्टि करें और अग्रिम भुगतान करें ₹{amount}" },
  "ff_sellerFallback": { en: "Seller #{id}", mr: "विक्रेता #{id}", hi: "विक्रेता #{id}" },
  "ff_verifiedQuality": { en: "Verified Quality", mr: "पडताळणीकृत दर्जा", hi: "सत्यापित गुणवत्ता" },
  "ff_sourceSeedSupplier": { en: "Source Seed Supplier", mr: "प्रमाणित बियाणे पुरवठादार", hi: "प्रमाणित बीज आपूर्तिकर्ता" },
  "ff_sourceAgroStore": { en: "Source Agro Store", mr: "अधिकृत कृषी केंद्र", hi: "अधिकृत कृषि केंद्र" },
  "ff_sourceNursery": { en: "Source Nursery", mr: "पुरवठादार रोपवाटिका", hi: "आपूर्तिकर्ता नर्सरी" },
  "ff_ratingLabel": { en: "Rating", mr: "रेटिंग", hi: "रेटिंग" },
  "ff_callSupplier": { en: "Call Supplier ({phone})", mr: "पुरवठादाराला कॉल करा ({phone})", hi: "आपूर्तिकर्ता को कॉल करें ({phone})" },
  "ff_callNurseryPhone": { en: "Call Nursery ({phone})", mr: "रोपवाटिकेला कॉल करा ({phone})", hi: "नर्सरी को कॉल करें ({phone})" },
  "ff_varietyLabel": { en: "Variety:", mr: "वाण:", hi: "किस्म:" },
  "ff_perUnit": { en: "per {unit}", mr: "प्रति {unit}", hi: "प्रति {unit}" },
  "ff_unitPacket": { en: "packet", mr: "पॅकेट", hi: "पैकेट" },
  "ff_unitBag": { en: "bag", mr: "बॅग", hi: "बैग" },
  "ff_unitPlant": { en: "plant", mr: "रोप", hi: "पौधा" },
  "ff_unitPackets": { en: "packet(s)", mr: "पॅकेट", hi: "पैकेट" },
  "ff_unitBags": { en: "bag(s)", mr: "बॅग", hi: "बैग" },
  "ff_unitSaplings": { en: "saplings", mr: "रोपे", hi: "पौधे" },
  "ff_defaultRootGrade": { en: "Grade A+ Root Hardened", mr: "ग्रेड A+ मजबूत मुळे", hi: "ग्रेड A+ मजबूत जड़ें" },
  "ff_monthsCount": { en: "{count} Months", mr: "{count} महिने", hi: "{count} महीने" },
  "ff_defaultSoilFit": { en: "Black Cotton & Loam", mr: "काळी कसदार व पोयट्याची", hi: "काली मिट्टी व दोमट" },
  "ff_sowingSeason": { en: "Sowing Season:", mr: "लागवड हंगाम:", hi: "बुवाई मौसम:" },
  "ff_defaultSeason": { en: "Kharif & Rabi", mr: "खरीप व रब्बी", hi: "खरीफ और रबी" },
  "ff_defaultProductDesc": { en: "High-yielding certified cultivar with true-to-type mother tree propagation. Inspected for viral immunity and root fungal resistance.", mr: "उच्च उत्पादन देणारा प्रमाणित वाण व शुद्ध मातृवृक्ष कलमे. विषाणू प्रतिकारशक्ती व मूळ बुरशी प्रतिबंधासाठी तपासलेले.", hi: "शुद्ध मातृ वृक्ष कलम के साथ उच्च उपज वाली प्रमाणित किस्म। विषाणु प्रतिरोधकता और जड़ फंगस सुरक्षा के लिए परीक्षित।" },
  "ff_orderQuantity": { en: "Order Quantity:", mr: "ऑर्डर संख्या:", hi: "ऑर्डर मात्रा:" },
  "ff_minStockNote": { en: "(Min: {min} {unit})", mr: "(किमान: {min} {unit})", hi: "(न्यूनतम: {min} {unit})" },
  "ff_minAndStockNote": { en: "(Min: {min} {unit} • In Stock: {stock})", mr: "(किमान: {min} {unit} • साठा उपलब्ध: {stock})", hi: "(न्यूनतम: {min} {unit} • स्टॉक उपलब्ध: {stock})" },
  "ff_maxStockReached": { en: "Max available stock reached", mr: "कमाल उपलब्ध साठा मर्यादा गाठली", hi: "अधिकतम उपलब्ध स्टॉक सीमा पूरी हुई" },
  "ff_estimatedItemTotalExcl": { en: "Estimated Item Total (Excl. delivery):", mr: "अंदाजे वस्तू रक्कम (वितरण शुल्क वगळून):", hi: "अनुमानित आइटम कुल (डिलीवरी छोड़कर):" },
  "ff_pay20AdvanceHint": { en: "(Pay 20% Escrow Advance: ₹{amount})", mr: "(२०% एस्क्रो अग्रिम भरा: ₹{amount})", hi: "(20% एस्क्रो अग्रिम दें: ₹{amount})" },
  "ff_checkoutTotalVerifiedCart": { en: "Checkout total verified at Cart", mr: "चेकआउट एकूण रक्कम कार्टमध्ये पडताळली जाईल", hi: "चेकआउट कुल राशि कार्ट में सत्यापित होगी" },
  "ff_instantEscrowBooking": { en: "Instant Escrow Booking", mr: "त्वरित एस्क्रो बुकिंग", hi: "तुरंत एस्क्रो बुकिंग" },
  "ff_defaultAuditBadge": { en: "MahaAgri Audited (Class-A)", mr: "महाकृषी ऑडिटेड (श्रेणी-A)", hi: "महाकृषि ऑडिटेड (श्रेणी-A)" },
  "ff_licenseNoColon": { en: "License No:", mr: "परवाना क्र.:", hi: "लाइसेंस संख्या:" },
  "ff_ownerColon": { en: "Owner:", mr: "मालक:", hi: "मालिक:" },
  "ff_tabProducts": { en: "Available Products & Saplings ({count})", mr: "उपलब्ध उत्पादने व रोपे ({count})", hi: "उपलब्ध उत्पाद और पौधे ({count})" },
  "ff_tabReviews": { en: "Verified Farmer Reviews ({count})", mr: "प्रमाणित शेतकरी अभिप्राय ({count})", hi: "सत्यापित किसान समीक्षाएं ({count})" },
  "ff_tabLocation": { en: "Center Location & GPS Pin", mr: "केंद्राचे स्थान व GPS पिन", hi: "केंद्र का स्थान और GPS पिन" },
  "ff_loadingCenterDetails": { en: "Loading center details...", mr: "केंद्राचा तपशील लोड होत आहे...", hi: "केंद्र का विवरण लोड हो रहा है..." },
  "ff_starsCount": { en: "{count} Stars", mr: "{count} स्टार", hi: "{count} स्टार" },
  "ff_verifiedPurchase": { en: "✓ Verified Purchase:", mr: "✓ प्रमाणित खरेदी:", hi: "✓ सत्यापित खरीद:" },
  "ff_certifiedSaplings": { en: "Certified Saplings", mr: "प्रमाणित रोपे", hi: "प्रमाणित पौधे" },
  "ff_leaveVerifiedReview": { en: "Leave Verified Review", mr: "प्रमाणित शेतकरी अभिप्राय नोंदवा", hi: "सत्यापित किसान समीक्षा लिखें" },
  "ff_ratingStarsLabel": { en: "Rating:", mr: "स्टार रेटिंग:", hi: "स्टार रेटिंग:" },
  "ff_rating5": { en: "★★★★★ (5 Stars - Excellent)", mr: "★★★★★ (५ स्टार - उत्कृष्ट दर्जा)", hi: "★★★★★ (5 स्टार - उत्कृष्ट)" },
  "ff_rating4": { en: "★★★★☆ (4 Stars - Good)", mr: "★★★★☆ (४ स्टार - चांगला)", hi: "★★★★☆ (4 स्टार - अच्छा)" },
  "ff_rating3": { en: "★★★☆☆ (3 Stars - Average)", mr: "★★★☆☆ (३ स्टार - मध्यम)", hi: "★★★☆☆ (3 स्टार - औसत)" },
  "ff_cropPurchasedLabel": { en: "Crop / Product Purchased:", mr: "खरेदी केलेले पीक / उत्पादन:", hi: "खरीदी गई फसल / उत्पाद:" },
  "ff_cropPurchasedPlaceholder": { en: "e.g. Super Bhagwa Pomegranate, Arka Rakshak Tomato", mr: "उदा. सुपर भगवा डाळिंब, अर्का रक्षक टोमॅटो", hi: "उदा. सुपर भगवा अनार, अर्का रक्षक टमाटर" },
  "ff_yourReviewComment": { en: "Your Review Comment:", mr: "तुमचा अभिप्राय:", hi: "आपकी समीक्षा टिप्पणी:" },
  "ff_reviewCommentPlaceholder": { en: "Root vigor, germination, survival rate, delivery packing...", mr: "मुळांची वाढ, उगवण क्षमता, जगण्याचे प्रमाण, पॅकिंग...", hi: "जड़ों की मजबूती, अंकुरण, पौधों की जीवित दर, पैकिंग..." },
  "ff_submitting": { en: "Submitting...", mr: "सबमिट होत आहे...", hi: "सबमिट हो रहा है..." },
  "ff_postReview": { en: "Post Review", mr: "अभिप्राय नोंदवा", hi: "समीक्षा पोस्ट करें" },
  "ff_reviewSubmittedAlert": { en: "Thank you! Your verified review has been submitted.", mr: "धन्यवाद! तुमचा प्रमाणित अभिप्राय नोंदवला गेला आहे.", hi: "धन्यवाद! आपकी सत्यापित समीक्षा सबमिट हो गई है।" },
  "ff_reviewSubmittedLocalAlert": { en: "Review submitted locally: {error}", mr: "अभिप्राय स्थानिकरीत्या नोंदवला: {error}", hi: "समीक्षा स्थानीय रूप से सहेजी गई: {error}" },
  "ff_callCenterPhone": { en: "Call Center ({phone})", mr: "केंद्राशी संपर्क ({phone})", hi: "केंद्र को कॉल करें ({phone})" },
  "ff_verifiedFarmerFallback": { en: "Verified Farmer", mr: "प्रमाणित शेतकरी", hi: "सत्यापित किसान" },
  "ff_popupPhone": { en: "Phone:", mr: "फोन:", hi: "फ़ोन:" },
  "ff_nearbyMapSubtitle": { en: "Interactive OpenStreetMap of ICAR & Govt. Certified Plant Nurseries & Grafting Centers across Maharashtra", mr: "महाराष्ट्रातील ICAR व शासकीय प्रमाणित रोपवाटिका आणि कलम केंद्रांचा संवादात्मक OpenStreetMap नकाशा", hi: "महाराष्ट्र में ICAR और सरकारी प्रमाणित नर्सरी एवं कलम केंद्रों का इंटरैक्टिव OpenStreetMap नक्शा" },
  "ff_fetching": { en: "Fetching...", mr: "शोधत आहे...", hi: "खोजा जा रहा है..." },
  "ff_nurseriesFound": { en: "{count} Nurseries Found", mr: "{count} रोपवाटिका आढळल्या", hi: "{count} नर्सरी मिलीं" },
  "ff_nurseryFoundOne": { en: "1 Nursery Found", mr: "१ रोपवाटिका आढळली", hi: "1 नर्सरी मिली" },
  "ff_filterDistrict": { en: "Filter District:", mr: "जिल्हा फिल्टर:", hi: "जिला फ़िल्टर:" },
  "ff_updatingMapLocations": { en: "Updating Map Locations...", mr: "नकाशावरील स्थाने अद्ययावत होत आहेत...", hi: "नक्शे के स्थान अपडेट हो रहे हैं..." },
  "ff_noNurseriesBanner": { en: "No nurseries in {district} district. Showing district center.", mr: "{district} जिल्ह्यात रोपवाटिका आढळल्या नाहीत. जिल्ह्याचे मध्यवर्ती स्थान दाखवत आहे.", hi: "{district} जिले में कोई नर्सरी नहीं मिली। जिले का केंद्र दिखाया जा रहा है।" },
  "ff_govtCertifiedNursery": { en: "Govt. Certified Nursery", mr: "शासकीय प्रमाणित रोपवाटिका", hi: "सरकारी प्रमाणित नर्सरी" },
  "ff_proprietor": { en: "Proprietor:", mr: "संचालक:", hi: "संचालक:" },
  "ff_availableCrops": { en: "Available Crops:", mr: "उपलब्ध पिके व रोपे:", hi: "उपलब्ध फसलें और पौधे:" },
  "ff_call": { en: "Call", mr: "कॉल करा", hi: "कॉल करें" },
  "ff_loadingVerifiedNurseries": { en: "Loading verified nurseries for {location}...", mr: "{location} साठी प्रमाणित रोपवाटिका लोड होत आहेत...", hi: "{location} के लिए प्रमाणित नर्सरी लोड हो रही हैं..." },
  "ff_noVerifiedNurseriesFor": { en: "No verified nurseries found for {district}", mr: "{district} साठी प्रमाणित रोपवाटिका आढळल्या नाहीत", hi: "{district} के लिए कोई प्रमाणित नर्सरी नहीं मिली" },
  "ff_tryOtherDistricts": { en: "Try selecting Kolhapur, Pune, Sangli, or All Districts to discover accredited nurseries.", mr: "मान्यताप्राप्त रोपवाटिका पाहण्यासाठी कोल्हापूर, पुणे, सांगली किंवा सर्व जिल्हे निवडा.", hi: "मान्यता प्राप्त नर्सरी खोजने के लिए कोल्हापुर, पुणे, सांगली या सभी जिले चुनें।" },
  "ff_viewAllDistricts": { en: "View All Districts", mr: "सर्व जिल्हे पहा", hi: "सभी जिले देखें" },
  "ff_mahaAgriCertified": { en: "MahaAgri Certified", mr: "महाकृषी प्रमाणित", hi: "महाकृषि प्रमाणित" },
  "ff_reviewsCount": { en: "({count} reviews)", mr: "({count} अभिप्राय)", hi: "({count} समीक्षाएं)" },
  "ff_storePickupOnly": { en: "Store Pickup Only", mr: "फक्त दुकानातून पिकअप", hi: "केवल दुकान से पिकअप" },
  "ff_homeDeliveryOnly": { en: "Home Delivery Only", mr: "फक्त घरपोच वितरण", hi: "केवल होम डिलीवरी" },
  "ff_pickupAndDelivery": { en: "Pickup & Delivery", mr: "पिकअप व घरपोच वितरण", hi: "पिकअप और डिलीवरी" },
  "ff_cashAccepted": { en: "Cash Accepted", mr: "रोख रक्कम स्वीकार्य", hi: "नकद स्वीकार्य" },
  "ff_callPhone": { en: "Call: {phone}", mr: "कॉल: {phone}", hi: "कॉल: {phone}" },
  "ff_pickFarmTitle": { en: "Pick Farm Delivery Location", mr: "शेताचे वितरण स्थान निवडा", hi: "खेत का डिलीवरी स्थान चुनें" },
  "ff_pickFarmSubtitle": { en: "Click anywhere on the OpenStreetMap to set precise delivery coordinates", mr: "अचूक वितरण स्थानासाठी OpenStreetMap नकाशावर कोठेही क्लिक करा", hi: "सटीक डिलीवरी स्थान के लिए OpenStreetMap नक्शे पर कहीं भी क्लिक करें" },
  "ff_useMyGps": { en: "Use My GPS Location", mr: "माझे GPS स्थान वापरा", hi: "मेरा GPS स्थान उपयोग करें" },
  "ff_selectedFarmAddress": { en: "Selected Farm Address", mr: "निवडलेला शेताचा पत्ता", hi: "चुना गया खेत का पता" },
  "ff_fetchingLocation": { en: "Fetching location details...", mr: "स्थानाचा तपशील मिळवत आहे...", hi: "स्थान विवरण प्राप्त हो रहा है..." },
  "ff_confirmFarmLocation": { en: "Confirm Farm Location", mr: "शेताचे स्थान निश्चित करा", hi: "खेत का स्थान पुष्टि करें" },
  "ff_gpsErrorAlert": { en: "Could not get GPS position. Please click directly on the map.", mr: "GPS स्थान मिळवता आले नाही. कृपया थेट नकाशावर क्लिक करा.", hi: "GPS स्थान नहीं मिल सका। कृपया सीधे नक्शे पर क्लिक करें।" },
  "ff_latLngLabel": { en: "Lat: {lat}, Lon: {lng}", mr: "अक्षांश: {lat}, रेखांश: {lng}", hi: "अक्षांश: {lat}, देशांतर: {lng}" },
  "ff_gatPlotLocation": { en: "Gat/Plot Location (Lat: {lat}, Lon: {lng})", mr: "गट/प्लॉट स्थान (अक्षांश: {lat}, रेखांश: {lng})", hi: "खसरा/प्लॉट स्थान (अक्षांश: {lat}, देशांतर: {lng})" },
  "ff_farmLocationCoords": { en: "Farm Location ({lat}, {lng})", mr: "शेताचे स्थान ({lat}, {lng})", hi: "खेत का स्थान ({lat}, {lng})" },
  "ff_liveGpsTracking": { en: "LIVE GPS TRACKING", mr: "थेट GPS ट्रॅकिंग", hi: "लाइव GPS ट्रैकिंग" },
  "ff_orderNumber": { en: "Order #{num}", mr: "ऑर्डर क्र. #{num}", hi: "ऑर्डर क्र. #{num}" },
  "ff_carrierLabel": { en: "Carrier:", mr: "वाहतूक सेवा:", hi: "परिवहन सेवा:" },
  "ff_carrierValue": { en: "KrushiLink Cold-Chain Agri Express", mr: "कृषी लिंक कोल्ड-चेन ॲग्री एक्सप्रेस", hi: "कृषि लिंक कोल्ड-चेन एग्री एक्सप्रेस" },
  "ff_saplingVigorProtected": { en: "Sapling Vigor Protected", mr: "रोपांचा ताजेपणा सुरक्षित", hi: "पौधों की ताज़गी सुरक्षित" },
  "ff_statusUpper": { en: "STATUS", mr: "स्थिती", hi: "स्थिति" },
  "ff_estimatedArrival": { en: "ESTIMATED ARRIVAL", mr: "अंदाजे पोहोचण्याची वेळ", hi: "अनुमानित आगमन समय" },
  "ff_eta45Min": { en: "45 Minutes (Today Afternoon)", mr: "४५ मिनिटे (आज दुपारी)", hi: "45 मिनट (आज दोपहर)" },
  "ff_chamberTemp": { en: "CHAMBER TEMP", mr: "चेंबर तापमान", hi: "चैंबर तापमान" },
  "ff_tempOptimal": { en: "24.2°C (Optimal)", mr: "२४.२°C (योग्य)", hi: "24.2°C (उत्तम)" },
  "ff_escrowStatusUpper": { en: "ESCROW STATUS", mr: "एस्क्रो स्थिती", hi: "एस्क्रो स्थिति" },
  "ff_protected100": { en: "100% Protected", mr: "१००% सुरक्षित", hi: "100% सुरक्षित" },
  "ff_nurseryDispatchHub": { en: "Nursery Dispatch Hub", mr: "रोपवाटिका पाठवणी केंद्र", hi: "नर्सरी प्रेषण केंद्र" },
  "ff_saplingsInspected": { en: "Saplings root-hardened & inspected", mr: "रोपे तपासलेली व मजबूत मुळांची", hi: "पौधे परीक्षित और मजबूत जड़ों वाले" },
  "ff_vehicleLabel": { en: "Vehicle:", mr: "वाहन:", hi: "वाहन:" },
  "ff_speedOnHighway": { en: "Speed: 42 km/h • On Highway", mr: "वेग: ४२ किमी/तास • महामार्गावर", hi: "गति: 42 किमी/घंटा • राजमार्ग पर" },
  "ff_tempShort": { en: "Temp: 24.2°C", mr: "तापमान: २४.२°C", hi: "तापमान: 24.2°C" },
  "ff_farmerDeliveryAddress": { en: "Farmer Delivery Address", mr: "शेतकरी वितरण पत्ता", hi: "किसान डिलीवरी पता" },
  "ff_escrowOtpVerified": { en: "Kisan Escrow Delivery OTP Verified", mr: "किसान एस्क्रो वितरण OTP सत्यापित", hi: "किसान एस्क्रो डिलीवरी OTP सत्यापित" },
  "ff_driverLabel": { en: "Driver:", mr: "चालक:", hi: "चालक:" },
  "ff_directFarmCourier": { en: "Direct Farm Courier • Certified Vehicle", mr: "थेट शेत वितरण • प्रमाणित वाहन", hi: "सीधी खेत डिलीवरी • प्रमाणित वाहन" },
  "ff_callDriver": { en: "Call Driver", mr: "चालकाशी संपर्क", hi: "चालक को कॉल करें" },
  "ff_govtRegisteredRetailers": { en: "Govt. Registered Agricultural Retailers", mr: "शासकीय नोंदणीकृत कृषी दुकाने", hi: "सरकारी पंजीकृत कृषि दुकानें" },
  "ff_registeredShopsUpper": { en: "REGISTERED SHOPS", mr: "नोंदणीकृत दुकाने", hi: "पंजीकृत दुकानें" },
  "ff_liveInventory": { en: "Live Inventory", mr: "थेट साठा उपलब्ध", hi: "लाइव स्टॉक उपलब्ध" },
  "ff_searchShopsPlaceholder": { en: "Search shop name, owner, license no, seeds, fertilizers...", mr: "दुकान, मालक, बियाणे, खते किंवा परवाना शोधा...", hi: "दुकान, मालिक, बीज, खाद या लाइसेंस खोजें..." },
  "ff_allShops": { en: "All Shops", mr: "सर्व दुकाने", hi: "सभी दुकानें" },
  "ff_seedSuppliers": { en: "Seed Suppliers", mr: "बियाणे पुरवठादार", hi: "बीज आपूर्तिकर्ता" },
  "ff_fertilizerSuppliers": { en: "Fertilizer Suppliers", mr: "खत पुरवठादार", hi: "खाद आपूर्तिकर्ता" },
  "ff_loadingShops": { en: "Loading registered agricultural shops...", mr: "नोंदणीकृत कृषी दुकाने लोड होत आहेत...", hi: "पंजीकृत कृषि दुकानें लोड हो रही हैं..." },
  "ff_noShopsFound": { en: "No agricultural shops found matching criteria.", mr: "निवडलेल्या निकषांनुसार कोणतीही कृषी दुकाने आढळली नाहीत.", hi: "चुने गए मानदंडों के अनुसार कोई कृषि दुकान नहीं मिली।" },
  "ff_noShopsHint": { en: "Try changing district filter or clearing search term.", mr: "कृपया दुसरा जिल्हा निवडा किंवा शोध संज्ञा बदला.", hi: "कृपया दूसरा जिला चुनें या खोज शब्द बदलें।" },
  "ff_mahaAgriVerified": { en: "MahaAgri Verified", mr: "महाकृषी प्रमाणित", hi: "महाकृषि सत्यापित" },
  "ff_mahaAgriVerifiedShop": { en: "MahaAgri Verified Shop", mr: "महाकृषी प्रमाणित दुकान", hi: "महाकृषि सत्यापित दुकान" },
  "ff_licShort": { en: "Lic:", mr: "परवाना:", hi: "लाइसेंस:" },
  "ff_defaultShopSpeciality": { en: "Certified Agro Inputs & Supplies", mr: "प्रमाणित कृषी निविष्ठा व साहित्य", hi: "प्रमाणित कृषि इनपुट और सामग्री" },
  "ff_productsListedStock": { en: "{count} products listed in stock", mr: "{count} उत्पादने थेट उपलब्ध", hi: "{count} उत्पाद लाइव उपलब्ध" },
  "ff_verifiedInventoryConnected": { en: "Verified inventory connected", mr: "थेट साठा तपासणी उपलब्ध", hi: "सत्यापित इन्वेंट्री उपलब्ध" },
  "ff_viewStock": { en: "View Stock", mr: "साठा पहा", hi: "स्टॉक देखें" },
  "ff_availableInventoryModalTitle": { en: "Available Inventory, Transparent Prices & Stock", mr: "उपलब्ध उत्पादने, पारदर्शक दर व साठा", hi: "उपलब्ध उत्पाद, पारदर्शी मूल्य और स्टॉक" },
  "ff_loadingLiveStock": { en: "Loading live stock from supplier...", mr: "पुरवठादाराकडील थेट साठा लोड होत आहे...", hi: "आपूर्तिकर्ता से लाइव स्टॉक लोड हो रहा है..." },
  "ff_syncingProductsNote": { en: "Products for this registered retailer are currently being synchronized.", mr: "सध्या या दुकानातील उत्पादने थेट ऑनलाइन कॅटलॉगमध्ये जोडली जात आहेत.", hi: "वर्तमान में इस दुकान के उत्पाद ऑनलाइन कैटलॉग में जोड़े जा रहे हैं।" },
  "ff_contactCounterStock": { en: "Contact directly for counter stock: {phone}", mr: "थेट चौकशीसाठी संपर्क साधा: {phone}", hi: "सीधी पूछताछ के लिए संपर्क करें: {phone}" },
  "ff_varietyType": { en: "Variety/Type:", mr: "वाण/प्रकार:", hi: "किस्म/प्रकार:" },
  "ff_perUnitSlash": { en: "/ unit", mr: "/ नग", hi: "/ इकाई" },
  "ff_availableStockUnits": { en: "{count} units", mr: "{count} नग", hi: "{count} इकाइयां" },
  "ff_viewProductDetails": { en: "View Product Details", mr: "उत्पादनाचा तपशील पहा", hi: "उत्पाद विवरण देखें" },
  "ff_verifiedRegistryFooter": { en: "Verified via KrushiLink Open Agrarian Registry • No login required to browse", mr: "कृषी लिंक खुल्या कृषी नोंदणीद्वारे प्रमाणित • पाहण्यासाठी लॉगिन आवश्यक नाही", hi: "कृषि लिंक ओपन एग्रेरियन रजिस्ट्री द्वारा सत्यापित • देखने के लिए लॉगिन आवश्यक नहीं" },
  "ff_cropPomegranate": { en: "Pomegranate", mr: "डाळिंब", hi: "अनार" },
  "ff_cropTomato": { en: "Tomato", mr: "टोमॅटो", hi: "टमाटर" },
  "ff_cropGrapes": { en: "Grapes", mr: "द्राक्षे", hi: "अंगूर" },
  "ff_cropCotton": { en: "Cotton", mr: "कापूस", hi: "कपास" },
  "ff_cropGuava": { en: "Guava", mr: "पेरू", hi: "अमरूद" },
  "ff_cropMango": { en: "Mango", mr: "आंबा", hi: "आम" },
  "ff_diseasePomegranate": { en: "Bacterial Blight, Cercospora, Wilt", mr: "तेल्या रोग, सर्कोस्पोरा, मर रोग", hi: "बैक्टीरियल ब्लाइट, सर्कोस्पोरा, उकठा" },
  "ff_diseaseTomato": { en: "Early Blight, Late Blight, Leaf Curl", mr: "लवकर व उशिरा येणारा करपा, चुरडा-मुरडा", hi: "अगेती झुलसा, पछेती झुलसा, पत्ती मोड़क" },
  "ff_diseaseGrapes": { en: "Downy Mildew, Powdery Mildew, Anthracnose", mr: "केवडा, भुरी, अँथ्रॅकनोज", hi: "डाउनी मिल्ड्यू, पाउडरी मिल्ड्यू, एन्थ्रेक्नोज" },
  "ff_diseaseCotton": { en: "Bacterial Blight, Grey Mildew, Boll Rot", mr: "करपा, दहिया, बोंडसड", hi: "बैक्टीरियल ब्लाइट, ग्रे मिल्ड्यू, बॉल रॉट" },
  "ff_diseaseGuava": { en: "Guava Wilt, Anthracnose, Fruit Canker", mr: "मर रोग, अँथ्रॅकनोज, फळ कॅंकर", hi: "उकठा रोग, एन्थ्रेक्नोज, फल कैंकर" },
  "ff_diseaseMango": { en: "Anthracnose, Powdery Mildew, Dieback", mr: "करपा, भुरी, फांदीमर", hi: "एन्थ्रेक्नोज, पाउडरी मिल्ड्यू, डाईबैक" },
  "ff_selectLeafPhotoAlert": { en: "Please select or upload a crop leaf photo first.", mr: "कृपया प्रथम पिकाच्या पानाचे छायाचित्र निवडा.", hi: "कृपया पहले फसल की पत्ती की तस्वीर चुनें।" },
  "ff_aiIntegrationMsg": { en: "Leaf image successfully captured. The deep learning disease inference pipeline (/api/ai/disease-detect) is currently awaiting deployment of final regional model weights. In strict compliance with KrushiLink platform safety guidelines, no fabricated or simulated predictions are displayed.", mr: "छायाचित्र यशस्वीरित्या प्राप्त झाले. AI पीक रोग निदान मॉडेलची उत्पादन बॅकएंड API (/api/ai/disease-detect) जोडणी सुरू आहे. कृषी लिंक सुरक्षा मार्गदर्शक तत्त्वांनुसार कोणताही बनावट निकाल दाखवला जात नाही.", hi: "तस्वीर सफलतापूर्वक प्राप्त हुई। AI फसल रोग निदान मॉडल का बैकएंड API (/api/ai/disease-detect) एकीकरण प्रगति पर है। कृषि लिंक सुरक्षा मानकों के अनुसार कोई नकली भविष्यवाणी नहीं दिखाई जाती।" },
  "ff_aiDiagnosticBadge": { en: "AI Agronomic Vision Diagnostic", mr: "AI पीक आरोग्य निदान कक्ष", hi: "AI फसल स्वास्थ्य निदान" },
  "ff_integrationStatusUpper": { en: "INTEGRATION STATUS", mr: "एकीकरण स्थिती", hi: "एकीकरण स्थिति" },
  "ff_aiModelRoutePrepared": { en: "AI Model Route Prepared", mr: "AI मॉडेल मार्ग तयार", hi: "AI मॉडल मार्ग तैयार" },
  "ff_zeroFakePredictions": { en: "Zero Fake Predictions", mr: "बनावट अंदाज नाहीत", hi: "कोई नकली अनुमान नहीं" },
  "ff_uploadCropPhoto": { en: "Upload Crop Photograph", mr: "पिकाचे छायाचित्र अपलोड करा", hi: "फसल की तस्वीर अपलोड करें" },
  "ff_selectCropCategory": { en: "Select Crop Category:", mr: "पीक निवडा:", hi: "फसल चुनें:" },
  "ff_uploadLeafDragDrop": { en: "Click to upload leaf photo or drag & drop", mr: "छायाचित्र येथे ड्रॅग करा किंवा निवडा", hi: "तस्वीर अपलोड करने के लिए क्लिक करें या ड्रैग करें" },
  "ff_uploadLeafFormatHint": { en: "PNG, JPG or WEBP (Clear, well-lit leaf closeup)", mr: "PNG, JPG किंवा WEBP (स्पष्ट, पुरेशा प्रकाशातील पानाचा फोटो)", hi: "PNG, JPG या WEBP (स्पष्ट, अच्छी रोशनी वाली पत्ती की तस्वीर)" },
  "ff_removeImageTitle": { en: "Remove image", mr: "छायाचित्र काढा", hi: "तस्वीर हटाएं" },
  "ff_fileLabel": { en: "File:", mr: "फाईल:", hi: "फ़ाइल:" },
  "ff_selectedLabel": { en: "Selected:", mr: "निवडलेले:", hi: "चयनित:" },
  "ff_processingImage": { en: "Processing Image...", mr: "छायाचित्र तपासत आहे...", hi: "तस्वीर प्रोसेस हो रही है..." },
  "ff_aiPipelineNoticeTitle": { en: "AI Diagnostic Pipeline Notice", mr: "मॉडेल एकत्रीकरण स्थिती", hi: "AI निदान पाइपलाइन सूचना" },
  "ff_leafGuidelinesTitle": { en: "Guidelines for Accurate AI Leaf Diagnosis", mr: "अचूक निदानासाठी छायाचित्र मार्गदर्शक तत्त्वे", hi: "सटीक AI पत्ती निदान के लिए दिशानिर्देश" },
  "ff_guide1Title": { en: "1. Close-up on Affected Lesions", mr: "१. बाधित भागावर स्पष्ट फोकस", hi: "1. प्रभावित हिस्से पर स्पष्ट फोकस" },
  "ff_guide1Desc": { en: "Position camera 10-15 cm away directly focusing on yellow spots, blights, or curling.", mr: "पिवळे डाग, करपा किंवा चुरड्यावर १०-१५ सेमी अंतरावरून स्पष्ट फोटो घ्या.", hi: "पीले धब्बे, झुलसा या मोड़क पर 10-15 सेमी दूरी से स्पष्ट फोटो लें।" },
  "ff_guide2Title": { en: "2. Natural Daylight (No Glare)", mr: "२. नैसर्गिक व पुरेसा प्रकाश", hi: "2. प्राकृतिक व पर्याप्त प्रकाश" },
  "ff_guide2Desc": { en: "Avoid deep cast shadows or harsh flash glare that obscure vein patterns.", mr: "सावली किंवा प्रखर फ्लॅश टाळा. सकाळचा नैसर्गिक प्रकाश सर्वोत्तम असतो.", hi: "गहरी छाया या तेज फ्लैश से बचें। सुबह का प्रकाश सबसे अच्छा है।" },
  "ff_guide3Title": { en: "3. Inspect Both Leaf Surfaces", mr: "३. पानाची पुढची व मागची बाजू", hi: "3. पत्ती का अगला और पिछला हिस्सा" },
  "ff_guide3Desc": { en: "Fungal spores such as downy and powdery mildew typically form beneath the leaf.", mr: "केवडा व भुरीसारख्या बुरशीचे बीजाणू बहुतांश वेळा पानाच्या मागच्या बाजूस असतात.", hi: "डाउनी और पाउडरी मिल्ड्यू जैसे फंगस अक्सर पत्ती की निचली सतह पर होते हैं।" },
  "ff_guide4Title": { en: "4. Single Leaf Focus", mr: "४. संपूर्ण झाडाऐवजी एकच पान", hi: "4. पूरे पेड़ के बजाय एक पत्ती" },
  "ff_guide4Desc": { en: "Avoid distant canopy pictures; capture single representative diseased leaves.", mr: "संपूर्ण शेताचा लांबचा फोटो टाळा, केवळ बाधित पानाचा फोटो घ्या.", hi: "दूर से पूरे खेत की फोटो से बचें, केवल रोगग्रस्त पत्ती की फोटो लें।" },
  "ff_pathogenLibraryTitle": { en: "Supported Pathogen Library", mr: "सपोर्टेड पिके व संभाव्य रोग", hi: "समर्थित फसलें और संभावित रोग" },
  "ff_pathogenLibraryNote": { en: "Once the AI inference endpoint is deployed, detected diseases will directly link to certified fungicides and biopesticides available in registered local agricultural shops.", mr: "AI निदान सेवा सुरू झाल्यावर, आढळलेल्या रोगांसाठी स्थानिक नोंदणीकृत कृषी दुकानांमधील प्रमाणित बुरशीनाशके व जैविक कीटकनाशकांच्या थेट शिफारसी दिसतील.", hi: "AI निदान सेवा शुरू होने पर, पहचाने गए रोगों के लिए स्थानीय पंजीकृत कृषि दुकानों में उपलब्ध प्रमाणित फफूंदनाशकों व जैव-कीटनाशकों के सीधे सुझाव मिलेंगे।" },
  "ff_soilAny": { en: "Any / Not Sure", mr: "कोणतीही / माहित नाही", hi: "कोई भी / पता नहीं" },
  "ff_soilBlackCotton": { en: "Black Cotton Soil", mr: "काळी कसदार माती", hi: "काली कपास मिट्टी" },
  "ff_soilMediumBlack": { en: "Medium Black Loamy", mr: "मध्यम काळी पोयट्याची", hi: "मध्यम काली दोमट" },
  "ff_soilRedSandy": { en: "Red Sandy Loam", mr: "तांबडी मुरमाड माती", hi: "लाल रेतीली दोमट" },
  "ff_soilLaterite": { en: "Laterite / Jambha", mr: "जांभा दगडी माती", hi: "लैटेराइट / जांभा मिट्टी" },
  "ff_soilAlluvial": { en: "Alluvial / Riverbed", mr: "गाळाची जमीन", hi: "जलोढ़ मिट्टी" },
  "ff_waterAny": { en: "Any Water Source", mr: "कोणतीही व्यवस्था", hi: "कोई भी जल स्रोत" },
  "ff_waterDrip": { en: "Drip Irrigation", mr: "ठिबक सिंचन", hi: "ड्रिप सिंचाई" },
  "ff_waterCanal": { en: "Canal / Well Irrigation", mr: "कालवा / विहीर", hi: "नहर / कुआं" },
  "ff_waterBorewell": { en: "Borewell", mr: "बोअरवेल", hi: "बोरवेल" },
  "ff_waterRainfed": { en: "Rainfed / Dryland", mr: "कोरडवाहू", hi: "वर्षा आधारित" },
  "ff_scoreCropMatch": { en: "Specific Crop/Variety Match", mr: "विशिष्ट पीक/वाण जुळणी", hi: "विशेष फसल/किस्म मिलान" },
  "ff_scoreCertifiedCultivar": { en: "Certified Nursery Cultivar", mr: "प्रमाणित रोपवाटिका वाण", hi: "प्रमाणित नर्सरी किस्म" },
  "ff_scoreLocatedIn": { en: "Located in {district}", mr: "{district} मध्ये उपलब्ध", hi: "{district} में स्थित" },
  "ff_scoreStatewideSupply": { en: "Statewide Supply from {district}", mr: "{district} मधून पुरवठा", hi: "{district} से आपूर्ति" },
  "ff_scoreFullStock": { en: "Full Order Quantity In Stock ({count})", mr: "संपूर्ण साठा उपलब्ध ({count})", hi: "पूर्ण ऑर्डर स्टॉक उपलब्ध ({count})" },
  "ff_scorePartialStock": { en: "Partial Stock Available ({available} of {requested})", mr: "अंशतः साठा उपलब्ध ({requested} पैकी {available})", hi: "आंशिक स्टॉक उपलब्ध ({requested} में से {available})" },
  "ff_scorePriceAdv": { en: "Price Advantage (₹{price} vs ₹{budget})", mr: "दर फायदा (₹{price} विरुद्ध ₹{budget})", hi: "मूल्य लाभ (₹{price} बनाम ₹{budget})" },
  "ff_scoreConfirmedSoil": { en: "Confirmed Soil Fit", mr: "माती अनुकूलता निश्चित", hi: "मिट्टी अनुकूलता पुष्ट" },
  "ff_recFetchError": { en: "Unable to retrieve recommendations from KrushiLink server. Please check connection and retry.", mr: "कृषी लिंक सर्व्हरवरून शिफारसी मिळवता आल्या नाहीत. कृपया इंटरनेट तपासून पुन्हा प्रयत्न करा.", hi: "कृषि लिंक सर्वर से सिफ़ारिशें प्राप्त नहीं हो सकीं। कृपया कनेक्शन जांचें और पुनः प्रयास करें।" },
  "ff_maxThreeCompareAlert": { en: "You can compare a maximum of 3 candidates at a time.", mr: "तुम्ही एका वेळी जास्तीत जास्त ३ पर्यायांची तुलना करू शकता.", hi: "आप एक बार में अधिकतम 3 विकल्पों की तुलना कर सकते हैं।" },
  "ff_verifiedNurseryMatchingBadge": { en: "Verified Plant Nursery Matching", mr: "प्रमाणित रोपवाटिका अचूक जुळणी", hi: "प्रमाणित नर्सरी सटीक मिलान" },
  "ff_smartRecSubtitle": { en: "Personalized nursery and sapling matching tailored to your soil, requested quantity, and farm budget. Live stock verification backed by Kisan Escrow protection.", mr: "तुमची माती, रोपांची गरज आणि अंदाजपत्रकानुसार योग्य रोपवाटिकांची जुळणी. किसान एस्क्रो सुरक्षिततेसह थेट साठा पडताळणी.", hi: "आपकी मिट्टी, आवश्यक मात्रा और बजट के अनुसार उपयुक्त नर्सरी व पौधों का मिलान। किसान एस्क्रो सुरक्षा के साथ लाइव स्टॉक जांच।" },
  "ff_dataIntegrityUpper": { en: "DATA INTEGRITY", mr: "डेटा अखंडता", hi: "डेटा विश्वसनीयता" },
  "ff_liveDbInventory": { en: "Live Database Inventory", mr: "थेट डेटाबेस साठा", hi: "लाइव डेटाबेस स्टॉक" },
  "ff_zeroInventedStock": { en: "Zero Invented Stock or Prices", mr: "बनावट साठा किंवा दर नाहीत", hi: "कोई काल्पनिक स्टॉक या कीमत नहीं" },
  "ff_guestFarmerTitle": { en: "Browsing as Guest Farmer", mr: "पाहुणे शेतकरी म्हणून पाहत आहात", hi: "अतिथि किसान के रूप में देख रहे हैं" },
  "ff_guestFarmerDesc": { en: "Sign in to prefill your farm acreage, registered crops, and local district automatically.", mr: "तुमचे क्षेत्रफळ, नोंदणीकृत पिके आणि जिल्हा आपोआप भरण्यासाठी लॉगिन करा.", hi: "अपनी भूमि, पंजीकृत फसलें और जिला स्वतः भरने के लिए लॉगिन करें।" },
  "ff_farmerPrefix": { en: "Farmer:", mr: "शेतकरी:", hi: "किसान:" },
  "ff_landLabel": { en: "Land:", mr: "क्षेत्र:", hi: "भूमि:" },
  "ff_acresCount": { en: "{count} Acres", mr: "{count} एकर", hi: "{count} एकड़" },
  "ff_talukaPrefix": { en: "Taluka:", mr: "तालुका:", hi: "तालुका:" },
  "ff_contactPrefix": { en: "Contact:", mr: "संपर्क:", hi: "संपर्क:" },
  "ff_authenticatedFarmer": { en: "Authenticated Farmer", mr: "प्रमाणित शेतकरी", hi: "प्रमाणित किसान" },
  "ff_enterRequirementsTitle": { en: "Enter Crop Requirements & Budget", mr: "पीक आवश्यकता व अंदाजपत्रक प्रविष्ट करा", hi: "फसल आवश्यकताएं और बजट दर्ज करें" },
  "ff_allFieldsCustomizable": { en: "All fields remain fully customizable", mr: "सर्व माहिती बदलता येते", hi: "सभी फ़ील्ड बदले जा सकते हैं" },
  "ff_registeredCropSuggestions": { en: "Suggestions from your registered crops:", mr: "तुमच्या नोंदणीकृत पिकांनुसार सूचना:", hi: "आपकी पंजीकृत फसलों से सुझाव:" },
  "ff_cropCategoryLabel": { en: "Crop Category:", mr: "पीक प्रवर्ग:", hi: "फसल श्रेणी:" },
  "ff_allCategories": { en: "All Categories", mr: "सर्व प्रवर्ग", hi: "सभी श्रेणियां" },
  "ff_commercialFruitCrops": { en: "Commercial Fruit Crops", mr: "व्यावसायिक फळबागा कलमे", hi: "व्यावसायिक फलदार पौधे" },
  "ff_vegetableSeedlings": { en: "Vegetable Seedlings", mr: "भाजीपाला रोपे", hi: "सब्ज़ी पौधे" },
  "ff_forestryTimber": { en: "Forestry & Timber", mr: "वनशेती व इमारती लाकूड", hi: "वानिकी व इमारती लकड़ी" },
  "ff_specificCropLabel": { en: "Specific Crop or Variety:", mr: "विशिष्ट पीक किंवा वाण:", hi: "विशिष्ट फसल या किस्म:" },
  "ff_specificCropPlaceholder": { en: "e.g. Pomegranate, Bhagwa, Guava, Mango...", mr: "उदा. डाळिंब, भगवा, पेरू, आंबा...", hi: "उदा. अनार, भगवा, अमरूद, आम..." },
  "ff_requiredQuantityLabel": { en: "Required Sapling Quantity:", mr: "आवश्यक रोपांची संख्या:", hi: "आवश्यक पौधों की संख्या:" },
  "ff_qtyPlaceholder": { en: "e.g. 500", mr: "उदा. 500", hi: "उदा. 500" },
  "ff_qtyRequiredError": { en: "Please enter the required seedling quantity.", mr: "कृपया आवश्यक रोपांची संख्या टाका.", hi: "कृपया आवश्यक पौधों की संख्या दर्ज करें।" },
  "ff_qtyWholeNumberError": { en: "Please enter a positive whole number (no zero, decimals, or negative values).", mr: "कृपया शून्यापेक्षा मोठी पूर्ण संख्या टाका (दशांश किंवा ऋण संख्या चालणार नाही).", hi: "कृपया एक धनात्मक पूर्ण संख्या दर्ज करें (शून्य, दशमलव या ऋणात्मक मान मान्य नहीं हैं)।" },
  "ff_useSuggestion": { en: "Use suggestion (~{qty} for {acres} ac)", mr: "सूचना वापरा ({acres} एकरसाठी ~{qty})", hi: "सुझाव उपयोग करें ({acres} एकड़ के लिए ~{qty})" },
  "ff_useSuggestionTitle": { en: "Suggested estimate for standard 10x10ft orchard spacing", mr: "१०x१० फूट अंतरानुसार अंदाजे रोप संख्या", hi: "10x10 फीट मानक दूरी के लिए अनुमानित पौध संख्या" },
  "ff_maxBudgetLabel": { en: "Max Budget per Plant (₹):", mr: "प्रति रोप कमाल अंदाजपत्रक (₹):", hi: "प्रति पौधा अधिकतम बजट (₹):" },
  "ff_targetDistrictLabel": { en: "Target District:", mr: "लक्षित जिल्हा:", hi: "लक्षित जिला:" },
  "ff_allMaharashtraDistricts": { en: "All Maharashtra Districts", mr: "महाराष्ट्रातील सर्व जिल्हे", hi: "महाराष्ट्र के सभी जिले" },
  "ff_soilTypeLabel": { en: "Farm Soil Type:", mr: "शेतातील मातीचा प्रकार:", hi: "खेत की मिट्टी का प्रकार:" },
  "ff_waterSourceLabel": { en: "Irrigation / Water Availability:", mr: "सिंचन / पाण्याची उपलब्धता:", hi: "सिंचाई / जल उपलब्धता:" },
  "ff_distanceCalcLabel": { en: "Distance calculation:", mr: "अंतर मोजणी:", hi: "दूरी गणना:" },
  "ff_unavailable": { en: "Unavailable", mr: "उपलब्ध नाही", hi: "उपलब्ध नहीं" },
  "ff_distanceRequiresGps": { en: "(Requires GPS route integration)", mr: "(GPS मार्ग एकत्रीकरण आवश्यक)", hi: "(GPS रूट एकीकरण आवश्यक)" },
  "ff_evaluatingStock": { en: "Evaluating Database Stock...", mr: "डेटाबेस साठा तपासत आहे...", hi: "डेटाबेस स्टॉक की जांच हो रही है..." },
  "ff_findMatchingNurseries": { en: "Find Matching Verified Nurseries", mr: "जुळणाऱ्या प्रमाणित रोपवाटिका शोधा", hi: "मिलती-जुलती प्रमाणित नर्सरी खोजें" },
  "ff_statewideFallbackNotice": { en: "Notice: No registered plant nurseries are located directly inside {district} for this filter. Showing verified nurseries located in other Maharashtra districts (Delivery/pickup availability not provided).", mr: "सूचना: या फिल्टरसाठी {district} जिल्ह्यात नोंदणीकृत रोपवाटिका आढळली नाही. महाराष्ट्रातील इतर जिल्ह्यांमधील प्रमाणित रोपवाटिका दाखवत आहे (वितरण/पिकअप उपलब्धता दिलेली नाही).", hi: "सूचना: इस फ़िल्टर के लिए {district} जिले में कोई पंजीकृत नर्सरी नहीं है। महाराष्ट्र के अन्य जिलों की प्रमाणित नर्सरी दिखाई जा रही हैं (डिलीवरी/पिकअप उपलब्धता नहीं दी गई)।" },
  "ff_dbQueryError": { en: "Database Query Error", mr: "डेटाबेस त्रुटी", hi: "डेटाबेस त्रुटि" },
  "ff_retryQuery": { en: "Retry Query", mr: "पुन्हा प्रयत्न करा", hi: "पुनः प्रयास करें" },
  "ff_matchedCandidatesTitle": { en: "Matched Verified Candidates ({count})", mr: "जुळणाऱ्या प्रमाणित रोपवाटिका ({count})", hi: "मिलान हुए प्रमाणित विकल्प ({count})" },
  "ff_matchedCandidatesSubtitle": { en: "Ranked by locality match, stock fulfillment, budget fit, soil compatibility, and verified rating", mr: "जवळचे स्थान, साठा उपलब्धता, अंदाजपत्रक, माती अनुकूलता आणि रेटिंगनुसार क्रमवारी", hi: "स्थान, स्टॉक उपलब्धता, बजट, मिट्टी अनुकूलता और रेटिंग के अनुसार क्रमबद्ध" },
  "ff_compareSelected": { en: "Compare Selected ({count}/3)", mr: "निवडलेल्यांची तुलना ({count}/३)", hi: "चयनित की तुलना ({count}/3)" },
  "ff_noMatchingNurseriesTitle": { en: "No Nurseries Match These Exact Criteria", mr: "या निकषांनुसार कोणत्याही रोपवाटिका आढळल्या नाहीत", hi: "इन मानदंडों से कोई नर्सरी मेल नहीं खाती" },
  "ff_noMatchingNurseriesDesc": { en: "None of the verified nurseries in the database currently satisfy: Budget ≤ ₹{budget}, Crop \"{crop}\", and positive stock.", mr: "डेटाबेसमधील कोणतीही प्रमाणित रोपवाटिका सध्या हे निकष पूर्ण करत नाही: अंदाजपत्रक ≤ ₹{budget}, पीक \"{crop}\" आणि उपलब्ध साठा.", hi: "डेटाबेस की कोई भी प्रमाणित नर्सरी वर्तमान में इन मानदंडों को पूरा नहीं करती: बजट ≤ ₹{budget}, फसल \"{crop}\" और उपलब्ध स्टॉक।" },
  "ff_selectedCropFallback": { en: "Selected", mr: "निवडलेले", hi: "चयनित" },
  "ff_increaseBudget100": { en: "Increase Budget to ₹100", mr: "अंदाजपत्रक ₹१०० पर्यंत वाढवा", hi: "बजट ₹100 तक बढ़ाएं" },
  "ff_searchAllDistricts": { en: "Search All Maharashtra Districts", mr: "महाराष्ट्रातील सर्व जिल्ह्यांत शोधा", hi: "महाराष्ट्र के सभी जिलों में खोजें" },
  "ff_auditedCenter": { en: "Audited Center", mr: "ऑडिटेड केंद्र", hi: "ऑडिटेड केंद्र" },
  "ff_matchScoreBadge": { en: "{score}% Match", mr: "{score}% जुळणी", hi: "{score}% मिलान" },
  "ff_compare": { en: "Compare", mr: "तुलना करा", hi: "तुलना करें" },
  "ff_supplyFrom": { en: "Supply from {district}", mr: "{district} मधून पुरवठा", hi: "{district} से आपूर्ति" },
  "ff_perSapling": { en: "/ sapling", mr: "/ रोप", hi: "/ पौधा" },
  "ff_minOrderPlants": { en: "Min order: {count} plants", mr: "किमान ऑर्डर: {count} रोपे", hi: "न्यूनतम ऑर्डर: {count} पौधे" },
  "ff_estItemTotalPlants": { en: "Estimated Item Total ({count} plants):", mr: "अंदाजे वस्तू रक्कम ({count} रोपे):", hi: "अनुमानित आइटम कुल ({count} पौधे):" },
  "ff_exclFreightCart": { en: "Excl. freight/taxes • Verified at Cart checkout", mr: "वाहतूक व कर वगळून • कार्ट चेकआउटवेळी पडताळणी", hi: "मालभाड़ा व कर छोड़कर • कार्ट चेकआउट पर सत्यापन" },
  "ff_partialStockEstimate": { en: "Partial stock item estimate ({count} plants max):", mr: "अंशतः साठा अंदाज (कमाल {count} रोपे):", hi: "आंशिक स्टॉक अनुमान (अधिकतम {count} पौधे):" },
  "ff_orderCappedAt": { en: "Order capped at {count} in-stock units", mr: "ऑर्डर उपलब्ध {count} रोपांपुरता मर्यादित", hi: "ऑर्डर उपलब्ध {count} पौधों तक सीमित" },
  "ff_costAfterVerification": { en: "Cost calculated upon stock verification", mr: "साठा पडताळणीनंतर किंमत मोजली जाईल", hi: "स्टॉक सत्यापन के बाद कीमत की गणना होगी" },
  "ff_fullOrderAvailable": { en: "Full order available ({count} in stock)", mr: "संपूर्ण ऑर्डर उपलब्ध ({count} साठा)", hi: "पूर्ण ऑर्डर उपलब्ध ({count} स्टॉक)" },
  "ff_partialStockAvailable": { en: "Partial stock: {available} in stock (Req: {requested})", mr: "अंशतः साठा: {available} उपलब्ध (आवश्यक: {requested})", hi: "आंशिक स्टॉक: {available} उपलब्ध (आवश्यक: {requested})" },
  "ff_compatible": { en: "✓ Compatible ({soil})", mr: "✓ अनुकूल ({soil})", hi: "✓ अनुकूल ({soil})" },
  "ff_uncertain": { en: "Uncertain ({soil})", mr: "अनिश्चित ({soil})", hi: "अनिश्चित ({soil})" },
  "ff_notSpecified": { en: "Not specified", mr: "नमूद नाही", hi: "उल्लिखित नहीं" },
  "ff_distanceLabel": { en: "Distance:", mr: "अंतर:", hi: "दूरी:" },
  "ff_gpsRoadUnavailable": { en: "GPS road distance unavailable", mr: "GPS रस्ते अंतर उपलब्ध नाही", hi: "GPS सड़क दूरी उपलब्ध नहीं" },
  "ff_deliveryPickupLabel": { en: "Delivery / Pickup:", mr: "वितरण / पिकअप:", hi: "डिलीवरी / पिकअप:" },
  "ff_deliveryAvailabilityNotProvided": { en: "Delivery/pickup availability not provided", mr: "वितरण/पिकअप उपलब्धता दिलेली नाही", hi: "डिलीवरी/पिकअप उपलब्धता नहीं दी गई" },
  "ff_bookWithEscrow": { en: "Book with Escrow", mr: "एस्क्रोसह बुक करा", hi: "एस्क्रो के साथ बुक करें" },
  "ff_nurseryCenter": { en: "Nursery Center", mr: "रोपवाटिका केंद्र", hi: "नर्सरी केंद्र" },
  "ff_callNursery": { en: "Call Nursery", mr: "कॉल करा", hi: "कॉल करें" },
  "ff_candidatesSelectedBar": { en: "{count} of 3 Candidates Selected", mr: "३ पैकी {count} पर्याय निवडले", hi: "3 में से {count} विकल्प चुने गए" },
  "ff_compareSideBySide": { en: "Compare Side-by-Side", mr: "समोरासमोर तुलना करा", hi: "आमने-सामने तुलना करें" },
  "ff_clear": { en: "Clear", mr: "काढा", hi: "साफ़ करें" },
  "ff_compareCandidatesModalTitle": { en: "Compare Selected Candidates ({count})", mr: "निवडलेल्या वाणांची तुलना ({count})", hi: "चयनित विकल्पों की तुलना ({count})" },
  "ff_attributes": { en: "Attributes", mr: "वैशिष्ट्ये", hi: "विशेषताएं" },
  "ff_estTotalExclFreight": { en: "Estimated Item Total ({count} plants - Excl. freight)", mr: "अंदाजे वस्तू रक्कम ({count} रोपे - वाहतूक वगळून)", hi: "अनुमानित आइटम कुल ({count} पौधे - मालभाड़ा छोड़कर)" },
  "ff_partialStockShort": { en: "Partial stock: ₹{amount} ({count} max)", mr: "अंशतः साठा: ₹{amount} (कमाल {count})", hi: "आंशिक स्टॉक: ₹{amount} (अधिकतम {count})" },
  "ff_stockAvailability": { en: "Stock Availability", mr: "साठा उपलब्धता", hi: "स्टॉक उपलब्धता" },
  "ff_fullStockShort": { en: "Full ({count})", mr: "पूर्ण ({count})", hi: "पूर्ण ({count})" },
  "ff_partialStockBadge": { en: "Partial ({count})", mr: "अंशतः ({count})", hi: "आंशिक ({count})" },
  "ff_soilCompatibility": { en: "Soil Compatibility", mr: "माती अनुकूलता", hi: "मिट्टी अनुकूलता" },
  "ff_matchScore": { en: "Match Score", mr: "जुळणी गुण", hi: "मिलान स्कोर" },
  "ff_action": { en: "Action", mr: "कृती", hi: "कार्रवाई" },
  "ff_neighboringDistrict": { en: "Neighboring District", mr: "शेजारचा जिल्हा", hi: "पड़ोसी जिला" },
  "ff_gradeAPlus": { en: "Grade A+", mr: "ग्रेड A+", hi: "ग्रेड A+" },
  "ff_loadCropsError": { en: "Unable to load crops from KrushiLink database. Please verify connection.", mr: "कृषी लिंक डेटाबेसमधून पिके लोड करता आली नाहीत. कृपया कनेक्शन तपासा.", hi: "कृषि लिंक डेटाबेस से फसलें लोड नहीं हो सकीं। कृपया कनेक्शन जांचें।" },
  "ff_loadVarietiesError": { en: "Failed to load varieties for {crop}. Please retry.", mr: "{crop} साठी वाण लोड करता आले नाहीत. कृपया पुन्हा प्रयत्न करा.", hi: "{crop} के लिए किस्में लोड नहीं हो सकीं। कृपया पुनः प्रयास करें।" },
  "ff_compareValidationError": { en: "Validation failed. Ensure all selected varieties belong to the same crop.", mr: "पडताळणी अयशस्वी. सर्व निवडलेले वाण एकाच पिकाचे असल्याची खात्री करा.", hi: "सत्यापन विफल। सुनिश्चित करें कि सभी चयनित किस्में एक ही फसल की हैं।" },
  "ff_cultivarCompareBadge": { en: "Cultivar & Variety Comparison", mr: "संकरित वाण पारदर्शक तुलना", hi: "किस्म पारदर्शी तुलना" },
  "ff_comparePageDesc": { en: "Select a crop first, then compare verified varieties of that same crop side-by-side using official database records.", mr: "प्रथम एक पीक निवडा आणि त्यानंतर त्याच पिकाच्या प्रमाणित वाणांची अधिकृत डेटाबेस नोंदींच्या आधारे समोरासमोर तुलना करा.", hi: "पहले एक फसल चुनें, फिर आधिकारिक डेटाबेस रिकॉर्ड के आधार पर उसी फसल की प्रमाणित किस्मों की आमने-सामने तुलना करें।" },
  "ff_selectedCropUpper": { en: "SELECTED CROP", mr: "निवडलेले पीक", hi: "चयनित फसल" },
  "ff_varietiesAvailableCount": { en: "{count} Varieties Available", mr: "{count} वाण उपलब्ध", hi: "{count} किस्में उपलब्ध" },
  "ff_step1SelectCrop": { en: "STEP 1: SELECT CROP", mr: "पायरी १: पीक निवडा", hi: "चरण 1: फसल चुनें" },
  "ff_loadingCropsDb": { en: "Loading crops from database...", mr: "डेटाबेसमधून पिके लोड होत आहेत...", hi: "डेटाबेस से फसलें लोड हो रही हैं..." },
  "ff_varietyCountOne": { en: "1 variety", mr: "१ वाण", hi: "1 किस्म" },
  "ff_varietyCountMany": { en: "{count} varieties", mr: "{count} वाण", hi: "{count} किस्में" },
  "ff_quickSelect": { en: "Quick Select:", mr: "त्वरित निवड:", hi: "त्वरित चयन:" },
  "ff_selectCropHelpDesc": { en: "Choose a crop above to explore its certified varieties. Comparisons are restricted to varieties of the same crop to ensure accurate agronomic analysis.", mr: "कृपया प्रथम वरील ड्रॉपडाउनमधून पीक निवडा. अचूक कृषी विश्लेषणासाठी तुलना फक्त एकाच पिकाच्या वाणांमध्येच करता येते.", hi: "कृपया पहले ऊपर दिए गए ड्रॉपडाउन से फसल चुनें। सटीक कृषि विश्लेषण के लिए तुलना केवल एक ही फसल की किस्मों के बीच होती है।" },
  "ff_selectMin2OfCrop": { en: "Select at least 2 varieties of {crop}", mr: "{crop} चे किमान २ वाण निवडा", hi: "{crop} की कम से कम 2 किस्में चुनें" },
  "ff_select1MoreToCompareWith": { en: "Select at least 1 more variety to compare with {variety}", mr: "{variety} सोबत तुलना करण्यासाठी किमान १ आणखी वाण निवडा", hi: "{variety} के साथ तुलना करने के लिए कम से कम 1 और किस्म चुनें" },
  "ff_readyToCompare": { en: "Ready! {count} varieties of {crop} selected for comparison.", mr: "तयार! तुलनेसाठी {crop} चे {count} वाण निवडले आहेत.", hi: "तैयार! तुलना के लिए {crop} की {count} किस्में चुनी गई हैं।" },
  "ff_validating": { en: "Validating...", mr: "पडताळणी सुरू आहे...", hi: "सत्यापन हो रहा है..." },
  "ff_loadingCropVarieties": { en: "Loading {crop} varieties from database...", mr: "डेटाबेसमधून {crop} चे वाण लोड होत आहेत...", hi: "डेटाबेस से {crop} की किस्में लोड हो रही हैं..." },
  "ff_retryLoading": { en: "Retry Loading", mr: "पुन्हा लोड करा", hi: "पुनः लोड करें" },
  "ff_noVarietiesRegisteredDesc": { en: "No certified varieties are currently registered under \"{crop}\". Try selecting another crop.", mr: "\"{crop}\" अंतर्गत सध्या कोणतेही प्रमाणित वाण नोंदणीकृत नाहीत. कृपया दुसरे पीक निवडा.", hi: "\"{crop}\" के अंतर्गत वर्तमान में कोई प्रमाणित किस्म पंजीकृत नहीं है। कृपया दूसरी फसल चुनें।" },
  "ff_availableCountShort": { en: "({count} Available)", mr: "({count} उपलब्ध)", hi: "({count} उपलब्ध)" },
  "ff_clickCardToSelect": { en: "Click card or checkbox to select", mr: "निवडण्यासाठी कार्ड किंवा चेकबॉक्सवर क्लिक करा", hi: "चुनने के लिए कार्ड या चेकबॉक्स पर क्लिक करें" },
  "ff_verified": { en: "Verified", mr: "पडताळणीकृत", hi: "सत्यापित" },
  "ff_selected": { en: "Selected", mr: "निवडले", hi: "चयनित" },
  "ff_select": { en: "Select", mr: "निवडा", hi: "चुनें" },
  "ff_perPlantSlash": { en: "/ plant", mr: "/ रोप", hi: "/ पौधा" },
  "ff_stockColon": { en: "Stock:", mr: "साठा:", hi: "स्टॉक:" },
  "ff_durationLabel": { en: "Duration:", mr: "कालावधी:", hi: "अवधि:" },
  "ff_allSeason": { en: "All Season", mr: "सर्व हंगाम", hi: "सभी मौसम" },
  "ff_selectedForComparison": { en: "✓ Selected for Comparison", mr: "✓ तुलनेसाठी निवडले", hi: "✓ तुलना के लिए चयनित" },
  "ff_selectToCompare": { en: "+ Select to Compare", mr: "+ तुलनेसाठी निवडा", hi: "+ तुलना के लिए चुनें" },
  "ff_varietiesSelectedHeader": { en: "({count} Varieties Selected)", mr: "({count} वाण निवडले)", hi: "({count} किस्में चयनित)" },
  "ff_addChangeVarieties": { en: "+ Add / Change Varieties", mr: "+ वाण जोडा / बदला", hi: "+ किस्में जोड़ें / बदलें" },
  "ff_removeFromComparison": { en: "Remove from comparison", mr: "तुलनेतून काढा", hi: "तुलना से हटाएं" },
  "ff_agroClimaticFit": { en: "Agro-Climatic Fit", mr: "कृषी-हवामान अनुकूलता", hi: "कृषि-जलवायु अनुकूलता" },
  "ff_agronomicApiField": { en: "Agronomic API field", mr: "कृषीशास्त्र API फील्ड", hi: "कृषि विज्ञान API फ़ील्ड" },
  "ff_apmcMarketRate": { en: "APMC Market Rate", mr: "APMC बाजारभाव", hi: "APMC मंडी भाव" },
  "ff_marketPriceApiField": { en: "Market price API field", mr: "बाजारभाव API फील्ड", hi: "बाज़ार भाव API फ़ील्ड" },
  "ff_selectAndBook": { en: "Select & Book", mr: "निवडा व बुक करा", hi: "चुनें और बुक करें" },

  // =========================================================
  // 15. Seller & Nursery Owner Portals (portal_*)
  // =========================================================
  "portal_openNavMenu": { en: "Open Navigation Menu", mr: "नेव्हिगेशन मेनू उघडा", hi: "नेविगेशन मेनू खोलें" },
  "portal_refreshLiveData": { en: "Refresh Live Data", mr: "थेट माहिती रिफ्रेश करा", hi: "लाइव डेटा रिफ्रेश करें" },
  "portal_syncing": { en: "Syncing...", mr: "सिंक होत आहे...", hi: "सिंक हो रहा है..." },
  "portal_refreshing": { en: "Refreshing...", mr: "रिफ्रेश होत आहे...", hi: "रिफ्रेश हो रहा है..." },
  "portal_previewStore": { en: "Preview Store", mr: "दुकान पूर्वावलोकन", hi: "दुकान पूर्वावलोकन" },
  "portal_previewShopPublicHub": { en: "Preview Shop Public Hub", mr: "दुकानाचे सार्वजनिक पृष्ठ पहा", hi: "दुकान का सार्वजनिक पृष्ठ देखें" },
  "portal_previewPublicHub": { en: "Preview Public Hub", mr: "सार्वजनिक पृष्ठ पहा", hi: "सार्वजनिक पृष्ठ देखें" },
  "portal_previewNurseryListing": { en: "Preview Nursery Public Listing", mr: "रोपवाटिकेचे सार्वजनिक पृष्ठ पहा", hi: "नर्सरी की सार्वजनिक लिस्टिंग देखें" },
  "portal_certifiedMahaAgriDealer": { en: "Certified MahaAgri Dealer", mr: "प्रमाणित महाकृषी विक्रेता", hi: "प्रमाणित महाकृषि डीलर" },
  "portal_mahaAgriCertifiedDealer": { en: "MahaAgri Certified Dealer", mr: "महाकृषी प्रमाणित विक्रेता", hi: "महाकृषि प्रमाणित डीलर" },
  "portal_icarCertified": { en: "ICAR Certified", mr: "ICAR प्रमाणित", hi: "ICAR प्रमाणित" },
  "portal_proprietor": { en: "Proprietor", mr: "मालक", hi: "मालिक" },
  "portal_proprietorName": { en: "Proprietor Name", mr: "मालकाचे नाव", hi: "मालिक का नाम" },
  "portal_license": { en: "License", mr: "परवाना", hi: "लाइसेंस" },
  "portal_dealerLicenseNumber": { en: "Dealer License Number", mr: "विक्रेता परवाना क्रमांक", hi: "डीलर लाइसेंस संख्या" },
  "portal_loadingSellerPortal": { en: "Loading Seller Portal...", mr: "विक्रेता पोर्टल लोड होत आहे...", hi: "विक्रेता पोर्टल लोड हो रहा है..." },
  "portal_connectingMahaAgri": { en: "Connecting to MahaAgri input network", mr: "महाकृषी निविष्ठा नेटवर्कशी जोडले जात आहे", hi: "महाकृषि इनपुट नेटवर्क से जोड़ा जा रहा है" },
  "portal_syncingNurseryPortal": { en: "Synchronizing Nursery Portal...", mr: "रोपवाटिका पोर्टल सिंक होत आहे...", hi: "नर्सरी पोर्टल सिंक हो रहा है..." },
  "portal_syncingNurseryDesc": { en: "Loading real-time orders, seedling stock, and verified accreditation details.", mr: "थेट ऑर्डर्स, रोपांचा साठा आणि प्रमाणित मान्यता तपशील लोड होत आहेत.", hi: "रीयल-टाइम ऑर्डर, पौध स्टॉक और सत्यापित मान्यता विवरण लोड हो रहे हैं।" },
  "portal_authorizedCenterDesc": { en: "Authorized Agricultural Inputs, Certified Seeds, Fertilizers & Crop Protection Center", mr: "अधिकृत कृषी निविष्ठा, प्रमाणित बियाणे, खते आणि पीक संरक्षण केंद्र", hi: "अधिकृत कृषि इनपुट, प्रमाणित बीज, खाद और फसल सुरक्षा केंद्र" },
  "portal_editBusinessProfile": { en: "Edit Business Profile", mr: "व्यवसाय प्रोफाईल संपादित करा", hi: "व्यवसाय प्रोफ़ाइल संपादित करें" },
  "portal_editBusinessProfileDesc": { en: "Update your dealership and contact information displayed to farmers", mr: "शेतकऱ्यांना दिसणारी आपल्या दुकानाची व संपर्काची माहिती अद्ययावत करा", hi: "किसानों को दिखने वाली अपनी डीलरशिप और संपर्क जानकारी अपडेट करें" },
  "portal_shopCenterName": { en: "Shop / Center Name", mr: "दुकान / केंद्राचे नाव", hi: "दुकान / केंद्र का नाम" },
  "portal_shopBusinessName": { en: "Shop / Business Name", mr: "दुकान / व्यवसायाचे नाव", hi: "दुकान / व्यवसाय का नाम" },
  "portal_contactPhone": { en: "Contact Phone", mr: "संपर्क क्रमांक", hi: "संपर्क फ़ोन" },
  "portal_registeredEmail": { en: "Registered Email", mr: "नोंदणीकृत ईमेल", hi: "पंजीकृत ईमेल" },
  "portal_districtLocation": { en: "District / Location", mr: "जिल्हा / ठिकाण", hi: "जिला / स्थान" },
  "portal_districtLocationInput": { en: "District Location", mr: "जिल्हा स्थान", hi: "जिला स्थान" },
  "portal_talukaVillageMarket": { en: "Taluka / Village / Market Location", mr: "तालुका / गाव / बाजारपेठेचे ठिकाण", hi: "तालुका / गांव / बाजार का स्थान" },
  "portal_placeholderNiphadMarket": { en: "e.g. Niphad APMC Market", mr: "उदा. निफाड APMC मार्केट", hi: "उदा. निफाड़ APMC मंडी" },
  "portal_retailerOwnerFallback": { en: "Retailer Owner", mr: "विक्रेता मालक", hi: "खुदरा विक्रेता मालिक" },
  "portal_nurseryOwnerFallback": { en: "Nursery Owner", mr: "रोपवाटिका मालक", hi: "नर्सरी मालिक" },
  "portal_nurseryProprietorFallback": { en: "Nursery Proprietor", mr: "रोपवाटिका मालक", hi: "नर्सरी संचालक" },
  "portal_defaultShopName": { en: "Ram Krushi Seva Kendra", mr: "राम कृषी सेवा केंद्र", hi: "राम कृषि सेवा केंद्र" },
  "portal_defaultKrushiKendra": { en: "Krushi Seva Kendra", mr: "कृषी सेवा केंद्र", hi: "कृषि सेवा केंद्र" },
  "portal_farmerMemberFallback": { en: "Farmer Member", mr: "शेतकरी सदस्य", hi: "किसान सदस्य" },
  "portal_certifiedPlantNursery": { en: "Certified Plant Nursery", mr: "प्रमाणित रोपवाटिका", hi: "प्रमाणित नर्सरी" },
  "portal_defaultMotherOrchard": { en: "KrushiLink Certified Mother Orchard", mr: "कृषी लिंक प्रमाणित मूळ बाग", hi: "कृषि लिंक प्रमाणित मदर ऑर्चर्ड" },
  "portal_defaultAuditBadge": { en: "MahaAgri Audited & ICAR Certified", mr: "महाकृषी तपासणीत व ICAR प्रमाणित", hi: "महाकृषि ऑडिटेड व ICAR प्रमाणित" },
  "portal_mahaAgriAudited": { en: "MahaAgri Audited", mr: "महाकृषी तपासणीत", hi: "महाकृषि ऑडिटेड" },
  "portal_todaysBusinessOverview": { en: "Today's Business Overview", mr: "आजचा व्यवसाय आढावा", hi: "आज का व्यवसाय सारांश" },
  "portal_saleToday": { en: "{count} sale today", mr: "आज {count} विक्री", hi: "आज {count} बिक्री" },
  "portal_salesToday": { en: "{count} sales today", mr: "आज {count} विक्री", hi: "आज {count} बिक्री" },
  "portal_todaysSales": { en: "Today's Sales", mr: "आजची विक्री", hi: "आज की बिक्री" },
  "portal_todaysSalesDesc": { en: "Total value of orders placed today", mr: "आज नोंदवलेल्या ऑर्डर्सचे एकूण मूल्य", hi: "आज दिए गए ऑर्डर का कुल मूल्य" },
  "portal_paymentReceived": { en: "Payment Received", mr: "मिळालेले पेमेंट", hi: "प्राप्त भुगतान" },
  "portal_paymentReceivedDesc": { en: "Actual advance / cash collected", mr: "प्रत्यक्षात जमा झालेली आगाऊ / रोख रक्कम", hi: "वास्तव में प्राप्त अग्रिम / नकद राशि" },
  "portal_outstandingBalance": { en: "Outstanding / Credit", mr: "थकबाकी / उधार", hi: "बकाया / उधार" },
  "portal_outstandingBalanceDesc": { en: "Unpaid balance due on delivery", mr: "वितरणावेळी देय असलेली बाकी रक्कम", hi: "डिलीवरी पर देय शेष राशि" },
  "portal_productsSoldToday": { en: "Products Sold Today", mr: "आज विकलेली उत्पादने", hi: "आज बिके उत्पाद" },
  "portal_unitsLabel": { en: "units", mr: "नग", hi: "इकाइयां" },
  "portal_productsSoldTodayDesc": { en: "Total item units booked today", mr: "आज बुक झालेली एकूण उत्पादने (नग)", hi: "आज बुक की गई कुल इकाइयां" },
  "portal_todaysSoldProducts": { en: "Today's Sold Products", mr: "आज विक्री झालेली उत्पादने", hi: "आज बिक्री हुए उत्पाद" },
  "portal_todaysSoldProductsDesc": { en: "Real-time breakdown of items booked and payments received today", mr: "आज बुक केलेल्या वस्तू व मिळालेल्या पेमेंटचा थेट तपशील", hi: "आज बुक किए गए उत्पादों और प्राप्त भुगतान का लाइव विवरण" },
  "portal_hidePreviousOrders": { en: "Hide Previous Orders", mr: "मागील ऑर्डर्स लपवा", hi: "पिछले ऑर्डर छिपाएं" },
  "portal_viewRecentStoreSales": { en: "View Recent Store Sales ({count})", mr: "अलीकडील विक्री पहा ({count})", hi: "हाल की दुकान बिक्री देखें ({count})" },
  "portal_noProductsSoldToday": { en: "No products sold yet today.", mr: "आज अद्याप कोणतीही विक्री झालेली नाही.", hi: "आज अभी तक कोई उत्पाद नहीं बिका है।" },
  "portal_noProductsSoldTodayDesc": { en: "When farmers purchase seeds, fertilizers or tools from your shop today, the live sale details and payment status will appear here instantly.", mr: "आज शेतकऱ्यांनी आपल्या दुकानातून बियाणे, खते किंवा अवजारे खरेदी करताच थेट विक्री तपशील आणि पेमेंट स्थिती येथे दिसेल.", hi: "जब किसान आज आपकी दुकान से बीज, खाद या उपकरण खरीदेंगे, तो लाइव बिक्री विवरण और भुगतान स्थिति यहाँ तुरंत दिखाई देगी।" },
  "portal_inspectRecentStoreOrders": { en: "Inspect Recent Store Orders ({count}) →", mr: "अलीकडील दुकान ऑर्डर्स पहा ({count}) →", hi: "हाल के दुकान ऑर्डर देखें ({count}) →" },
  "portal_orderNumberCol": { en: "Order #", mr: "ऑर्डर क्र.", hi: "ऑर्डर #" },
  "portal_orderIdCol": { en: "Order ID", mr: "ऑर्डर आयडी", hi: "ऑर्डर आईडी" },
  "portal_productName": { en: "Product Name", mr: "उत्पादनाचे नाव", hi: "उत्पाद का नाम" },
  "portal_categoryCol": { en: "Category", mr: "प्रकार", hi: "श्रेणी" },
  "portal_orderAmountCol": { en: "Order Amount", mr: "ऑर्डर रक्कम", hi: "ऑर्डर राशि" },
  "portal_amountCol": { en: "Amount", mr: "रक्कम", hi: "राशि" },
  "portal_paymentStatusCol": { en: "Payment Status", mr: "पेमेंट स्थिती", hi: "भुगतान स्थिति" },
  "portal_orderStatusCol": { en: "Order Status", mr: "ऑर्डर स्थिती", hi: "ऑर्डर स्थिति" },
  "portal_unpaidCredit": { en: "Unpaid / Credit", mr: "बाकी / उधार", hi: "अवैतनिक / उधार" },
  "portal_fullyPaid": { en: "Fully Paid", mr: "पूर्ण भरले", hi: "पूर्ण भुगतान" },
  "portal_partiallyPaidDue": { en: "Partially Paid (₹{amount} Due)", mr: "अंशतः भरले (₹{amount} बाकी)", hi: "आंशिक भुगतान (₹{amount} शेष)" },
  "portal_agriInputs": { en: "Agri Inputs", mr: "कृषी निविष्ठा", hi: "कृषि इनपुट" },
  "portal_categoryWiseStock": { en: "Category-wise Stock", mr: "गटवार साठा", hi: "श्रेणी-वार स्टॉक" },
  "portal_categoryWiseStockDesc": { en: "Available agricultural inputs grouped by category with inventory actions", mr: "गटानुसार उपलब्ध कृषी निविष्ठा व साठा व्यवस्थापन पर्याय", hi: "इन्वेंट्री विकल्पों के साथ श्रेणी के अनुसार उपलब्ध कृषि इनपुट" },
  "portal_openInventoryHub": { en: "Open Inventory Hub →", mr: "साठा व्यवस्थापन उघडा →", hi: "इन्वेंट्री हब खोलें →" },
  "portal_varietiesCount": { en: "{count} varieties", mr: "{count} वाण", hi: "{count} किस्में" },
  "portal_itemsCount": { en: "{count} items", mr: "{count} वस्तू", hi: "{count} आइटम" },
  "portal_packetsInStock": { en: "packets available in stock", mr: "पाकिटे साठ्यात उपलब्ध", hi: "पैकेट स्टॉक में उपलब्ध" },
  "portal_bagsLitresAvailable": { en: "bags / litres available", mr: "बॅग व लिटर उपलब्ध", hi: "बैग / लीटर उपलब्ध" },
  "portal_bottlesPacketsAvailable": { en: "bottles / packets available", mr: "बाटल्या व पाकिटे उपलब्ध", hi: "बोतलें / पैकेट उपलब्ध" },
  "portal_manageSeedsInventory": { en: "Manage Seeds in Inventory →", mr: "बियाणे साठा व्यवस्थापित करा →", hi: "इन्वेंट्री में बीज प्रबंधित करें →" },
  "portal_manageFertilizersInventory": { en: "Manage Fertilizers in Inventory →", mr: "खते साठा व्यवस्थापित करा →", hi: "इन्वेंट्री में खाद प्रबंधित करें →" },
  "portal_manageCropProtectionInventory": { en: "Manage Crop Protection in Inventory →", mr: "पीक संरक्षण साठा व्यवस्थापित करा →", hi: "इन्वेंट्री में फसल सुरक्षा प्रबंधित करें →" },
  "portal_catSeeds": { en: "Seeds", mr: "बियाणे", hi: "बीज" },
  "portal_catFertilizers": { en: "Fertilizers", mr: "खते", hi: "खाद" },
  "portal_catCropProtection": { en: "Crop Protection", mr: "पीक संरक्षण", hi: "फसल सुरक्षा" },
  "portal_subcatPesticides": { en: "Pesticides", mr: "कीटकनाशके", hi: "कीटनाशक" },
  "portal_subcatFungicides": { en: "Fungicides", mr: "बुरशीनाशके", hi: "फफूंदनाशक" },
  "portal_subcatInsecticides": { en: "Insecticides", mr: "जंतूनाशके", hi: "कृमिनाशक / कीटनाशक" },
  "portal_catVegetableCrop": { en: "Vegetable Crop", mr: "भाजीपाला पीक", hi: "सब्ज़ी फसल" },
  "portal_catFruitCrop": { en: "Fruit Crop", mr: "फळपीक", hi: "फल फसल" },
  "portal_catFlowerCrop": { en: "Flower Crop", mr: "फूलशेती पीक", hi: "फूल फसल" },
  "portal_catCashCrop": { en: "Cash Crop", mr: "नगदी पीक", hi: "नकदी फसल" },
  "portal_catForestryPlantation": { en: "Forestry & Plantation", mr: "वनशेती व लागवड", hi: "वानिकी व वृक्षारोपण" },
  "portal_customerOrdersMgmt": { en: "Customer Orders Management", mr: "ग्राहक ऑर्डर्स व्यवस्थापन", hi: "ग्राहक ऑर्डर प्रबंधन" },
  "portal_customerOrdersMgmtDesc": { en: "Review live farmer bookings, verify escrow advance, and manage delivery fulfillment", mr: "थेट शेतकरी बुकिंग तपासा, एस्क्रो आगाऊ रक्कम पडताळा आणि वितरण व्यवस्थापित करा", hi: "लाइव किसान बुकिंग की समीक्षा करें, एस्क्रो अग्रिम सत्यापित करें और डिलीवरी प्रबंधित करें" },
  "portal_refreshOrders": { en: "Refresh Orders", mr: "ऑर्डर्स रिफ्रेश करा", hi: "ऑर्डर रिफ्रेश करें" },
  "portal_allOrders": { en: "All Orders", mr: "सर्व ऑर्डर्स", hi: "सभी ऑर्डर" },
  "portal_statusCollected": { en: "Collected", mr: "घेतले (पिकअप पूर्ण)", hi: "प्राप्त किया गया" },
  "portal_statusPaidCash": { en: "Paid (Cash)", mr: "भरले (रोख)", hi: "भुगतान पूर्ण (नकद)" },
  "portal_statusEscrowSettled": { en: "Escrow Settled", mr: "एस्क्रो जमा पूर्ण", hi: "एस्क्रो निपटान पूर्ण" },
  "portal_statusPaidInFull": { en: "Paid in Full", mr: "पूर्ण भुगतान झाले", hi: "पूर्ण भुगतान" },
  "portal_statusCashPendingShop": { en: "Cash Pending at Shop", mr: "दुकानात रोख देयक बाकी", hi: "दुकान पर नकद बाकी" },
  "portal_statusCashPendingDelivery": { en: "Cash Pending on Delivery", mr: "वितरणावर रोख देयक बाकी", hi: "डिलीवरी पर नकद बाकी" },
  "portal_statusEscrowAdvancePaid": { en: "Escrow Advance Paid", mr: "एस्क्रो आगाऊ भरले", hi: "एस्क्रो अग्रिम भुगतान" },
  "portal_statusCashOnStore": { en: "Cash on Store", mr: "दुकानात रोख", hi: "दुकान पर नकद" },
  "portal_statusOnlineEscrow": { en: "Online Escrow", mr: "ऑनलाइन एस्क्रो", hi: "ऑनलाइन एस्क्रो" },
  "portal_statusOnlinePayment": { en: "Online Payment", mr: "ऑनलाइन पेमेंट", hi: "ऑनलाइन भुगतान" },
  "portal_statusPendingPayAtStore": { en: "Pending / Pay at Store", mr: "प्रलंबित / दुकानात भरा", hi: "लंबित / दुकान पर भुगतान" },
  "portal_searchOrdersPlaceholder": { en: "Search by Order ID, Farmer Name, Phone, Item...", mr: "ऑर्डर आयडी, शेतकऱ्याचे नाव, मोबाईल किंवा वस्तूने शोधा...", hi: "ऑर्डर आईडी, किसान नाम, फ़ोन या वस्तु से खोजें..." },
  "portal_allDates": { en: "All Dates", mr: "सर्व तारखा", hi: "सभी तिथियां" },
  "portal_today": { en: "Today", mr: "आज", hi: "आज" },
  "portal_last7Days": { en: "Last 7 Days", mr: "मागील ७ दिवस", hi: "पिछले 7 दिन" },
  "portal_last30Days": { en: "Last 30 Days", mr: "मागील ३० दिवस", hi: "पिछले 30 दिन" },
  "portal_showingBookings": { en: "Showing {filtered} of {total} bookings", mr: "{total} पैकी {filtered} बुकिंग दर्शवत आहे", hi: "{total} में से {filtered} बुकिंग दिखाई जा रही हैं" },
  "portal_resetFiltersShowAll": { en: "Reset Filters & Show All Orders", mr: "फिल्टर रीसेट करा व सर्व ऑर्डर्स पहा", hi: "फ़िल्टर रीसेट करें और सभी ऑर्डर देखें" },
  "portal_emptySearchOrdersTitle": { en: "No orders matching \"{query}\"", mr: "\"{query}\" शी जुळणाऱ्या ऑर्डर्स आढळल्या नाहीत", hi: "\"{query}\" से मेल खाने वाले कोई ऑर्डर नहीं मिले" },
  "portal_emptySearchOrdersDesc": { en: "We could not find any customer orders matching your search query. Try clearing the search term.", mr: "आपल्या शोधानुसार कोणत्याही ग्राहक ऑर्डर्स आढळल्या नाहीत. कृपया शोध बदलून पहा.", hi: "आपकी खोज के अनुरूप कोई ग्राहक ऑर्डर नहीं मिला। कृपया खोज शब्द हटाकर देखें।" },
  "portal_emptyConfirmedTitle": { en: "No new orders awaiting confirmation.", mr: "पुष्टीसाठी प्रलंबित नवीन ऑर्डर्स नाहीत.", hi: "पुष्टि की प्रतीक्षा में कोई नया ऑर्डर नहीं है।" },
  "portal_emptyConfirmedDesc": { en: "New orders placed by farmers in your region will appear here for you to accept or reject.", mr: "आपल्या भागातील शेतकऱ्यांच्या नवीन ऑर्डर्स स्वीकारण्यासाठी किंवा नाकारण्यासाठी येथे दिसतील.", hi: "आपके क्षेत्र के किसानों के नए ऑर्डर स्वीकार या अस्वीकार करने के लिए यहाँ दिखेंगे।" },
  "portal_emptyProcessingTitle": { en: "No orders are currently being packed or processed.", mr: "सध्या कोणतीही ऑर्डर पॅक किंवा प्रक्रियेत नाही.", hi: "वर्तमान में कोई ऑर्डर पैक या प्रक्रिया में नहीं है।" },
  "portal_emptyProcessingDesc": { en: "Accepted orders that are currently in preparation will appear here.", mr: "स्वीकारलेल्या आणि तयारी सुरू असलेल्या ऑर्डर्स येथे दिसतील.", hi: "स्वीकार किए गए और तैयारी में चल रहे ऑर्डर यहाँ दिखेंगे।" },
  "portal_emptyPickupTitle": { en: "No orders are currently waiting for pickup.", mr: "सध्या पिकअपसाठी प्रलंबित ऑर्डर्स नाहीत.", hi: "वर्तमान में पिकअप के लिए कोई ऑर्डर प्रतीक्षा में नहीं है।" },
  "portal_emptyPickupDesc": { en: "Store pickup orders marked ready for customer collection will appear here.", mr: "ग्राहकांना नेण्यासाठी तयार केलेल्या दुकान पिकअप ऑर्डर्स येथे दिसतील.", hi: "ग्राहकों द्वारा लेने के लिए तैयार स्टोर पिकअप ऑर्डर यहाँ दिखेंगे।" },
  "portal_emptyDispatchedTitle": { en: "No orders are currently out for delivery.", mr: "सध्या कोणतीही ऑर्डर वितरणासाठी रवाना नाही.", hi: "वर्तमान में कोई ऑर्डर डिलीवरी के लिए नहीं निकला है।" },
  "portal_emptyDispatchedDesc": { en: "Orders dispatched to delivery partners or transit vehicles will appear here.", mr: "वितरणासाठी पाठवलेल्या किंवा मार्गावरील ऑर्डर्स येथे दिसतील.", hi: "डिलीवरी पार्टनर या वाहनों द्वारा भेजे गए ऑर्डर यहाँ दिखेंगे।" },
  "portal_emptyDeliveredTitle": { en: "No delivered orders found.", mr: "पोहोचवलेल्या ऑर्डर्स आढळल्या नाहीत.", hi: "कोई वितरित ऑर्डर नहीं मिला।" },
  "portal_emptyDeliveredDesc": { en: "Home delivery orders successfully delivered to farm locations will appear here.", mr: "शेतावर यशस्वीरित्या पोहोचवलेल्या घरपोच ऑर्डर्स येथे दिसतील.", hi: "खेतों तक सफलतापूर्वक पहुँचाए गए होम डिलीवरी ऑर्डर यहाँ दिखेंगे।" },
  "portal_emptyCollectedTitle": { en: "No collected orders found.", mr: "घेतलेल्या (पिकअप पूर्ण) ऑर्डर्स आढळल्या नाहीत.", hi: "कोई प्राप्त (पिकअप पूर्ण) ऑर्डर नहीं मिला।" },
  "portal_emptyCollectedDesc": { en: "Store pickup orders collected by buyers will appear here.", mr: "खरेदीदारांनी दुकानातून घेतलेल्या ऑर्डर्स येथे दिसतील.", hi: "खरीदारों द्वारा दुकान से लिए गए ऑर्डर यहाँ दिखेंगे।" },
  "portal_emptyCancelledTitle": { en: "No cancelled orders found.", mr: "रद्द केलेल्या ऑर्डर्स आढळल्या नाहीत.", hi: "कोई रद्द ऑर्डर नहीं मिला।" },
  "portal_emptyCancelledDesc": { en: "Orders cancelled by customers will appear here.", mr: "ग्राहकांनी रद्द केलेल्या ऑर्डर्स येथे दिसतील.", hi: "ग्राहकों द्वारा रद्द किए गए ऑर्डर यहाँ दिखेंगे।" },
  "portal_emptyRejectedTitle": { en: "No rejected orders found.", mr: "नाकारलेल्या ऑर्डर्स आढळल्या नाहीत.", hi: "कोई अस्वीकृत ऑर्डर नहीं मिला।" },
  "portal_emptyRejectedDesc": { en: "Orders rejected by your shop will appear here.", mr: "आपल्या दुकानाने नाकारलेल्या ऑर्डर्स येथे दिसतील.", hi: "आपकी दुकान द्वारा अस्वीकृत किए गए ऑर्डर यहाँ दिखेंगे।" },
  "portal_emptyAllOrdersTitle": { en: "No customer orders yet.", mr: "अद्याप कोणत्याही ग्राहक ऑर्डर्स नाहीत.", hi: "अभी तक कोई ग्राहक ऑर्डर नहीं है।" },
  "portal_emptyAllOrdersDesc": { en: "Incoming orders placed by farmers in your region will appear here.", mr: "आपल्या भागातील शेतकऱ्यांच्या येणाऱ्या ऑर्डर्स येथे दिसतील.", hi: "आपके क्षेत्र के किसानों द्वारा दिए गए ऑर्डर यहाँ दिखेंगे।" },
  "portal_itemsBookingCount": { en: "{count} Items Booking", mr: "{count} वस्तूंची बुकिंग", hi: "{count} वस्तुओं की बुकिंग" },
  "portal_viewBookingDetailsTitle": { en: "View Complete Booking Details", mr: "पूर्ण बुकिंग तपशील पहा", hi: "पूरा बुकिंग विवरण देखें" },
  "portal_detailsBtn": { en: "Details", mr: "तपशील", hi: "विवरण" },
  "portal_standardGrade": { en: "Standard Grade", mr: "प्रमाणित दर्जा", hi: "मानक ग्रेड" },
  "portal_customerLabel": { en: "Customer", mr: "ग्राहक", hi: "ग्राहक" },
  "portal_contactLabel": { en: "Contact", mr: "संपर्क", hi: "संपर्क" },
  "portal_onFile": { en: "On file", mr: "नोंदीत उपलब्ध", hi: "रिकॉर्ड में उपलब्ध" },
  "portal_pickupCounter": { en: "Pickup Counter", mr: "पिकअप काउंटर", hi: "पिकअप काउंटर" },
  "portal_shopFrontCounter": { en: "Shop Front Counter", mr: "दुकानाचे मुख्य काउंटर", hi: "दुकान का मुख्य काउंटर" },
  "portal_instructionsLabel": { en: "Instructions", mr: "सूचना", hi: "निर्देश" },
  "portal_farmDeliveryAddress": { en: "Farm Delivery Address", mr: "शेतावर वितरण पत्ता", hi: "खेत डिलीवरी पता" },
  "portal_districtOnFile": { en: "District on file", mr: "नोंदीत जिल्हा", hi: "रिकॉर्ड में जिला" },
  "portal_includesDeliveryFee": { en: "(Includes ₹{fee} delivery fee)", mr: "(₹{fee} वितरण शुल्कासह)", hi: "(₹{fee} डिलीवरी शुल्क सहित)" },
  "portal_itemsSubtotal": { en: "Items Subtotal", mr: "वस्तूंची उपएकूण रक्कम", hi: "वस्तुओं का उप-योग" },
  "portal_deliveryFee": { en: "Delivery Fee", mr: "वितरण शुल्क", hi: "डिलीवरी शुल्क" },
  "portal_escrowAdvance": { en: "Escrow Advance", mr: "एस्क्रो आगाऊ", hi: "एस्क्रो अग्रिम" },
  "portal_dueCashAtStore": { en: "Due in Cash at Store: ", mr: "दुकानात रोख देय: ", hi: "दुकान पर नकद देय: " },
  "portal_dueCashOnDelivery": { en: "Due in Cash on Delivery: ", mr: "वितरणावर रोख देय: ", hi: "डिलीवरी पर नकद देय: " },
  "portal_dueUponDelivery": { en: "Due upon Delivery: ", mr: "वितरणावेळी देय: ", hi: "डिलीवरी पर देय: " },
  "portal_totalUnits": { en: "Total Units", mr: "एकूण नग", hi: "कुल इकाइयां" },
  "portal_startProcessing": { en: "Start Processing", mr: "प्रक्रिया सुरू करा", hi: "प्रक्रिया शुरू करें" },
  "portal_acceptOrder": { en: "Accept Order", mr: "ऑर्डर स्वीकारा", hi: "ऑर्डर स्वीकार करें" },
  "portal_markReadyForPickup": { en: "✓ Mark Ready for Pickup", mr: "✓ पिकअपसाठी तयार म्हणून चिन्हांकित करा", hi: "✓ पिकअप के लिए तैयार चिह्नित करें" },
  "portal_confirmHandoverCollected": { en: "✓ Confirm Handover / Collected", mr: "✓ हस्तांतरण / पिकअप पूर्ण", hi: "✓ सुपुर्दगी / पिकअप की पुष्टि करें" },
  "portal_orderCollectedByBuyer": { en: "✓ Order Collected by Buyer", mr: "✓ खरेदीदाराने ऑर्डर घेतली", hi: "✓ खरीदार द्वारा ऑर्डर प्राप्त किया गया" },
  "portal_markDispatched": { en: "🚚 Mark Dispatched", mr: "🚚 पाठवले म्हणून चिन्हांकित करा", hi: "🚚 डिस्पैच चिह्नित करें" },
  "portal_confirmDelivered": { en: "✓ Confirm Delivered", mr: "✓ वितरण पूर्ण झाल्याची पुष्टी करा", hi: "✓ डिलीवरी पूर्ण की पुष्टि करें" },
  "portal_orderDeliveredToFarm": { en: "✓ Order Delivered to Farm", mr: "✓ शेतावर ऑर्डर पोहोचली", hi: "✓ खेत पर ऑर्डर डिलीवर हुआ" },
  "portal_orderCancelledBanner": { en: "✕ Order Cancelled", mr: "✕ ऑर्डर रद्द झाली", hi: "✕ ऑर्डर रद्द हुआ" },
  "portal_orderRejectedBanner": { en: "✕ Order Rejected", mr: "✕ ऑर्डर नाकारली", hi: "✕ ऑर्डर अस्वीकृत हुआ" },
  "portal_confirmCashReceived": { en: "💵 Confirm Cash Received", mr: "💵 रोख रक्कम मिळाल्याची पुष्टी करा", hi: "💵 नकद प्राप्ति की पुष्टि करें" },
  "portal_inventoryStockMgmt": { en: "Inventory & Stock Management", mr: "साठा व इन्व्हेंटरी व्यवस्थापन", hi: "इन्वेंट्री और स्टॉक प्रबंधन" },
  "portal_totalListedProducts": { en: "Total listed products", mr: "एकूण नोंदवलेली उत्पादने", hi: "कुल सूचीबद्ध उत्पाद" },
  "portal_totalAvailableStock": { en: "Total available stock", mr: "एकूण उपलब्ध साठा", hi: "कुल उपलब्ध स्टॉक" },
  "portal_searchProductBrand": { en: "Search product, brand...", mr: "उत्पादन किंवा कंपनी शोधा...", hi: "उत्पाद या ब्रांड खोजें..." },
  "portal_allCategories": { en: "All Categories", mr: "सर्व प्रकार", hi: "सभी श्रेणियां" },
  "portal_allSubcategories": { en: "All Subcategories", mr: "सर्व उपप्रकार", hi: "सभी उपश्रेणियां" },
  "portal_addProduct": { en: "Add Product", mr: "उत्पादन जोडा", hi: "उत्पाद जोड़ें" },
  "portal_noProductsFound": { en: "No products found", mr: "कोणतीही उत्पादने आढळली नाहीत", hi: "कोई उत्पाद नहीं मिला" },
  "portal_noProductsMatchFilter": { en: "No items match your active filters. Try clearing search or category filter.", mr: "निवडलेल्या फिल्टरनुसार कोणतीही उत्पादने नाहीत. शोध किंवा प्रकार फिल्टर काढून पहा.", hi: "आपके सक्रिय फ़िल्टर से कोई वस्तु मेल नहीं खाती। खोज या श्रेणी फ़िल्टर हटाकर देखें।" },
  "portal_addFirstProductHint": { en: "Click \"Add Product\" above to list agricultural products in your inventory.", mr: "आपल्या साठ्यात कृषी उत्पादने जोडण्यासाठी वरील \"उत्पादन जोडा\" बटणावर क्लिक करा.", hi: "अपनी इन्वेंट्री में कृषि उत्पाद जोड़ने के लिए ऊपर \"उत्पाद जोड़ें\" पर क्लिक करें।" },
  "portal_productAndVarietyCol": { en: "Product & Variety", mr: "उत्पादन आणि वाण", hi: "उत्पाद और किस्म" },
  "portal_priceRupeeCol": { en: "Price (₹)", mr: "किंमत (₹)", hi: "कीमत (₹)" },
  "portal_stockActionsCol": { en: "Stock Actions", mr: "साठा कृती", hi: "स्टॉक कार्रवाई" },
  "portal_lowBadge": { en: "Low", mr: "कमी", hi: "कम" },
  "portal_lowStockAlert": { en: "Low stock alert", mr: "कमी साठा सूचना", hi: "कम स्टॉक चेतावनी" },
  "portal_plusStock": { en: "+ Stock", mr: "+ साठा", hi: "+ स्टॉक" },
  "portal_minusStock": { en: "- Stock", mr: "- साठा", hi: "- स्टॉक" },
  "portal_increaseStockTitle": { en: "Increase Stock (+)", mr: "साठा वाढवा (+)", hi: "स्टॉक बढ़ाएं (+)" },
  "portal_reduceStockTitle": { en: "Reduce Stock (-)", mr: "साठा कमी करा (-)", hi: "स्टॉक घटाएं (-)" },
  "portal_adjustStockBtn": { en: "Adjust", mr: "बदला", hi: "समायोजित करें" },
  "portal_adjustTotalStockTitle": { en: "Adjust Total Stock", mr: "एकूण साठा बदला", hi: "कुल स्टॉक समायोजित करें" },
  "portal_editProductDetailsTitle": { en: "Edit Product Details", mr: "उत्पादन तपशील संपादित करा", hi: "उत्पाद विवरण संपादित करें" },
  "portal_deleteListingTitle": { en: "Delete Listing", mr: "नोंद हटवा", hi: "लिस्टिंग हटाएं" },
  "portal_fulfilmentDeliveryTitle": { en: "Order Fulfilment & Delivery Preferences", mr: "ऑर्डर पूर्तता व वितरण व्यवस्थापन", hi: "ऑर्डर पूर्ति और डिलीवरी प्राथमिकताएं" },
  "portal_fulfilmentDeliveryDesc": { en: "Configure whether farmers collect orders at your shop, receive farm delivery, or both, with independent payment settings.", mr: "स्वतंत्र पेमेंट सेटिंग्जसह शेतकरी दुकानातून ऑर्डर घेतील, शेतावर डिलिव्हरी मिळवतील किंवा दोन्ही पर्याय उपलब्ध असतील ते ठरवा.", hi: "स्वतंत्र भुगतान सेटिंग्स के साथ तय करें कि किसान दुकान से ऑर्डर लेंगे, खेत पर डिलीवरी पाएंगे, या दोनों विकल्प होंगे।" },
  "portal_fulfilmentModeLabel": { en: "1. Fulfilment Mode", mr: "१. पूर्तता पद्धत निवडा", hi: "1. पूर्ति मोड चुनें" },
  "portal_storePickupOnly": { en: "Store Pickup Only", mr: "फक्त दुकानातून पिकअप", hi: "केवल दुकान से पिकअप" },
  "portal_storePickupOnlyDesc": { en: "Customers book online and collect orders at your shop. No home delivery offered.", mr: "ग्राहक ऑनलाइन बुकिंग करतात आणि आपल्या दुकानातून ऑर्डर घेतात. घरपोच वितरण नाही.", hi: "ग्राहक ऑनलाइन बुक करते हैं और आपकी दुकान से ऑर्डर लेते हैं। होम डिलीवरी उपलब्ध नहीं है।" },
  "portal_homeDeliveryOnly": { en: "Home Delivery Only", mr: "फक्त घरपोच वितरण", hi: "केवल होम डिलीवरी" },
  "portal_homeDeliveryOnlyDesc": { en: "You deliver orders directly to the customer's farm. In-store pickup is unavailable.", mr: "आपण ऑर्डर्स थेट ग्राहकाच्या शेतावर पोहोचवता. दुकानातून पिकअप उपलब्ध नाही.", hi: "आप सीधे ग्राहक के खेत तक ऑर्डर पहुंचाते हैं। दुकान से पिकअप उपलब्ध नहीं है।" },
  "portal_bothAvailable": { en: "Both Available", mr: "दोन्ही उपलब्ध", hi: "दोनों उपलब्ध" },
  "portal_bothAvailableDesc": { en: "Customers can choose either Store Pickup or Home Delivery during checkout.", mr: "चेकआउट दरम्यान ग्राहक दुकानातून पिकअप किंवा घरपोच वितरण यापैकी कोणताही पर्याय निवडू शकतात.", hi: "चेकआउट के दौरान ग्राहक दुकान से पिकअप या होम डिलीवरी में से कोई भी विकल्प चुन सकते हैं।" },
  "portal_storePickupDetails": { en: "Store Pickup Details", mr: "दुकान पिकअप तपशील", hi: "दुकान पिकअप विवरण" },
  "portal_shopPickupAddress": { en: "Shop Pickup Address", mr: "दुकानाचा पिकअप पत्ता", hi: "दुकान का पिकअप पता" },
  "portal_placeholderPickupAddress": { en: "e.g. Shop No. 12, APMC Market Yard, Dindori Road, Nashik", mr: "उदा. दुकान क्र. १२, APMC मार्केट यार्ड, दिंडोरी रोड, नाशिक", hi: "उदा. दुकान सं. 12, APMC मंडी यार्ड, डिंडोरी रोड, नासिक" },
  "portal_shopOpeningHours": { en: "Shop Opening & Pickup Hours", mr: "दुकान उघडण्याची व पिकअप वेळ", hi: "दुकान खुलने और पिकअप का समय" },
  "portal_placeholderPickupHours": { en: "e.g. 9:00 AM - 7:30 PM (Mon - Sat)", mr: "उदा. सकाळी ९:०० - सायंकाळी ७:३० (सोम - शनि)", hi: "उदा. सुबह 9:00 - शाम 7:30 (सोम - शनि)" },
  "portal_pickupInstructionsForFarmers": { en: "Pickup Instructions for Farmers", mr: "शेतकऱ्यांसाठी पिकअप सूचना", hi: "किसानों के लिए पिकअप निर्देश" },
  "portal_placeholderPickupInstructions": { en: "e.g. Please bring your Order ID or booking SMS to the front billing counter. Loading support is available.", mr: "उदा. कृपया मुख्य बिलिंग काउंटरवर आपला ऑर्डर आयडी किंवा बुकिंग SMS आणा. लोडिंग सहाय्य उपलब्ध आहे.", hi: "उदा. कृपया मुख्य बिलिंग काउंटर पर अपना ऑर्डर आईडी या बुकिंग SMS लाएं। लोडिंग सहायता उपलब्ध है।" },
  "portal_homeDeliveryDetails": { en: "Home Delivery Details", mr: "शेतावर डिलिव्हरी तपशील", hi: "होम डिलीवरी विवरण" },
  "portal_deliveryRadiusKm": { en: "Delivery Radius (km)", mr: "वितरण परिसर (कि.मी.)", hi: "डिलीवरी दायरा (किमी)" },
  "portal_placeholderRadius": { en: "e.g. 25", mr: "उदा. 25", hi: "उदा. 25" },
  "portal_deliveryRadiusHint": { en: "Optional: Radius served around your shop", mr: "ऐच्छिक: आपल्या दुकानाभोवतीची वितरण मर्यादा", hi: "वैकल्पिक: आपकी दुकान के आसपास सेवा क्षेत्र" },
  "portal_standardDeliveryCharges": { en: "Standard Delivery Charges (₹)", mr: "नियमित वितरण शुल्क (₹)", hi: "मानक डिलीवरी शुल्क (₹)" },
  "portal_placeholderDeliveryCharge": { en: "e.g. 50.00 (or 0 for Free Delivery)", mr: "उदा. 50.00 (मोफत वितरणासाठी 0)", hi: "उदा. 50.00 (निःशुल्क डिलीवरी के लिए 0)" },
  "portal_deliveryChargeHint": { en: "Added to order total during checkout", mr: "चेकआउट करताना एकूण रकमेत जोडले जाते", hi: "चेकआउट के दौरान ऑर्डर कुल में जोड़ा जाता है" },
  "portal_minDeliveryOrderAmount": { en: "Minimum Order Amount for Delivery (₹)", mr: "वितरणासाठी किमान ऑर्डर रक्कम (₹)", hi: "डिलीवरी के लिए न्यूनतम ऑर्डर राशि (₹)" },
  "portal_placeholderMinDelivery": { en: "e.g. 500 (or 0 for no minimum)", mr: "उदा. 500 (मर्यादा नसल्यास 0)", hi: "उदा. 500 (न्यूनतम न होने पर 0)" },
  "portal_minDeliveryHint": { en: "Optional minimum cart subtotal required", mr: "ऐच्छिक किमान खरेदी रक्कम आवश्यक", hi: "वैकल्पिक न्यूनतम कार्ट उप-योग आवश्यक" },
  "portal_acceptedPaymentMethods": { en: "4. Accepted Payment Methods (Independent Configuration)", mr: "४. स्वीकारल्या जाणाऱ्या देयक पद्धती (स्वतंत्र सेटिंग)", hi: "4. स्वीकार की जाने वाली भुगतान विधियां (स्वतंत्र सेटिंग)" },
  "portal_acceptedPaymentMethodsDesc": { en: "Select which payment methods you accept. Fulfilment and payment methods operate independently.", mr: "आपण कोणत्या देयक पद्धती स्वीकारता ते निवडा. पूर्तता आणि देयक पद्धती स्वतंत्रपणे कार्य करतात.", hi: "चुनें कि आप कौन सी भुगतान विधियां स्वीकार करते हैं। पूर्ति और भुगतान विधियां स्वतंत्र रूप से काम करती हैं।" },
  "portal_enableOnlinePayment": { en: "Enable Online Payment (Kisan Escrow Protected)", mr: "ऑनलाइन पेमेंट सुरू करा (एस्क्रो सुरक्षित)", hi: "ऑनलाइन भुगतान सक्षम करें (किसान एस्क्रो सुरक्षित)" },
  "portal_enableOnlinePaymentDesc": { en: "UPI, Card & Net Banking. Advance is locked in Kisan Escrow and disbursed safely to your bank account upon delivery sign-off.", mr: "UPI, कार्ड आणि नेट बँकिंग. आगाऊ रक्कम एस्क्रोमध्ये सुरक्षित ठेवली जाते आणि वितरण पूर्ण झाल्यावर आपल्या बँक खात्यात जमा होते.", hi: "UPI, कार्ड और नेट बैंकिंग। अग्रिम राशि किसान एस्क्रो में सुरक्षित रहती है और डिलीवरी पुष्टि के बाद आपके बैंक खाते में जमा होती है।" },
  "portal_enableCashPayment": { en: "Enable Cash Payment", mr: "रोख देयक सुरू करा", hi: "नकद भुगतान सक्षम करें" },
  "portal_enableCashPaymentDesc": { en: "Direct settlement: For Store Pickup, collected at shop counter. For Home Delivery, collected on delivery (Cash on Delivery).", mr: "थेट जमा: दुकान पिकअपसाठी काउंटरवर आणि घरपोच वितरणासाठी डिलिव्हरीवेळी रोख रक्कम (COD).", hi: "सीधा भुगतान: दुकान पिकअप के लिए काउंटर पर और होम डिलीवरी के लिए डिलीवरी पर नकद (COD)।" },
  "portal_activeCombinations": { en: "Active Combinations:", mr: "सक्रिय संयोजने:", hi: "सक्रिय संयोजन:" },
  "portal_comboPickupOnline": { en: "🏪 Store Pickup + 💳 Online Escrow", mr: "🏪 दुकान पिकअप + 💳 ऑनलाइन एस्क्रो", hi: "🏪 दुकान पिकअप + 💳 ऑनलाइन एस्क्रो" },
  "portal_comboPickupCash": { en: "🏪 Store Pickup + 💵 Cash at Shop", mr: "🏪 दुकान पिकअप + 💵 दुकानात रोख", hi: "🏪 दुकान पिकअप + 💵 दुकान पर नकद" },
  "portal_comboDeliveryOnline": { en: "🚚 Home Delivery + 💳 Online Escrow", mr: "🚚 घरपोच वितरण + 💳 ऑनलाइन एस्क्रो", hi: "🚚 होम डिलीवरी + 💳 ऑनलाइन एस्क्रो" },
  "portal_comboDeliveryCod": { en: "🚚 Home Delivery + 💵 Cash on Delivery (COD)", mr: "🚚 घरपोच वितरण + 💵 वितरणावर रोख (COD)", hi: "🚚 होम डिलीवरी + 💵 डिलीवरी पर नकद (COD)" },
  "portal_savingPreferences": { en: "Saving Preferences...", mr: "पर्याय जतन होत आहेत...", hi: "प्राथमिकताएं सहेजी जा रही हैं..." },
  "portal_saveFulfilmentPrefs": { en: "Save Fulfilment & Payment Preferences", mr: "पूर्तता व पेमेंट पर्याय जतन करा", hi: "पूर्ति और भुगतान प्राथमिकताएं सहेजें" },
  "portal_sellerSettingsTitle": { en: "Seller Portal & Dealership Settings", mr: "विक्रेता पोर्टल व डीलरशिप सेटिंग्ज", hi: "विक्रेता पोर्टल और डीलरशिप सेटिंग्स" },
  "portal_sellerSettingsDesc": { en: "Configure notification preferences, shop details, and security controls", mr: "सूचना पर्याय, दुकानाचा तपशील आणि सुरक्षा नियंत्रणे व्यवस्थापित करा", hi: "सूचना प्राथमिकताएं, दुकान विवरण और सुरक्षा नियंत्रण सेट करें" },
  "portal_verifiedDealershipInfo": { en: "Verified Dealership Information", mr: "प्रमाणित डीलरशिप माहिती", hi: "सत्यापित डीलरशिप जानकारी" },
  "portal_shopLabel": { en: "Shop", mr: "दुकान", hi: "दुकान" },
  "portal_registeredDealer": { en: "Registered Dealer", mr: "नोंदणीकृत विक्रेता", hi: "पंजीकृत विक्रेता" },
  "portal_registeredMobile": { en: "Registered Mobile", mr: "नोंदणीकृत मोबाईल", hi: "पंजीकृत मोबाइल" },
  "portal_updateDetails": { en: "Update Details", mr: "माहिती अद्ययावत करा", hi: "विवरण अपडेट करें" },
  "portal_languagePreference": { en: "Language Preference", mr: "भाषा निवड", hi: "भाषा प्राथमिकता" },
  "portal_languagePreferenceDesc": { en: "Select your preferred display language for orders and notifications:", mr: "ऑर्डर्स आणि सूचनांसाठी आपली पसंतीची भाषा निवडा:", hi: "ऑर्डर और सूचनाओं के लिए अपनी पसंदीदा प्रदर्शन भाषा चुनें:" },
  "portal_dealerSupportDesk": { en: "MahaAgri Dealer Support Desk", mr: "महाकृषी विक्रेता मदत केंद्र", hi: "महाकृषि डीलर सहायता केंद्र" },
  "portal_dealerSupportDesc": { en: "Dedicated dealer helpline for escrow disbursement and catalog assistance:", mr: "एस्क्रो रक्कम वितरण आणि उत्पादन यादी मदतीसाठी समर्पित विक्रेता हेल्पलाइन:", hi: "एस्क्रो भुगतान और कैटलॉग सहायता के लिए समर्पित डीलर हेल्पलाइन:" },
  "portal_dealerTollFree": { en: "Toll-Free: 1800-123-AGRI (24x7)", mr: "टोल-फ्री: १८००-१२३-AGRI (२४x७)", hi: "टोल-फ्री: 1800-123-AGRI (24x7)" },
  "portal_logoutSellerPortal": { en: "Logout from Seller Portal", mr: "विक्रेता पोर्टलमधून बाहेर पडा", hi: "विक्रेता पोर्टल से लॉगआउट करें" },
  "portal_adjustStockTitle": { en: "Adjust Stock", mr: "साठा बदला", hi: "स्टॉक समायोजित करें" },
  "portal_currentAvailableStock": { en: "Current Available Stock:", mr: "सध्याचा उपलब्ध साठा:", hi: "वर्तमान उपलब्ध स्टॉक:" },
  "portal_adjustmentMode": { en: "Adjustment Mode", mr: "बदल पद्धत", hi: "समायोजन मोड" },
  "portal_modeIncrease": { en: "+ Increase", mr: "+ वाढवा", hi: "+ बढ़ाएं" },
  "portal_modeReduce": { en: "- Reduce", mr: "- कमी करा", hi: "- घटाएं" },
  "portal_modeSetTotal": { en: "Set Total", mr: "एकूण निश्चित करा", hi: "कुल सेट करें" },
  "portal_qtyToAdd": { en: "Quantity to Add (+)", mr: "वाढवायची संख्या (+)", hi: "जोड़ने की मात्रा (+)" },
  "portal_qtyToReduce": { en: "Quantity to Reduce (-)", mr: "कमी करायची संख्या (-)", hi: "घटाने की मात्रा (-)" },
  "portal_newTotalQty": { en: "New Total Quantity", mr: "नवीन एकूण संख्या", hi: "नई कुल मात्रा" },
  "portal_cannotReduceBelowZeroWarning": { en: "Cannot reduce below 0! Maximum reduction allowed is {max} units.", mr: "साठा ० पेक्षा कमी करता येणार नाही! जास्तीत जास्त {max} नग कमी करू शकता.", hi: "स्टॉक 0 से नीचे नहीं घटाया जा सकता! अधिकतम {max} इकाइयां घटाई जा सकती हैं।" },
  "portal_confirmStockUpdate": { en: "Confirm Stock Update", mr: "साठा अद्ययावत पुष्टी करा", hi: "स्टॉक अपडेट की पुष्टि करें" },
  "portal_addNewProduct": { en: "Add New Product", mr: "नवीन उत्पादन नोंदणी", hi: "नया उत्पाद जोड़ें" },
  "portal_addNewProductDesc": { en: "List agricultural products in your inventory with stock and pricing details", mr: "साठा आणि किमतीच्या तपशिलासह आपल्या इन्व्हेंटरीमध्ये कृषी उत्पादने नोंदवा", hi: "स्टॉक और मूल्य विवरण के साथ अपनी इन्वेंट्री में कृषि उत्पाद जोड़ें" },
  "portal_placeholderProductName": { en: "e.g. Mahadhan DAP 18:46:00, Syngenta Saaho 1057, Bayer Confidor", mr: "उदा. महाधन DAP १८:४६:००, सिंजेंटा साहो १०५७, बायर कॉन्फिडोर", hi: "उदा. महाधन DAP 18:46:00, सिंजेंटा साहो 1057, बायर कॉन्फिडोर" },
  "portal_subcategoryLabel": { en: "Subcategory", mr: "उपप्रकार", hi: "उपश्रेणी" },
  "portal_selectSubcategory": { en: "Select Subcategory", mr: "उपप्रकार निवडा", hi: "उपश्रेणी चुनें" },
  "portal_brandCompanyLabel": { en: "Brand / Company", mr: "कंपनी / ब्रँड", hi: "ब्रांड / कंपनी" },
  "portal_brandVarietyLabel": { en: "Brand / Variety", mr: "कंपनी / वाण", hi: "ब्रांड / किस्म" },
  "portal_placeholderBrand": { en: "e.g. Mahadhan, Bayer, Syngenta, Godrej, UPL", mr: "उदा. महाधन, बायर, सिंजेंटा, गोदरेज, UPL", hi: "उदा. महाधन, बायर, सिंजेंटा, गोदरेज, UPL" },
  "portal_salePriceRupee": { en: "Price (₹)", mr: "विक्री किंमत (₹)", hi: "बिक्री मूल्य (₹)" },
  "portal_placeholderPrice": { en: "0.00 (e.g. 125.50)", mr: "0.00 (उदा. 125.50)", hi: "0.00 (उदा. 125.50)" },
  "portal_decimalPriceHint": { en: "Accepts decimal values (e.g. ₹125.50 or ₹450)", mr: "दशांश मूल्ये स्वीकारते (उदा. ₹125.50 किंवा ₹450)", hi: "दशमलव मान स्वीकार करता है (उदा. ₹125.50 या ₹450)" },
  "portal_decimalPriceShortHint": { en: "Accepts decimals (e.g. ₹125.50)", mr: "दशांश स्वीकारते (उदा. ₹125.50)", hi: "दशमलव स्वीकार करता है (उदा. ₹125.50)" },
  "portal_wholeNumberHint": { en: "Whole numbers only (e.g. 10, 25, 100)", mr: "फक्त पूर्ण संख्या (उदा. 10, 25, 100)", hi: "केवल पूर्ण संख्याएं (उदा. 10, 25, 100)" },
  "portal_wholeNumberShortHint": { en: "Whole numbers only (e.g. 10, 50, 100)", mr: "फक्त पूर्ण संख्या (उदा. 10, 50, 100)", hi: "केवल पूर्ण संख्याएं (उदा. 10, 50, 100)" },
  "portal_packSizeLabel": { en: "Pack Size", mr: "पॅकिंग आकार", hi: "पैक साइज़" },
  "portal_placeholderPackSize": { en: "e.g. 500 gm, 1 kg, 50 kg bag, 1 Litre bottle, 1 Piece", mr: "उदा. ५०० ग्रॅम, १ किग्रॅ, ५० किग्रॅ बॅग, १ लिटर बाटली, १ नग", hi: "उदा. 500 ग्राम, 1 किग्रा, 50 किग्रा बैग, 1 लीटर बोतल, 1 पीस" },
  "portal_placeholderPackSizeShort": { en: "e.g. 500 gm, 1 kg, 50 kg bag, 1 Litre", mr: "उदा. ५०० ग्रॅम, १ किग्रॅ, ५० किग्रॅ बॅग, १ लिटर", hi: "उदा. 500 ग्राम, 1 किग्रा, 50 किग्रा बैग, 1 लीटर" },
  "portal_packSizeHint": { en: "Packing weight, pouch size, or bottle volume displayed to buyers", mr: "खरेदीदारांना दिसणारे पॅकिंग वजन, पाऊच आकार किंवा बाटलीचे प्रमाण", hi: "खरीदारों को दिखने वाला पैकिंग वज़न, पाउच साइज़ या बोतल की मात्रा" },
  "portal_descriptionLabel": { en: "Description", mr: "तपशील", hi: "विवरण" },
  "portal_placeholderDescription": { en: "Key features, dosage instructions, recommended crops, batch or warranty details...", mr: "प्रमुख वैशिष्ट्ये, वापरण्याचे प्रमाण, शिफारस केलेली पिके, बॅच किंवा वॉरंटी तपशील...", hi: "मुख्य विशेषताएं, खुराक निर्देश, अनुशंसित फसलें, बैच या वारंटी विवरण..." },
  "portal_productImageLabel": { en: "Product Image", mr: "उत्पादन छायाचित्र", hi: "उत्पाद छवि" },
  "portal_productPreviewAlt": { en: "Product preview", mr: "उत्पादन पूर्वावलोकन", hi: "उत्पाद पूर्वावलोकन" },
  "portal_imageAttached": { en: "Image attached", mr: "छायाचित्र जोडले आहे", hi: "छवि संलग्न है" },
  "portal_currentImage": { en: "Current Image", mr: "सध्याचे छायाचित्र", hi: "वर्तमान छवि" },
  "portal_replaceImage": { en: "Replace Image", mr: "छायाचित्र बदला", hi: "छवि बदलें" },
  "portal_removeImage": { en: "Remove Image", mr: "छायाचित्र काढा", hi: "छवि हटाएं" },
  "portal_browseImageFile": { en: "Browse Image File", mr: "छायाचित्र फाईल निवडा", hi: "छवि फ़ाइल चुनें" },
  "portal_orPasteImageUrl": { en: "or paste image URL below:", mr: "किंवा खाली छायाचित्र लिंक (URL) पेस्ट करा:", hi: "या नीचे छवि लिंक (URL) पेस्ट करें:" },
  "portal_imageOptionalTitle": { en: "Image is optional:", mr: "छायाचित्र ऐच्छिक आहे:", hi: "छवि वैकल्पिक है:" },
  "portal_addImageOptionalHint": { en: "You can add this product without uploading an image. A clean category icon will be shown automatically in your inventory and store catalog.", mr: "आपण छायाचित्र अपलोड न करताही हे उत्पादन जोडू शकता. आपल्या साठ्यात आणि दुकानात आपोआप स्वच्छ प्रकार आयकॉन दिसेल.", hi: "आप छवि अपलोड किए बिना भी यह उत्पाद जोड़ सकते हैं। आपकी इन्वेंट्री और दुकान कैटलॉग में एक साफ श्रेणी आइकन अपने आप दिखाई देगा।" },
  "portal_editImageOptionalHint": { en: "You can keep the existing image, upload a new image, paste a URL, or remove the image to display a clean category icon.", mr: "आपण सध्याचे छायाचित्र ठेवू शकता, नवीन अपलोड करू शकता, लिंक पेस्ट करू शकता किंवा स्वच्छ प्रकार आयकॉन दाखवण्यासाठी काढून टाकू शकता.", hi: "आप मौजूदा छवि रख सकते हैं, नई छवि अपलोड कर सकते हैं, URL पेस्ट कर सकते हैं या साफ श्रेणी आइकन दिखाने के लिए इसे हटा सकते हैं।" },
  "portal_addingToCatalog": { en: "Adding to Catalog...", mr: "नोंदणी होत आहे...", hi: "कैटलॉग में जोड़ा जा रहा है..." },
  "portal_addToCatalog": { en: "Add to Catalog", mr: "उत्पादन नोंदवा", hi: "कैटलॉग में जोड़ें" },
  "portal_editProductTitle": { en: "Edit Product", mr: "उत्पादन माहिती संपादन", hi: "उत्पाद संपादित करें" },
  "portal_availableStockUnits": { en: "Available Stock Units", mr: "उपलब्ध साठा (नग)", hi: "उपलब्ध स्टॉक इकाइयां" },
  "portal_saveChanges": { en: "Save Changes", mr: "बदल जतन करा", hi: "बदलाव सहेजें" },
  "portal_deleteProductTitle": { en: "Delete Product", mr: "उत्पादन हटवा", hi: "उत्पाद हटाएं" },
  "portal_deleteProductWarning": { en: "This action will permanently remove the item from your inventory.", mr: "या कृतीमुळे हे उत्पादन आपल्या साठ्यातून कायमचे काढून टाकले जाईल.", hi: "इस कार्रवाई से यह उत्पाद आपकी इन्वेंट्री से स्थायी रूप से हट जाएगा।" },
  "portal_productToBeDeleted": { en: "Product to be deleted:", mr: "हटवले जाणारे उत्पादन:", hi: "हटाया जाने वाला उत्पाद:" },
  "portal_deleting": { en: "Deleting...", mr: "हटवत आहे...", hi: "हटाया जा रहा है..." },
  "portal_confirmDelete": { en: "Confirm Delete", mr: "हटवण्याची पुष्टी करा", hi: "हटाने की पुष्टि करें" },
  "portal_orderHashTitle": { en: "Order #{orderNumber}", mr: "ऑर्डर #{orderNumber}", hi: "ऑर्डर #{orderNumber}" },
  "portal_placedOn": { en: "Placed on {date}", mr: "{date} रोजी नोंदवली", hi: "{date} को दर्ज" },
  "portal_customerDetails": { en: "Customer Details", mr: "ग्राहक तपशील", hi: "ग्राहक विवरण" },
  "portal_fulfilmentAndLocation": { en: "Fulfilment & Location", mr: "पूर्तता व ठिकाण", hi: "पूर्ति और स्थान" },
  "portal_counterLabel": { en: "Counter", mr: "काउंटर", hi: "काउंटर" },
  "portal_trackingLabel": { en: "Tracking", mr: "ट्रॅकिंग", hi: "ट्रैकिंग" },
  "portal_orderItemsCount": { en: "Order Items ({count})", mr: "ऑर्डरमधील वस्तू ({count})", hi: "ऑर्डर आइटम ({count})" },
  "portal_productsSubtotal": { en: "Products Subtotal", mr: "उत्पादनांची उपएकूण रक्कम", hi: "उत्पादों का उप-योग" },
  "portal_deliveryCharge": { en: "Delivery Charge", mr: "वितरण शुल्क", hi: "डिलीवरी शुल्क" },
  "portal_totalBookingAmount": { en: "Total Booking Amount", mr: "एकूण बुकिंग रक्कम", hi: "कुल बुकिंग राशि" },
  "portal_escrowAdvancePaid": { en: "Kisan Escrow Advance Paid", mr: "भरलेली एस्क्रो आगाऊ रक्कम", hi: "भुगतान किया गया किसान एस्क्रो अग्रिम" },
  "portal_remainingBalance": { en: "Remaining Balance", mr: "उर्वरित रक्कम", hi: "शेष राशि" },
  "portal_amountDue": { en: "₹{amount} Due", mr: "₹{amount} बाकी", hi: "₹{amount} देय" },
  "portal_alertUserSessionNotFound": { en: "User session not found.", mr: "वापरकर्ता सेशन आढळले नाही.", hi: "उपयोगकर्ता सत्र नहीं मिला।" },
  "portal_alertSelectPaymentMethod": { en: "Please enable at least one payment method (Online Payment or Cash Payment).", mr: "कृपया किमान एक देयक पद्धत (ऑनलाइन किंवा रोख पेमेंट) सुरू करा.", hi: "कृपया कम से कम एक भुगतान विधि (ऑनलाइन या नकद भुगतान) सक्षम करें।" },
  "portal_fulfilmentSavedMsg": { en: "Fulfilment preferences & payment options updated successfully!", mr: "पूर्तता पर्याय आणि देयक सेटिंग्ज यशस्वीरित्या जतन झाले!", hi: "पूर्ति प्राथमिकताएं और भुगतान विकल्प सफलतापूर्वक अपडेट हुए!" },
  "portal_alertSaveFulfilmentFailed": { en: "Failed to save fulfilment preferences: {error}", mr: "पूर्तता पर्याय जतन करता आले नाहीत: {error}", hi: "पूर्ति प्राथमिकताएं सहेजने में विफल: {error}" },
  "portal_alertUpdateOrderStatusFailed": { en: "Failed to update order status: {error}", mr: "ऑर्डर स्थिती अद्ययावत करता आली नाही: {error}", hi: "ऑर्डर स्थिति अपडेट करने में विफल: {error}" },
  "portal_alertUpdatePaymentStatusFailed": { en: "Failed to update payment status: {error}", mr: "पेमेंट स्थिती अद्ययावत करता आली नाही: {error}", hi: "भुगतान स्थिति अपडेट करने में विफल: {error}" },
  "portal_alertProfileUpdated": { en: "Business Profile updated successfully!", mr: "दुकान प्रोफाईल यशस्वीरित्या अद्ययावत झाली!", hi: "व्यवसाय प्रोफ़ाइल सफलतापूर्वक अपडेट हुई!" },
  "portal_alertProfileUpdateFailed": { en: "Failed to update profile: {error}", mr: "प्रोफाईल अद्ययावत करता आली नाही: {error}", hi: "प्रोफ़ाइल अपडेट करने में विफल: {error}" },
  "portal_alertInvalidPositiveQty": { en: "Please enter a valid positive quantity.", mr: "कृपया वैध धन संख्या प्रविष्ट करा.", hi: "कृपया एक मान्य धनात्मक मात्रा दर्ज करें।" },
  "portal_alertCannotReduceBelowZero": { en: "Cannot reduce stock below 0! Current available stock is {current} units. You cannot reduce by {qty}.", mr: "साठा ० पेक्षा कमी करता येणार नाही! सध्याचा उपलब्ध साठा {current} नग आहे. आपण {qty} कमी करू शकत नाही.", hi: "स्टॉक 0 से नीचे नहीं घटाया जा सकता! वर्तमान उपलब्ध स्टॉक {current} इकाइयां है। आप {qty} नहीं घटा सकते।" },
  "portal_alertStockUpdated": { en: "Stock successfully updated for '{name}'!", mr: "'{name}' साठी साठा यशस्वीरित्या अद्ययावत झाला!", hi: "'{name}' के लिए स्टॉक सफलतापूर्वक अपडेट हुआ!" },
  "portal_alertStockUpdateFailed": { en: "Stock adjustment failed: {error}", mr: "साठा बदलण्यात अपयश: {error}", hi: "स्टॉक समायोजन विफल: {error}" },
  "portal_errImageTooLarge": { en: "Image size exceeds 2MB limit. Please choose a smaller image.", mr: "छायाचित्राचा आकार 2MB मर्यादेपेक्षा जास्त आहे. कृपया लहान छायाचित्र निवडा.", hi: "छवि का आकार 2MB की सीमा से अधिक है। कृपया छोटी छवि चुनें।" },
  "portal_errEnterProductName": { en: "Please enter a valid Product Name.", mr: "कृपया वैध उत्पादनाचे नाव प्रविष्ट करा.", hi: "कृपया मान्य उत्पाद नाम दर्ज करें।" },
  "portal_errSelectSubcategory": { en: "Please select a Subcategory for Crop Protection (Pesticides, Fungicides, or Insecticides).", mr: "कृपया पीक संरक्षणासाठी उपप्रकार निवडा (कीटकनाशके, बुरशीनाशके किंवा जंतूनाशके).", hi: "कृपया फसल सुरक्षा के लिए एक उपश्रेणी चुनें (कीटनाशक, फफूंदनाशक या कृमिनाशक)।" },
  "portal_errInvalidPrice": { en: "Please enter a valid Price greater than ₹0.00 (decimals allowed, e.g. 125.50).", mr: "कृपया ₹0.00 पेक्षा जास्त वैध किंमत टाका (दशांश चालेल, उदा. 125.50).", hi: "कृपया ₹0.00 से अधिक मान्य मूल्य दर्ज करें (दशमलव मान्य, उदा. 125.50)।" },
  "portal_errInvalidWholeQty": { en: "Please enter a valid whole number for Available Quantity / Stock (e.g. 10, 25, 100). Decimals and negative numbers are not allowed.", mr: "कृपया उपलब्ध साठ्यासाठी वैध पूर्ण संख्या प्रविष्ट करा (उदा. 10, 25, 100). दशांश व ऋण संख्या चालणार नाहीत.", hi: "कृपया उपलब्ध मात्रा / स्टॉक के लिए एक मान्य पूर्ण संख्या दर्ज करें (उदा. 10, 25, 100)। दशमलव और ऋणात्मक संख्याएं मान्य नहीं हैं।" },
  "portal_errInvalidEditQty": { en: "Please enter a valid whole number for Available Quantity. Decimals are not allowed.", mr: "कृपया उपलब्ध साठ्यासाठी वैध पूर्ण संख्या प्रविष्ट करा. दशांश चालणार नाही.", hi: "कृपया उपलब्ध मात्रा के लिए एक मान्य पूर्ण संख्या दर्ज करें। दशमलव मान्य नहीं है।" },
  "portal_alertProductAdded": { en: "Product '{name}' added successfully to your inventory!", mr: "'{name}' उत्पादन आपल्या साठ्यात यशस्वीरित्या समाविष्ट झाले!", hi: "उत्पाद '{name}' आपकी इन्वेंट्री में सफलतापूर्वक जोड़ा गया!" },
  "portal_errAddProductFailed": { en: "Failed to add product: {error}", mr: "उत्पादन जोडण्यात अपयश: {error}", hi: "उत्पाद जोड़ने में विफल: {error}" },
  "portal_alertProductUpdated": { en: "Product '{name}' updated successfully!", mr: "'{name}' उत्पादनाची माहिती यशस्वीरित्या अद्ययावत झाली!", hi: "उत्पाद '{name}' सफलतापूर्वक अपडेट हुआ!" },
  "portal_errUpdateProductFailed": { en: "Failed to update product: {error}", mr: "उत्पादन अद्ययावत करण्यात अपयश: {error}", hi: "उत्पाद अपडेट करने में विफल: {error}" },
  "portal_alertProductDeleted": { en: "Product '{name}' removed successfully from inventory.", mr: "'{name}' उत्पादन साठ्यातून यशस्वीरित्या हटवले गेले.", hi: "उत्पाद '{name}' इन्वेंट्री से सफलतापूर्वक हटाया गया।" },
  "portal_errDeleteProductFailed": { en: "Failed to delete product: {error}", mr: "उत्पादन हटवण्यात अपयश: {error}", hi: "उत्पाद हटाने में विफल: {error}" },
  "portal_errorOccurred": { en: "Error occurred", mr: "तांत्रिक त्रुटी आली", hi: "त्रुटि हुई" },
  "portal_nurseryBannerBadge": { en: "Govt. Accredited Mother Orchard & Hi-Tech Polyhouse", mr: "शासकीय मान्यताप्राप्त मूळ बाग व हाय-टेक पॉलीहाऊस", hi: "सरकारी मान्यता प्राप्त मदर ऑर्चर्ड और हाई-टेक पॉलीहाउस" },
  "portal_welcomeBackOwner": { en: "Welcome back, {name}!", mr: "पुन्हा स्वागत आहे, {name}!", hi: "वापस स्वागत है, {name}!" },
  "portal_nurseryBannerDesc": { en: "Manage certified grafts, monitor customer orders with 100% Kisan Escrow protection, update seedling inventory, and review real-time revenue analytics.", mr: "प्रमाणित कलमे व्यवस्थापित करा, १००% एस्क्रो सुरक्षिततेसह ग्राहक ऑर्डर्स तपासा, रोपांचा साठा अद्ययावत करा आणि थेट उत्पन्न विश्लेषण पहा.", hi: "प्रमाणित कलमें प्रबंधित करें, 100% किसान एस्क्रो सुरक्षा के साथ ग्राहक ऑर्डर देखें, पौध इन्वेंट्री अपडेट करें और लाइव राजस्व विश्लेषण देखें।" },
  "portal_addNewSeedling": { en: "Add New Seedling", mr: "नवीन रोप जोडा", hi: "नया पौधा जोड़ें" },
  "portal_listedSeedlingsVarieties": { en: "Listed Seedlings / Varieties", mr: "नोंदवलेली रोपे व वाण", hi: "सूचीबद्ध पौधे / किस्में" },
  "portal_certifiedRootstockCultivars": { en: "Certified rootstock & cultivars", mr: "प्रमाणित मूळकांड व वाण", hi: "प्रमाणित रूटस्टॉक और किस्में" },
  "portal_availablePlantStock": { en: "Available Plant Stock", mr: "उपलब्ध रोप साठा", hi: "उपलब्ध पौध स्टॉक" },
  "portal_varietiesLowStock": { en: "{count} varieties with low stock", mr: "{count} वाणांचा साठा कमी", hi: "{count} किस्मों का स्टॉक कम" },
  "portal_readyForBookingDispatch": { en: "Ready for booking & dispatch", mr: "बुकिंग व वितरणासाठी तयार", hi: "बुकिंग और डिस्पैच के लिए तैयार" },
  "portal_farmerOrders": { en: "Farmer Orders", mr: "शेतकरी ऑर्डर्स", hi: "किसान ऑर्डर" },
  "portal_noOrdersReceivedYet": { en: "No orders received yet", mr: "अद्याप ऑर्डर्स प्राप्त झाल्या नाहीत", hi: "अभी तक कोई ऑर्डर प्राप्त नहीं हुआ" },
  "portal_pendingAcceptanceCount": { en: "{count} Pending Acceptance", mr: "{count} स्वीकृतीसाठी प्रलंबित", hi: "{count} स्वीकृति के लिए लंबित" },
  "portal_allBookingsFulfilled": { en: "All bookings fulfilled", mr: "सर्व बुकिंग पूर्ण झाल्या", hi: "सभी बुकिंग पूरी हुईं" },
  "portal_realizedOrderRevenue": { en: "Realized Order Revenue", mr: "प्रत्यक्ष ऑर्डर उत्पन्न", hi: "वास्तविक ऑर्डर राजस्व" },
  "portal_escrowHeldAmount": { en: "₹{amount} Kisan Escrow Held", mr: "₹{amount} एस्क्रोमध्ये सुरक्षित", hi: "₹{amount} किसान एस्क्रो में सुरक्षित" },
  "portal_revenueOverviewTitle": { en: "Revenue Overview & Booking Analytics", mr: "उत्पन्न आढावा आणि बुकिंग विश्लेषण", hi: "राजस्व सारांश और बुकिंग विश्लेषण" },
  "portal_revenueOverviewDesc": { en: "Realized sales from verified farmer bookings with 20% Kisan Escrow guarantee", mr: "२०% किसान एस्क्रो हमीसह प्रमाणित शेतकरी बुकिंगमधील प्रत्यक्ष विक्री", hi: "20% किसान एस्क्रो गारंटी के साथ सत्यापित किसान बुकिंग से वास्तविक बिक्री" },
  "portal_allTime": { en: "All Time", mr: "सर्व काळ", hi: "सभी समय" },
  "portal_thisMonth": { en: "This Month", mr: "हा महिना", hi: "इस महीने" },
  "portal_thisWeek": { en: "This Week", mr: "हा आठवडा", hi: "इस सप्ताह" },
  "portal_thisPeriod": { en: "This Period", mr: "हा कालावधी", hi: "इस अवधि" },
  "portal_grossOrderRevenue": { en: "GROSS ORDER REVENUE", mr: "एकूण ऑर्डर उत्पन्न", hi: "सकल ऑर्डर राजस्व" },
  "portal_totalValidOrders": { en: "TOTAL VALID ORDERS", mr: "एकूण वैध ऑर्डर्स", hi: "कुल वैध ऑर्डर" },
  "portal_ordersCountLabel": { en: "{count} Orders", mr: "{count} ऑर्डर्स", hi: "{count} ऑर्डर" },
  "portal_avgOrderValue": { en: "AVERAGE ORDER VALUE", mr: "सरासरी ऑर्डर मूल्य", hi: "औसत ऑर्डर मूल्य" },
  "portal_noRealizedRevenue": { en: "No Realized Revenue for {period}", mr: "{period}: कोणतेही प्रत्यक्ष उत्पन्न नाही", hi: "{period} के लिए कोई वास्तविक राजस्व नहीं" },
  "portal_noRealizedRevenueDesc": { en: "Real-time revenue curve will automatically plot as incoming farmer bookings and advance escrow payments are verified.", mr: "येणाऱ्या शेतकरी बुकिंग आणि आगाऊ एस्क्रो पेमेंटची पडताळणी होताच थेट उत्पन्न आलेख आपोआप तयार होईल.", hi: "आने वाली किसान बुकिंग और अग्रिम एस्क्रो भुगतान सत्यापित होते ही लाइव राजस्व ग्राफ़ अपने आप बन जाएगा।" },
  "portal_realizedRevenue": { en: "Realized Revenue", mr: "प्रत्यक्ष उत्पन्न", hi: "वास्तविक राजस्व" },
  "portal_escrowHeldLabel": { en: "Escrow Held: ₹{amount}", mr: "एस्क्रो सुरक्षित: ₹{amount}", hi: "एस्क्रो सुरक्षित: ₹{amount}" },
  "portal_realizedBookingValue": { en: "Realized Booking Value", mr: "प्रत्यक्ष बुकिंग मूल्य", hi: "वास्तविक बुकिंग मूल्य" },
  "portal_totalEscrowReserved": { en: "Total Kisan Escrow Reserved:", mr: "एकूण राखीव किसान एस्क्रो:", hi: "कुल आरक्षित किसान एस्क्रो:" },
  "portal_recentOrders": { en: "Recent Orders", mr: "अलीकडील ऑर्डर्स", hi: "हाल के ऑर्डर" },
  "portal_recentOrdersDesc": { en: "Latest farmer bookings protected with 100% Kisan Escrow guarantee", mr: "१००% किसान एस्क्रो हमीसह सुरक्षित नवीनतम शेतकरी बुकिंग", hi: "100% किसान एस्क्रो गारंटी के साथ सुरक्षित नवीनतम किसान बुकिंग" },
  "portal_viewAllOrdersCount": { en: "View All Orders ({count})", mr: "सर्व ऑर्डर्स पहा ({count})", hi: "सभी ऑर्डर देखें ({count})" },
  "portal_noOrdersYetDesc": { en: "When local farmers reserve saplings from your nursery, their order details and Kisan Escrow guarantee will appear here immediately.", mr: "जेव्हा स्थानिक शेतकरी आपल्या रोपवाटिकेतून रोपे बुक करतील, तेव्हा त्यांचा ऑर्डर तपशील आणि एस्क्रो हमी येथे लगेच दिसेल.", hi: "जब स्थानीय किसान आपकी नर्सरी से पौधे बुक करेंगे, तो उनके ऑर्डर का विवरण और किसान एस्क्रो गारंटी यहाँ तुरंत दिखाई देगी।" },
  "portal_farmerCol": { en: "Farmer", mr: "शेतकरी", hi: "किसान" },
  "portal_seedlingCol": { en: "Seedling", mr: "रोप", hi: "पौधा" },
  "portal_certifiedVariety": { en: "Certified Variety", mr: "प्रमाणित वाण", hi: "प्रमाणित किस्म" },
  "portal_plantsCount": { en: "{count} plants", mr: "{count} रोपे", hi: "{count} पौधे" },
  "portal_accreditationCompliance": { en: "Accreditation & Compliance", mr: "मान्यता व अनुपालन", hi: "मान्यता और अनुपालन" },
  "portal_accreditationStatus": { en: "Accreditation Status:", mr: "मान्यता स्थिती:", hi: "मान्यता स्थिति:" },
  "portal_icarNscCertified": { en: "ICAR & NSC Certified", mr: "ICAR व NSC प्रमाणित", hi: "ICAR व NSC प्रमाणित" },
  "portal_motherStock": { en: "Mother Stock:", mr: "मूळ साठा (Mother Stock):", hi: "मदर स्टॉक:" },
  "portal_classAGiOrchard": { en: "Class A - GI Certified Orchard", mr: "वर्ग A - GI प्रमाणित बाग", hi: "श्रेणी A - GI प्रमाणित बाग" },
  "portal_escrowGuaranteeLabel": { en: "Escrow Guarantee:", mr: "एस्क्रो हमी:", hi: "एस्क्रो गारंटी:" },
  "portal_protected20Upfront": { en: "100% Protected (20% Upfront)", mr: "१००% सुरक्षित (२०% आगाऊ)", hi: "100% सुरक्षित (20% अग्रिम)" },
  "portal_facilityDistrict": { en: "Facility District:", mr: "केंद्राचा जिल्हा:", hi: "सुविधा जिला:" },
  "portal_quickOperationalActions": { en: "Quick Operational Actions", mr: "जलद व्यवस्थापन कृती", hi: "त्वरित संचालन कार्य" },
  "portal_addSeedling": { en: "Add Seedling", mr: "रोप जोडा", hi: "पौधा जोड़ें" },
  "portal_updateStock": { en: "Update Stock", mr: "साठा अद्ययावत करा", hi: "स्टॉक अपडेट करें" },
  "portal_editProfile": { en: "Edit Profile", mr: "प्रोफाईल संपादित करा", hi: "प्रोफ़ाइल संपादित करें" },
  "portal_exportCsv": { en: "Export CSV", mr: "CSV डाउनलोड करा", hi: "CSV निर्यात करें" },
  "portal_nurseryAtAGlance": { en: "Nursery at a Glance", mr: "रोपवाटिका एक नजर", hi: "नर्सरी एक नज़र में" },
  "portal_totalVarieties": { en: "TOTAL VARIETIES", mr: "एकूण वाण", hi: "कुल किस्में" },
  "portal_plantStock": { en: "PLANT STOCK", mr: "रोप साठा", hi: "पौध स्टॉक" },
  "portal_activeOrders": { en: "ACTIVE ORDERS", mr: "सक्रिय ऑर्डर्स", hi: "सक्रिय ऑर्डर" },
  "portal_ratingScore": { en: "RATING SCORE", mr: "रेटिंग गुण", hi: "रेटिंग स्कोर" },
  "portal_stockVolumeByVariety": { en: "Stock Volume by Variety", mr: "वाणानुसार साठा प्रमाण", hi: "किस्म के अनुसार स्टॉक मात्रा" },
  "portal_inventoryShare": { en: "Inventory Share", mr: "साठा वाटा", hi: "इन्वेंट्री हिस्सा" },
  "portal_noSeedlingVarietiesListed": { en: "No seedling varieties listed.", mr: "कोणतेही रोप वाण नोंदवलेले नाहीत.", hi: "कोई पौध किस्म सूचीबद्ध नहीं है।" },
  "portal_defaultFacilityAddr": { en: "Certified Mother Orchard & Hi-Tech Polyhouse Propagation Facility", mr: "प्रमाणित मूळ बाग व हाय-टेक पॉलीहाऊस रोपनिर्मिती केंद्र", hi: "प्रमाणित मदर ऑर्चर्ड और हाई-टेक पॉलीहाउस प्रवर्धन केंद्र" },
  "portal_editNurseryProfile": { en: "Edit Nursery Profile", mr: "रोपवाटिका प्रोफाईल संपादन", hi: "नर्सरी प्रोफ़ाइल संपादित करें" },
  "portal_licenseNumberUpper": { en: "LICENSE NUMBER", mr: "परवाना क्रमांक", hi: "लाइसेंस संख्या" },
  "portal_maharashtraNurseryActValid": { en: "Maharashtra Nursery Act Valid", mr: "महाराष्ट्र रोपवाटिका कायद्यांतर्गत वैध", hi: "महाराष्ट्र नर्सरी अधिनियम वैध" },
  "portal_proprietorDetailsUpper": { en: "PROPRIETOR DETAILS", mr: "मालकाचा तपशील", hi: "मालिक का विवरण" },
  "portal_certifiedHorticulturist": { en: "Certified Horticulturist", mr: "प्रमाणित उद्यानविद्या तज्ज्ञ", hi: "प्रमाणित बागवानी विशेषज्ञ" },
  "portal_contactDetailsUpper": { en: "CONTACT DETAILS", mr: "संपर्क तपशील", hi: "संपर्क विवरण" },
  "portal_geographicLocationUpper": { en: "GEOGRAPHIC LOCATION", mr: "भौगोलिक स्थान", hi: "भौगोलिक स्थान" },
  "portal_pinLabel": { en: "PIN", mr: "पिनकोड", hi: "पिन" },
  "portal_aboutNurseryMotherStock": { en: "About Our Nursery & Mother Stock", mr: "रोपवाटिका व मूळ साठा परिचय", hi: "हमारी नर्सरी और मदर स्टॉक के बारे में" },
  "portal_defaultNurseryDesc": { en: "Government-certified mother orchard and hi-tech polyhouse propagation nursery operating under the Maharashtra Nursery Act. Providing authentic, disease-free, high-yield certified grafts to farmers with full traceability.", mr: "महाराष्ट्र रोपवाटिका कायद्यांतर्गत कार्यरत शासकीय प्रमाणित मूळ बाग व हाय-टेक पॉलीहाऊस रोपवाटिका. शेतकऱ्यांना पूर्ण नोंदणीसह अस्सल, रोगमुक्त आणि जास्त उत्पादन देणारी प्रमाणित कलमे पुरवली जातात.", hi: "महाराष्ट्र नर्सरी अधिनियम के तहत संचालित सरकारी प्रमाणित मदर ऑर्चर्ड और हाई-टेक पॉलीहाउस नर्सरी। किसानों को पूर्ण ट्रेसबिलिटी के साथ असली, रोग-मुक्त और उच्च उपज वाली प्रमाणित कलमें प्रदान की जाती हैं।" },
  "portal_primarySpecialityUpper": { en: "PRIMARY SPECIALITY", mr: "मुख्य विशेषता", hi: "मुख्य विशेषता" },
  "portal_defaultSpeciality": { en: "Fruit Crop Grafts & Vegetable Plug-Trays", mr: "फळपिकांची कलमे व भाजीपाला प्लग-ट्रे रोपे", hi: "फल फसल कलमें और सब्ज़ी प्लग-ट्रे पौधे" },
  "portal_legalAccreditationTitle": { en: "Legal Accreditation & Mother Stock Classification", mr: "कायदेशीर मान्यता व मूळ साठा वर्गीकरण", hi: "कानूनी मान्यता और मदर स्टॉक वर्गीकरण" },
  "portal_nurseryActLicense": { en: "Nursery Act License:", mr: "रोपवाटिका कायदा परवाना:", hi: "नर्सरी अधिनियम लाइसेंस:" },
  "portal_motherStockAudit": { en: "Mother Stock Audit:", mr: "मूळ साठा तपासणी:", hi: "मदर स्टॉक ऑडिट:" },
  "portal_classAIcarNsc": { en: "Class A - ICAR & National Seeds Corp. Accredited", mr: "वर्ग A - ICAR व राष्ट्रीय बियाणे महामंडळ मान्यताप्राप्त", hi: "श्रेणी A - ICAR और राष्ट्रीय बीज निगम मान्यता प्राप्त" },
  "portal_escrowProtectionLabel": { en: "Kisan Escrow Protection:", mr: "किसान एस्क्रो संरक्षण:", hi: "किसान एस्क्रो सुरक्षा:" },
  "portal_guaranteedOnBooking": { en: "100% Guaranteed on Booking", mr: "बुकिंगवर १००% हमी", hi: "बुकिंग पर 100% गारंटी" },
  "portal_kisanCallCenterLink": { en: "Kisan Call Center Link:", mr: "किसान कॉल सेंटर संपर्क:", hi: "किसान कॉल सेंटर लिंक:" },
  "portal_tollFreeKrushiConnected": { en: "Toll-Free 1800-KRUSHI Connected", mr: "टोल-फ्री १८००-KRUSHI जोडलेले", hi: "टोल-फ्री 1800-KRUSHI जुड़ा हुआ" },
  "portal_availableFacilitiesTitle": { en: "Available Nursery Facilities & Technologies", mr: "रोपवाटिकेत उपलब्ध सुविधा व तंत्रज्ञान", hi: "उपलब्ध नर्सरी सुविधाएं और तकनीकें" },
  "portal_facPolyhouseTitle": { en: "Hi-Tech Climate Polyhouse", mr: "हाय-टेक वातावरण नियंत्रित पॉलीहाऊस", hi: "हाई-टेक जलवायु पॉलीहाउस" },
  "portal_facPolyhouseDesc": { en: "Automated temperature & humidity control", mr: "स्वयंचलित तापमान व आर्द्रता नियंत्रण", hi: "स्वचालित तापमान और आर्द्रता नियंत्रण" },
  "portal_facFleetTitle": { en: "Safe Delivery Fleet", mr: "सुरक्षित वितरण वाहने", hi: "सुरक्षित डिलीवरी वाहन" },
  "portal_facFleetDesc": { en: "Cushioned trays for zero root transit shock", mr: "मुळांना कोणताही धक्का न बसण्यासाठी सुरक्षित ट्रे", hi: "जड़ों को बिना नुकसान सुरक्षित परिवहन के लिए ट्रे" },
  "portal_facHardeningTitle": { en: "Hardening & Acclimatization", mr: "हार्डनिंग व हवामान सराव", hi: "हार्डनिंग और अनुकूलन" },
  "portal_facHardeningDesc": { en: "Sun-hardened root system for 99% field survival", mr: "९९% जगण्याच्या क्षमतेसाठी उन्हात तयार केलेली मुळे", hi: "99% खेत उत्तरजीविता के लिए धूप में तैयार जड़ प्रणाली" },
  "portal_facSoilTitle": { en: "Soil & Water Testing Desk", mr: "माती व पाणी परीक्षण केंद्र", hi: "मिट्टी और जल परीक्षण केंद्र" },
  "portal_facSoilDesc": { en: "Certified pH & EC root substrate verification", mr: "प्रमाणित pH व EC मुळांच्या माध्यमाची तपासणी", hi: "प्रमाणित pH और EC जड़ माध्यम सत्यापन" },
  "portal_facilityPhotosTitle": { en: "Facility Photos & Infrastructure Showcase", mr: "रोपवाटिका छायाचित्रे व पायाभूत सुविधा", hi: "सुविधा फोटो और बुनियादी ढांचा" },
  "portal_verifiedPhotoInspection": { en: "Verified Photo Inspection", mr: "प्रमाणित छायाचित्र तपासणी", hi: "सत्यापित फोटो निरीक्षण" },
  "portal_photoMotherOrchardTitle": { en: "Mother Orchard Cultivars", mr: "मूळ बागेतील वाण", hi: "मदर ऑर्चर्ड किस्में" },
  "portal_photoMotherOrchardDesc": { en: "Disease-free scion collection zone", mr: "रोगमुक्त कलम काडी संकलन क्षेत्र", hi: "रोग-मुक्त कलम संग्रह क्षेत्र" },
  "portal_photoPolyhouseTitle": { en: "Hi-Tech Polyhouse Unit", mr: "हाय-टेक पॉलीहाऊस युनिट", hi: "हाई-टेक पॉलीहाउस इकाई" },
  "portal_photoPolyhouseDesc": { en: "Controlled fogging & mist propagation", mr: "नियंत्रित फॉगिंग व मिस्ट रोपनिर्मिती", hi: "नियंत्रित फॉगिंग और मिस्ट प्रवर्धन" },
  "portal_photoPlugTrayTitle": { en: "Plug Tray Hardening", mr: "प्लग ट्रे हार्डनिंग", hi: "प्लग ट्रे हार्डनिंग" },
  "portal_photoPlugTrayDesc": { en: "Sterilized cocopeat root medium", mr: "निर्जंतुक कोकोपीट मुळांचे माध्यम", hi: "निर्जीवाणुरहित कोकोपीट जड़ माध्यम" },
  "portal_photoSortingTitle": { en: "Quality Sorting & Dispatch", mr: "दर्जा निवड व वितरण", hi: "गुणवत्ता छंटाई और डिस्पैच" },
  "portal_photoSortingDesc": { en: "Authenticity-tagged packing fleet", mr: "अस्सलतेचा टॅग लावून पॅकिंग व पाठवणी", hi: "प्रामाणिकता टैग युक्त पैकिंग और वाहन" },
  "portal_reviewsReputationTitle": { en: "Farmer Reviews & Reputation Score", mr: "शेतकरी अभिप्राय व विश्वासार्हता गुण", hi: "किसान समीक्षाएं और प्रतिष्ठा स्कोर" },
  "portal_reviewsReputationDesc": { en: "Verified ratings submitted by farmers upon receiving certified seedling dispatches", mr: "प्रमाणित रोपे मिळाल्यानंतर शेतकऱ्यांनी दिलेले सत्यापित रेटिंग्ज", hi: "प्रमाणित पौधे प्राप्त करने के बाद किसानों द्वारा दी गई सत्यापित रेटिंग" },
  "portal_basedOnVerifiedReviews": { en: "Based on {count} Verified Reviews", mr: "{count} प्रमाणित अभिप्रायांवर आधारित", hi: "{count} सत्यापित समीक्षाओं पर आधारित" },
  "portal_verifiedBuyer": { en: "Verified Buyer ({district})", mr: "प्रमाणित खरेदीदार ({district})", hi: "सत्यापित खरीदार ({district})" },
  "portal_purchasedLabel": { en: "Purchased:", mr: "खरेदी:", hi: "खरीद:" },
  "portal_recentLabel": { en: "Recent", mr: "अलीकडील", hi: "हाल का" },
  "portal_seedlingInventoryMgmt": { en: "Seedling Inventory & Variety Management", mr: "रोपे साठा व वाण व्यवस्थापन", hi: "पौध इन्वेंट्री और किस्म प्रबंधन" },
  "portal_seedlingInventoryMgmtDesc": { en: "Centralized place to manage available varieties, stocks, prices, and certified batches", mr: "उपलब्ध वाण, साठा, दर आणि प्रमाणित बॅचेस व्यवस्थापित करण्याचे एकात्मिक ठिकाण", hi: "उपलब्ध किस्मों, स्टॉक, कीमतों और प्रमाणित बैचों को प्रबंधित करने का केंद्रीकृत स्थान" },
  "portal_addSeedlingVariety": { en: "Add Seedling Variety", mr: "रोप वाण जोडा", hi: "पौध किस्म जोड़ें" },
  "portal_searchSeedlingPlaceholder": { en: "Search variety, crop, or category...", mr: "वाण, पीक किंवा प्रकाराने शोधा...", hi: "किस्म, फसल या श्रेणी से खोजें..." },
  "portal_cropLabel": { en: "Crop", mr: "पीक", hi: "फसल" },
  "portal_allCrops": { en: "All Crops", mr: "सर्व पिके", hi: "सभी फसलें" },
  "portal_noSeedlingsFound": { en: "No seedlings found matching criteria", mr: "निकषानुसार कोणतीही रोपे आढळली नाहीत", hi: "मानदंड से मेल खाने वाले कोई पौधे नहीं मिले" },
  "portal_noSeedlingsFilterHint": { en: "Try adjusting your search query or crop filters.", mr: "कृपया आपला शोध किंवा पीक फिल्टर बदलून पहा.", hi: "अपनी खोज या फसल फ़िल्टर बदलकर देखें।" },
  "portal_addFirstSeedlingHint": { en: "Click \"Add Seedling Variety\" above to list your first seedling batch.", mr: "तुमची पहिली रोप बॅच नोंदवण्यासाठी वरील \"रोप वाण जोडा\" बटणावर क्लिक करा.", hi: "अपना पहला पौध बैच जोड़ने के लिए ऊपर \"पौध किस्म जोड़ें\" पर क्लिक करें।" },
  "portal_cropVarietyDetailsCol": { en: "Crop & Variety Details", mr: "पीक व वाण तपशील", hi: "फसल और किस्म विवरण" },
  "portal_plantPriceCol": { en: "Plant Price", mr: "रोपाची किंमत", hi: "पौधे की कीमत" },
  "portal_perPlant": { en: "/ plant", mr: "/ रोप", hi: "/ पौधा" },
  "portal_certifiedCultivar": { en: "Certified Cultivar", mr: "प्रमाणित वाण", hi: "प्रमाणित किस्म" },
  "portal_quickStockAdjustmentTitle": { en: "Quick Stock Adjustment", mr: "जलद साठा बदल", hi: "त्वरित स्टॉक समायोजन" },
  "portal_gradeAPlusHardened": { en: "Grade A+ Hardened", mr: "दर्जा A+ हार्डन्ड", hi: "ग्रेड A+ हार्डन्ड" },
  "portal_editVarietyTitle": { en: "Edit Variety", mr: "वाण संपादित करा", hi: "किस्म संपादित करें" },
  "portal_farmerBookingsEscrowTitle": { en: "Farmer Plant Bookings & Escrow Management", mr: "शेतकरी रोप बुकिंग व एस्क्रो व्यवस्थापन", hi: "किसान पौध बुकिंग और एस्क्रो प्रबंधन" },
  "portal_farmerBookingsEscrowDesc": { en: "Track incoming bookings, cold-chain dispatches, and Kisan Escrow guarantee allocations", mr: "येणाऱ्या बुकिंग, कोल्ड-चेन वितरण आणि किसान एस्क्रो हमी रकमेचा मागोवा घ्या", hi: "आने वाली बुकिंग, कोल्ड-चेन डिस्पैच और किसान एस्क्रो गारंटी आवंटन को ट्रैक करें" },
  "portal_allOrdersCount": { en: "All Orders ({count})", mr: "सर्व ऑर्डर्स ({count})", hi: "सभी ऑर्डर ({count})" },
  "portal_filterNewConfirmed": { en: "New Bookings / Confirmed", mr: "नवीन बुकिंग / निश्चित", hi: "नई बुकिंग / पुष्ट" },
  "portal_filterPreparing": { en: "Preparing / In Progress", mr: "तयारी सुरू / प्रगतीपथावर", hi: "तैयारी जारी / प्रगति पर" },
  "portal_filterDeliveredCollected": { en: "Delivered / Collected", mr: "पोहोचले / पिकअप पूर्ण", hi: "वितरित / प्राप्त" },
  "portal_escrowBannerPrefix": { en: "20% Kisan Escrow Guarantee:", mr: "२०% किसान एस्क्रो हमी:", hi: "20% किसान एस्क्रो गारंटी:" },
  "portal_escrowBannerDesc": { en: "Advance bookings are securely locked upon reservation. Store Pickup + Cash orders are payable directly at the shop counter upon inspection.", mr: "बुकिंग होताच आगाऊ रक्कम सुरक्षितपणे लॉक केली जाते. दुकान पिकअप + रोख ऑर्डर्स तपासणीनंतर थेट काउंटरवर देय असतात.", hi: "बुकिंग पर अग्रिम राशि सुरक्षित रूप से लॉक हो जाती है। दुकान पिकअप + नकद ऑर्डर जांच के बाद सीधे काउंटर पर देय होते हैं।" },
  "portal_noOrdersFound": { en: "No orders found", mr: "ऑर्डर्स आढळल्या नाहीत", hi: "कोई ऑर्डर नहीं मिला" },
  "portal_noOrdersMatchStatusFilter": { en: "No farmer bookings match the selected status filter.", mr: "निवडलेल्या स्थिती फिल्टरनुसार कोणतीही शेतकरी बुकिंग नाही.", hi: "चयनित स्थिति फ़िल्टर से कोई किसान बुकिंग मेल नहीं खाती।" },
  "portal_qtyShort": { en: "Qty", mr: "संख्या", hi: "मात्रा" },
  "portal_pickupInstructions": { en: "Pickup Instructions:", mr: "पिकअप सूचना:", hi: "पिकअप निर्देश:" },
  "portal_payAtStoreLabel": { en: "Pay at Store: ₹{amount}", mr: "दुकानात देय: ₹{amount}", hi: "दुकान पर देय: ₹{amount}" },
  "portal_escrowPaidLabel": { en: "Escrow Paid: ₹{amount}", mr: "एस्क्रो भरले: ₹{amount}", hi: "एस्क्रो भुगतान: ₹{amount}" },
  "portal_statusNewOrder": { en: "New Order", mr: "नवीन ऑर्डर", hi: "नया ऑर्डर" },
  "portal_nurserySettingsTitle": { en: "Nursery Portal Settings & Preferences", mr: "रोपवाटिका पोर्टल सेटिंग्ज व प्राधान्ये", hi: "नर्सरी पोर्टल सेटिंग्स और प्राथमिकताएं" },
  "portal_nurserySettingsDesc": { en: "Configure dispatch notifications, SMS alerts, and helpline integration.", mr: "वितरण सूचना, SMS अलर्ट आणि हेल्पलाइन एकत्रीकरण व्यवस्थापित करा.", hi: "डिस्पैच सूचनाएं, SMS अलर्ट और हेल्पलाइन एकीकरण कॉन्फ़िगर करें।" },
  "portal_emailAlertsTitle": { en: "Real-Time Order Email Alerts", mr: "थेट ऑर्डर ईमेल सूचना", hi: "रीयल-टाइम ऑर्डर ईमेल अलर्ट" },
  "portal_dispatchedToEmail": { en: "Dispatched to {email}", mr: "{email} वर पाठवले जातात", hi: "{email} पर भेजे जाते हैं" },
  "portal_registeredEmailFallback": { en: "registered email", mr: "नोंदणीकृत ईमेल", hi: "पंजीकृत ईमेल" },
  "portal_kisanCallCenterTitle": { en: "Kisan Call Center Integration", mr: "किसान कॉल सेंटर सुविधा", hi: "किसान कॉल सेंटर एकीकरण" },
  "portal_kisanCallCenterDesc": { en: "Toll-Free 1800-KRUSHI support desk link", mr: "टोल-फ्री १८००-KRUSHI मदत केंद्र लिंक", hi: "टोल-फ्री 1800-KRUSHI सहायता केंद्र लिंक" },
  "portal_verifiedStatus": { en: "Verified", mr: "प्रमाणित", hi: "सत्यापित" },
  "portal_icarBadgeSettingTitle": { en: "ICAR Accreditation Badge", mr: "ICAR मान्यता बॅज", hi: "ICAR मान्यता बैज" },
  "portal_icarBadgeSettingDesc": { en: "Shown publicly to farmers in comparison tools", mr: "तुलना साधनांमध्ये शेतकऱ्यांना सार्वजनिकपणे दर्शवले जाते", hi: "तुलना उपकरणों में किसानों को सार्वजनिक रूप से दिखाया जाता है" },
  "portal_enabledStatus": { en: "Enabled", mr: "सुरू", hi: "सक्षम" },
  "portal_listNewSeedlingTitle": { en: "List New Seedling Variety", mr: "नवीन रोप वाण नोंदणी", hi: "नई पौध किस्म सूचीबद्ध करें" },
  "portal_listNewSeedlingDesc": { en: "Select or specify crop and certified variety without creating duplicate records", mr: "दुहेरी नोंद न करता पीक आणि प्रमाणित वाण निवडा किंवा नमूद करा", hi: "डुप्लिकेट रिकॉर्ड बनाए बिना फसल और प्रमाणित किस्म चुनें या निर्दिष्ट करें" },
  "portal_selectCropLabel": { en: "Select Crop", mr: "पीक निवडा", hi: "फसल चुनें" },
  "portal_customCropOption": { en: "+ Other / Custom Crop", mr: "+ इतर / नवीन पीक", hi: "+ अन्य / कस्टम फसल" },
  "portal_customCropNameEn": { en: "Custom Crop Name (English)", mr: "पिकाचे नाव (English)", hi: "कस्टम फसल का नाम (English)" },
  "portal_placeholderDragonFruit": { en: "e.g. Dragon Fruit", mr: "उदा. ड्रॅगन फ्रूट", hi: "उदा. ड्रैगन फ्रूट" },
  "portal_cropNameMr": { en: "Crop Name (Marathi)", mr: "पिकाचे नाव (मराठी)", hi: "फसल का नाम (मराठी)" },
  "portal_placeholderDragonFruitMr": { en: "e.g. Kamalam / Dragon Fruit", mr: "उदा. कमलम / ड्रॅगन फ्रूट", hi: "उदा. कमलम / ड्रैगन फ्रूट" },
  "portal_cropNameEn": { en: "Crop Name (English)", mr: "पिकाचे नाव (English)", hi: "फसल का नाम (English)" },
  "portal_varietyLabel": { en: "Variety", mr: "वाण", hi: "किस्म" },
  "portal_customVarietyOption": { en: "+ Type Custom Variety...", mr: "+ इतर वाण लिहा...", hi: "+ कस्टम किस्म लिखें..." },
  "portal_placeholderCustomVariety": { en: "e.g. Hybrid, Cherry, Byadgi, Purple Long", mr: "उदा. संकरित, चेरी, ब्याडगी, जांभळी लांब", hi: "उदा. हाइब्रिड, चेरी, ब्याडगी, पर्पल लॉन्ग" },
  "portal_plantPriceRupee": { en: "Plant Price (₹)", mr: "रोपाची किंमत (₹)", hi: "पौधे की कीमत (₹)" },
  "portal_pricePerPlantLabel": { en: "Price / Plant (₹)", mr: "किंमत / रोप (₹)", hi: "कीमत / पौधा (₹)" },
  "portal_acceptsDecimalsPlantHint": { en: "Accepts decimals (₹3.50)", mr: "दशांश स्वीकारते (₹3.50)", hi: "दशमलव स्वीकार करता है (₹3.50)" },
  "portal_wholeNumberPlantHint": { en: "Whole number (2000)", mr: "पूर्ण संख्या (2000)", hi: "पूर्ण संख्या (2000)" },
  "portal_minOrderLimitHint": { en: "Min limit (≤ Available)", mr: "किमान मर्यादा (≤ उपलब्ध)", hi: "न्यूनतम सीमा (≤ उपलब्ध)" },
  "portal_placeholderRootGrade": { en: "e.g. Grade A+ Certified Grafts", mr: "उदा. दर्जा A+ प्रमाणित कलमे", hi: "उदा. ग्रेड A+ प्रमाणित कलमें" },
  "portal_ageInMonths": { en: "Age in Months", mr: "वय (महिने)", hi: "आयु (महीने)" },
  "portal_imageUrlLabel": { en: "Image URL", mr: "छायाचित्र URL", hi: "छवि URL" },
  "portal_listSeedlingBtn": { en: "List Seedling", mr: "रोप नोंदवा", hi: "पौधा सूचीबद्ध करें" },
  "portal_editSeedlingTitle": { en: "Edit Seedling Variety", mr: "रोपाची माहिती संपादन", hi: "पौध किस्म संपादित करें" },
  "portal_editSeedlingDesc": { en: "Update details, pricing, or certified specifications for this variety", mr: "या वाणाचा तपशील, दर किंवा प्रमाणित वैशिष्ट्ये अद्ययावत करा", hi: "इस किस्म का विवरण, मूल्य या प्रमाणित विनिर्देश अपडेट करें" },
  "portal_rootHealthQualityGrade": { en: "Root Health & Quality Grade", mr: "मूळ आरोग्य व गुणवत्ता दर्जा", hi: "जड़ स्वास्थ्य और गुणवत्ता ग्रेड" },
  "portal_descriptionCultivarHistory": { en: "Description & Cultivar History", mr: "तपशील व वाण इतिहास", hi: "विवरण और किस्म इतिहास" },
  "portal_editNurseryProfileTitle": { en: "Edit Nursery Profile & Details", mr: "रोपवाटिका प्रोफाईल व तपशील संपादन", hi: "नर्सरी प्रोफ़ाइल और विवरण संपादित करें" },
  "portal_editNurseryProfileDesc": { en: "Update nursery name, contact, physical location, and facility details", mr: "रोपवाटिकेचे नाव, संपर्क, प्रत्यक्ष पत्ता आणि सुविधा तपशील अद्ययावत करा", hi: "नर्सरी का नाम, संपर्क, भौतिक स्थान और सुविधा विवरण अपडेट करें" },
  "portal_nurseryTradeName": { en: "Nursery Trade Name", mr: "रोपवाटिकेचे व्यावसायिक नाव", hi: "नर्सरी व्यापार नाम" },
  "portal_certifiedOwnerProp": { en: "Certified Owner / Prop.", mr: "प्रमाणित मालक / चालक", hi: "प्रमाणित मालिक / संचालक" },
  "portal_physicalAddress": { en: "Physical Address", mr: "प्रत्यक्ष पत्ता", hi: "भौतिक पता" },
  "portal_nurseryDescHistory": { en: "Nursery Description & History", mr: "रोपवाटिका तपशील व इतिहास", hi: "नर्सरी विवरण और इतिहास" },
  "portal_availableFacilities": { en: "Available Facilities", mr: "उपलब्ध सुविधा", hi: "उपलब्ध सुविधाएं" },
  "portal_placeholderFacilities": { en: "Hi-Tech Polyhouse, Drip Fertigation, Cold Storage, Soil Testing Lab", mr: "हाय-टेक पॉलीहाऊस, ठिबक फर्टिगेशन, शीतगृह, माती परीक्षण प्रयोगशाळा", hi: "हाई-टेक पॉलीहाउस, ड्रिप फर्टिगेशन, कोल्ड स्टोरेज, मिट्टी परीक्षण प्रयोगशाला" },
  "portal_saveProfile": { en: "Save Profile", mr: "प्रोफाईल जतन करा", hi: "प्रोफ़ाइल सहेजें" },
  "portal_alertNurseryOrderStatusUpdated": { en: "Order status updated to '{status}' successfully!", mr: "ऑर्डरची स्थिती यशस्वीरित्या '{status}' वर अद्ययावत झाली!", hi: "ऑर्डर की स्थिति सफलतापूर्वक '{status}' पर अपडेट हो गई!" },
  "portal_alertStatusUpdateFailed": { en: "Failed to update status: {error}", mr: "स्थिती अद्ययावत करता आली नाही: {error}", hi: "स्थिति अपडेट करने में विफल: {error}" },
  "portal_promptNewStockQty": { en: "Enter new stock quantity for this seedling variety:", mr: "या रोप वाणासाठी नवीन साठा संख्या प्रविष्ट करा:", hi: "इस पौध किस्म के लिए नई स्टॉक मात्रा दर्ज करें:" },
  "portal_alertInvalidWholePositiveQty": { en: "Please enter a valid positive whole number (e.g. 2000).", mr: "कृपया वैध धन पूर्ण संख्या प्रविष्ट करा (उदा. 2000).", hi: "कृपया एक मान्य धनात्मक पूर्ण संख्या दर्ज करें (उदा. 2000)।" },
  "portal_alertStockPlantsUpdated": { en: "Stock quantity updated to {qty} plants successfully!", mr: "साठा संख्या यशस्वीरित्या {qty} रोपांवर अद्ययावत झाली!", hi: "स्टॉक मात्रा सफलतापूर्वक {qty} पौधों पर अपडेट हो गई!" },
  "portal_alertStockUpdateFailedSimple": { en: "Stock update failed: {error}", mr: "साठा अद्ययावत करता आला नाही: {error}", hi: "स्टॉक अपडेट विफल: {error}" },
  "portal_errEnterCropName": { en: "Please enter a valid Crop Name.", mr: "कृपया वैध पिकाचे नाव प्रविष्ट करा.", hi: "कृपया मान्य फसल का नाम दर्ज करें।" },
  "portal_errSelectVariety": { en: "Please select or specify a Variety.", mr: "कृपया वाण निवडा किंवा नमूद करा.", hi: "कृपया एक किस्म चुनें या निर्दिष्ट करें।" },
  "portal_errPlantPriceMin": { en: "Plant Price must be greater than ₹0.00 (e.g. ₹3.50).", mr: "रोपाची किंमत ₹0.00 पेक्षा जास्त असावी (उदा. ₹3.50).", hi: "पौधे की कीमत ₹0.00 से अधिक होनी चाहिए (उदा. ₹3.50)।" },
  "portal_errAvailQtyWhole": { en: "Available Quantity must be a valid non-negative whole number (e.g. 2000 plants).", mr: "उपलब्ध साठा ही वैध शून्य किंवा धन पूर्ण संख्या असावी (उदा. 2000 रोपे).", hi: "उपलब्ध मात्रा एक मान्य गैर-ऋणात्मक पूर्ण संख्या होनी चाहिए (उदा. 2000 पौधे)।" },
  "portal_errMoqWhole": { en: "Minimum Order Quantity must be a whole number greater than 0 (e.g. 50 plants).", mr: "किमान ऑर्डर संख्या ही ० पेक्षा मोठी पूर्ण संख्या असावी (उदा. 50 रोपे).", hi: "न्यूनतम ऑर्डर मात्रा 0 से अधिक पूर्ण संख्या होनी चाहिए (उदा. 50 पौधे)।" },
  "portal_errMoqExceedsQty": { en: "Minimum Order Quantity ({moq}) cannot exceed Available Quantity ({qty} plants).", mr: "किमान ऑर्डर संख्या ({moq}) उपलब्ध साठ्यापेक्षा ({qty} रोपे) जास्त असू शकत नाही.", hi: "न्यूनतम ऑर्डर मात्रा ({moq}) उपलब्ध मात्रा ({qty} पौधे) से अधिक नहीं हो सकती।" },
  "portal_alertSeedlingListed": { en: "Seedling variety '{crop} - {variety}' listed successfully!", mr: "रोप वाण '{crop} - {variety}' यशस्वीरित्या नोंदवला गेला!", hi: "पौध किस्म '{crop} - {variety}' सफलतापूर्वक सूचीबद्ध की गई!" },
  "portal_errListSeedlingFailed": { en: "Failed to list seedling: {error}", mr: "रोप नोंदवण्यात अपयश: {error}", hi: "पौधा सूचीबद्ध करने में विफल: {error}" },
  "portal_errCropNameRequired": { en: "Crop Name is required.", mr: "पिकाचे नाव आवश्यक आहे.", hi: "फसल का नाम आवश्यक है।" },
  "portal_errVarietyNameRequired": { en: "Variety Name is required.", mr: "वाणाचे नाव आवश्यक आहे.", hi: "किस्म का नाम आवश्यक है।" },
  "portal_alertSeedlingUpdated": { en: "Seedling '{crop} - {variety}' updated successfully!", mr: "रोप '{crop} - {variety}' यशस्वीरित्या अद्ययावत झाले!", hi: "पौधा '{crop} - {variety}' सफलतापूर्वक अपडेट हुआ!" },
  "portal_errUpdateSeedlingFailed": { en: "Failed to update seedling: {error}", mr: "रोप अद्ययावत करण्यात अपयश: {error}", hi: "पौधा अपडेट करने में विफल: {error}" },
  "portal_confirmDeleteSeedling": { en: "Are you sure you want to remove this seedling variety from your inventory?", mr: "तुम्हाला हा रोप वाण आपल्या साठ्यातून काढून टाकायचा आहे याची खात्री आहे का?", hi: "क्या आप वाकई इस पौध किस्म को अपनी इन्वेंट्री से हटाना चाहते हैं?" },
  "portal_alertSeedlingRemoved": { en: "Seedling removed successfully from your catalog.", mr: "रोप आपल्या यादीतून यशस्वीरित्या काढले गेले.", hi: "पौधा आपके कैटलॉग से सफलतापूर्वक हटाया गया।" },
  "portal_alertDeletionFailed": { en: "Deletion failed: {error}", mr: "हटवण्यात अपयश: {error}", hi: "हटाना विफल रहा: {error}" },
  "portal_nurseryProfileUpdatedMsg": { en: "Nursery profile updated successfully!", mr: "रोपवाटिका प्रोफाईल यशस्वीरित्या अद्ययावत झाली!", hi: "नर्सरी प्रोफ़ाइल सफलतापूर्वक अपडेट हुई!" },
  "portal_alertSaveProfileFailed": { en: "Failed to save profile: {error}", mr: "प्रोफाईल जतन करण्यात अपयश: {error}", hi: "प्रोफ़ाइल सहेजने में विफल: {error}" },
  "portal_alertCsvFailed": { en: "Unable to generate CSV report: {error}", mr: "CSV अहवाल तयार करता आला नाही: {error}", hi: "CSV रिपोर्ट बनाने में असमर्थ: {error}" },
  "portal_cropTomato": { en: "Tomato", mr: "टोमॅटो", hi: "टमाटर" },
  "portal_cropChilli": { en: "Chilli", mr: "मिरची", hi: "मिर्च" },
  "portal_cropBrinjal": { en: "Brinjal", mr: "वांगी", hi: "बैंगन" },
  "portal_cropPomegranate": { en: "Pomegranate", mr: "डाळिंब", hi: "अनार" },
  "portal_cropMango": { en: "Mango", mr: "आंबा", hi: "आम" },
  "portal_cropGuava": { en: "Guava", mr: "पेरू", hi: "अमरूद" },
  "portal_cropCustardApple": { en: "Custard Apple", mr: "सीताफळ", hi: "सीताफल" },
  "portal_cropCitrusLime": { en: "Citrus / Lime", mr: "लिंबू", hi: "नींबू" },
  "portal_cropPapaya": { en: "Papaya", mr: "पपई", hi: "पपीता" },
  "portal_cropDrumstick": { en: "Drumstick", mr: "शेवगा", hi: "सहजन" },
};

// =========================================================
// Core Runtime State & Helpers
// =========================================================

let currentLang = DEFAULT_LANGUAGE;
const listeners = new Set();

function normalizeLang(lang) {
  if (lang === 'en' || lang === 'mr' || lang === 'hi') return lang;
  return DEFAULT_LANGUAGE;
}

function applyDocumentLang(lang) {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = lang;
  }
}

export function setAppLanguage(lang) {
  const normalized = normalizeLang(lang);
  currentLang = normalized;
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
  } catch {
    // localStorage unavailable
  }
  applyDocumentLang(normalized);
  listeners.forEach((fn) => {
    try {
      fn(normalized);
    } catch {
      // ignore listener errors
    }
  });
}

export function getAppLanguage() {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'en' || saved === 'mr' || saved === 'hi') {
      currentLang = saved;
      return saved;
    }
  } catch {
    // localStorage unavailable
  }
  return currentLang || DEFAULT_LANGUAGE;
}

export function getAppLocale(lang = getAppLanguage()) {
  const found = SUPPORTED_LANGUAGES.find((l) => l.code === lang);
  return found ? found.locale : 'en-IN';
}

export function subscribeLanguage(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function interpolate(template, vars) {
  if (!vars || typeof vars !== 'object' || typeof template !== 'string') return template;
  return template.replace(/\{(\w+)\}/g, (match, name) => {
    return Object.prototype.hasOwnProperty.call(vars, name) && vars[name] !== undefined && vars[name] !== null
      ? String(vars[name])
      : match;
  });
}

// Hindi transliteration/map for Maharashtra districts when splitting "English / मराठी" strings
const DISTRICT_HINDI_MAP = {
  'ahilyanagar': 'अहिल्यानगर', 'ahmednagar': 'अहमदनगर', 'akola': 'अकोला',
  'amravati': 'अमरावती', 'beed': 'बीड', 'bhandara': 'भंडारा', 'buldhana': 'बुलढाणा',
  'chandrapur': 'चंद्रपुर', 'chhatrapati sambhajinagar': 'छत्रपति संभाजीनगर',
  'aurangabad': 'छत्रपति संभाजीनगर', 'dharashiv': 'धाराशिव', 'osmanabad': 'धाराशिव',
  'dhule': 'धुले', 'gadchiroli': 'गडचिरोली', 'gondia': 'गोंदिया', 'hingoli': 'हिंगोली',
  'jalgaon': 'जलगांव', 'jalna': 'जालना', 'kolhapur': 'कोल्हापुर', 'latur': 'लातूर',
  'mumbai city': 'मुंबई शहर', 'mumbai suburban': 'मुंबई उपनगर', 'mumbai': 'मुंबई',
  'nagpur': 'नागपुर', 'nanded': 'नांदेड़', 'nandurbar': 'नंदुरबार', 'nashik': 'नासिक',
  'palghar': 'पालघर', 'parbhani': 'परभणी', 'pune': 'पुणे', 'raigad': 'रायगढ़',
  'ratnagiri': 'रत्नागिरी', 'sangli': 'सांगली', 'satara': 'सतारा', 'sindhudurg': 'सिंधुदुर्ग',
  'solapur': 'सोलापुर', 'thane': 'ठाणे', 'wardha': 'वर्धा', 'washim': 'वाशिम',
  'yavatmal': 'यवतमाल', 'maharashtra': 'महाराष्ट्र', 'madhya pradesh': 'मध्य प्रदेश',
  'uttar pradesh': 'उत्तर प्रदेश', 'rajasthan': 'राजस्थान', 'karnataka': 'कर्नाटक',
  'gujarat': 'गुजरात', 'niphad': 'निफाड़'
};

const DISTRICT_MARATHI_MAP = {
  'ahilyanagar': 'अहिल्यानगर', 'ahmednagar': 'अहमदनगर', 'akola': 'अकोला',
  'amravati': 'अमरावती', 'beed': 'बीड', 'bhandara': 'भंडारा', 'buldhana': 'बुलढाणा',
  'chandrapur': 'चंद्रपूर', 'chhatrapati sambhajinagar': 'छत्रपती संभाजीनगर',
  'aurangabad': 'छत्रपती संभाजीनगर', 'dharashiv': 'धाराशिव', 'osmanabad': 'धाराशिव',
  'dhule': 'धुळे', 'gadchiroli': 'गडचिरोली', 'gondia': 'गोंदिया', 'hingoli': 'हिंगोली',
  'jalgaon': 'जळगाव', 'jalna': 'जालना', 'kolhapur': 'कोल्हापूर', 'latur': 'लातूर',
  'mumbai city': 'मुंबई शहर', 'mumbai suburban': 'मुंबई उपनगर', 'mumbai': 'मुंबई',
  'nagpur': 'नागपूर', 'nanded': 'नांदेड', 'nandurbar': 'नंदुरबार', 'nashik': 'नाशिक',
  'palghar': 'पालघर', 'parbhani': 'परभणी', 'pune': 'पुणे', 'raigad': 'रायगड',
  'ratnagiri': 'रत्नागिरी', 'sangli': 'सांगली', 'satara': 'सातारा', 'sindhudurg': 'सिंधुदुर्ग',
  'solapur': 'सोलापूर', 'thane': 'ठाणे', 'wardha': 'वर्धा', 'washim': 'वाशीम',
  'yavatmal': 'यवतमाळ', 'maharashtra': 'महाराष्ट्र', 'madhya pradesh': 'मध्य प्रदेश',
  'uttar pradesh': 'उत्तर प्रदेश', 'rajasthan': 'राजस्थान', 'karnataka': 'कर्नाटक',
  'gujarat': 'गुजरात', 'niphad': 'निफाड'
};

export function translateLocation(text, lang = currentLang) {
  if (!text || typeof text !== 'string') return text || '';
  const raw = text.trim();
  const baseEn = raw.includes(' / ') ? raw.split(' / ')[0].trim() : raw;
  const nativePart = raw.includes(' / ') ? raw.split(' / ')[1].trim() : '';
  const key = baseEn.toLowerCase();

  if (lang === 'en') return baseEn;
  if (lang === 'hi') return DISTRICT_HINDI_MAP[key] || nativePart || baseEn;
  if (lang === 'mr') return DISTRICT_MARATHI_MAP[key] || nativePart || baseEn;
  return baseEn;
}

export function cleanBilingualString(text, lang = currentLang) {
  if (!text || typeof text !== 'string') return text;
  if (text.includes(' / ')) {
    const parts = text.split(' / ');
    if (parts.length === 2) {
      const enPart = parts[0].trim();
      const otherPart = parts[1].trim();
      if (lang === 'en') return enPart;
      const locKey = enPart.toLowerCase();
      if (DISTRICT_MARATHI_MAP[locKey] || DISTRICT_HINDI_MAP[locKey]) {
        return translateLocation(text, lang);
      }
      if (lang === 'mr') return otherPart;
      if (lang === 'hi') {
        if (DICTIONARY[enPart]) return DICTIONARY[enPart].hi || enPart;
        return otherPart || enPart;
      }
    }
  }
  return text;
}

function isLikelyRawKey(str) {
  // Detects keys like "farmer.dashboard.title" so they are never shown raw to users
  return /^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9_]+){1,}$/.test(str);
}

export function translateText(key, lang = currentLang, vars = null, fallback = null) {
  if (!key) return fallback || '';
  const activeLang = normalizeLang(lang || getAppLanguage());
  const entry = DICTIONARY[key];
  if (entry) {
    const raw = entry[activeLang] || entry.en || fallback || key;
    return interpolate(raw, vars);
  }
  if (typeof fallback === 'string' && fallback.length > 0) {
    return interpolate(fallback, vars);
  }
  const cleaned = cleanBilingualString(key, activeLang);
  if (isLikelyRawKey(cleaned)) {
    const lastPart = cleaned.split('.').pop().replace(/[_-]/g, ' ');
    return lastPart.charAt(0).toUpperCase() + lastPart.slice(1);
  }
  return interpolate(cleaned, vars);
}

export function translateStatus(status, lang = currentLang) {
  if (!status) return '';
  const activeLang = normalizeLang(lang || getAppLanguage());
  const norm = String(status)
    .trim()
    .toLowerCase()
    .replace(/[()\-/&]+/g, ' ')
    .replace(/\s+/g, '_');
  const key = `status_${norm}`;
  if (DICTIONARY[key]) {
    return DICTIONARY[key][activeLang] || DICTIONARY[key].en;
  }
  // Substring fallback matching for compound backend status labels
  const fallbacks = [
    ['pending_cash_at_shop', 'status_pending_cash_at_shop'],
    ['pending_cash_on_delivery', 'status_pending_cash_on_delivery'],
    ['escrow_secured', 'status_paid_escrow_secured'],
    ['escrow_held', 'status_escrow_held'],
    ['ready_for_pickup', 'status_ready_for_pickup'],
    ['out_for_delivery', 'status_out_for_delivery'],
    ['in_transit', 'status_in_transit'],
    ['booking_confirmed', 'status_booking_confirmed'],
    ['delivered', 'status_delivered'],
    ['dispatched', 'status_dispatched'],
    ['shipped', 'status_shipped'],
    ['cancelled', 'status_cancelled'],
    ['canceled', 'status_cancelled'],
    ['completed', 'status_completed'],
    ['approved', 'status_approved'],
    ['rejected', 'status_rejected'],
    ['pending', 'status_pending'],
    ['paid', 'status_paid'],
    ['unpaid', 'status_unpaid'],
    ['low_stock', 'status_low_stock'],
    ['out_of_stock', 'status_out_of_stock'],
    ['in_stock', 'status_in_stock'],
    ['active', 'status_active'],
    ['inactive', 'status_inactive'],
  ];
  for (const [needle, dictKey] of fallbacks) {
    if (norm.includes(needle) && DICTIONARY[dictKey]) {
      return DICTIONARY[dictKey][activeLang] || DICTIONARY[dictKey].en;
    }
  }
  return cleanBilingualString(String(status), activeLang);
}

export function translateRole(role, lang = currentLang) {
  const activeLang = normalizeLang(lang || getAppLanguage());
  const norm = String(role || '').trim().toLowerCase();
  if (norm === 'nursery_owner' || norm === 'nursery') return translateText('roleNurseryOwner', activeLang);
  if (norm === 'seller' || norm === 'retailer' || norm === 'agri_retailer') return translateText('roleSeller', activeLang);
  if (norm === 'admin') return translateText('roleAdmin', activeLang);
  return translateText('roleFarmer', activeLang);
}

export function translateCategory(category, lang = currentLang) {
  if (!category) return '';
  const activeLang = normalizeLang(lang || getAppLanguage());
  const norm = String(category).trim().toLowerCase();
  if (norm === 'all') return translateText('all', activeLang);
  if (norm.includes('fruit')) return translateText('fruitCrops', activeLang);
  if (norm.includes('veg')) return translateText('vegetables', activeLang);
  if (norm.includes('seed')) return translateText('seeds', activeLang);
  if (norm.includes('fert')) return translateText('fertilizers', activeLang);
  if (norm.includes('pest') || norm.includes('protect')) return translateText('pesticides', activeLang);
  if (norm.includes('forest')) return translateText('forestry', activeLang);
  if (norm.includes('cash')) return translateText('cashCrops', activeLang);
  if (norm.includes('grain') || norm.includes('pulse')) return translateText('grains', activeLang);
  if (norm.includes('equip') || norm.includes('irrig') || norm.includes('tool')) return translateText('equipment', activeLang);
  return cleanBilingualString(category, activeLang);
}

export function translateError(error, lang = currentLang) {
  const activeLang = normalizeLang(lang || getAppLanguage());
  const msg = typeof error === 'string' ? error : (error?.message || '');
  if (!msg) return translateText('err_generic', activeLang);
  const lower = msg.toLowerCase();
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('network request failed')) {
    return translateText('err_network', activeLang);
  }
  if (lower.includes('authentication required') || lower.includes('unauthorized') || lower.includes('401')) {
    return translateText('err_auth_required', activeLang);
  }
  if (lower.includes('session expired') || lower.includes('token expired')) {
    return translateText('err_session_expired', activeLang);
  }
  if (lower.includes('otp has expired') || lower.includes('expired')) {
    return translateText('err_otp_expired', activeLang);
  }
  if (lower.includes('invalid otp')) {
    return translateText('err_otp_invalid', activeLang);
  }
  if (lower.includes('incorrect password') || lower.includes('invalid credentials')) {
    return translateText('err_invalid_credentials', activeLang);
  }
  if (lower.includes('no account found') || lower.includes('not registered')) {
    return translateText('err_user_not_found', activeLang);
  }
  if (lower.includes('already exists') || lower.includes('already registered')) {
    return translateText('err_already_registered', activeLang);
  }
  if (lower.includes('access denied') || lower.includes('forbidden') || lower.includes('permission')) {
    return translateText('err_forbidden', activeLang);
  }
  if (lower.includes('internal server error') || lower.includes('500')) {
    return translateText('err_server', activeLang);
  }
  return msg;
}

export function formatLocalizedDate(value, lang = currentLang, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return '';
  try {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString(getAppLocale(lang), options);
  } catch {
    return String(value);
  }
}

export function formatLocalizedNumber(value, lang = currentLang) {
  const num = Number(value);
  if (Number.isNaN(num)) return String(value ?? '');
  try {
    return num.toLocaleString(getAppLocale(lang));
  } catch {
    return String(num);
  }
}

// Helper to allow extending DICTIONARY from domain modules cleanly without duplicating the translation engine
export function registerTranslations(entries) {
  if (!entries || typeof entries !== 'object') return;
  for (const [key, val] of Object.entries(entries)) {
    if (val && typeof val === 'object' && val.en) {
      DICTIONARY[key] = {
        en: val.en,
        mr: val.mr || val.en,
        hi: val.hi || val.en,
      };
    }
  }
}

// Initialize document lang immediately on module load
applyDocumentLang(getAppLanguage());
