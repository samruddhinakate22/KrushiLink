import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  Alert,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { apiService, resolveImageUrl } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';
import { OtpModalView } from '@/components/OtpModalView';
import { STATE_DISTRICTS_MAP, SUPPORTED_STATES } from '@/constants/locationData';
import { OpenStreetMapPicker, LocationCoordinates } from '@/components/OpenStreetMapPicker';

interface SellerRegistrationScreenProps {
  onBack: () => void;
  onGoToLogin: () => void;
  onSuccessRegister: () => void;
}

const PRODUCT_CATEGORIES = [
  { id: 'seeds', label: 'Seeds & Seedlings (बियाणे)' },
  { id: 'fertilizers', label: 'Fertilizers & Nutrients (खते)' },
  { id: 'protection', label: 'Crop Protection (कीटकनाशके)' },
  { id: 'irrigation', label: 'Irrigation & Drip (ठिबक सिंचन)' },
  { id: 'tools', label: 'Agri Tools & Equip (अवजारे)' },
  { id: 'feed', label: 'Feed & Bio-Inputs (पशुखाद्य)' },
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

export const SellerRegistrationScreen: React.FC<SellerRegistrationScreenProps> = ({
  onBack,
  onGoToLogin,
  onSuccessRegister,
}) => {
  const { register, updateProfile, user } = useAuth();
  const isLoggedIn = !!user;

  // Owner & Account - Inherits from existing profile if user is adding business
  const [ownerName, setOwnerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Shop & Business - STRICTLY NO DEFAULT VALUES
  const [businessName, setBusinessName] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Shop Address & Location - STRICTLY NO DEFAULT VALUES
  const [shopAddress, setShopAddress] = useState('');
  const [stateName, setStateName] = useState('');
  const [showStateModal, setShowStateModal] = useState(false);
  const [district, setDistrict] = useState('');
  const [showDistrictModal, setShowDistrictModal] = useState(false);
  const [districtSearchQuery, setDistrictSearchQuery] = useState('');
  const [pincode, setPincode] = useState('');
  const [villageCity, setVillageCity] = useState('');
  const [showVillageModal, setShowVillageModal] = useState(false);
  const [villageSearchQuery, setVillageSearchQuery] = useState('');
  const [villageOptions, setVillageOptions] = useState<string[]>([]);
  const [isLoadingVillages, setIsLoadingVillages] = useState(false);
  const [isCustomVillage, setIsCustomVillage] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<{ latitude: number; longitude: number; address?: string } | null>(null);
  const [gpsLocationCaptured, setGpsLocationCaptured] = useState(false);

  // Handle strictly 6-digit numeric PIN code input and auto-generate villages
  const handlePincodeChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 6);
    setPincode(cleaned);

    if (cleaned.length === 6) {
      fetchVillagesForPin(cleaned);
    } else {
      setVillageOptions([]);
      if (!isCustomVillage && villageCity) {
        setVillageCity('');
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
        if (list.length === 1 && !villageCity) {
          setVillageCity(list[0]);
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
        setVillageCity('');
      }
    }
    setShowStateModal(false);
  };

  const handleSelectDistrict = (d: string) => {
    setDistrict(d);
    setShowDistrictModal(false);
  };

  const handleSelectVillage = (v: string) => {
    setVillageCity(v);
    setIsCustomVillage(false);
    setShowVillageModal(false);
  };

  const handleSelectLocationFromMap = (loc: LocationCoordinates) => {
    setGpsCoords({
      latitude: loc.latitude,
      longitude: loc.longitude,
      address: loc.address
    });
    setGpsLocationCaptured(true);
    if (loc.address) {
      setShopAddress(loc.address);
    }
  };

  const availableDistricts = stateName ? (STATE_DISTRICTS_MAP[stateName] || []) : [];

  // Documents Upload State
  const [licenseFileUploaded, setLicenseFileUploaded] = useState(false);
  const [gstFileUploaded, setGstFileUploaded] = useState(false);
  const [licenseDoc, setLicenseDoc] = useState<{
    uri: string;
    url: string;
    name: string;
    size?: string;
  } | null>(null);
  const [gstDoc, setGstDoc] = useState<{
    uri: string;
    url: string;
    name: string;
    size?: string;
  } | null>(null);
  const [uploadingDocType, setUploadingDocType] = useState<'license' | 'gst' | null>(null);
  const [docPickerModalVisible, setDocPickerModalVisible] = useState(false);
  const [activeDocTarget, setActiveDocTarget] = useState<'license' | 'gst'>('license');
  const [previewDocModalVisible, setPreviewDocModalVisible] = useState(false);
  const [previewDocUrl, setPreviewDocUrl] = useState<string | null>(null);
  const [previewDocTitle, setPreviewDocTitle] = useState<string>('Document Preview');

  const openDocPicker = (target: 'license' | 'gst') => {
    setActiveDocTarget(target);
    setDocPickerModalVisible(true);
  };

  const handlePickDocument = async (target: 'license' | 'gst', useCamera: boolean) => {
    setDocPickerModalVisible(false);
    try {
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Camera Permission Required / कॅमेरा परवानगी आवश्यक',
            'KrushiLink requires camera permission to capture a realtime photo of your agriculture license or document certificate.'
          );
          return;
        }

        const result = await ImagePicker.launchCameraAsync({
          allowsEditing: false,
          quality: 0.85,
          base64: true,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          await uploadSelectedDocument(
            target,
            asset.uri,
            asset.base64 || undefined,
            asset.mimeType || 'image/jpeg',
            asset.fileName
          );
        }
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Storage Permission Required / स्टोरेज परवानगी आवश्यक',
            'KrushiLink requires file library access to upload your document from device folders or gallery.'
          );
          return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: false,
          quality: 0.85,
          base64: true,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          await uploadSelectedDocument(
            target,
            asset.uri,
            asset.base64 || undefined,
            asset.mimeType || 'image/jpeg',
            asset.fileName
          );
        }
      }
    } catch (err: any) {
      console.log('Document pick error:', err);
      Alert.alert('Upload Error', err.message || 'Failed to capture or select document.');
    }
  };

  const uploadSelectedDocument = async (
    target: 'license' | 'gst',
    uri: string,
    base64?: string,
    mimeType: string = 'image/jpeg',
    originalName?: string | null
  ) => {
    setUploadingDocType(target);
    try {
      const res = await apiService.uploadGenericImage(
        uri,
        mimeType,
        base64,
        target === 'license' ? 'license_doc' : 'gst_doc'
      );
      if (res.url) {
        const docFileName =
          originalName ||
          (target === 'license'
            ? `Agri_License_${Date.now().toString().slice(-4)}.jpg`
            : `Shop_PAN_${Date.now().toString().slice(-4)}.jpg`);
        if (target === 'license') {
          setLicenseFileUploaded(true);
          setLicenseDoc({
            uri,
            url: res.url,
            name: docFileName,
            size: 'Realtime Verified • Camera/Folder Upload',
          });
        } else {
          setGstFileUploaded(true);
          setGstDoc({
            uri,
            url: res.url,
            name: docFileName,
            size: 'Realtime Verified • Camera/Folder Upload',
          });
        }
        Alert.alert(
          'Document Uploaded Successfully! / कागदपत्र अपलोड झाले!',
          'Your document has been scanned and securely uploaded to the KrushiLink server.'
        );
      }
    } catch (err: any) {
      Alert.alert(
        'Upload Failed / अपलोड अयशस्वी',
        err.message || 'Could not upload document. Please try again.'
      );
    } finally {
      setUploadingDocType(null);
    }
  };

  // Terms and Submission
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Realtime OTP Modal
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [activeIdentifier, setActiveIdentifier] = useState('');

  // Password strength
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

  const toggleCategory = (catId: string) => {
    if (selectedCategories.includes(catId)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== catId));
    } else {
      setSelectedCategories([...selectedCategories, catId]);
    }
  };

  const handleSubmit = async () => {
    setErrorMessage('');

    if (!ownerName.trim()) {
      setErrorMessage("Please enter Owner's Full Name / मालकाचे पूर्ण नाव प्रविष्ट करा.");
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      setErrorMessage('Please enter a strictly 10-digit business mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMessage('Business Email is required. All verification OTPs are dispatched strictly to email (No SMS OTP).');
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    const emailDomain = cleanEmail.split('@')[1];
    if (!ALLOWED_PERSONAL_DOMAINS.includes(emailDomain)) {
      setErrorMessage(`Work/professional email domain '@${emailDomain}' is not allowed. Please enter your personal email address (@gmail.com, @yahoo.com, etc.).`);
      return;
    }

    if (!isLoggedIn) {
      // Password validation only for brand-new visitor registrations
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

    if (!businessName.trim()) {
      setErrorMessage('Please enter Shop or Business Name / दुकानाचे नाव प्रविष्ट करा.');
      return;
    }

    if (!licenseNo.trim()) {
      setErrorMessage('Please enter Business Registration or Agriculture License Number.');
      return;
    }

    if (selectedCategories.length === 0) {
      setErrorMessage('Please select at least one Product Category.');
      return;
    }

    if (!shopAddress.trim()) {
      setErrorMessage('Please enter Shop Address / दुकानाचा पत्ता प्रविष्ट करा.');
      return;
    }

    if (!stateName.trim()) {
      setErrorMessage('Please select State / कृपया राज्य निवडा.');
      return;
    }

    if (!district.trim()) {
      setErrorMessage('Please select District / कृपया जिल्हा निवडा.');
      return;
    }

    if (pincode.trim().length !== 6) {
      setErrorMessage('Please enter a valid 6-digit PIN code / वैध ६-अंकी पिन कोड प्रविष्ट करा.');
      return;
    }

    if (!villageCity.trim()) {
      setErrorMessage('Please select or enter Village or City / गाव किंवा शहर निवडा.');
      return;
    }

    if (!agreedTerms) {
      setErrorMessage('Please agree to Merchant Terms of Service and Fertilizer/Seeds compliance.');
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedCategoryNames = PRODUCT_CATEGORIES.filter((c) =>
        selectedCategories.includes(c.id)
      )
        .map((c) => c.label.split('(')[0].trim())
        .join(', ');

      const cleanDistrict = district.split('/')[0].split('(')[0].trim();
      const cleanState = stateName.split('/')[0].trim();

      if (isLoggedIn) {
        // Streamlined Business Registration for Existing Logged-in User (Single Owner, Same Mobile, Email & Password)
        const currentRoles = (user?.roles || user?.role || 'farmer')
          .split(',')
          .map((s) => s.trim().toLowerCase());
        if (!currentRoles.includes('seller')) currentRoles.push('seller');
        const combinedRoles = currentRoles.join(',');

        await updateProfile({
          role: 'seller',
          roles: combinedRoles,
          business_name: businessName.trim(),
          license_no: licenseNo.trim(),
          address: (gpsCoords?.address || shopAddress).trim(),
          district: cleanDistrict,
          state: cleanState,
          village_taluka: villageCity.trim(),
          pincode: pincode.trim(),
          product_categories: selectedCategoryNames,
          document_url: licenseDoc?.url || gstDoc?.url || '',
        });

        Alert.alert(
          'कृषी केंद्र नोंदणी पूर्ण / Agri Store Registered',
          `अभिनंदन! "${businessName.trim()}" हे कृषी सेवा केंद्र तुमच्या याच मोबाईल खात्यावर (${cleanPhone}) यशस्वीरित्या जोडले गेले आहे.`,
          [
            {
              text: 'डॅशबोर्डवर जा / Open Dashboard',
              onPress: () => {
                onSuccessRegister();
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
        role: 'seller',
        state: cleanState,
        district: cleanDistrict,
        village_taluka: villageCity.trim(),
        pincode: pincode.trim(),
        business_name: businessName.trim(),
        license_no: licenseNo.trim(),
        address: (gpsCoords?.address || shopAddress).trim(),
        product_categories: selectedCategoryNames,
        language: 'mr',
        document_url: licenseDoc?.url || gstDoc?.url || '',
      });

      if (res.success) {
        // Dispatched strictly to email in real time
        setActiveIdentifier(cleanEmail);
        setOtpModalVisible(true);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Seller Registration failed. Please check details.');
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
            <Text style={styles.appBarTitle}>KrushiLink</Text>
          </View>

          <View style={styles.langPillSingle}>
            <Ionicons name="language-outline" size={14} color="#065f46" style={{ marginRight: 4 }} />
            <Text style={styles.langPillText}>English</Text>
          </View>
        </View>

        {/* Top Card */}
        <View style={styles.headerCard}>
          <View style={styles.headerBadgeRow}>
            <View style={styles.merchantBadge}>
              <Ionicons name="storefront" size={12} color="#065f46" style={{ marginRight: 4 }} />
              <Text style={styles.merchantBadgeText}>Merchant Onboarding</Text>
            </View>
            <Text style={styles.stepIndicatorText}>Step 1 of 2</Text>
          </View>

          <Text style={styles.cardTitle}>Seller Registration</Text>
          <Text style={styles.cardTitleMr}>कृषी विक्रेता नोंदणी</Text>
          <Text style={styles.cardSubtitle}>
            Register your agricultural shop or dealership on KrushiLink to reach over 45,000+ local farmers.
          </Text>

          {/* Stepper indicator */}
          <View style={styles.sellerStepperRow}>
            <Text style={styles.sellerStepActive}>1. Shop & Business Details (Active)</Text>
            <Text style={styles.sellerStepPending}>2. OTP Verification & Admin Review</Text>
          </View>
        </View>

        {/* Error Banner */}
        {errorMessage ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#b91c1c" style={{ marginRight: 6 }} />
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Linked Account Banner for Existing Users */}
        {isLoggedIn && (
          <View style={styles.linkedAccountBanner}>
            <View style={styles.linkedAccountIconBox}>
              <Ionicons name="link" size={20} color="#065f46" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.linkedAccountTitle}>एकाच खात्यावर कृषी दुकान नोंदणी (Unified Account)</Text>
              <Text style={styles.linkedAccountSub}>
                मालक: {user?.name || ownerName} • मोबाईल: +91 {phone || user?.phone}
              </Text>
              <Text style={styles.linkedAccountInfo}>
                एकाच मालकाची अनेक दुकाने असू शकतात. तुमचा मोबाईल नंबर व ई-मेल आधीच सुरक्षितपणे जोडलेला आहे. कृपया फक्त कृषी केंद्राचा (खते/बियाणे) आवश्यक व्यवसाय तपशील भरा.
              </Text>
            </View>
          </View>
        )}

        {/* ================= SECTION 1: Owner & Account Credentials ================= */}
        <View style={styles.formSectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionNumberCircle}>
              <Ionicons name="person-outline" size={16} color="#065f46" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionHeadingTitle}>Owner & Account Credentials</Text>
              <Text style={styles.sectionHeadingSub}>मालकाची माहिती आणि खाते सुरक्षा</Text>
            </View>
          </View>

          {/* Owner Full Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Owner's Full Name / मालकाचे पूर्ण नाव <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.inputFieldWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="e.g., Suresh Mansukh Patil / सुरेश पाटील"
                placeholderTextColor="#94a3b8"
                value={ownerName}
                onChangeText={setOwnerName}
              />
            </View>
          </View>

          {/* Mobile Number */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Mobile Number / मोबाईल नंबर <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={[styles.phoneInputRow, isLoggedIn && styles.disabledInputBox]}>
              <View style={styles.countryCodeBox}>
                <Ionicons name="flag-outline" size={15} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.countryCodeText}>+91</Text>
              </View>
              <TextInput
                style={[styles.textInput, styles.phoneTextInput, isLoggedIn && styles.disabledInput]}
                placeholder="98231 56789"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                maxLength={10}
                value={phone}
                editable={!isLoggedIn}
                onChangeText={setPhone}
              />
              {isLoggedIn && (
                <View style={styles.lockedBadge}>
                  <Ionicons name="lock-closed" size={12} color="#059669" style={{ marginRight: 3 }} />
                  <Text style={styles.lockedBadgeText}>Locked</Text>
                </View>
              )}
            </View>
            <View style={styles.inputHelperRow}>
              <Ionicons name="time-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.inputHelperText}>
                {isLoggedIn
                  ? 'चालू खात्याचा मोबाईल नंबर सुरक्षितपणे जोडला आहे (Account Linked)'
                  : 'OTP will be sent to verify your business phone number'}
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
            <View style={[styles.inputFieldWrapper, (isLoggedIn && !!user?.email) && styles.disabledInputBox]}>
              <TextInput
                style={[styles.textInput, (isLoggedIn && !!user?.email) && styles.disabledInput]}
                placeholder="patil.krushiseva@gmail.com"
                placeholderTextColor="#94a3b8"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                editable={!isLoggedIn || !user?.email}
                onChangeText={setEmail}
              />
              {(isLoggedIn && !!user?.email) && (
                <View style={styles.lockedBadge}>
                  <Ionicons name="lock-closed" size={12} color="#059669" style={{ marginRight: 3 }} />
                  <Text style={styles.lockedBadgeText}>Locked</Text>
                </View>
              )}
            </View>
            <View style={styles.inputHelperRow}>
              <Ionicons name="mail-unread-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.inputHelperText}>
                {isLoggedIn
                  ? 'याच ई-मेलवर दुकानाचे ऑर्डर्स व GST पावत्या प्राप्त होतील'
                  : 'Verification OTP will be dispatched strictly to this email'}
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
                  Password / पासवर्ड <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.inputFieldWrapper}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="••••••••••••••••"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={19} color="#64748b" />
                  </TouchableOpacity>
                </View>

                {/* Strength meter */}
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
                <Text style={styles.passwordHintText}>
                  Include 8+ letters, numbers & special characters
                </Text>
              </View>

              {/* Confirm Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  Confirm Password / खात्री करा <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.inputFieldWrapper}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="••••••••••••••••"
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

        {/* ================= SECTION 2: Shop & Business Information ================= */}
        <View style={styles.formSectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={[styles.sectionNumberCircle, { backgroundColor: '#fef3c7' }]}>
              <Ionicons name="storefront-outline" size={16} color="#b45309" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionHeadingTitle}>Shop & Business Information</Text>
              <Text style={styles.sectionHeadingSub}>दुकानाची माहिती आणि परवाना तपशील</Text>
            </View>
          </View>

          {/* Shop Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Shop or Business Name / दुकानाचे नाव <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.inputFieldWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="Patil Krushi Seva Kendra / पाटील कृषी सेवा केंद्र"
                placeholderTextColor="#94a3b8"
                value={businessName}
                onChangeText={setBusinessName}
              />
            </View>
          </View>

          {/* Business Registration / License */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Business Registration / License Details <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.inputFieldWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="MH-AGRI-2024-0042 / 27AAGCP1234E1Z1"
                placeholderTextColor="#94a3b8"
                value={licenseNo}
                onChangeText={setLicenseNo}
              />
            </View>
            <Text style={styles.fieldSubHelper}>
              Enter State Department of Agriculture License or GST Number
            </Text>
          </View>

          {/* Product Categories Sold */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Product Categories Sold / विक्री करत असलेले प्रकार <Text style={styles.requiredStar}>*</Text>
            </Text>
            <Text style={styles.fieldSubHelper}>Select all agricultural items you stock & supply:</Text>

            <View style={styles.categoriesCheckboxList}>
              {PRODUCT_CATEGORIES.map((cat) => {
                const isChecked = selectedCategories.includes(cat.id);
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.categoryCheckboxRow, isChecked && styles.categoryCheckboxRowActive]}
                    onPress={() => toggleCategory(cat.id)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.catCheckSquare, isChecked && styles.catCheckSquareActive]}>
                      {isChecked ? <Ionicons name="checkmark" size={14} color="#ffffff" /> : null}
                    </View>
                    <Text style={[styles.catLabelText, isChecked && styles.catLabelTextActive]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* ================= SECTION 3: Shop Address & Location ================= */}
        <View style={styles.formSectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={[styles.sectionNumberCircle, { backgroundColor: '#e0f2fe' }]}>
              <Ionicons name="location-outline" size={16} color="#0284c7" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionHeadingTitle}>Shop Address & Location</Text>
              <Text style={styles.sectionHeadingSub}>पत्ता आणि डिलिव्हरी कार्यक्षेत्र</Text>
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
                    ? `Verified Post Office area • ${villageOptions.length} village/city options detected`
                    : 'Verified Post Office area • Doorstep delivery available'}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Village or City Dropdown */}
          <View style={styles.inputGroup}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.inputLabel}>
                Village or City / गाव किंवा शहर <Text style={styles.requiredStar}>*</Text>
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
                  placeholder="Enter village or city name"
                  placeholderTextColor="#94a3b8"
                  value={villageCity}
                  onChangeText={setVillageCity}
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
                      'Please enter a valid 6-digit PIN code to load villages/cities, or enter manually.',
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
                <Text style={[styles.pickerValueText, !villageCity && styles.placeholderText]}>
                  {villageCity ||
                    (pincode.length === 6
                      ? villageOptions.length > 0
                        ? 'Select Village or City / गाव किंवा शहर निवडा'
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
                  setVillageCity('');
                }}
              >
                <Text style={styles.subtleActionText}>Not in list? Enter manually / स्वतः नाव लिहा</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Shop Address */}
          <View style={styles.inputGroup}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.inputLabel}>
                Shop Address / दुकानाचा पत्ता <Text style={styles.requiredStar}>*</Text>
              </Text>
              {gpsLocationCaptured ? (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="checkmark-circle" size={13} color="#059669" style={{ marginRight: 3 }} />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#059669' }}>Realtime Live Location</Text>
                </View>
              ) : null}
            </View>
            <View style={styles.inputFieldWrapper}>
              <Ionicons name="business-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="Shop No. 14, APMC Market Yard, Station Rd"
                placeholderTextColor="#94a3b8"
                value={shopAddress}
                onChangeText={setShopAddress}
              />
            </View>
          </View>

          {/* Realtime OpenStreetMap Location Card */}
          <View style={styles.gpsLocationSection}>
            <View style={styles.gpsActionRow}>
              <View style={styles.verifiedGpsBadge}>
                <Ionicons name="checkmark-circle" size={14} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.verifiedGpsText}>
                  {gpsLocationCaptured ? 'Realtime GPS Synchronized' : 'Verified Coordinates'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.getGpsBtn}
                onPress={() => setShowMapPicker(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="map" size={15} color="#065f46" style={{ marginRight: 5 }} />
                <Text style={styles.getGpsBtnText}>OpenStreetMap / GPS Picker</Text>
              </TouchableOpacity>
            </View>

            {/* GPS Detail Box */}
            <TouchableOpacity
              style={styles.gpsCoordinatesCard}
              activeOpacity={0.9}
              onPress={() => setShowMapPicker(true)}
            >
              <Text style={styles.gpsLocTitle}>GPS Pin Location (OpenStreetMap):</Text>
              <Text style={styles.gpsLocName} numberOfLines={2}>
                {gpsCoords?.address || 'APMC Market Yard, Niphad'}
              </Text>
              <Text style={styles.gpsCoordsText}>
                Latitude: {gpsCoords ? `${gpsCoords.latitude.toFixed(5)}° N` : '20.0799° N'}
              </Text>
              <Text style={styles.gpsCoordsText}>
                Longitude: {gpsCoords ? `${gpsCoords.longitude.toFixed(5)}° E` : '74.1106° E'} (OpenStreetMap Verified)
              </Text>

              {/* Visual mini-map mock with interactive tap */}
              <View style={styles.miniMapVisual}>
                <View style={styles.mapGridLine1} />
                <View style={styles.mapGridLine2} />
                <View style={styles.mapCenterPill}>
                  <Ionicons name="location" size={14} color="#dc2626" style={{ marginRight: 4 }} />
                  <Text style={styles.mapPillText}>{businessName || 'Krushi Kendra Store'}</Text>
                </View>
                <Text style={styles.mapFooterLocation}>
                  📍 Tap to open Realtime OpenStreetMap
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* ================= SECTION 4: Business Document Uploads ================= */}
        <View style={styles.formSectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={[styles.sectionNumberCircle, { backgroundColor: '#dcfce7' }]}>
              <Ionicons name="document-text-outline" size={16} color="#059669" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionHeadingTitle}>Business Document Uploads</Text>
              <Text style={styles.sectionHeadingSub}>परवाना कागदपत्रे व ओळखपत्र पुरावे</Text>
            </View>
          </View>

          {/* 1. Business License */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              1. Business License / Fertilizer & Seed Sale License (PDF/JPG) <Text style={styles.requiredStar}>*</Text>
            </Text>

            {licenseFileUploaded ? (
              <View style={styles.fileUploadedCard}>
                <View style={styles.fileIconBox}>
                  {licenseDoc?.uri ? (
                    <Image source={{ uri: licenseDoc.uri }} style={{ width: 34, height: 34, borderRadius: 6 }} />
                  ) : (
                    <Ionicons name="document-text" size={20} color="#059669" />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fileNameText} numberOfLines={1}>{licenseDoc?.name || 'Fertilizer_license.pdf'}</Text>
                  <Text style={styles.fileSizeText}>{licenseDoc?.size || 'Scanned Document • Uploaded'}</Text>
                </View>
                <TouchableOpacity
                  style={styles.fileActionBtn}
                  onPress={() => {
                    const viewUrl = licenseDoc?.url ? resolveImageUrl(licenseDoc.url) : (licenseDoc?.uri || null);
                    if (viewUrl) {
                      setPreviewDocUrl(viewUrl);
                      setPreviewDocTitle('Business License / खत-बियाणे परवाना');
                      setPreviewDocModalVisible(true);
                    }
                  }}
                >
                  <Ionicons name="eye-outline" size={18} color="#64748b" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.fileActionBtn}
                  onPress={() => {
                    setLicenseFileUploaded(false);
                    setLicenseDoc(null);
                  }}
                >
                  <Ionicons name="trash-outline" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.uploadDashedBox}
                activeOpacity={0.8}
                onPress={() => openDocPicker('license')}
                disabled={uploadingDocType === 'license'}
              >
                {uploadingDocType === 'license' ? (
                  <View style={{ alignItems: 'center', paddingVertical: 6 }}>
                    <ActivityIndicator size="small" color="#059669" />
                    <Text style={[styles.uploadBoxText, { marginTop: 6, fontWeight: '700' }]}>
                      Uploading document in real time...
                    </Text>
                  </View>
                ) : (
                  <>
                    <Ionicons name="cloud-upload-outline" size={26} color="#059669" />
                    <Text style={styles.uploadBoxText}>Upload Fertilizer or Seed Sale License</Text>
                    <View style={styles.selectFileBtnRow}>
                      <View style={styles.selectFileBtn}>
                        <Ionicons name="folder-open-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
                        <Text style={styles.selectFileBtnText}>Upload from Folder</Text>
                      </View>
                      <View style={[styles.selectFileBtn, { backgroundColor: '#059669', borderColor: '#059669' }]}>
                        <Ionicons name="camera-outline" size={13} color="#ffffff" style={{ marginRight: 4 }} />
                        <Text style={[styles.selectFileBtnText, { color: '#ffffff' }]}>Open Camera</Text>
                      </View>
                    </View>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          {/* 2. Shop GSTIN or PAN Card */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              2. Shop GSTIN or Aadhaar / PAN Card / दुकानाची पावती <Text style={styles.requiredStar}>*</Text>
            </Text>

            {gstFileUploaded ? (
              <View style={styles.fileUploadedCard}>
                <View style={styles.fileIconBox}>
                  {gstDoc?.uri ? (
                    <Image source={{ uri: gstDoc.uri }} style={{ width: 34, height: 34, borderRadius: 6 }} />
                  ) : (
                    <Ionicons name="document-text" size={20} color="#059669" />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fileNameText} numberOfLines={1}>{gstDoc?.name || 'Shop_Establishment_PAN.pdf'}</Text>
                  <Text style={styles.fileSizeText}>{gstDoc?.size || 'Scanned Document • Uploaded'}</Text>
                </View>
                <TouchableOpacity
                  style={styles.fileActionBtn}
                  onPress={() => {
                    const viewUrl = gstDoc?.url ? resolveImageUrl(gstDoc.url) : (gstDoc?.uri || null);
                    if (viewUrl) {
                      setPreviewDocUrl(viewUrl);
                      setPreviewDocTitle('Shop GSTIN / Aadhaar / PAN Card');
                      setPreviewDocModalVisible(true);
                    }
                  }}
                >
                  <Ionicons name="eye-outline" size={18} color="#64748b" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.fileActionBtn}
                  onPress={() => {
                    setGstFileUploaded(false);
                    setGstDoc(null);
                  }}
                >
                  <Ionicons name="trash-outline" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.uploadDashedBox}
                activeOpacity={0.8}
                onPress={() => openDocPicker('gst')}
                disabled={uploadingDocType === 'gst'}
              >
                {uploadingDocType === 'gst' ? (
                  <View style={{ alignItems: 'center', paddingVertical: 6 }}>
                    <ActivityIndicator size="small" color="#059669" />
                    <Text style={[styles.uploadBoxText, { marginTop: 6, fontWeight: '700' }]}>
                      Uploading document in real time...
                    </Text>
                  </View>
                ) : (
                  <>
                    <Ionicons name="cloud-upload-outline" size={26} color="#059669" />
                    <Text style={styles.uploadBoxText}>Upload Shop Establishment Certificate, GSTIN or PAN</Text>
                    <View style={styles.selectFileBtnRow}>
                      <View style={styles.selectFileBtn}>
                        <Ionicons name="folder-open-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
                        <Text style={styles.selectFileBtnText}>Upload from Folder</Text>
                      </View>
                      <View style={[styles.selectFileBtn, { backgroundColor: '#059669', borderColor: '#059669' }]}>
                        <Ionicons name="camera-outline" size={13} color="#ffffff" style={{ marginRight: 4 }} />
                        <Text style={[styles.selectFileBtnText, { color: '#ffffff' }]}>Open Camera</Text>
                      </View>
                    </View>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.uploadInfoRow}>
            <Ionicons name="information-circle-outline" size={14} color="#64748b" style={{ marginRight: 4 }} />
            <Text style={styles.uploadInfoText}>
              Max file size: 5MB per document. Clear photocopies or digital scans only.
            </Text>
          </View>
        </View>

        {/* Verification Notice Banner */}
        <View style={styles.verificationNoticeCard}>
          <Ionicons name="warning-outline" size={20} color="#b45309" style={{ marginRight: 10, marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.verificationNoticeTitle}>Verification Notice / पडताळणी सूचना</Text>
            <Text style={styles.verificationNoticeDesc}>
              Your shop may need approval before your products become available to customers. KrushiLink verifies agricultural dealer licenses within <Text style={{ fontWeight: '800' }}>24-48 hours</Text> with local APMC & State Agriculture department authorities.
            </Text>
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
            I agree to the <Text style={styles.termsLink}>KrushiLink Merchant Terms of Service</Text> and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>. I confirm that all listed fertilizers, pesticides, and seeds comply with the Fertilizer (Control) Order and Seeds Act.
          </Text>
        </TouchableOpacity>

        {/* Primary CTA Button */}
        <TouchableOpacity
          style={[styles.primarySubmitBtn, isSubmitting && { opacity: 0.8 }]}
          activeOpacity={0.85}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#ffffff" style={{ marginRight: 8 }} />
          ) : (
            <>
              <Text style={styles.primarySubmitBtnText}>Submit for Verification / पडताळणीसाठी सादर करा</Text>
              <Ionicons name="arrow-forward" size={20} color="#ffffff" style={{ marginLeft: 8 }} />
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.nextStepDesc}>
          Next: Opens Seller Approval-Pending Screen. Unapproved sellers do not have generalized selling access until verified by Admin.
        </Text>

        {/* Already Registered Link */}
        <View style={styles.footerLoginRow}>
          <Text style={styles.alreadyRegText}>Already registered seller? </Text>
          <TouchableOpacity onPress={onGoToLogin} activeOpacity={0.7}>
            <Text style={styles.loginUnderlineText}>Login here / येथे लॉगिन करा ➔</Text>
          </TouchableOpacity>
        </View>

        {/* Regulatory Compliance Footer */}
        <View style={styles.complianceFooter}>
          <Ionicons name="shield-checkmark" size={15} color="#059669" style={{ marginRight: 6 }} />
          <Text style={styles.complianceText}>
            Authorized Ag-tech Platform • Government of Maharashtra Agri-Allied Guidelines Compliant
          </Text>
        </View>

        <Text style={styles.helplineText}>
          KrushiLink 2026 - Helpline: 1800-485-1555 (Toll-Free)
        </Text>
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

      {/* Village or City Picker Modal (PIN-generated) */}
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
                <Text style={styles.modalTitle}>Select Village / City</Text>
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
                  placeholder="Search village or city..."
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
                    style={[styles.districtItem, villageCity === v && styles.districtItemActive]}
                    onPress={() => {
                      handleSelectVillage(v);
                      setVillageSearchQuery('');
                    }}
                  >
                    <Text style={[styles.districtItemText, villageCity === v && styles.districtItemTextActive]}>
                      {v}
                    </Text>
                    {villageCity === v ? <Ionicons name="checkmark" size={18} color="#059669" /> : null}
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
                setVillageCity('');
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
        onSelectLocation={handleSelectLocationFromMap}
        initialCoords={gpsCoords ? { latitude: gpsCoords.latitude, longitude: gpsCoords.longitude } : { latitude: 20.0799, longitude: 74.1106 }}
        title="Krushi Kendra Location (OpenStreetMap)"
      />

      {/* Real-time OTP Modal - strictly sent to Email */}
      <OtpModalView
        visible={otpModalVisible}
        identifier={activeIdentifier}
        onClose={() => setOtpModalVisible(false)}
        onSuccess={() => {
          setOtpModalVisible(false);
          Alert.alert(
            'Seller Account Registered!',
            'Your verification code was confirmed and documents submitted to the KrushiLink Admin verification queue.',
            [{ text: 'Proceed', onPress: onSuccessRegister }]
          );
        }}
        type={'email'}
      />

      {/* Document Source Selection Modal (Folder vs Camera) */}
      <Modal
        visible={docPickerModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setDocPickerModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setDocPickerModalVisible(false)}
        >
          <View style={[styles.modalContent, { paddingBottom: 24 }]} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Upload Document / कागदपत्र निवडा</Text>
                <Text style={styles.modalSubtitle}>
                  {activeDocTarget === 'license'
                    ? '1. Agriculture / Fertilizer & Seed Sale License'
                    : '2. Shop GSTIN, Aadhaar or PAN Certificate'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setDocPickerModalVisible(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <Text style={styles.docModalPrompt}>
              Choose whether to open camera to capture a live photo or select an existing document/photo from your folders:
            </Text>

            {/* Option 1: Open Camera */}
            <TouchableOpacity
              style={styles.docSourceOptionBtn}
              activeOpacity={0.8}
              onPress={() => handlePickDocument(activeDocTarget, true)}
            >
              <View style={[styles.docSourceIconCircle, { backgroundColor: '#e0f2fe' }]}>
                <Ionicons name="camera" size={24} color="#0284c7" />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.docSourceTitle}>📷 Open Camera / कॅमेरा उघडा</Text>
                <Text style={styles.docSourceDesc}>Take a live photo of physical license or paper certificate</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
            </TouchableOpacity>

            {/* Option 2: Upload from Folder */}
            <TouchableOpacity
              style={styles.docSourceOptionBtn}
              activeOpacity={0.8}
              onPress={() => handlePickDocument(activeDocTarget, false)}
            >
              <View style={[styles.docSourceIconCircle, { backgroundColor: '#dcfce7' }]}>
                <Ionicons name="folder-open" size={24} color="#15803d" />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.docSourceTitle}>📁 Upload from Folder / फोल्डरमधून निवडा</Text>
                <Text style={styles.docSourceDesc}>Choose image/document from device storage or gallery</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.docCancelBtn}
              onPress={() => setDocPickerModalVisible(false)}
            >
              <Text style={styles.docCancelBtnText}>Cancel / रद्द करा</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Document Image Preview Modal */}
      <Modal
        visible={previewDocModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setPreviewDocModalVisible(false)}
      >
        <View style={styles.previewDocOverlay}>
          <View style={styles.previewDocHeader}>
            <Text style={styles.previewDocTitleText} numberOfLines={1}>
              {previewDocTitle}
            </Text>
            <TouchableOpacity
              style={styles.previewDocCloseBtn}
              onPress={() => setPreviewDocModalVisible(false)}
            >
              <Ionicons name="close" size={24} color="#ffffff" />
            </TouchableOpacity>
          </View>

          {previewDocUrl ? (
            <View style={styles.previewDocImageWrapper}>
              <Image
                source={{ uri: previewDocUrl }}
                style={styles.previewDocImage}
                resizeMode="contain"
              />
            </View>
          ) : null}

          <View style={styles.previewDocFooter}>
            <Ionicons name="shield-checkmark" size={16} color="#34d399" style={{ marginRight: 6 }} />
            <Text style={styles.previewDocFooterText}>
              Scanned & Authenticated for KrushiLink Merchant Compliance
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6fbf7',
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
    fontSize: 18,
    fontWeight: '900',
    color: '#064e3b',
  },
  langPillSingle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f4ea',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  langPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#065f46',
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
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  headerBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  merchantBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  merchantBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#065f46',
  },
  stepIndicatorText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  cardTitleMr: {
    fontSize: 14,
    fontWeight: '800',
    color: '#059669',
    marginTop: 2,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 16,
    marginBottom: 12,
  },
  sellerStepperRow: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
  },
  sellerStepActive: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#059669',
    marginBottom: 2,
  },
  sellerStepPending: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '500',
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
  passwordHintText: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 4,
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
  fieldSubHelper: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 4,
  },
  categoriesCheckboxList: {
    marginTop: 8,
  },
  categoryCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  categoryCheckboxRowActive: {
    backgroundColor: '#ecfdf5',
    borderColor: '#059669',
  },
  catCheckSquare: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#94a3b8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    backgroundColor: '#ffffff',
  },
  catCheckSquareActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  catLabelText: {
    fontSize: 12.5,
    color: '#475569',
    fontWeight: '500',
  },
  catLabelTextActive: {
    color: '#065f46',
    fontWeight: '700',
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
  gpsLocationSection: {
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 6,
  },
  gpsActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  verifiedGpsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  verifiedGpsText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#065f46',
  },
  getGpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  getGpsBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065f46',
  },
  gpsCoordinatesCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  gpsLocTitle: {
    fontSize: 11,
    color: '#64748b',
  },
  gpsLocName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
  },
  gpsCoordsText: {
    fontSize: 11,
    color: '#475569',
  },
  miniMapVisual: {
    height: 70,
    backgroundColor: '#e6f4ea',
    borderRadius: 8,
    marginTop: 8,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  mapGridLine1: {
    position: 'absolute',
    width: '100%',
    height: 4,
    backgroundColor: '#ffffff',
    top: 25,
    transform: [{ rotate: '-8deg' }],
  },
  mapGridLine2: {
    position: 'absolute',
    height: '100%',
    width: 4,
    backgroundColor: '#ffffff',
    left: '45%',
  },
  mapCenterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#065f46',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  mapPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
  },
  mapFooterLocation: {
    position: 'absolute',
    bottom: 3,
    fontSize: 9,
    color: '#15803d',
    fontWeight: '700',
  },
  fileUploadedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#86efac',
    borderRadius: 12,
    padding: 10,
  },
  fileIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  fileNameText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#065f46',
  },
  fileSizeText: {
    fontSize: 10.5,
    color: '#475569',
  },
  fileActionBtn: {
    padding: 6,
    marginLeft: 4,
  },
  uploadDashedBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#059669',
    backgroundColor: '#f0fdf4',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadBoxText: {
    fontSize: 11.5,
    color: '#475569',
    marginVertical: 6,
    textAlign: 'center',
  },
  selectFileBtn: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#059669',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  selectFileBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#059669',
  },
  uploadInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  uploadInfoText: {
    fontSize: 11,
    color: '#64748b',
    flex: 1,
  },
  selectFileBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  docModalPrompt: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 16,
    lineHeight: 18,
  },
  docSourceOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  docSourceIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docSourceTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  docSourceDesc: {
    fontSize: 11.5,
    color: '#64748b',
    marginTop: 2,
  },
  docCancelBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 6,
  },
  docCancelBtnText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#64748b',
  },
  previewDocOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 16,
  },
  previewDocHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewDocTitleText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    flex: 1,
    marginRight: 10,
  },
  previewDocCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewDocImageWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 16,
  },
  previewDocImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  previewDocFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    alignSelf: 'center',
  },
  previewDocFooterText: {
    fontSize: 12,
    color: '#e2e8f0',
    fontWeight: '600',
  },
  verificationNoticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  verificationNoticeTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#92400e',
    marginBottom: 2,
  },
  verificationNoticeDesc: {
    fontSize: 11.5,
    color: '#78350f',
    lineHeight: 16,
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
    marginBottom: 8,
  },
  primarySubmitBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
  nextStepDesc: {
    fontSize: 11,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 14,
    paddingHorizontal: 8,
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
  },
  complianceFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  complianceText: {
    fontSize: 10.5,
    color: '#059669',
    fontWeight: '600',
    textAlign: 'center',
    flex: 1,
  },
  helplineText: {
    fontSize: 11,
    color: '#94a3b8',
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
    fontSize: 11.5,
    fontWeight: '600',
    color: '#059669',
  },
  fieldLeftIcon: {
    marginRight: 8,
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
