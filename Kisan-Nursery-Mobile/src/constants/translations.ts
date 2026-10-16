export type LanguageKey = 'mr' | 'hi' | 'en';

export interface Translations {
  appName: string;
  tagline: string;
  signIn: string;
  signUp: string;
  phoneOrEmail: string;
  phone10Digit: string;
  password: string;
  createAccount: string;
  welcomeBack: string;
  otpVerification: string;
  enterOtp: string;
  verifyAndContinue: string;
  chooseCrop: string;
  nearbyNurseries: string;
  compareVarieties: string;
  myOrders: string;
  aiRecommendation: string;
  notifications: string;
  profile: string;
  savedLocations: string;
  rateReview: string;
  searchPlaceholder: string;
  bookSeedling: string;
  escrowProtected: string;
  viewAll: string;
}

export const TRANSLATIONS: Record<LanguageKey, Translations> = {
  mr: {
    appName: 'कृषी लिंक (KrushiLink)',
    tagline: 'प्रमाणित रोपे आणि विश्वासार्ह शेती',
    signIn: 'साइन इन करा',
    signUp: 'नवीन खाते तयार करा',
    phoneOrEmail: 'फोन नंबर किंवा ईमेल',
    phone10Digit: '१० अंकी मोबाईल नंबर',
    password: 'पासवर्ड',
    createAccount: 'नोंदणी करा',
    welcomeBack: 'पुन्हा स्वागत आहे!',
    otpVerification: 'ओटीपी पडताळणी',
    enterOtp: 'आपल्या मोबाईल / ईमेल वर आलेला ओटीपी प्रविष्ट करा',
    verifyAndContinue: 'पडताळणी करा आणि पुढे जा',
    chooseCrop: 'पीक निवडा',
    nearbyNurseries: 'जवळच्या रोपवाटिका',
    compareVarieties: 'वाण तुलना',
    myOrders: 'माझे ऑर्डर्स',
    aiRecommendation: 'एआय पीक सल्लागार',
    notifications: 'सूचना',
    profile: 'शेतकरी प्रोफाइल',
    savedLocations: 'जतन केलेले पत्ते',
    rateReview: 'अभिप्राय आणि रेटिंग',
    searchPlaceholder: 'रोपे, वाण किंवा रोपवाटिका शोधा...',
    bookSeedling: 'एस्क्रो सुरक्षेसह बुकिंग करा',
    escrowProtected: '१००% शासकीय ऑडिट आणि एस्क्रो सुरक्षित',
    viewAll: 'सर्व पहा',
  },
  hi: {
    appName: 'कृषि लिंक (KrushiLink)',
    tagline: 'प्रमाणित पौधे और सुरक्षित कृषि',
    signIn: 'साइन इन करें',
    signUp: 'नया खाता बनाएं',
    phoneOrEmail: 'फोन नंबर या ईमेल',
    phone10Digit: '१० अंकों का मोबाइल नंबर',
    password: 'पासवर्ड',
    createAccount: 'पंजीकरण करें',
    welcomeBack: 'स्वागत है!',
    otpVerification: 'ओटीपी सत्यापन',
    enterOtp: 'अपने मोबाइल / ईमेल पर प्राप्त ओटीपी दर्ज करें',
    verifyAndContinue: 'सत्यापित करें और आगे बढ़ें',
    chooseCrop: 'फसल चुनें',
    nearbyNurseries: 'पास की नर्सरी',
    compareVarieties: 'किस्म तुलना',
    myOrders: 'मेरे ऑर्डर्स',
    aiRecommendation: 'एआई फसल सलाहकार',
    notifications: 'सूचनाएं',
    profile: 'किसान प्रोफाइल',
    savedLocations: 'सुरक्षित पते',
    rateReview: 'रेटिंग और समीक्षा',
    searchPlaceholder: 'पौधे, किस्में या नर्सरी खोजें...',
    bookSeedling: 'एस्क्रो सुरक्षा के साथ बुक करें',
    escrowProtected: '१००% सरकारी ऑडिट और एस्क्रो सुरक्षित',
    viewAll: 'सभी देखें',
  },
  en: {
    appName: 'KrushiLink',
    tagline: 'Certified Saplings & Direct-from-Nursery Escrow',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    phoneOrEmail: 'Phone Number or Email',
    phone10Digit: '10-Digit Mobile Number',
    password: 'Password',
    createAccount: 'Create Account',
    welcomeBack: 'Welcome Back!',
    otpVerification: 'OTP Verification',
    enterOtp: 'Enter the OTP sent to your Mobile / Email',
    verifyAndContinue: 'Verify & Continue',
    chooseCrop: 'Choose Crop',
    nearbyNurseries: 'Nearby Nurseries',
    compareVarieties: 'Compare Varieties',
    myOrders: 'My Orders',
    aiRecommendation: 'AI Crop Advisor',
    notifications: 'Notifications',
    profile: 'Farmer Profile',
    savedLocations: 'Saved Farm Locations',
    rateReview: 'Rate & Review',
    searchPlaceholder: 'Search saplings, cultivars, or nurseries...',
    bookSeedling: 'Book with Escrow Guarantee',
    escrowProtected: '100% ICAR Certified & Escrow Protected',
    viewAll: 'View All',
  },
};
