import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { LanguageKey } from '@/constants/translations';
import { OtpModalView } from '@/components/OtpModalView';
import { OpenStreetMapPicker, LocationCoordinates } from '@/components/OpenStreetMapPicker';

interface FarmerRegistrationScreenProps {
  onBack: () => void;
  onGoToLogin: () => void;
  onSuccessRegister: () => void;
}

const MADHYA_PRADESH_DISTRICTS = [
  'Agar Malwa / आगर मालवा',
  'Alirajpur / अलीराजपुर',
  'Anuppur / अनूपपुर',
  'Ashoknagar / अशोकनगर',
  'Balaghat / बालाघाट',
  'Barwani / बड़वानी',
  'Betul / बैतूल',
  'Bhind / भिण्ड',
  'Bhopal / भोपाल',
  'Burhanpur / बुरहानपुर',
  'Chhatarpur / छतरपुर',
  'Chhindwara / छिंदवाड़ा',
  'Damoh / दमोह',
  'Datia / दतिया',
  'Dewas / देवास',
  'Dhar / धार',
  'Dindori / डिंडौरी',
  'Guna / गुना',
  'Gwalior / ग्वालियर',
  'Harda / हरदा',
  'Indore / इंदौर',
  'Jabalpur / जबलपुर',
  'Jhabua / झाबुआ',
  'Katni / कटनी',
  'Khandwa / खंडवा',
  'Khargone / खरगोन',
  'Maihar / मैहर',
  'Mandla / मंडला',
  'Mandsaur / मंदसौर',
  'Mauganj / मऊगंज',
  'Morena / मुरैना',
  'Narmadapuram / नर्मदापुरम',
  'Narsinghpur / नरसिंहपुर',
  'Neemuch / नीमच',
  'Niwari / निवाड़ी',
  'Pandhurna / पांढुर्णा',
  'Panna / पन्ना',
  'Raisen / रायसेन',
  'Rajgarh / राजगढ़',
  'Ratlam / रतलाम',
  'Rewa / रीवा',
  'Sagar / सागर',
  'Satna / सतना',
  'Sehore / सीहोर',
  'Seoni / सिवनी',
  'Shahdol / शहडोल',
  'Shajapur / शाजापुर',
  'Sheopur / श्योपुर',
  'Shivpuri / शिवपुरी',
  'Sidhi / सीधी',
  'Singrauli / सिंगरौली',
  'Tikamgarh / टीकमगढ़',
  'Ujjain / उज्जैन',
  'Umaria / उमरिया',
  'Vidisha / विदिशा'
];

const UTTAR_PRADESH_DISTRICTS = [
  'Agra / आगरा',
  'Aligarh / अलीगढ़',
  'Ambedkar Nagar / अम्बेडकर नगर',
  'Amethi / अमेठी',
  'Amroha / अमरोहा',
  'Auraiya / औरैया',
  'Ayodhya / अयोध्या',
  'Azamgarh / आजमगढ़',
  'Baghpat / बागपत',
  'Bahraich / बहराइच',
  'Ballia / बलिया',
  'Balrampur / बलरामपुर',
  'Banda / बाँदा',
  'Barabanki / बाराबंकी',
  'Bareilly / बरेली',
  'Basti / बस्ती',
  'Bhadohi / भदोही',
  'Bijnor / बिजनौर',
  'Budaun / बदायूँ',
  'Bulandshahr / बुलंदशहर',
  'Chandauli / चंदौली',
  'Chitrakoot / चित्रकूट',
  'Deoria / देवरिया',
  'Etah / एटा',
  'Etawah / इटावा',
  'Farrukhabad / फर्रुखाबाद',
  'Fatehpur / फतेहपुर',
  'Firozabad / फिरोजाबाद',
  'Gautam Buddha Nagar / गौतम बुद्ध नगर',
  'Ghaziabad / गाजियाबाद',
  'Ghazipur / गाजीपुर',
  'Gonda / गोंडा',
  'Gorakhpur / गोरखपुर',
  'Hamirpur / हमीरपुर',
  'Hapur / हापुड़',
  'Hardoi / हरदोई',
  'Hathras / हाथरस',
  'Jalaun / जालौन',
  'Jaunpur / जौनपुर',
  'Jhansi / झांसी',
  'Kannauj / कन्नौज',
  'Kanpur Dehat / कानपुर देहात',
  'Kanpur Nagar / कानपुर नगर',
  'Kasganj / कासगंज',
  'Kaushambi / कौशाम्बी',
  'Kushinagar / कुशीनगर',
  'Lakhimpur Kheri / लखीमपुर खीरी',
  'Lalitpur / ललितपुर',
  'Lucknow / लखनऊ',
  'Maharajganj / महाराजगंज',
  'Mahoba / महोबा',
  'Mainpuri / मैनपुरी',
  'Mathura / मथुरा',
  'Mau / मऊ',
  'Meerut / मेरठ',
  'Mirzapur / मिर्जापुर',
  'Moradabad / मुरादाबाद',
  'Muzaffarnagar / मुजफ्फरनगर',
  'Pilibhit / पीलीभीत',
  'Pratapgarh / प्रतापगढ़',
  'Prayagraj / प्रयागराज',
  'Raebareli / रायबरेली',
  'Rampur / रामपुर',
  'Saharanpur / सहारनपुर',
  'Sambhal / संभल',
  'Sant Kabir Nagar / संत कबीर नगर',
  'Shahjahanpur / शाहजहांपुर',
  'Shamli / शामली',
  'Shravasti / श्रावस्ती',
  'Siddharthnagar / सिद्धार्थनगर',
  'Sitapur / सीतापुर',
  'Sonbhadra / सोनभद्र',
  'Sultanpur / सुल्तानपुर',
  'Unnao / उन्नाव',
  'Varanasi / वाराणसी'
];

const RAJASTHAN_DISTRICTS = [
  'Ajmer / अजमेर',
  'Alwar / अलवर',
  'Balotra / बालोतरा',
  'Banswara / बांसवाड़ा',
  'Baran / बारां',
  'Barmer / बाड़मेर',
  'Beawar / ब्यावर',
  'Bharatpur / भरतपुर',
  'Bhilwara / भीलवाड़ा',
  'Bikaner / बीकानेर',
  'Bundi / बूंदी',
  'Chittorgarh / चित्तौड़गढ़',
  'Churu / चूरू',
  'Dausa / दौसा',
  'Deeg / डीग',
  'Dholpur / धौलपुर',
  'Didwana-Kuchaman / डीडवाना-कुचामन',
  'Dungarpur / डूंगरपुर',
  'Hanumangarh / हनुमानगढ़',
  'Jaipur / जयपुर',
  'Jaisalmer / जैसलमेर',
  'Jalore / जालौर',
  'Jhalawar / झालावाड़',
  'Jhunjhunu / झुंझुनू',
  'Jodhpur / जोधपुर',
  'Karauli / करौली',
  'Khairthal-Tijara / खैरथल-तिजारा',
  'Kota / कोटा',
  'Kotputli-Behror / कोटपूतली-बहरोड़',
  'Nagaur / नागौर',
  'Pali / पाली',
  'Phalodi / फलोदी',
  'Pratapgarh / प्रतापगढ़',
  'Rajsamand / राजसमंद',
  'Salumbar / सलूंबर',
  'Sawai Madhopur / सवाई माधोपुर',
  'Sikar / सीकर',
  'Sirohi / सिरोही',
  'Sri Ganganagar / श्रीगंगानगर',
  'Tonk / टोंक',
  'Udaipur / उदयपुर'
];

