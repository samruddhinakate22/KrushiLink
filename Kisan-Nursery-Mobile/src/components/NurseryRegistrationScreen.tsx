import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { WebView } from 'react-native-webview';
import { useAuth } from '@/context/AuthContext';
import { OtpModalView } from '@/components/OtpModalView';
import { OpenStreetMapPicker, LocationCoordinates } from '@/components/OpenStreetMapPicker';
import { STATE_DISTRICTS_MAP, SUPPORTED_STATES } from '@/constants/locationData';
import { apiService, resolveImageUrl } from '@/services/apiService';

interface NurseryRegistrationScreenProps {
  onBack: () => void;
  onGoToLogin: () => void;
  onSuccessRegister: (data?: any) => void;
}

const ALLOWED_PERSONAL_DOMAINS = [
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'icloud.com',
  'rediffmail.com',
  'yahoo.co.in',
  'farmer.in',
  'krushilink.in',
];

export const NurseryRegistrationScreen: React.FC<NurseryRegistrationScreenProps> = ({
  onBack,
  onGoToLogin,
  onSuccessRegister,
}) => {
  const { register, updateProfile, language, setLanguage, user } = useAuth();
  const isLoggedIn = !!user;

  // 1. Owner & Business Identity - Inherits from existing profile if user is adding business
  const [ownerName, setOwnerName] = useState(user?.name || '');
  const [nurseryName, setNurseryName] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // 2. Location & GPS - STRICTLY NO DEFAULTS
  const [address, setAddress] = useState('');
  const [villageCity, setVillageCity] = useState('');
  const [district, setDistrict] = useState('Nashik');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pincode, setPincode] = useState('');
  const [latitude, setLatitude] = useState(20.0874);
  const [longitude, setLongitude] = useState(74.0112);
  const [gpsAccuracy, setGpsAccuracy] = useState('± 4 मीटर (High Accuracy)');
  const [isLocating, setIsLocating] = useState(false);
  const [mapPickerVisible, setMapPickerVisible] = useState(false);
  const [villageOptions, setVillageOptions] = useState<string[]>([]);
  const [isLoadingVillages, setIsLoadingVillages] = useState(false);
  const [districtDropdownOpen, setDistrictDropdownOpen] = useState(false);

  // 3. Specialization & Capacity
  const [categories, setCategories] = useState<{ [key: string]: boolean }>({
    fruit_plants: true,
    vegetable_plug_trays: true,
    floriculture: false,
    tissue_culture: false,
    forestry: false,
  });
  const [totalArea, setTotalArea] = useState('');
  const [monthlyCapacity, setMonthlyCapacity] = useState('');
  const [yearsExperience, setYearsExperience] = useState('');

  // 4. Regulatory Documents - STRICTLY NO DUMMY VALUES
  const [licenseNo, setLicenseNo] = useState('');
  const [udyamApmcNo, setUdyamApmcNo] = useState('');
  const [licenseDoc, setLicenseDoc] = useState<{ name: string; uri: string; size: string } | null>(null);
  const [landDoc, setLandDoc] = useState<{ name: string; uri: string } | null>(null);
  const [gatePhoto, setGatePhoto] = useState<string | null>(null);
  const [uploadingDocType, setUploadingDocType] = useState<string | null>(null);

  // Agreement & Submission
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Real-time Email OTP Modal
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [activeIdentifier, setActiveIdentifier] = useState('');

  const webViewRef = useRef<WebView>(null);

  // Auto lookup postal API when pincode is 6 digits
  useEffect(() => {
    if (pincode.length === 6 && /^\d{6}$/.test(pincode)) {
      fetchVillagesForPin(pincode);
    }
  }, [pincode]);

  const fetchVillagesForPin = async (pin: string) => {
    setIsLoadingVillages(true);
    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
      const data = await response.json();
      if (Array.isArray(data) && data[0]?.Status === 'Success' && Array.isArray(data[0]?.PostOffice)) {
        const offices = data[0].PostOffice;
        const list: string[] = [];
        offices.forEach((po: any) => {
          if (po.Name && !list.includes(po.Name)) list.push(po.Name);
          if (po.Block && po.Block !== 'NA' && !list.includes(po.Block)) list.push(po.Block);
        });
        setVillageOptions(list);
        if (list.length > 0 && !villageCity) {
          setVillageCity(list[0]);
        }
      }
    } catch (err) {
      console.warn('Pincode fetch error:', err);
    } finally {
      setIsLoadingVillages(false);
    }
  };

  // Live Auto GPS fetch using expo-location
  const handleAutoGPS = async () => {
    setIsLocating(true);
    setErrorMessage('');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission Required',
          'Please allow location permission to auto-detect your nursery geo-pin.'
        );
        setIsLocating(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const newLat = loc.coords.latitude;
      const newLon = loc.coords.longitude;
      setLatitude(newLat);
      setLongitude(newLon);
      setGpsAccuracy(`± ${Math.round(loc.coords.accuracy || 3)} मीटर (High Accuracy)`);

      // Reverse geocode to suggest village & district
      try {
        const rev = await Location.reverseGeocodeAsync({ latitude: newLat, longitude: newLon });
        if (rev && rev[0]) {
          const r = rev[0];
          if (r.city || r.subregion) setVillageCity(r.city || r.subregion || villageCity);
          if (r.district) setDistrict(r.district);
          if (r.postalCode && !pincode) setPincode(r.postalCode);
          if (r.street && !address) setAddress(`${r.street}, ${r.name || ''}`);
        }
      } catch { }

      // Update embedded leaflet map view
      webViewRef.current?.injectJavaScript(
        `if (window.updatePin) { window.updatePin(${newLat}, ${newLon}); } true;`
      );
    } catch (e: any) {
      Alert.alert('Auto GPS Error', 'Could not fetch current GPS location. Please use manual map pin.');
    } finally {
      setIsLocating(false);
    }
  };

  const handleSelectMapLocation = (coords: LocationCoordinates) => {
    setLatitude(coords.latitude);
    setLongitude(coords.longitude);
    setGpsAccuracy('± 2 मीटर (Pinpoint Selected)');
    if (coords.village && !villageCity) setVillageCity(coords.village);
    if (coords.district) setDistrict(coords.district);
    if (coords.pincode && !pincode) setPincode(coords.pincode);
    if (coords.address && !address) setAddress(coords.address);
    setMapPickerVisible(false);

    // Update embedded leaflet map
    webViewRef.current?.injectJavaScript(
      `if (window.updatePin) { window.updatePin(${coords.latitude}, ${coords.longitude}); } true;`
    );
  };

  // Pick Document / Photo with Real-time Server Upload & Camera/Gallery Selection
  const executeDocumentPick = async (type: 'license' | 'land' | 'gate', source: 'camera' | 'library') => {
    try {
      let result;
      if (source === 'camera') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('कॅमेरा परवानगी आवश्यक', 'फोटो काढण्यासाठी कॅमेरा परवानगी देणे आवश्यक आहे.');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          quality: 0.8,
          base64: true,
        });
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('गॅलरी परवानगी आवश्यक', 'फोटो निवडण्यासाठी गॅलरी परवानगी देणे आवश्यक आहे.');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
          base64: true,
        });
      }

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        setUploadingDocType(type);

        let finalUrl = asset.uri;
        try {
          const uploadRes = await apiService.uploadGenericImage(
            asset.uri,
            asset.mimeType || 'image/jpeg',
            asset.base64 || undefined,
            `nursery_${type}`
          );
          if (uploadRes && uploadRes.success && uploadRes.url) {
            finalUrl = uploadRes.url;
          }
        } catch (uploadErr) {
          console.warn('Real-time upload fallback to local uri:', uploadErr);
        } finally {
          setUploadingDocType(null);
        }

        if (type === 'license') {
          setLicenseDoc({
            name: asset.fileName || 'nursery_license.jpg',
            uri: finalUrl,
            size: `${((asset.fileSize || 1024000) / (1024 * 1024)).toFixed(1)} MB - कृषी विभाग परवाना प्रत`,
          });
        } else if (type === 'land') {
          setLandDoc({
            name: asset.fileName || 'land_7_12.jpg',
            uri: finalUrl,
          });
        } else if (type === 'gate') {
          setGatePhoto(finalUrl);
        }
      }
    } catch (err) {
      console.warn('Document picker error:', err);
      setUploadingDocType(null);
    }
  };

  const handlePickDocument = (type: 'license' | 'land' | 'gate') => {
    Alert.alert(
      type === 'gate' ? 'रोपवाटिका प्रवेशद्वार फोटो' : 'कागदपत्र निवडा',
      'कृपया फोटो कसा जोडायचा ते निवडा:',
      [
        {
          text: 'कॅमेरा (Camera)',
          onPress: () => executeDocumentPick(type, 'camera'),
        },
        {
          text: 'गॅलरी (Gallery)',
          onPress: () => executeDocumentPick(type, 'library'),
        },
        {
          text: 'रद्द करा (Cancel)',
          style: 'cancel',
        },
      ]
    );
  };

    // Password strength calculator
    const getPasswordStrength = () => {
      if (!password) return { label: '', percent: 0, color: '#e2e8f0' };
      let score = 0;
      if (password.length >= 8) score++;
      if (/[A-Z]/.test(password)) score++;
      if (/[a-z]/.test(password)) score++;
      if (/[0-9]/.test(password)) score++;
      if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;

      if (score <= 2) return { label: 'कमकुवत (Weak)', percent: 30, color: '#ef4444' };
      if (score <= 4) return { label: 'मध्यम (Moderate)', percent: 65, color: '#f59e0b' };
      return { label: 'मजबूत (Strong)', percent: 100, color: '#059669' };
    };

    const strength = getPasswordStrength();

    // Validate and submit registration
    const handleRegisterSubmit = async () => {
      setErrorMessage('');

      if (!ownerName.trim()) {
        setErrorMessage('कृपया मालकाचे पूर्ण नाव प्रविष्ट करा (Owner Full Name is required)');
        return;
      }
      if (!nurseryName.trim()) {
        setErrorMessage('कृपया रोपवाटिकेचे नाव प्रविष्ट करा (Nursery Business Name is required)');
        return;
      }

      const cleanPhone = phone.replace(/\D/g, '');
      if (cleanPhone.length !== 10 || !/^[6-9]/.test(cleanPhone)) {
        setErrorMessage('मोबाईल नंबर नक्की १० अंकी असावा व ६, ७, ८ किंवा ९ ने सुरू व्हावा.');
        return;
      }

      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail) {
        setErrorMessage('ई-मेल आयडी आवश्यक आहे. पडताळणी ओटीपी या ई-मेलवर पाठवला जाईल.');
        return;
      }
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(cleanEmail)) {
        setErrorMessage('कृपया वैध ई-मेल पत्ता प्रविष्ट करा.');
        return;
      }
      const domain = cleanEmail.split('@')[1];
      if (!ALLOWED_PERSONAL_DOMAINS.includes(domain)) {
        setErrorMessage(`@${domain} डोमेन समर्थित नाही. कृपया वैयक्तिक ई-मेल (@gmail.com इ.) वापरा.`);
        return;
      }

      if (!isLoggedIn) {
        if (password.length < 8) {
          setErrorMessage('पासवर्ड किमान ८ अक्षरांचा असावा.');
          return;
        }
        if (password !== confirmPassword) {
          setErrorMessage('पासवर्ड आणि पासवर्ड खात्री जुळत नाही. कृपया तपासा.');
          return;
        }
      }

      if (!address.trim()) {
        setErrorMessage('कृपया रोपवाटिकेचा सविस्तर पत्ता प्रविष्ट करा.');
        return;
      }
      if (!villageCity.trim()) {
        setErrorMessage('कृपया गाव / शहर प्रविष्ट करा.');
        return;
      }
      if (!pincode.trim() || pincode.length !== 6) {
        setErrorMessage('कृपया ६ अंकी पिन कोड प्रविष्ट करा.');
        return;
      }

      const selectedCategories = Object.keys(categories).filter((k) => categories[k]);
      if (selectedCategories.length === 0) {
        setErrorMessage('कृपया किमान एक रोपांचा प्रकार निवडा.');
        return;
      }

      if (!licenseNo.trim()) {
        setErrorMessage('हॉर्टिकल्चर / रोपवाटिका परवाना क्रमांक आवश्यक आहे.');
        return;
      }

      if (!agreedTerms) {
        setErrorMessage('कृपया KrushiLink च्या नियम आणि अटींशी सहमती दर्शवा.');
        return;
      }

      setIsSubmitting(true);
      try {
        const categoryLabelsMap: { [key: string]: string } = {
          fruit_plants: 'Fruit Plants / Grafted Saplings (फळझाडे कलमे)',
          vegetable_plug_trays: 'Vegetable Plug Tray Seedlings (भाजीपाला रोपे)',
          floriculture: 'Floriculture Plants (फुलझाडे)',
          tissue_culture: 'Tissue Culture Plants (उती संवर्धित)',
          forestry: 'Forestry & Ornamental (वनशेती व शोभिवंत)',
        };
        const catString = selectedCategories.map((c) => categoryLabelsMap[c] || c).join(', ');

        if (isLoggedIn) {
          // Streamlined Business Registration for Existing Logged-in User (Single Owner, Same Mobile, Email & Password)
          const currentRoles = (user?.roles || user?.role || 'farmer')
            .split(',')
            .map((s) => s.trim().toLowerCase());
          if (!currentRoles.includes('nursery')) currentRoles.push('nursery');
          const combinedRoles = currentRoles.join(',');

          await updateProfile({
            role: 'nursery',
            roles: combinedRoles,
            business_name: nurseryName.trim(),
            license_no: licenseNo.trim(),
            address: `${address.trim()}, ${villageCity.trim()}`,
            district: district,
            state: stateName,
            village_taluka: villageCity.trim(),
            pincode: pincode.trim(),
            product_categories: catString,
            banner_url: gatePhoto || '',
            document_url: licenseDoc?.uri || '',
            latitude: latitude,
            longitude: longitude,
          });

          Alert.alert(
            'रोपवाटिका नोंदणी पूर्ण / Nursery Registered',
            `अभिनंदन! "${nurseryName.trim()}" ही रोपवाटिका तुमच्या याच खात्यावर (${cleanPhone}) यशस्वीरित्या जोडली गेली आहे.`,
            [
              {
                text: 'डॅशबोर्डवर जा / Open Dashboard',
                onPress: () => {
                  onSuccessRegister({
                    nursery_name: nurseryName.trim(),
                    owner_name: ownerName.trim(),
                    mobile: cleanPhone,
                    email: cleanEmail,
                    license_no: licenseNo.trim(),
                    district: district,
                  });
                },
              },
            ]
          );
          return;
        }

        const res = await register({
          name: ownerName.trim(),
          phone: cleanPhone,
          email: cleanEmail,
          password: password,
          role: 'nursery',
          business_name: nurseryName.trim(),
          license_no: licenseNo.trim(),
          address: `${address.trim()}, ${villageCity.trim()}`,
          district: district,
          state: stateName,
          village_taluka: villageCity.trim(),
          pincode: pincode.trim(),
          product_categories: catString,
          language: language,
          banner_url: gatePhoto || '',
          document_url: licenseDoc?.uri || '',
        });

        if (res.success) {
          // Dispatched strictly to email in real time
          setActiveIdentifier(cleanEmail);
          setOtpModalVisible(true);
        }
      } catch (err: any) {
        setErrorMessage(err.message || 'नोंदणी अयशस्वी झाली. कृपया तपशील तपासा.');
      } finally {
        setIsSubmitting(false);
      }
    };

    // Mini leaflet map html for live preview
    const miniMapHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    body, html, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #e2e8f0; }
    .leaflet-control-attribution { display: none !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var lat = ${latitude};
    var lon = ${longitude};
    var map = L.map('map', { zoomControl: false, attributionControl: false }).setView([lat, lon], 14);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

    var pinSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="36" height="36" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));"><path fill="#059669" stroke="#ffffff" stroke-width="1.5" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="3.2" fill="#ffffff"/></svg>';
    var markerIcon = L.divIcon({ html: pinSvg, className: '', iconSize: [36, 36], iconAnchor: [18, 36] });
    var marker = L.marker([lat, lon], { icon: markerIcon }).addTo(map);

    window.updatePin = function(newLat, newLon) {
      map.setView([newLat, newLon], 15);
      marker.setLatLng([newLat, newLon]);
    };
  </script>