const KARNATAKA_DISTRICTS = [
  'Bagalkot / ಬಾಗಲಕೋಟೆ',
  'Ballari / ಬಳ್ಳಾರಿ',
  'Belagavi / ಬೆಳಗಾವಿ',
  'Bengaluru Rural / ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ',
  'Bengaluru Urban / ಬೆಂಗಳೂರು ನಗರ',
  'Bidar / ಬೀದರ್',
  'Chamarajanagar / ಚಾಮರಾಜನಗರ',
  'Chikkaballapur / ಚಿಕ್ಕಬಳ್ಳಾಪುರ',
  'Chikkamagaluru / ಚಿಕ್ಕಮಗಳೂರು',
  'Chitradurga / ಚಿತ್ರದುರ್ಗ',
  'Dakshina Kannada / ದಕ್ಷಿಣ ಕನ್ನಡ',
  'Davanagere / ದಾವಣಗೆರೆ',
  'Dharwad / ಧಾರವಾಡ',
  'Gadag / ಗದಗ',
  'Hassan / ಹಾಸನ',
  'Haveri / ಹಾವೇರಿ',
  'Kalaburagi / ಕಲಬುರಗಿ',
  'Kodagu / ಕೊಡಗು',
  'Kolar / ಕೋಲಾರ',
  'Koppal / ಕೊಪ್ಪಳ',
  'Mandya / ಮಂಡ್ಯ',
  'Mysuru / ಮೈಸೂರು',
  'Raichur / ರಾಯಚೂರು',
  'Ramanagara / ರಾಮನಗರ',
  'Shivamogga / ಶಿವಮೊಗ್ಗ',
  'Tumakuru / ತುಮಕೂರು',
  'Udupi / ಉಡುಪಿ',
  'Uttara Kannada / ಉತ್ತರ ಕನ್ನಡ',
  'Vijayanagara / ವಿಜಯನಗರ',
  'Vijayapura / ವಿಜಯಪುರ',
  'Yadgir / ಯಾದಗಿರಿ'
];

const GUJARAT_DISTRICTS = [
  'Ahmedabad / અમદાવાદ',
  'Amreli / અમરેલી',
  'Anand / આણંદ',
  'Aravalli / અરવલ્લી',
  'Banaskantha / બનાસકાંઠા',
  'Bharuch / ભરૂચ',
  'Bhavnagar / ભાવનગર',
  'Botad / બોટાદ',
  'Chhota Udaipur / છોટા ઉદેપુર',
  'Dahod / દાહોદ',
  'Dang / ડાંગ',
  'Devbhoomi Dwarka / દેવભૂમિ દ્વારકા',
  'Gandhinagar / ગાંધીનગર',
  'Gir Somnath / ગીર સોમનાથ',
  'Jamnagar / જામનગર',
  'Junagadh / જૂનાગઢ',
  'Kachchh / કચ્છ',
  'Kheda / ખેડા',
  'Mahisagar / મહીસાગર',
  'Mehsana / મહેસાણા',
  'Morbi / મોરબી',
  'Narmada / નર્મદા',
  'Navsari / નવસારી',
  'Panchmahal / પંચમહાલ',
  'Patan / પાટણ',
  'Porbandar / પોરબંદર',
  'Rajkot / રાજકોટ',
  'Sabarkantha / સાબરકાંઠા',
  'Surat / સુરત',
  'Surendranagar / સુરેન્દ્રનગર',
  'Tapi / તાપી',
  'Vadodara / વડોદરા',
  'Valsad / વલસાડ'
];

const MAHARASHTRA_DISTRICTS = [
  'Ahilyanagar / अहिल्यानगर',
  'Akola / अकोला',
  'Amravati / अमरावती',
  'Beed / बीड',
  'Bhandara / भंडारा',
  'Buldhana / बुलढाणा',
  'Chandrapur / चंद्रपूर',
  'Chhatrapati Sambhajinagar / छत्रपती संभाजीनगर',
  'Dharashiv / धाराशिव',
  'Dhule / धुळे',
  'Gadchiroli / गडचिरोली',
  'Gondia / गोंदिया',
  'Hingoli / हिंगोली',
  'Jalgaon / जळगाव',
  'Jalna / जालना',
  'Kolhapur / कोल्हापूर',
  'Latur / लातूर',
  'Mumbai City / मुंबई शहर',
  'Mumbai Suburban / मुंबई उपनगर',
  'Nagpur / नागपूर',
  'Nanded / नांदेड',
  'Nandurbar / नंदुरबार',
  'Nashik / नाशिक',
  'Palghar / पालघर',
  'Parbhani / परभणी',
  'Pune / पुणे',
  'Raigad / रायगड',
  'Ratnagiri / रत्नागिरी',
  'Sangli / सांगली',
  'Satara / सातारा',
  'Sindhudurg / सिंधुदुर्ग',
  'Solapur / सोलापूर',
  'Thane / ठाणे',
  'Wardha / वर्धा',
  'Washim / वाशीम',
  'Yavatmal / यवतमाळ'
];

const STATE_DISTRICTS_MAP: Record<string, string[]> = {
  'Madhya Pradesh / मध्य प्रदेश': MADHYA_PRADESH_DISTRICTS,
  'Uttar Pradesh / उत्तर प्रदेश': UTTAR_PRADESH_DISTRICTS,
  'Rajasthan / राजस्थान': RAJASTHAN_DISTRICTS,
  'Karnataka / कर्नाटक': KARNATAKA_DISTRICTS,
  'Gujarat / गुजरात': GUJARAT_DISTRICTS,
  'Maharashtra / महाराष्ट्र': MAHARASHTRA_DISTRICTS
};

const SUPPORTED_STATES = Object.keys(STATE_DISTRICTS_MAP);

const AVAILABLE_CROPS = [
  'Onion / कांदा',
  'Grapes / द्राक्षे',
  'Wheat / गहू',
  'Soybean / सोयाबीन',
  'Cotton / कापूस',
  'Sugarcane / ऊस',
  'Tomato / टोमॅटो',
  'Pomegranate / डाळिंब'
];

const ALLOWED_PERSONAL_DOMAINS = [
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.in',
  'yahoo.in',
  'ymail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'icloud.com',
  'rediffmail.com',
  'farmer.in',
  'agri.in',
];

export const FarmerRegistrationScreen: React.FC<FarmerRegistrationScreenProps> = ({
  onBack,
  onGoToLogin,
  onSuccessRegister,
}) => {
  const { register, updateProfile, user, language, setLanguage } = useAuth();
  const isLoggedIn = !!user;

  // Form State
  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Location State - STRICTLY NO DEFAULT VALUES
  const [stateName, setStateName] = useState('');
  const [showStateModal, setShowStateModal] = useState(false);
  const [district, setDistrict] = useState('');
  const [showDistrictModal, setShowDistrictModal] = useState(false);
  const [districtSearchQuery, setDistrictSearchQuery] = useState('');
  const [pincode, setPincode] = useState('');
  const [villageTaluka, setVillageTaluka] = useState('');
  const [showVillageModal, setShowVillageModal] = useState(false);
  const [villageSearchQuery, setVillageSearchQuery] = useState('');
  const [villageOptions, setVillageOptions] = useState<string[]>([]);
  const [isLoadingVillages, setIsLoadingVillages] = useState(false);
  const [isCustomVillage, setIsCustomVillage] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<{ latitude: number; longitude: number; address?: string } | null>(null);
  const [gpsLocationCaptured, setGpsLocationCaptured] = useState(false);
  const [farmAddress, setFarmAddress] = useState('');

  // Agricultural Preferences - STRICTLY NO DEFAULT VALUES
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageKey>(language || 'mr');
  const [farmSize, setFarmSize] = useState('');
  const [selectedCrops, setSelectedCrops] = useState<string[]>([]);

  // Terms and Loading
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Realtime OTP Modal state
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [activeIdentifier, setActiveIdentifier] = useState('');

  // Handle strictly 6-digit numeric PIN code input and auto-generate villages
  const handlePincodeChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 6);
    setPincode(cleaned);

    if (cleaned.length === 6) {
      fetchVillagesForPin(cleaned);
    } else {
      setVillageOptions([]);
      if (!isCustomVillage && villageTaluka) {
        setVillageTaluka('');
      }
    }
  };

  const fetchVillagesForPin = async (pin: string) => {
    setIsLoadingVillages(true);
    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
      const data = await response.json();
      if (Array.isArray(data) && data[0]?.Status === 'Success' && Array.isArray(data[0]?.PostOffice)) {
        const offices = data[0].PostOffice;
        const list: string[] = [];
        offices.forEach((po: any) => {
          if (po.Name && !list.includes(po.Name)) {
            list.push(po.Name);
          }
          if (po.Block && po.Block !== 'NA' && !list.includes(po.Block)) {
            list.push(po.Block);
          }
        });
        setVillageOptions(list);
        if (list.length === 1 && !villageTaluka) {
          setVillageTaluka(list[0]);
        }

        // Auto-match state and district if not already selected
        const apiState = offices[0]?.State;
        const apiDistrict = offices[0]?.District;
        if (apiState) {
          const matchedState = SUPPORTED_STATES.find(s =>
            s.toLowerCase().split('/')[0].trim() === apiState.toLowerCase().trim()
          );
          if (matchedState && !stateName) {
            setStateName(matchedState);
            if (apiDistrict) {
              const distList = STATE_DISTRICTS_MAP[matchedState] || [];
              const matchedDist = distList.find(d =>
                d.toLowerCase().split('/')[0].trim() === apiDistrict.toLowerCase().trim()
              );
              if (matchedDist) {
                setDistrict(matchedDist);
              }
            }
          }
        }
      } else {
        setVillageOptions([]);
      }
    } catch (err) {
      console.warn('Failed to fetch postal pincode details:', err);
      setVillageOptions([]);
    } finally {
      setIsLoadingVillages(false);
    }
  };

  const handleSelectState = (s: string) => {
    if (s !== stateName) {
      setStateName(s);
      setDistrict('');
      if (!isCustomVillage) {
        setVillageTaluka('');
      }
    }
    setShowStateModal(false);
  };

  const handleSelectDistrict = (d: string) => {
    setDistrict(d);
    setShowDistrictModal(false);
  };

  const handleSelectVillage = (v: string) => {
    setVillageTaluka(v);
    setIsCustomVillage(false);
    setShowVillageModal(false);
  };

  const availableDistricts = stateName ? (STATE_DISTRICTS_MAP[stateName] || []) : [];

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!password) return { label: '', percent: 0, color: '#e2e8f0' };
    let score = 0;
    if (password.length >= 8) score += 25;
    if (/[A-Z]/.test(password)) score += 25;
    if (/[0-9]/.test(password)) score += 25;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 25;

    if (score <= 25) return { label: 'Weak / कमकुवत', percent: 25, color: '#ef4444' };
    if (score <= 50) return { label: 'Fair / मध्यम', percent: 50, color: '#f59e0b' };
    if (score <= 75) return { label: 'Good / चांगले', percent: 75, color: '#3b82f6' };
    return { label: 'Strong / मजबूत', percent: 100, color: '#10b981' };
  };

  const strength = getPasswordStrength();
  const passwordsMatch = password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;

  const toggleCrop = (crop: string) => {
    if (selectedCrops.includes(crop)) {
      setSelectedCrops(selectedCrops.filter((c) => c !== crop));
    } else {
      setSelectedCrops([...selectedCrops, crop]);
    }
  };

  const handleRegister = async () => {
    setErrorMessage('');

    if (!fullName.trim()) {
      setErrorMessage('Please enter your Full Name / कृपया आपले पूर्ण नाव प्रविष्ट करा.');
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      setErrorMessage('Please enter a strictly 10-digit mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMessage('Email address is compulsory. Verification OTP will be sent to this email / ई-मेल पत्ता आवश्यक आहे.');
      return;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address format / कृपया वैध ई-मेल प्रविष्ट करा.');
      return;
    }
    const domain = cleanEmail.split('@')[1];
    if (!ALLOWED_PERSONAL_DOMAINS.includes(domain)) {
      setErrorMessage(`Work/professional email domain '@${domain}' is not allowed. Please enter your personal email address (@gmail.com, @yahoo.com, etc.).`);
      return;
    }

    if (!isLoggedIn) {
      // Password criteria: min 8, uppercase, lowercase, number, symbol
      if (password.length < 8) {
        setErrorMessage('Password must be at least 8 characters long.');
        return;
      }
      if (!/[A-Z]/.test(password)) {
        setErrorMessage('Password must contain at least one uppercase letter (A-Z).');
        return;
      }
      if (!/[a-z]/.test(password)) {
        setErrorMessage('Password must contain at least one lowercase letter (a-z).');
        return;
      }
      if (!/[0-9]/.test(password)) {
        setErrorMessage('Password must contain at least one number (0-9).');
        return;
      }
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        setErrorMessage('Password must contain at least one special symbol (!@#$%^&*).');
        return;
      }

      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match / पासवर्ड जुळत नाहीत.');
        return;
      }
    }

    if (!stateName.trim()) {
      setErrorMessage('Please select your State / कृपया आपले राज्य निवडा.');
      return;
    }

    if (!district.trim()) {
      setErrorMessage('Please select your District / कृपया आपला जिल्हा निवडा.');
      return;
    }

    if (pincode.trim().length !== 6) {
      setErrorMessage('Please enter a valid 6-digit PIN code / वैध ६-अंकी पिन कोड प्रविष्ट करा.');
      return;
    }

    if (!villageTaluka.trim()) {
      setErrorMessage('Please select or enter your Village or Taluka / कृपया आपले गाव किंवा तालुका निवडा.');
      return;
    }

    if (!agreedTerms) {
      setErrorMessage('Please accept the Terms of Service to proceed.');
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanDistrict = district.split('/')[0].trim();
      const cleanState = stateName.split('/')[0].trim();

      if (isLoggedIn) {
        const currentRoles = (user?.roles || user?.role || 'farmer')
          .split(',')
          .map((s) => s.trim().toLowerCase());
        if (!currentRoles.includes('farmer')) currentRoles.push('farmer');
        const combinedRoles = currentRoles.join(',');

        await updateProfile({
          role: 'farmer',
          roles: combinedRoles,
          state: cleanState,
          district: cleanDistrict,
          village_taluka: villageTaluka.trim(),
          pincode: pincode.trim(),
          farm_size_acres: farmSize ? parseFloat(farmSize) : undefined,
          primary_crops: selectedCrops.join(', '),
          address: (farmAddress || gpsCoords?.address || `${villageTaluka.trim()}, ${cleanDistrict}, ${cleanState} - ${pincode.trim()}`).trim(),
        });

        Alert.alert(
          'शेतकरी नोंदणी पूर्ण / Farmer Mode Activated',
          `तुमच्या याच खात्यावर (${cleanPhone}) शेतकरी भूमिका यशस्वीरित्या जोडली गेली आहे.`,
          [{ text: 'डॅशबोर्डवर जा / Open Dashboard', onPress: onSuccessRegister }]
        );
        return;
      }

      const res = await register({
        name: fullName.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        password: password,
        role: 'farmer',
        state: cleanState,
        district: cleanDistrict,
        village_taluka: villageTaluka.trim(),
        pincode: pincode.trim(),
        farm_size_acres: farmSize ? parseFloat(farmSize) : undefined,
        primary_crops: selectedCrops.join(', '),
        language: selectedLanguage,
        address: (farmAddress || gpsCoords?.address || `${villageTaluka.trim()}, ${cleanDistrict}, ${cleanState} - ${pincode.trim()}`).trim(),
      });

      if (res.success) {
        // Real-time verification OTP sent strictly to email
        setActiveIdentifier(cleanEmail);
        setOtpModalVisible(true);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed. Please check details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top App Bar */}
        <View style={styles.appBar}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color="#0f172a" />
          </TouchableOpacity>

          <View style={styles.centerBrand}>
            <View style={styles.brandIconMini}>
              <Ionicons name="leaf" size={18} color="#ffffff" />
            </View>
            <View>
              <Text style={styles.appBarTitle}>KrushiLink</Text>
              <Text style={styles.appBarSub}>शेतकरी नोंदणी / Farmer</Text>
            </View>
          </View>

          {/* Language Selector */}
          <View style={styles.langCapsule}>
            <TouchableOpacity
              style={[styles.langOption, selectedLanguage === 'en' && styles.langOptionActive]}
              onPress={() => {
                setSelectedLanguage('en');
                setLanguage('en');
              }}
            >
              <Text style={[styles.langText, selectedLanguage === 'en' && styles.langTextActive]}>EN</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.langOption, selectedLanguage === 'mr' && styles.langOptionActive]}
              onPress={() => {
                setSelectedLanguage('mr');
                setLanguage('mr');
              }}
            >
              <Text style={[styles.langText, selectedLanguage === 'mr' && styles.langTextActive]}>मराठी</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.langOption, selectedLanguage === 'hi' && styles.langOptionActive]}
              onPress={() => {
                setSelectedLanguage('hi');
                setLanguage('hi');
              }}
            >
              <Text style={[styles.langText, selectedLanguage === 'hi' && styles.langTextActive]}>हिंदी</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Top Header Card */}
        <View style={styles.headerCard}>
          <View style={styles.roleHeaderRow}>
            <View style={styles.roleIconBox}>
              <Ionicons name="car-outline" size={24} color="#059669" />
            </View>
            <View style={styles.farmerModeBadge}>
              <Text style={styles.farmerModeText}>Farmer Mode / शेतकरी</Text>
            </View>
          </View>

          <Text style={styles.cardHeaderTitle}>Create Farmer Account</Text>
          <Text style={styles.cardHeaderTitleMr}>शेतकरी नवीन खाते तयार करा</Text>
          <Text style={styles.cardHeaderSubtitle}>
            Join KrushiLink to access verified seeds, fertilizers, mandi rates & doorstep delivery.
          </Text>

          {/* Stepper progress */}
          <View style={styles.stepperRow}>
            <Text style={styles.stepTitle}>Step 1 of 2: Profile Details</Text>
            <Text style={styles.stepPercent}>50% Completed</Text>
          </View>
          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: '50%' }]} />
          </View>
        </View>

        {/* Error Notice */}
        {errorMessage ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#b91c1c" style={{ marginRight: 6 }} />
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* ================= SECTION 1: Personal & Account Credentials ================= */}
        <View style={styles.formSectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionNumberCircle}>
              <Text style={styles.sectionNumberText}>1</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionHeadingTitle}>Personal & Account Credentials</Text>
              <Text style={styles.sectionHeadingSub}>वैयक्तिक माहिती आणि खात्याची माहिती</Text>
            </View>
          </View>

          {/* Full Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Full Name / पूर्ण नाव <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.inputFieldWrapper}>
              <Ionicons name="person-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="e.g., Ramesh Tukaram Patil / रमेश पाटील"
                placeholderTextColor="#94a3b8"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>
          </View>

          {/* Mobile Number */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Mobile Number / मोबाईल क्रमांक <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.phoneInputRow}>
              <View style={styles.countryCodeBox}>
                <Ionicons name="call-outline" size={16} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.countryCodeText}>+91</Text>
              </View>
              <TextInput
                style={[styles.textInput, styles.phoneTextInput, isLoggedIn && { backgroundColor: '#f8fafc', color: '#334155' }]}
                placeholder="98785 43210"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                maxLength={10}
                editable={!isLoggedIn}
                value={phone}
                onChangeText={setPhone}
              />
              {isLoggedIn && (
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#ecfdf5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: '#a7f3d0', marginLeft: 6 }}>
                  <Ionicons name="lock-closed" size={11} color="#059669" style={{ marginRight: 3 }} />
                  <Text style={{ fontSize: 10, fontWeight: '700', color: '#047857' }}>Locked</Text>
                </View>
              )}
            </View>
            <View style={styles.inputHelperRow}>
              <Ionicons name="shield-checkmark-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.inputHelperText}>
                {isLoggedIn ? 'चालू खात्याशी जोडलेला फोन नंबर' : 'OTP will be sent to verify this number'}
              </Text>
            </View>
          </View>

          {/* Email Address */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRowBetween}>
              <Text style={styles.inputLabel}>
                Email Address / ई-मेल पत्ता <Text style={styles.requiredStar}>*</Text>
              </Text>
            </View>
            <View style={[styles.inputFieldWrapper, isLoggedIn && !!user?.email && { backgroundColor: '#f8fafc' }]}>
              <Ionicons name="mail-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
              <TextInput
                style={[styles.textInput, isLoggedIn && !!user?.email && { color: '#334155' }]}
                placeholder="e.g., ramesh.patil@gmail.com"
                placeholderTextColor="#94a3b8"
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isLoggedIn || !user?.email}
                value={email}
                onChangeText={setEmail}
              />
              {(isLoggedIn && !!user?.email) && (
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#ecfdf5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: '#a7f3d0', marginRight: 6 }}>
                  <Ionicons name="lock-closed" size={11} color="#059669" style={{ marginRight: 3 }} />
                  <Text style={{ fontSize: 10, fontWeight: '700', color: '#047857' }}>Locked</Text>
                </View>
              )}
            </View>
            <View style={styles.inputHelperRow}>
              <Ionicons name="mail-unread-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.inputHelperText}>
                {isLoggedIn ? 'चालू खात्याशी जोडलेला ई-मेल पत्ता' : 'Verification OTP will be sent to this email'}
              </Text>
            </View>
          </View>

          {/* Password */}
          {isLoggedIn ? (
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#ecfdf5',
              borderWidth: 1.5,
              borderColor: '#6ee7b7',
              borderRadius: 12,
              padding: 12,
              marginBottom: 16,
            }}>
              <Ionicons name="shield-checkmark" size={22} color="#059669" style={{ marginRight: 10 }} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#065f46', marginBottom: 2 }}>
                  पासवर्ड: चालू खात्याचाच पासवर्ड (Same Account Password)
                </Text>
                <Text style={{ fontSize: 11, color: '#047857', lineHeight: 15 }}>
                  तुमचा मोबाईल नंबर ({phone}), ई-मेल आणि पासवर्ड आपोआप जोडलेले आहेत.
                </Text>
              </View>
            </View>
          ) : (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  Password / पासवर्ड तयार करा <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.inputFieldWrapper}>
                  <Ionicons name="lock-closed-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Create strong password (min 8 char)"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={19} color="#64748b" />
                  </TouchableOpacity>
                </View>

                {/* Strength Meter Bar */}
                {password.length > 0 ? (
                  <View style={styles.strengthWrapper}>
                    <View style={styles.strengthTrack}>
                      <View
                        style={[
                          styles.strengthBar,
                          { width: `${strength.percent}%`, backgroundColor: strength.color },
                        ]}
                      />
                    </View>
                    <Text style={[styles.strengthLabel, { color: strength.color }]}>
                      {strength.label}
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* Confirm Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  Confirm Password / पासवर्डची पुष्टी करा <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.inputFieldWrapper}>
                  <Ionicons name="shield-checkmark-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Re-enter password"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showConfirmPassword}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                  />
                  <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeBtn}>
                    <Ionicons name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={19} color="#64748b" />
                  </TouchableOpacity>
                </View>
                {passwordsMatch ? (
                  <View style={styles.matchIndicator}>
                    <Ionicons name="checkmark-circle" size={14} color="#059669" style={{ marginRight: 4 }} />
                    <Text style={styles.matchText}>Passwords match / पासवर्ड जुळले आहेत</Text>
                  </View>
                ) : null}
              </View>
            </>
          )}
        </View>

        {/* ================= SECTION 2: Location & Village Details ================= */}
        <View style={styles.formSectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionNumberCircle}>
              <Text style={styles.sectionNumberText}>2</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionHeadingTitle}>Location & Village Details</Text>
              <Text style={styles.sectionHeadingSub}>गाव व पत्त्याचा तपशील</Text>
            </View>
          </View>

          {/* State Dropdown */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              State / राज्य <Text style={styles.requiredStar}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.dropdownPickerBox}
              activeOpacity={0.8}
              onPress={() => setShowStateModal(true)}
            >
              <Ionicons name="map-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
              <Text style={[styles.pickerValueText, !stateName && styles.placeholderText]}>
                {stateName || 'Select State / राज्य निवडा'}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* District Dropdown */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              District / जिल्हा <Text style={styles.requiredStar}>*</Text>
            </Text>
            <TouchableOpacity
              style={[styles.dropdownPickerBox, !stateName && styles.dropdownDisabled]}
              activeOpacity={0.8}
              onPress={() => {
                if (!stateName) {
                  Alert.alert(
                    'Select State First / आधी राज्य निवडा',
                    'Please select a state first to view its districts. / जिल्ह्यांची यादी पाहण्यासाठी कृपया प्रथम राज्य निवडा.'
                  );
                  setShowStateModal(true);
                  return;
                }
                setShowDistrictModal(true);
              }}
            >
              <Ionicons name="location-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
              <Text style={[styles.pickerValueText, !district && styles.placeholderText]}>
                {district || (stateName ? 'Select District / जिल्हा निवडा' : 'Select State first / प्रथम राज्य निवडा')}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* PIN Code */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              PIN Code / पिन कोड <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.inputFieldWrapper}>
              <Ionicons name="mail-open-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="e.g., 422303"
                placeholderTextColor="#94a3b8"
                keyboardType="number-pad"
                maxLength={6}
                value={pincode}
                onChangeText={handlePincodeChange}
              />
              {isLoadingVillages ? (
                <ActivityIndicator size="small" color="#059669" />
              ) : pincode.length === 6 ? (
                <Ionicons name="checkmark-circle" size={20} color="#059669" />
              ) : null}
            </View>
            {pincode.length === 6 ? (
              <View style={styles.pinVerifiedBadge}>
                <Ionicons name="shield-checkmark" size={13} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.pinVerifiedText}>
                  {villageOptions.length > 0
                    ? `Verified Post Office area • ${villageOptions.length} village/taluka options detected`
                    : 'Verified Post Office area • Doorstep delivery available'}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Village or Taluka Dropdown */}
          <View style={styles.inputGroup}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.inputLabel}>
                Village or Taluka / गाव किंवा तालुका <Text style={styles.requiredStar}>*</Text>
              </Text>
              {isCustomVillage && (
                <TouchableOpacity onPress={() => setIsCustomVillage(false)}>
                  <Text style={styles.linkToggleText}>Choose from PIN list</Text>
                </TouchableOpacity>
              )}
            </View>

            {isCustomVillage ? (
              <View style={styles.inputFieldWrapper}>
                <Ionicons name="home-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter village or taluka name"
                  placeholderTextColor="#94a3b8"
                  value={villageTaluka}
                  onChangeText={setVillageTaluka}
                />
              </View>
            ) : (
              <TouchableOpacity
                style={styles.dropdownPickerBox}
                activeOpacity={0.8}
                onPress={() => {
                  if (pincode.length !== 6) {
                    Alert.alert(
                      'Enter PIN Code First / पिन कोड प्रविष्ट करा',
                      'Please enter a valid 6-digit PIN code to load villages, or enter your village name manually.',
                      [
                        { text: 'OK', style: 'cancel' },
                        {
                          text: 'Enter Manually / स्वतः लिहा',
                          onPress: () => setIsCustomVillage(true),
                        },
                      ]
                    );
                    return;
                  }
                  setShowVillageModal(true);
                }}
              >
                <Ionicons name="home-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
                <Text style={[styles.pickerValueText, !villageTaluka && styles.placeholderText]}>
                  {villageTaluka ||
                    (pincode.length === 6
                      ? villageOptions.length > 0
                        ? 'Select Village or Taluka / गाव किंवा तालुका निवडा'
                        : 'No places found - tap to type'
                      : 'Enter 6-digit PIN first / आधी पिन कोड टाका')}
                </Text>
                <Ionicons name="chevron-down" size={18} color="#64748b" />
              </TouchableOpacity>
            )}

            {pincode.length === 6 && villageOptions.length > 0 && !isCustomVillage ? (
              <TouchableOpacity
                style={{ marginTop: 4, alignSelf: 'flex-end' }}
                onPress={() => {
                  setIsCustomVillage(true);
                  setVillageTaluka('');
                }}
              >
                <Text style={styles.subtleActionText}>Not in list? Enter manually / स्वतः नाव लिहा</Text>
              </TouchableOpacity>
            ) : null}

            {/* OpenStreetMap Realtime Map Button */}
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#ecfdf5',
                paddingVertical: 10,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: '#a7f3d0',
                marginTop: 10,
              }}
              activeOpacity={0.8}
              onPress={() => setShowMapPicker(true)}
            >
              <Ionicons name="map" size={16} color="#059669" style={{ marginRight: 6 }} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#065f46' }}>
                {gpsLocationCaptured
                  ? `GPS Mapped: ${gpsCoords?.latitude.toFixed(4)}°, ${gpsCoords?.longitude.toFixed(4)}° ➔`
                  : 'Pin Exact Farm on OpenStreetMap / नकाशावर स्थान निवडा'}
              </Text>
            </TouchableOpacity>

            {farmAddress ? (
              <View
                style={{
                  marginTop: 10,
                  padding: 10,
                  backgroundColor: '#f0fdf4',
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: '#bbf7d0',
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <Ionicons name="checkmark-circle" size={15} color="#059669" style={{ marginRight: 5 }} />
                  <Text style={{ fontSize: 11, fontWeight: '800', color: '#065f46' }}>
                    Live Farm Address / शेताचा थेट पत्ता (Database Synced):
                  </Text>
                </View>
                <Text style={{ fontSize: 12.5, color: '#1e293b', lineHeight: 18, fontWeight: '600' }}>
                  {farmAddress}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* ================= SECTION 3: Agricultural Preferences ================= */}
        <View style={styles.formSectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionNumberCircle}>
              <Text style={styles.sectionNumberText}>3</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionHeadingTitle}>Agricultural Preferences</Text>
              <Text style={styles.sectionHeadingSub}>शेतीविषयक माहिती (ऐच्छिक)</Text>
            </View>
          </View>

          {/* Preferred App Language */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Preferred App Language / पसंतीची भाषा</Text>
            <View style={styles.prefLangRow}>
              <TouchableOpacity
                style={[styles.prefLangBtn, selectedLanguage === 'en' && styles.prefLangBtnActive]}
                onPress={() => setSelectedLanguage('en')}
              >
                <Text style={[styles.prefLangText, selectedLanguage === 'en' && styles.prefLangTextActive]}>
                  English (Default)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.prefLangBtn, selectedLanguage === 'mr' && styles.prefLangBtnActive]}
                onPress={() => setSelectedLanguage('mr')}
              >
                <Text style={[styles.prefLangText, selectedLanguage === 'mr' && styles.prefLangTextActive]}>
                  मराठी निवडलेले ✓
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.prefLangBtn, selectedLanguage === 'hi' && styles.prefLangBtnActive]}
                onPress={() => setSelectedLanguage('hi')}
              >
                <Text style={[styles.prefLangText, selectedLanguage === 'hi' && styles.prefLangTextActive]}>
                  हिन्दी उपलब्ध
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Farm Size */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRowBetween}>
              <Text style={styles.inputLabel}>Farm Size / शेतीचे क्षेत्रफळ</Text>
              <Text style={styles.optionalTag}>Optional</Text>
            </View>
            <View style={styles.inputFieldWrapper}>
              <Ionicons name="expand-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="e.g., 5 Acres / ५ एकर"
                placeholderTextColor="#94a3b8"
                value={farmSize}
                onChangeText={setFarmSize}
              />
            </View>
          </View>

          {/* Primary Crops Grown (Multi-select) */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRowBetween}>
              <Text style={styles.inputLabel}>Primary Crops Grown / प्रमुख पिके</Text>
              <Text style={styles.multiSelectTag}>Select multi</Text>
            </View>

            <View style={styles.cropsGrid}>
              {AVAILABLE_CROPS.map((crop) => {
                const isSelected = selectedCrops.includes(crop);
                return (
                  <TouchableOpacity
                    key={crop}
                    style={[styles.cropChip, isSelected && styles.cropChipSelected]}
                    onPress={() => toggleCrop(crop)}
                    activeOpacity={0.75}
                  >
                    <Ionicons
                      name={isSelected ? 'checkmark-circle' : 'add-outline'}
                      size={16}
                      color={isSelected ? '#059669' : '#64748b'}
                      style={{ marginRight: 5 }}
                    />
                    <Text style={[styles.cropChipText, isSelected && styles.cropChipTextSelected]}>
                      {crop}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Terms Checkbox */}
        <TouchableOpacity
          style={styles.termsRow}
          activeOpacity={0.8}
          onPress={() => setAgreedTerms(!agreedTerms)}
        >
          <View style={[styles.checkboxBox, agreedTerms && styles.checkboxBoxActive]}>
            {agreedTerms ? <Ionicons name="checkmark" size={16} color="#ffffff" /> : null}
          </View>
          <Text style={styles.termsText}>
            I agree to the <Text style={styles.termsLink}>KrushiLink Terms of Service</Text> and{' '}
            <Text style={styles.termsLink}>Kisan Privacy Policy</Text> / मी कृषीलिंकच्या नियम व अटी मान्य करतो.
          </Text>
        </TouchableOpacity>

        {/* Primary CTA Button */}
        <TouchableOpacity
          style={[styles.primarySubmitBtn, isSubmitting && { opacity: 0.8 }]}
          activeOpacity={0.85}
          onPress={handleRegister}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#ffffff" style={{ marginRight: 8 }} />
          ) : (
            <>
              <Text style={styles.primarySubmitBtnText}>Create Farmer Account / खाते तयार करा</Text>
              <Ionicons name="arrow-forward" size={20} color="#ffffff" style={{ marginLeft: 8 }} />
            </>
          )}
        </TouchableOpacity>

        {/* Already Registered Link */}
        <View style={styles.footerLoginRow}>
          <Text style={styles.alreadyRegText}>Already registered? / आधीच खाते आहे का? </Text>
          <TouchableOpacity onPress={onGoToLogin} activeOpacity={0.7}>
            <Text style={styles.loginUnderlineText}>Login here / येथे लॉगिन करा</Text>
          </TouchableOpacity>
        </View>

        {/* Protocol Trust Badge */}
        <View style={styles.trustBadgeBottom}>
          <Ionicons name="shield-checkmark-outline" size={15} color="#059669" style={{ marginRight: 6 }} />
          <Text style={styles.trustBadgeBottomText}>
            Protected by Kisan Trust Protocol • 100% Data Confidentiality
          </Text>
        </View>

        {/* Next Stepper Info Pill */}
        <View style={styles.nextStepPill}>
          <Ionicons name="swap-horizontal-outline" size={16} color="#065f46" style={{ marginRight: 6 }} />
          <Text style={styles.nextStepPillText}>
            Next: OTP Verification Screen ➔ Farmer Dashboard ➔
          </Text>
        </View>
      </ScrollView>

      {/* State Picker Modal */}
      <Modal
        visible={showStateModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowStateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Select State / राज्य निवडा</Text>
                <Text style={styles.modalSubtitle}>No default selected • Tap your state</Text>
              </View>
              <TouchableOpacity onPress={() => setShowStateModal(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 380 }}>
              {SUPPORTED_STATES.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.districtItem, stateName === s && styles.districtItemActive]}
                  onPress={() => handleSelectState(s)}
                >
                  <Text style={[styles.districtItemText, stateName === s && styles.districtItemTextActive]}>
                    {s}
                  </Text>
                  {stateName === s ? <Ionicons name="checkmark" size={18} color="#059669" /> : null}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* District Picker Modal */}
      <Modal
        visible={showDistrictModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setShowDistrictModal(false);
          setDistrictSearchQuery('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.modalTitle}>Select District / जिल्हा निवडा</Text>
                {stateName ? (
                  <Text style={styles.modalSubtitle}>State: {stateName}</Text>
                ) : null}
              </View>
              <TouchableOpacity
                onPress={() => {
                  setShowDistrictModal(false);
                  setDistrictSearchQuery('');
                }}
              >
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            {/* Quick Search */}
            <View style={styles.modalSearchWrapper}>
              <Ionicons name="search-outline" size={16} color="#94a3b8" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.modalSearchInput}
                placeholder="Search district / जिल्हा शोधा..."
                placeholderTextColor="#94a3b8"
                value={districtSearchQuery}
                onChangeText={setDistrictSearchQuery}
              />
              {districtSearchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setDistrictSearchQuery('')}>
                  <Ionicons name="close-circle" size={16} color="#94a3b8" />
                </TouchableOpacity>
              )}
            </View>

            <ScrollView style={{ maxHeight: 350 }}>
              {availableDistricts
                .filter(d => d.toLowerCase().includes(districtSearchQuery.toLowerCase()))
                .map((d) => (
                  <TouchableOpacity
                    key={d}
                    style={[styles.districtItem, district === d && styles.districtItemActive]}
                    onPress={() => {
                      handleSelectDistrict(d);
                      setDistrictSearchQuery('');
                    }}
                  >
                    <Text style={[styles.districtItemText, district === d && styles.districtItemTextActive]}>
                      {d}
                    </Text>
                    {district === d ? <Ionicons name="checkmark" size={18} color="#059669" /> : null}
                  </TouchableOpacity>
                ))}
              {availableDistricts.filter(d => d.toLowerCase().includes(districtSearchQuery.toLowerCase())).length === 0 && (
                <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                  <Text style={{ color: '#94a3b8', fontSize: 14 }}>No districts match your search</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Village or Taluka Picker Modal (PIN-generated) */}
      <Modal
        visible={showVillageModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setShowVillageModal(false);
          setVillageSearchQuery('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.modalTitle}>Select Village / Taluka</Text>
                <Text style={styles.modalSubtitle}>
                  {pincode ? `PIN: ${pincode} • ${villageOptions.length} place(s) detected` : 'Detected locations'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setShowVillageModal(false);
                  setVillageSearchQuery('');
                }}
              >
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            {villageOptions.length > 5 && (
              <View style={styles.modalSearchWrapper}>
                <Ionicons name="search-outline" size={16} color="#94a3b8" style={{ marginRight: 8 }} />
                <TextInput
                  style={styles.modalSearchInput}
                  placeholder="Search village or taluka..."
                  placeholderTextColor="#94a3b8"
                  value={villageSearchQuery}
                  onChangeText={setVillageSearchQuery}
                />
                {villageSearchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setVillageSearchQuery('')}>
                    <Ionicons name="close-circle" size={16} color="#94a3b8" />
                  </TouchableOpacity>
                )}
              </View>
            )}

            <ScrollView style={{ maxHeight: 320 }}>
              {villageOptions
                .filter(v => v.toLowerCase().includes(villageSearchQuery.toLowerCase()))
                .map((v) => (
                  <TouchableOpacity
                    key={v}
                    style={[styles.districtItem, villageTaluka === v && styles.districtItemActive]}
                    onPress={() => {
                      handleSelectVillage(v);
                      setVillageSearchQuery('');
                    }}
                  >
                    <Text style={[styles.districtItemText, villageTaluka === v && styles.districtItemTextActive]}>
                      {v}
                    </Text>
                    {villageTaluka === v ? <Ionicons name="checkmark" size={18} color="#059669" /> : null}
                  </TouchableOpacity>
                ))}
              {villageOptions.length === 0 && (
                <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                  <Text style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center' }}>
                    No automated places found for this PIN code. Please enter manually.
                  </Text>
                </View>
              )}
            </ScrollView>

            <TouchableOpacity
              style={styles.customVillageOptionBtn}
              onPress={() => {
                setShowVillageModal(false);
                setIsCustomVillage(true);
                setVillageTaluka('');
              }}
            >
              <Ionicons name="create-outline" size={18} color="#059669" style={{ marginRight: 8 }} />
              <Text style={styles.customVillageOptionText}>
                Not listed? Enter manually / स्वतः नाव प्रविष्ट करा
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Realtime OpenStreetMap Location Picker Modal */}
      <OpenStreetMapPicker
        visible={showMapPicker}
        onClose={() => setShowMapPicker(false)}
        onSelectLocation={(loc: LocationCoordinates) => {
          setGpsCoords({
            latitude: loc.latitude,
            longitude: loc.longitude,
            address: loc.address
          });
          setGpsLocationCaptured(true);
          if (loc.address) {
            setFarmAddress(loc.address);
          }
        }}
        initialCoords={gpsCoords ? { latitude: gpsCoords.latitude, longitude: gpsCoords.longitude } : { latitude: 19.9975, longitude: 73.7898 }}
        title="Farm Location (OpenStreetMap)"
      />

      {/* Real-time OTP Modal */}
      <OtpModalView
        visible={otpModalVisible}
        identifier={activeIdentifier}
        onClose={() => setOtpModalVisible(false)}
        onSuccess={() => {
          setOtpModalVisible(false);
          onSuccessRegister();
        }}
        type={activeIdentifier.includes('@') ? 'email' : 'phone'}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5faf6',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 44,
    paddingBottom: 40,
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  centerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 10,
  },
  brandIconMini: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  appBarTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#064e3b',
  },
  appBarSub: {
    fontSize: 10,
    fontWeight: '600',
    color: '#059669',
  },
  langCapsule: {
    flexDirection: 'row',
    backgroundColor: '#e6f4ea',
    borderRadius: 16,
    padding: 2,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  langOption: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  langOptionActive: {
    backgroundColor: '#065f46',
  },
  langText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  langTextActive: {
    color: '#ffffff',
  },
  headerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  roleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  roleIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  farmerModeBadge: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  farmerModeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#065f46',
  },
  cardHeaderTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  cardHeaderTitleMr: {
    fontSize: 14,
    fontWeight: '800',
    color: '#059669',
    marginTop: 2,
    marginBottom: 4,
  },
  cardHeaderSubtitle: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 16,
    marginBottom: 14,
  },
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  stepTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1e293b',
  },
  stepPercent: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#059669',
  },
  progressBarTrack: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#059669',
    borderRadius: 3,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12,
    color: '#991b1b',
    fontWeight: '600',
  },
  formSectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionNumberCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sectionNumberText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#065f46',
  },
  sectionHeadingTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionHeadingSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  requiredStar: {
    color: '#dc2626',
  },
  labelRowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  optionalTag: {
    fontSize: 11,
    color: '#94a3b8',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  multiSelectTag: {
    fontSize: 11,
    color: '#059669',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    fontWeight: '700',
  },
  inputFieldWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    height: 48,
  },
  fieldLeftIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#0f172a',
    height: '100%',
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countryCodeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    marginRight: 8,
  },
  countryCodeText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#1e293b',
  },
  phoneTextInput: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    height: 48,
  },
  inputHelperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  inputHelperText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
  },
  eyeBtn: {
    padding: 6,
  },
  strengthWrapper: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  strengthTrack: {
    flex: 1,
    height: 4,
    backgroundColor: '#e2e8f0',
    borderRadius: 2,
    overflow: 'hidden',
    marginRight: 8,
  },
  strengthBar: {
    height: '100%',
    borderRadius: 2,
  },
  strengthLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  matchIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  matchText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#059669',
  },
  dropdownPickerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    height: 48,
  },
  pickerValueText: {
    flex: 1,
    fontSize: 13.5,
    color: '#1e293b',
    fontWeight: '600',
  },
  pinVerifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginTop: 6,
  },
  pinVerifiedText: {
    fontSize: 11,
    color: '#065f46',
    fontWeight: '600',
  },
  prefLangRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  prefLangBtn: {
    flex: 1,
    marginHorizontal: 3,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  prefLangBtnActive: {
    backgroundColor: '#d1fae5',
    borderColor: '#059669',
  },
  prefLangText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    textAlign: 'center',
  },
  prefLangTextActive: {
    color: '#065f46',
  },
  cropsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  cropChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cropChipSelected: {
    backgroundColor: '#ecfdf5',
    borderColor: '#059669',
  },
  cropChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  cropChipTextSelected: {
    color: '#065f46',
    fontWeight: '800',
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#94a3b8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 2,
    backgroundColor: '#ffffff',
  },
  checkboxBoxActive: {
    backgroundColor: '#065f46',
    borderColor: '#065f46',
  },
  termsText: {
    flex: 1,
    fontSize: 12,
    color: '#475569',
    lineHeight: 17,
  },
  termsLink: {
    color: '#065f46',
    fontWeight: '700',
  },
  primarySubmitBtn: {
    backgroundColor: '#065f46',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: '#065f46',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 14,
  },
  primarySubmitBtnText: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  footerLoginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  alreadyRegText: {
    fontSize: 12.5,
    color: '#475569',
  },
  loginUnderlineText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#065f46',
    textDecorationLine: 'underline',
  },
  trustBadgeBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  trustBadgeBottomText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#059669',
    textAlign: 'center',
  },
  nextStepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ecfdf5',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  nextStepPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065f46',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  districtItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 6,
  },
  districtItemActive: {
    backgroundColor: '#ecfdf5',
  },
  districtItemText: {
    fontSize: 14,
    color: '#334155',
    fontWeight: '600',
  },
  districtItemTextActive: {
    color: '#059669',
    fontWeight: '800',
  },
  placeholderText: {
    color: '#94a3b8',
    fontWeight: 'normal',
  },
  dropdownDisabled: {
    opacity: 0.75,
    backgroundColor: '#f8fafc',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
    fontWeight: '500',
  },
  modalSearchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  modalSearchInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#0f172a',
    padding: 0,
  },
  customVillageOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  customVillageOptionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#059669',
  },
  linkToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },
  subtleActionText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#059669',
  },
});