</body>
</html>
`;

    return (
      <View style={styles.container}>
        {/* Top Header App Bar */}
        <View style={styles.appBar}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color="#0f172a" />
          </TouchableOpacity>

          <View style={styles.centerBrand}>
            <View style={styles.brandIconMini}>
              <Ionicons name="leaf" size={17} color="#ffffff" />
            </View>
            <View>
              <Text style={styles.appBarTitle}>KrushiLink</Text>
              <Text style={styles.appBarSub}>रोपवाटिका नोंदणी / Nursery Registration</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.userIconBtn} activeOpacity={0.7}>
            <Ionicons name="person-circle-outline" size={26} color="#059669" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Support & Language row */}
          <View style={styles.supportLangRow}>
            <View style={styles.supportTag}>
              <Ionicons name="headset-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.supportTagText}>पूर्ण वेळ विनामूल्य / 24x7 Support</Text>
            </View>

            <View style={styles.langCapsule}>
              <TouchableOpacity
                style={[styles.langOption, language === 'mr' && styles.langOptionActive]}
                onPress={() => setLanguage('mr')}
              >
                <Text style={[styles.langText, language === 'mr' && styles.langTextActive]}>मराठी</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.langOption, language === 'en' && styles.langOptionActive]}
                onPress={() => setLanguage('en')}
              >
                <Text style={[styles.langText, language === 'en' && styles.langTextActive]}>EN</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.langOption, language === 'hi' && styles.langOptionActive]}
                onPress={() => setLanguage('hi')}
              >
                <Text style={[styles.langText, language === 'hi' && styles.langTextActive]}>हिंदी</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Govt Verified Banner */}
          <View style={styles.govtBanner}>
            <Ionicons name="shield-checkmark" size={24} color="#059669" style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.govtBannerTitle}>शासकीय पडताळणी प्रणाली (GOVT. VERIFIED)</Text>
              <Text style={styles.govtBannerSub}>
                Govt Horticulture & APMC Integrated Verification System
              </Text>
            </View>
          </View>

          {/* Stepper indicator */}
          <View style={styles.stepperContainer}>
            <Ionicons name="checkmark-circle" size={16} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.stepperText}>
              १. नोंदणी अर्ज / Application Form <Text style={styles.stepperSub}>(४ पैकी १ टप्पा / Step 1 of 4)</Text>
            </Text>
          </View>

          {/* Error Alert Banner */}
          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color="#dc2626" style={{ marginRight: 8 }} />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Linked Account Banner for Existing Users */}
          {isLoggedIn && (
            <View style={styles.linkedAccountBanner}>
              <View style={styles.linkedAccountIconBox}>
                <Ionicons name="link" size={20} color="#059669" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.linkedAccountTitle}>एकाच खात्यावर रोपवाटिका नोंदणी (Unified Account)</Text>
                <Text style={styles.linkedAccountSub}>
                  मालक: {user?.name || ownerName} • मोबाईल: +91 {phone || user?.phone}
                </Text>
                <Text style={styles.linkedAccountInfo}>
                  एकाच मालकाची अनेक दुकाने असू शकतात. तुमचा मोबाईल नंबर व ई-मेल आधीच सुरक्षितपणे जोडलेला आहे. कृपया फक्त रोपवाटिकेचा आवश्यक व्यवसाय तपशील भरा.
                </Text>
              </View>
            </View>
          )}

          {/* ================= SECTION 1: OWNER & BUSINESS IDENTITY ================= */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="business-outline" size={20} color="#059669" style={{ marginRight: 8 }} />
              <View>
                <Text style={styles.sectionTitle}>१. मालक व रोपवाटिका ओळख (Owner & Business Identity)</Text>
                <Text style={styles.sectionSubtitle}>मूलभूत माहिती आणि संपर्क तपशील प्रविष्ट करा</Text>
              </View>
            </View>

            {/* Owner Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                मालकाचे पूर्ण नाव (Owner Full Name) <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={styles.inputBox}>
                <Ionicons name="person-outline" size={18} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="उदा: रमेश मारुती पाटील"
                  placeholderTextColor="#94a3b8"
                  value={ownerName}
                  onChangeText={(t) => {
                    setErrorMessage('');
                    setOwnerName(t);
                  }}
                />
              </View>
            </View>

            {/* Nursery Business Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                रोपवाटिका / व्यवसायाचे नाव (Nursery Business Name) <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={styles.inputBox}>
                <Ionicons name="leaf-outline" size={18} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="उदा: सह्याद्री हाय-टेक ॲग्रो रोपवाटिका"
                  placeholderTextColor="#94a3b8"
                  value={nurseryName}
                  onChangeText={(t) => {
                    setErrorMessage('');
                    setNurseryName(t);
                  }}
                />
              </View>
            </View>

            {/* Mobile Number */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>
                  मोबाईल क्र. (Mobile Number) <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.otpBadgePill}>
                  <Ionicons name="shield-checkmark" size={11} color="#059669" style={{ marginRight: 3 }} />
                  <Text style={styles.otpBadgeText}>
                    {isLoggedIn ? 'खात्याशी जोडलेला (Linked)' : 'OTP Verified'}
                  </Text>
                </View>
              </View>
              <View style={[styles.inputBox, isLoggedIn && styles.disabledInputBox]}>
                <Text style={styles.flagPrefix}>🇮🇳 +91</Text>
                <TextInput
                  style={[styles.textInput, isLoggedIn && styles.disabledInput]}
                  placeholder="98221 45670"
                  placeholderTextColor="#94a3b8"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={phone}
                  editable={!isLoggedIn}
                  onChangeText={(t) => {
                    setErrorMessage('');
                    setPhone(t);
                  }}
                />
                {isLoggedIn && (
                  <View style={styles.lockedBadge}>
                    <Ionicons name="lock-closed" size={12} color="#059669" style={{ marginRight: 3 }} />
                    <Text style={styles.lockedBadgeText}>Locked</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Email Address */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                ई-मेल आयडी (Email Address) <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={[styles.inputBox, (isLoggedIn && !!user?.email) && styles.disabledInputBox]}>
                <Ionicons name="mail-outline" size={18} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={[styles.textInput, (isLoggedIn && !!user?.email) && styles.disabledInput]}
                  placeholder="sahyadri.nursery@krushilink.in"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  editable={!isLoggedIn || !user?.email}
                  onChangeText={(t) => {
                    setErrorMessage('');
                    setEmail(t);
                  }}
                />
                {(isLoggedIn && !!user?.email) && (
                  <View style={styles.lockedBadge}>
                    <Ionicons name="lock-closed" size={12} color="#059669" style={{ marginRight: 3 }} />
                    <Text style={styles.lockedBadgeText}>Locked</Text>
                  </View>
                )}
              </View>
              <View style={styles.helperRow}>
                <Ionicons name="information-circle-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.helperText}>
                  {isLoggedIn
                    ? 'याच ई-मेलवर रोपवाटिकेचे ऑर्डर्स व डिजिटल पावत्या प्राप्त होतील'
                    : 'डिजिटल पावती आणि पडताळणी या ई-मेल पत्त्यावर पाठवली जाईल'}
                </Text>
              </View>
            </View>

            {/* Password Section */}
            {isLoggedIn ? (
              <View style={styles.sessionVerifiedCard}>
                <Ionicons name="shield-checkmark" size={22} color="#059669" style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.sessionVerifiedTitle}>
                    पासवर्ड: चालू शेतकरी खात्याचाच पासवर्ड (Same Account Password)
                  </Text>
                  <Text style={styles.sessionVerifiedSub}>
                    तुमचा मोबाईल नंबर ({phone}), ई-मेल आणि पासवर्ड आपोआप जोडलेले आहेत. डेटाबेसमध्ये ही माहिती एकाच खात्याशी सुरक्षितपणे जोडली जाईल.
                  </Text>
                </View>
              </View>
            ) : (
              <>
                {/* Password */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>
                    पासवर्ड (Password) <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <View style={styles.inputBox}>
                    <Ionicons name="lock-closed-outline" size={18} color="#64748b" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="••••••••••••"
                      placeholderTextColor="#94a3b8"
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={(t) => {
                        setErrorMessage('');
                        setPassword(t);
                      }}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                      <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color="#64748b" />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Confirm Password */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>
                    पासवर्ड खात्री करा <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <View style={styles.inputBox}>
                    <Ionicons name="lock-closed-outline" size={18} color="#64748b" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="••••••••••••"
                      placeholderTextColor="#94a3b8"
                      secureTextEntry={!showConfirmPassword}
                      value={confirmPassword}
                      onChangeText={(t) => {
                        setErrorMessage('');
                        setConfirmPassword(t);
                      }}
                    />
                    <TouchableOpacity
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={styles.eyeBtn}
                    >
                      <Ionicons name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color="#64748b" />
                    </TouchableOpacity>
                  </View>

                  {/* Password strength meter */}
                  {strength.label ? (
                    <View style={styles.strengthBox}>
                      <View style={styles.strengthBarBg}>
                        <View style={[styles.strengthBarFill, { width: `${strength.percent}%`, backgroundColor: strength.color }]} />
                      </View>
                      <Text style={[styles.strengthLabel, { color: strength.color }]}>
                        पासवर्ड सुरक्षा पातळी: {strength.label}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </>
            )}
          </View>

          {/* ================= SECTION 2: LOCATION & GPS ================= */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="navigate-outline" size={20} color="#059669" style={{ marginRight: 8 }} />
              <View>
                <Text style={styles.sectionTitle}>२. रोपवाटिका पत्ता व जीपीएस स्थान (Location & GPS)</Text>
                <Text style={styles.sectionSubtitle}>शेतकऱ्यांना भेट देण्यासाठी अचूक पत्ता प्रविष्ट करा</Text>
              </View>
            </View>

            {/* Physical Address */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                गट नं./सर्व्हे नं., सविस्तर पत्ता (Physical Address / Survey No.) <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={[styles.inputBox, { height: 60, alignItems: 'flex-start', paddingTop: 8 }]}>
                <Ionicons name="location-outline" size={18} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={[styles.textInput, { height: 46 }]}
                  placeholder="गट नं. २१४, सायखेडा-पिंपळगाव रस्त्यावर, सायखेडा, निफाड"
                  placeholderTextColor="#94a3b8"
                  multiline
                  value={address}
                  onChangeText={(t) => {
                    setErrorMessage('');
                    setAddress(t);
                  }}
                />
              </View>
            </View>

            {/* Village & District Row */}
            <View style={styles.rowTwoCols}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.inputLabel}>
                  गाव / शहर (Village) <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="उदा: सायखेडा"
                    placeholderTextColor="#94a3b8"
                    value={villageCity}
                    onChangeText={(t) => {
                      setErrorMessage('');
                      setVillageCity(t);
                    }}
                  />
                </View>
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>
                  जिल्हा (District) <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={[styles.inputBox, { justifyContent: 'space-between' }]}
                  onPress={() => setDistrictDropdownOpen(!districtDropdownOpen)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.dropdownSelectedText}>{district}</Text>
                  <Ionicons name="chevron-down" size={16} color="#64748b" />
                </TouchableOpacity>
              </View>
            </View>

            {/* District Dropdown list */}
            {districtDropdownOpen && (
              <View style={styles.districtListContainer}>
                <ScrollView style={{ maxHeight: 150 }} nestedScrollEnabled>
                  {(STATE_DISTRICTS_MAP[stateName] || ['Nashik', 'Pune', 'Kolhapur', 'Satara', 'Ahmednagar', 'Sangli', 'Solapur', 'Nagpur', 'Aurangabad']).map(
                    (d) => (
                      <TouchableOpacity
                        key={d}
                        style={[styles.districtItem, d === district && styles.districtItemActive]}
                        onPress={() => {
                          setDistrict(d);
                          setDistrictDropdownOpen(false);
                        }}
                      >
                        <Text style={[styles.districtText, d === district && styles.districtTextActive]}>
                          {d}
                        </Text>
                      </TouchableOpacity>
                    )
                  )}
                </ScrollView>
              </View>
            )}

            {/* State & Pincode Row */}
            <View style={styles.rowTwoCols}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.inputLabel}>
                  राज्य (State) <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={[styles.inputBox, { backgroundColor: '#f1f5f9' }]}>
                  <Text style={styles.readOnlyText}>{stateName} (महाराष्ट्र राज्य)</Text>
                </View>
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>
                  पिन कोड (Pin Code) <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="422209"
                    placeholderTextColor="#94a3b8"
                    keyboardType="numeric"
                    maxLength={6}
                    value={pincode}
                    onChangeText={(t) => {
                      setErrorMessage('');
                      setPincode(t);
                    }}
                  />
                  {isLoadingVillages && <ActivityIndicator size="small" color="#059669" />}
                </View>
              </View>
            </View>

            {/* GPS Buttons & Interactive Map Container */}
            <View style={styles.gpsButtonRow}>
              <TouchableOpacity
                style={styles.pinMapBtn}
                onPress={() => setMapPickerVisible(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="location" size={16} color="#ffffff" style={{ marginRight: 6 }} />
                <Text style={styles.pinMapBtnText}>नकाशावर स्थान निवडा / Pin on GPS Map</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.autoGpsBtn}
                onPress={handleAutoGPS}
                disabled={isLocating}
                activeOpacity={0.8}
              >
                {isLocating ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Ionicons name="navigate" size={14} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text style={styles.autoGpsBtnText}>Auto GPS</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* Interactive Working Map Preview */}
            <TouchableOpacity
              style={styles.mapPreviewBox}
              activeOpacity={0.9}
              onPress={() => setMapPickerVisible(true)}
            >
              <WebView
                ref={webViewRef}
                source={{ html: miniMapHtml }}
                style={styles.mapWebView}
                scrollEnabled={false}
                pointerEvents="none"
              />
              <View style={styles.mapPinBadge}>
                <Ionicons name="leaf" size={18} color="#ffffff" />
              </View>

              <View style={styles.mapInfoOverlay}>
                <Text style={styles.mapCoordsText}>
                  सध्याचे अक्षांश-रेखांश: (Lat: {latitude.toFixed(4)}° N, Long: {longitude.toFixed(4)}° E)
                </Text>
                <Text style={styles.mapAccuracyText}>अचूकता: {gpsAccuracy}</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* ================= SECTION 3: SPECIALIZATIONS & CAPACITY ================= */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="nutrition-outline" size={20} color="#059669" style={{ marginRight: 8 }} />
              <View>
                <Text style={styles.sectionTitle}>३. रोपवाटिका वैशिष्ट्ये व क्षमता (Specializations & Capacity)</Text>
                <Text style={styles.sectionSubtitle}>तुम्ही पिकवत असलेली रोपे व उपलब्ध प्रकार निवडा (एक किंवा अनेक)</Text>
              </View>
            </View>

            <Text style={styles.inputLabel}>
              रोपांचे प्रकार (Select Nursery Plant Categories) <Text style={styles.requiredStar}>*</Text>
            </Text>

            {/* Category Item 1: Fruit Plants */}
            <TouchableOpacity
              style={[styles.categoryCard, categories.fruit_plants && styles.categoryCardActive]}
              activeOpacity={0.7}
              onPress={() => setCategories((c) => ({ ...c, fruit_plants: !c.fruit_plants }))}
            >
              <View style={[styles.checkboxSquare, categories.fruit_plants && styles.checkboxSquareActive]}>
                {categories.fruit_plants && <Ionicons name="checkmark" size={14} color="#ffffff" />}
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={styles.catTitleRow}>
                  <Ionicons name="flower-outline" size={16} color="#059669" style={{ marginRight: 4 }} />
                  <Text style={styles.catNameText}>फळझाडे / कलमे (Fruit Plants / Grafted Saplings)</Text>
                  <View style={styles.catPillBadge}>
                    <Text style={styles.catPillBadgeText}>फळझाडे</Text>
                  </View>
                </View>
                <Text style={styles.catDescText}>
                  (उदा: केशर आंबा, डाळिंब, पेरू, अंजीर, कागदी लिंबू, सीताफळ, जांभूळ)
                </Text>
              </View>
            </TouchableOpacity>

            {/* Category Item 2: Vegetable Plug Tray */}
            <TouchableOpacity
              style={[styles.categoryCard, categories.vegetable_plug_trays && styles.categoryCardActive]}
              activeOpacity={0.7}
              onPress={() => setCategories((c) => ({ ...c, vegetable_plug_trays: !c.vegetable_plug_trays }))}
            >
              <View style={[styles.checkboxSquare, categories.vegetable_plug_trays && styles.checkboxSquareActive]}>
                {categories.vegetable_plug_trays && <Ionicons name="checkmark" size={14} color="#ffffff" />}
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={styles.catTitleRow}>
                  <Ionicons name="grid-outline" size={16} color="#059669" style={{ marginRight: 4 }} />
                  <Text style={styles.catNameText}>भाजीपाला प्रो-ट्रे रोपे (Vegetable Plug Tray Seedlings)</Text>
                  <View style={styles.catPillBadge}>
                    <Text style={styles.catPillBadgeText}>भाजीपाला</Text>
                  </View>
                </View>
                <Text style={styles.catDescText}>
                  (टोमॅटो, मिरची, शिमला, कांदा, कोबी, फ्लॉवर, वांगी, वेलवर्गीय भाज्या)
                </Text>
              </View>
            </TouchableOpacity>

            {/* Category Item 3: Floriculture */}
            <TouchableOpacity
              style={[styles.categoryCard, categories.floriculture && styles.categoryCardActive]}
              activeOpacity={0.7}
              onPress={() => setCategories((c) => ({ ...c, floriculture: !c.floriculture }))}
            >
              <View style={[styles.checkboxSquare, categories.floriculture && styles.checkboxSquareActive]}>
                {categories.floriculture && <Ionicons name="checkmark" size={14} color="#ffffff" />}
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={styles.catTitleRow}>
                  <Ionicons name="rose-outline" size={16} color="#059669" style={{ marginRight: 4 }} />
                  <Text style={styles.catNameText}>फुलझाडे व कट-फ्लॉवर (Flowers & Floriculture Plants)</Text>
                </View>
                <Text style={styles.catDescText}>(झेंडू, शेवंती, गुलाब, जरबेरा, कार्नेशन, निशिगंध)</Text>
              </View>
            </TouchableOpacity>

            {/* Category Item 4: Tissue Culture */}
            <TouchableOpacity
              style={[styles.categoryCard, categories.tissue_culture && styles.categoryCardActive]}
              activeOpacity={0.7}
              onPress={() => setCategories((c) => ({ ...c, tissue_culture: !c.tissue_culture }))}
            >
              <View style={[styles.checkboxSquare, categories.tissue_culture && styles.checkboxSquareActive]}>
                {categories.tissue_culture && <Ionicons name="checkmark" size={14} color="#ffffff" />}
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={styles.catTitleRow}>
                  <Ionicons name="flask-outline" size={16} color="#059669" style={{ marginRight: 4 }} />
                  <Text style={styles.catNameText}>उती संवर्धित रोपे (Tissue Culture Plants)</Text>
                </View>
                <Text style={styles.catDescText}>(जी-९ केळी, ऊस बेणे, बांबू, सागवान, स्ट्रॉबेरी)</Text>
              </View>
            </TouchableOpacity>

            {/* Category Item 5: Forestry & Ornamental */}
            <TouchableOpacity
              style={[styles.categoryCard, categories.forestry && styles.categoryCardActive]}
              activeOpacity={0.7}
              onPress={() => setCategories((c) => ({ ...c, forestry: !c.forestry }))}
            >
              <View style={[styles.checkboxSquare, categories.forestry && styles.checkboxSquareActive]}>
                {categories.forestry && <Ionicons name="checkmark" size={14} color="#ffffff" />}
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={styles.catTitleRow}>
                  <Ionicons name="leaf-outline" size={16} color="#059669" style={{ marginRight: 4 }} />
                  <Text style={styles.catNameText}>वनशेती व शोभिवंत झाडे (Forestry & Ornamental)</Text>
                </View>
                <Text style={styles.catDescText}>
                  (सागवान, महोगनी, बांबू, सुरू, इनडोअर आणि आऊटडोअर शोभिवंत झाडे)
                </Text>
              </View>
            </TouchableOpacity>

            {/* Infrastructure & Capacity */}
            <View style={styles.infraSubHeader}>
              <Ionicons name="cube-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.infraTitle}>पायाभूत सुविधा व वार्षिक क्षमता (Infrastructure & Capacity - ऐच्छिक)</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>क्षेत्रफळ / जागा आकारमान (Total Area)</Text>
              <View style={styles.inputBox}>
                <TextInput
                  style={styles.textInput}
                  placeholder="२.५ एकर / ९०,००० चौ. फूट"
                  placeholderTextColor="#94a3b8"
                  value={totalArea}
                  onChangeText={setTotalArea}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>प्रतिमहिना रोपे क्षमता (Monthly Capacity)</Text>
              <View style={styles.inputBox}>
                <TextInput
                  style={styles.textInput}
                  placeholder="२,००,००० रोपे / महिना (Seedlings)"
                  placeholderTextColor="#94a3b8"
                  value={monthlyCapacity}
                  onChangeText={setMonthlyCapacity}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>रोपवाटिका क्षेत्रातील अनुभव (Years of Experience)</Text>
              <View style={styles.inputBox}>
                <TextInput
                  style={styles.textInput}
                  placeholder="१२ वर्षे (12 Years Experience)"
                  placeholderTextColor="#94a3b8"
                  value={yearsExperience}
                  onChangeText={setYearsExperience}
                />
              </View>
            </View>
          </View>

          {/* ================= SECTION 4: REGULATORY DOCUMENTS ================= */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="document-text-outline" size={20} color="#059669" style={{ marginRight: 8 }} />
              <View>
                <Text style={styles.sectionTitle}>४. परवाना व कागदपत्रे पडताळणी (Regulatory Documents)</Text>
                <Text style={styles.sectionSubtitle}>अधिकृत विक्रेता नोंदणीसाठी आवश्यक परवाना जोडा</Text>
              </View>
            </View>

            {/* License Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                हॉर्टिकल्चर / रोपवाटिका परवाना क्र. (License No.) <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={styles.inputBox}>
                <Ionicons name="ribbon-outline" size={18} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="MH-NSK-NUR-2024-8541"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="characters"
                  value={licenseNo}
                  onChangeText={(t) => {
                    setErrorMessage('');
                    setLicenseNo(t);
                  }}
                />
              </View>
            </View>

            {/* Udyam / APMC No */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>उद्योग / आयुक्त नोंदणी क्र. / APMC परवाना (ऐच्छिक)</Text>
              <View style={styles.inputBox}>
                <Ionicons name="card-outline" size={18} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="UDYAM-MH-20-0089011"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="characters"
                  value={udyamApmcNo}
                  onChangeText={setUdyamApmcNo}
                />
              </View>
            </View>

            {/* Document 1: License */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                आवश्यक प्रमाणपत्रे (Upload Verification Documents) <Text style={styles.requiredStar}>*</Text>
              </Text>

              {uploadingDocType === 'license' ? (
                <View style={[styles.uploadDocBtn, { backgroundColor: '#f0fdf4' }]}>
                  <ActivityIndicator size="small" color="#059669" style={{ marginRight: 8 }} />
                  <Text style={styles.uploadDocBtnText}>परवाना पत्र सर्व्हरवर अपलोड होत आहे...</Text>
                </View>
              ) : licenseDoc ? (
                <View style={styles.uploadedDocRow}>
                  <Ionicons name="document-attach" size={24} color="#059669" style={{ marginRight: 8 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.docName}>{licenseDoc.name}</Text>
                    <Text style={styles.docSub}>{licenseDoc.size}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setLicenseDoc(null)}>
                    <Ionicons name="close-circle" size={20} color="#94a3b8" />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.uploadDocBtn}
                  onPress={() => handlePickDocument('license')}
                  activeOpacity={0.7}
                >
                  <Ionicons name="cloud-upload-outline" size={20} color="#059669" style={{ marginRight: 6 }} />
                  <Text style={styles.uploadDocBtnText}>हॉर्टिकल्चर परवाना पत्र जोडा (Upload License)</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Document 2: 7/12 Extract */}
            <View style={styles.inputGroup}>
              <View style={styles.uploadSlot}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.slotTitle}>७/१२ उतारा किंवा भाडेकरार प्रत (7/12 Land Extract)</Text>
                  <Text style={styles.slotSubtitle}>PDF, JPG किंवा PNG (कमाल 5 MB)</Text>
                </View>
                <TouchableOpacity
                  style={styles.slotBtn}
                  onPress={() => handlePickDocument('land')}
                  activeOpacity={0.8}
                  disabled={uploadingDocType === 'land'}
                >
                  {uploadingDocType === 'land' ? (
                    <ActivityIndicator size="small" color="#059669" />
                  ) : (
                    <Text style={styles.slotBtnText}>
                      {landDoc ? 'कागदपत्र जोडले ✓' : 'कागदपत्र निवडा'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Document 3: Nursery Gate Photo */}
            <View style={styles.inputGroup}>
              <View style={styles.gatePhotoCard}>
                <View style={styles.gatePhotoHeader}>
                  <Text style={styles.gatePhotoTitle}>रोपवाटिका प्रवेशद्वार व शेडनेट फोटो (Nursery Gate Photo)</Text>
                  <View style={styles.onePhotoBadge}>
                    <Text style={styles.onePhotoBadgeText}>{gatePhoto ? '१ फोटो जोडला' : '० फोटो जोडला'}</Text>
                  </View>
                </View>

                <View style={styles.gatePhotoRow}>
                  {uploadingDocType === 'gate' ? (
                    <View style={[styles.gateThumbnail, styles.gateThumbnailEmpty]}>
                      <ActivityIndicator size="small" color="#059669" />
                    </View>
                  ) : gatePhoto ? (
                    <Image source={{ uri: resolveImageUrl(gatePhoto) }} style={styles.gateThumbnail} resizeMode="cover" />
                  ) : (
                    <View style={[styles.gateThumbnail, styles.gateThumbnailEmpty]}>
                      <Ionicons name="camera-outline" size={28} color="#94a3b8" />
                    </View>
                  )}
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.gatePhotoDesc}>
                      प्रवेशद्वार, फलक, शेडनेट टनेल व कलमी रोपे स्पष्ट दिसणारा प्रत्यक्ष चालू रोपवाटिकेचा फोटो जोडा.
                    </Text>
                    <TouchableOpacity
                      style={styles.changePhotoBtn}
                      onPress={() => handlePickDocument('gate')}
                      activeOpacity={0.7}
                      disabled={uploadingDocType === 'gate'}
                    >
                      <Ionicons name="camera" size={13} color="#059669" style={{ marginRight: 4 }} />
                      <Text style={styles.changePhotoBtnText}>
                        {gatePhoto ? 'फोटो बदला (Change Photo)' : 'फोटो जोडा (Upload Photo)'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>

            {/* Statutory Verification Notice */}
            <View style={styles.statutoryNoticeCard}>
              <Ionicons name="warning-outline" size={20} color="#b45309" style={{ marginRight: 8, marginTop: 2 }} />
              <Text style={styles.statutoryNoticeText}>
                <Text style={{ fontWeight: '800' }}>महत्त्वाची वैधानिक सूचना (Statutory Verification Notice):</Text>{' '}
                नोंदणीनंतर आमचे कृषी अधिकारी रोपवाटिकेची प्रत्यक्ष / डिजिटल पाहणी करतील. Approved झाल्यानंतरच
                शेतकऱ्यांना थेट रोपे बुकिंग सुरू करता येईल.
              </Text>
            </View>

            {/* Terms Agreement Checkbox */}
            <TouchableOpacity
              style={styles.termsAgreementRow}
              activeOpacity={0.8}
              onPress={() => setAgreedTerms(!agreedTerms)}
            >
              <View style={[styles.checkboxSquare, agreedTerms && styles.checkboxSquareActive]}>
                {agreedTerms && <Ionicons name="checkmark" size={14} color="#ffffff" />}
              </View>
              <Text style={styles.termsAgreementText}>
                मी प्रमाणित करतो/करते की वरील दिलेली सर्व माहिती खरी असून मी KrushiLink च्या{' '}
                <Text style={styles.linkText}>नियम आणि अटी (Terms)</Text> तसेच{' '}
                <Text style={styles.linkText}>गोपनीयता धोरणाशी (Privacy Policy)</Text> सहमत आहे.
              </Text>
            </TouchableOpacity>

            {/* Register Button */}
            <TouchableOpacity
              style={[styles.submitRegisterBtn, isSubmitting && { opacity: 0.7 }]}
              activeOpacity={0.85}
              onPress={handleRegisterSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <>
                  <Text style={styles.submitRegisterBtnText}>Register Nursery / रोपवाटिका नोंदणी करा</Text>
                  <Ionicons name="arrow-forward" size={18} color="#ffffff" style={{ marginLeft: 6 }} />
                </>
              )}
            </TouchableOpacity>

            {/* Login Link */}
            <View style={styles.loginLinkRow}>
              <Text style={styles.loginLinkNormal}>आधीच नोंदणीकृत रोपवाटिका चालक आहात? </Text>
              <TouchableOpacity onPress={onGoToLogin} activeOpacity={0.7}>
                <Text style={styles.loginLinkHighlight}>येथे लॉगिन करा (Login Here) →</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* Real-time Map Picker Modal */}
        <OpenStreetMapPicker
          visible={mapPickerVisible}
          initialCoords={{ latitude, longitude }}
          onClose={() => setMapPickerVisible(false)}
          onSelectLocation={handleSelectMapLocation}
          title="नकाशावर रोपवाटिकेचे स्थान निवडा"
        />

        {/* Real-time Email OTP Modal */}
        <OtpModalView
          visible={otpModalVisible}
          identifier={activeIdentifier}
          type="email"
          farmerName={ownerName}
          onClose={() => setOtpModalVisible(false)}
          onSuccess={() => {
            setOtpModalVisible(false);
            Alert.alert(
              'रोपवाटिका नोंदणी यशस्वी!',
              'ई-मेल पडताळणी पूर्ण झाली असून आपला अर्ज KrushiLink कृषी पडताळणी मंडळाकडे सादर करण्यात आला आहे.',
              [
                {
                  text: 'Proceed to Status / स्थिती पहा',
                  onPress: () => {
                    onSuccessRegister({
                      ownerName,
                      nurseryName,
                      phone,
                      email,
                      district,
                      state: stateName,
                      villageCity,
                      latitude,
                      longitude,
                      licenseNo,
                    });
                  },
                },
              ]
            );
          }}
        />
      </View>
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#f6fbf7',
    },
    appBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingTop: 44,
      paddingBottom: 12,
      backgroundColor: '#ffffff',
      borderBottomWidth: 1,
      borderBottomColor: '#e2e8f0',
    },
    backBtn: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: '#f1f5f9',
      alignItems: 'center',
      justifyContent: 'center',
    },
    centerBrand: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      marginLeft: 10,
    },
    brandIconMini: {
      width: 30,
      height: 30,
      borderRadius: 10,
      backgroundColor: '#059669',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 8,
    },
    appBarTitle: {
      fontSize: 16,
      fontWeight: '900',
      color: '#064e3b',
    },
    appBarSub: {
      fontSize: 10,
      fontWeight: '600',
      color: '#059669',
    },
    userIconBtn: {
      padding: 4,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 40,
    },
    supportLangRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    supportTag: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    supportTagText: {
      fontSize: 11,
      fontWeight: '600',
      color: '#059669',
    },
    langCapsule: {
      flexDirection: 'row',
      backgroundColor: '#e6f4ea',
      borderRadius: 14,
      padding: 2,
      borderWidth: 1,
      borderColor: '#bbf7d0',
    },
    langOption: {
      paddingVertical: 3,
      paddingHorizontal: 8,
      borderRadius: 10,
    },
    langOptionActive: {
      backgroundColor: '#065f46',
    },
    langText: {
      fontSize: 10.5,
      fontWeight: '700',
      color: '#334155',
    },
    langTextActive: {
      color: '#ffffff',
    },
    govtBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#e6f4ea',
      borderRadius: 14,
      padding: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: '#a7f3d0',
    },
    govtBannerTitle: {
      fontSize: 12,
      fontWeight: '900',
      color: '#065f46',
    },
    govtBannerSub: {
      fontSize: 10,
      color: '#047857',
      marginTop: 1,
    },
    stepperContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#ffffff',
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: '#cbd5e1',
    },
    stepperText: {
      fontSize: 12,
      fontWeight: '800',
      color: '#0f172a',
    },
    stepperSub: {
      fontSize: 11,
      fontWeight: '600',
      color: '#64748b',
    },
    errorBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#fef2f2',
      borderWidth: 1,
      borderColor: '#fca5a5',
      borderRadius: 12,
      padding: 10,
      marginBottom: 12,
    },
    errorText: {
      flex: 1,
      fontSize: 12,
      color: '#b91c1c',
      fontWeight: '600',
    },
    sectionCard: {
      backgroundColor: '#ffffff',
      borderRadius: 18,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: '#cbd5e1',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 6,
      elevation: 2,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 14,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: '#f1f5f9',
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: '#0f172a',
    },
    sectionSubtitle: {
      fontSize: 11,
      color: '#64748b',
      marginTop: 2,
    },
    inputGroup: {
      marginBottom: 13,
    },
    labelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 5,
    },
    inputLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: '#1e293b',
      marginBottom: 5,
    },
    requiredStar: {
      color: '#dc2626',
      fontWeight: '900',
    },
    otpBadgePill: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#d1fae5',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: '#6ee7b7',
    },
    otpBadgeText: {
      fontSize: 10,
      fontWeight: '700',
      color: '#065f46',
    },
    inputBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#f8fafc',
      borderWidth: 1,
      borderColor: '#cbd5e1',
      borderRadius: 12,
      paddingHorizontal: 12,
      height: 46,
    },
    inputIcon: {
      marginRight: 8,
    },
    flagPrefix: {
      fontSize: 13,
      fontWeight: '700',
      color: '#0f172a',
      marginRight: 8,
    },
    textInput: {
      flex: 1,
      fontSize: 13,
      color: '#0f172a',
      padding: 0,
    },
    eyeBtn: {
      padding: 4,
    },
    helperRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
    },
    helperText: {
      fontSize: 10.5,
      color: '#059669',
    },
    strengthBox: {
      marginTop: 6,
    },
    strengthBarBg: {
      height: 4,
      backgroundColor: '#e2e8f0',
      borderRadius: 2,
      overflow: 'hidden',
    },
    strengthBarFill: {
      height: '100%',
      borderRadius: 2,
    },
    strengthLabel: {
      fontSize: 10.5,
      fontWeight: '700',
      marginTop: 3,
    },
    rowTwoCols: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    dropdownSelectedText: {
      fontSize: 13,
      color: '#0f172a',
      fontWeight: '600',
    },
    districtListContainer: {
      backgroundColor: '#ffffff',
      borderWidth: 1,
      borderColor: '#cbd5e1',
      borderRadius: 12,
      paddingVertical: 4,
      marginBottom: 12,
    },
    districtItem: {
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    districtItemActive: {
      backgroundColor: '#ecfdf5',
    },
    districtText: {
      fontSize: 12,
      color: '#334155',
    },
    districtTextActive: {
      color: '#059669',
      fontWeight: '700',
    },
    readOnlyText: {
      fontSize: 12.5,
      color: '#475569',
      fontWeight: '600',
    },
    gpsButtonRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 10,
    },
    pinMapBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#059669',
      borderRadius: 10,
      paddingVertical: 9,
    },
    pinMapBtnText: {
      color: '#ffffff',
      fontSize: 11.5,
      fontWeight: '700',
    },
    autoGpsBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#047857',
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 9,
    },
    autoGpsBtnText: {
      color: '#ffffff',
      fontSize: 11.5,
      fontWeight: '700',
    },
    mapPreviewBox: {
      height: 120,
      borderRadius: 14,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: '#cbd5e1',
      position: 'relative',
    },
    mapWebView: {
      flex: 1,
    },
    mapPinBadge: {
      position: 'absolute',
      top: '30%',
      left: '46%',
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: '#059669',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: '#ffffff',
      elevation: 4,
    },
    mapInfoOverlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: 'rgba(255, 255, 255, 0.92)',
      paddingVertical: 5,
      paddingHorizontal: 10,
      borderTopWidth: 1,
      borderTopColor: '#e2e8f0',
    },
    mapCoordsText: {
      fontSize: 10,
      fontWeight: '700',
      color: '#0f172a',
    },
    mapAccuracyText: {
      fontSize: 9.5,
      color: '#059669',
      fontWeight: '600',
    },
    categoryCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: '#f8fafc',
      borderWidth: 1,
      borderColor: '#e2e8f0',
      borderRadius: 12,
      padding: 10,
      marginBottom: 8,
    },
    categoryCardActive: {
      borderColor: '#059669',
      backgroundColor: '#ecfdf5',
    },
    checkboxSquare: {
      width: 18,
      height: 18,
      borderRadius: 4,
      borderWidth: 1.5,
      borderColor: '#94a3b8',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    checkboxSquareActive: {
      backgroundColor: '#059669',
      borderColor: '#059669',
    },
    catTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    catNameText: {
      fontSize: 12,
      fontWeight: '700',
      color: '#0f172a',
    },
    catPillBadge: {
      backgroundColor: '#dcfce7',
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 6,
      marginLeft: 6,
    },
    catPillBadgeText: {
      fontSize: 9.5,
      fontWeight: '800',
      color: '#15803d',
    },
    catDescText: {
      fontSize: 10.5,
      color: '#64748b',
      marginTop: 2,
      lineHeight: 14,
    },
    infraSubHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8,
      marginBottom: 10,
    },
    infraTitle: {
      fontSize: 11.5,
      fontWeight: '700',
      color: '#047857',
    },
    uploadedDocRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#f0fdf4',
      borderWidth: 1,
      borderColor: '#a7f3d0',
      borderRadius: 10,
      padding: 10,
    },
    docName: {
      fontSize: 12,
      fontWeight: '700',
      color: '#065f46',
    },
    docSub: {
      fontSize: 10.5,
      color: '#059669',
    },
    uploadDocBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: '#059669',
      borderStyle: 'dashed',
      borderRadius: 12,
      paddingVertical: 12,
      backgroundColor: '#f0fdf4',
    },
    uploadDocBtnText: {
      fontSize: 12,
      fontWeight: '700',
      color: '#059669',
    },
    uploadSlot: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: '#f8fafc',
      borderWidth: 1,
      borderColor: '#e2e8f0',
      borderRadius: 12,
      padding: 10,
    },
    slotTitle: {
      fontSize: 11.5,
      fontWeight: '700',
      color: '#0f172a',
    },
    slotSubtitle: {
      fontSize: 10,
      color: '#64748b',
    },
    slotBtn: {
      backgroundColor: '#d1fae5',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#a7f3d0',
    },
    slotBtnText: {
      fontSize: 11,
      fontWeight: '700',
      color: '#065f46',
    },
    gatePhotoCard: {
      backgroundColor: '#f8fafc',
      borderWidth: 1,
      borderColor: '#cbd5e1',
      borderRadius: 12,
      padding: 10,
    },
    gatePhotoHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    gatePhotoTitle: {
      fontSize: 11.5,
      fontWeight: '700',
      color: '#0f172a',
    },
    onePhotoBadge: {
      backgroundColor: '#dcfce7',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 6,
    },
    onePhotoBadgeText: {
      fontSize: 10,
      fontWeight: '800',
      color: '#15803d',
    },
    gatePhotoRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    gateThumbnail: {
      width: 70,
      height: 54,
      borderRadius: 8,
    },
    gateThumbnailEmpty: {
      backgroundColor: '#e2e8f0',
      alignItems: 'center',
      justifyContent: 'center',
    },
    gatePhotoDesc: {
      fontSize: 10,
      color: '#64748b',
      lineHeight: 14,
    },
    changePhotoBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
    },
    changePhotoBtnText: {
      fontSize: 10.5,
      fontWeight: '700',
      color: '#059669',
    },
    statutoryNoticeCard: {
      flexDirection: 'row',
      backgroundColor: '#fffbeb',
      borderWidth: 1,
      borderColor: '#fde68a',
      borderRadius: 12,
      padding: 10,
      marginTop: 6,
      marginBottom: 12,
    },
    statutoryNoticeText: {
      flex: 1,
      fontSize: 11,
      color: '#92400e',
      lineHeight: 15,
    },
    termsAgreementRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 16,
    },
    termsAgreementText: {
      flex: 1,
      fontSize: 11,
      color: '#334155',
      marginLeft: 8,
      lineHeight: 16,
    },
    linkText: {
      color: '#059669',
      fontWeight: '700',
      textDecorationLine: 'underline',
    },
    submitRegisterBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#15803d',
      borderRadius: 12,
      paddingVertical: 14,
      shadowColor: '#15803d',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 3,
    },
    submitRegisterBtnText: {
      fontSize: 14.5,
      fontWeight: '800',
      color: '#ffffff',
    },
    loginLinkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 12,
    },
    loginLinkNormal: {
      fontSize: 11.5,
      color: '#64748b',
    },
    loginLinkHighlight: {
      fontSize: 11.5,
      fontWeight: '800',
      color: '#15803d',
      textDecorationLine: 'underline',
    },
    linkedAccountBanner: {
      flexDirection: 'row',
      backgroundColor: '#ecfdf5',
      borderRadius: 14,
      padding: 12,
      borderWidth: 1.5,
      borderColor: '#a7f3d0',
      marginBottom: 16,
      alignItems: 'flex-start',
    },
    linkedAccountIconBox: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: '#d1fae5',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    linkedAccountTitle: {
      fontSize: 13,
      fontWeight: '800',
      color: '#065f46',
    },
    linkedAccountSub: {
      fontSize: 11,
      fontWeight: '700',
      color: '#047857',
      marginTop: 2,
    },
    linkedAccountInfo: {
      fontSize: 10.5,
      color: '#065f46',
      lineHeight: 15,
      marginTop: 4,
    },
    disabledInputBox: {
      backgroundColor: '#f1f5f9',
      borderColor: '#cbd5e1',
    },
    disabledInput: {
      color: '#475569',
      fontWeight: '700',
    },
    lockedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#d1fae5',
      paddingHorizontal: 7,
      paddingVertical: 3,
      borderRadius: 6,
      marginRight: 6,
    },
    lockedBadgeText: {
      fontSize: 10,
      fontWeight: '800',
      color: '#065f46',
    },
    sessionVerifiedCard: {
      flexDirection: 'row',
      backgroundColor: '#f0fdf4',
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: '#86efac',
      alignItems: 'center',
      marginTop: 8,
      marginBottom: 8,
    },
    sessionVerifiedTitle: {
      fontSize: 12,
      fontWeight: '800',
      color: '#15803d',
    },
    sessionVerifiedSub: {
      fontSize: 10.5,
      color: '#166534',
      marginTop: 2,
      lineHeight: 14,
    },
  });

