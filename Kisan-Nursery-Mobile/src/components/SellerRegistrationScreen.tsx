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
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { OtpModalView } from '@/components/OtpModalView';

interface SellerRegistrationScreenProps {
  onBack: () => void;
  onGoToLogin: () => void;
  onSuccessRegister: () => void;
}

const MAHARASHTRA_DISTRICTS = [
  'Nashik (नाशिक)',
  'Pune (पुणे)',
  'Ahmednagar (अहमदनगर)',
  'Chhatrapati Sambhajinagar (छत्रपती संभाजीनगर)',
  'Satara (सातारा)',
  'Solapur (सोलापूर)',
  'Kolhapur (कोल्हापूर)',
  'Jalgaon (जळगाव)',
  'Sangli (सांगली)',
  'Amravati (अमरावती)',
  'Nagpur (नागपूर)'
];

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
  const { register } = useAuth();

  // Owner & Account
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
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
  const [villageCity, setVillageCity] = useState('');
  const [district, setDistrict] = useState('');
  const [showDistrictModal, setShowDistrictModal] = useState(false);
  const [pincode, setPincode] = useState('');
  const [gpsLocationCaptured, setGpsLocationCaptured] = useState(false);

  // Documents Upload Simulation
  const [licenseFileUploaded, setLicenseFileUploaded] = useState(false);
  const [gstFileUploaded, setGstFileUploaded] = useState(false);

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

    // Password validation: min 8, uppercase, lowercase, digit, symbol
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

    if (!villageCity.trim()) {
      setErrorMessage('Please enter Village or City / गाव किंवा शहर प्रविष्ट करा.');
      return;
    }

    if (!district.trim()) {
      setErrorMessage('Please select District / जिल्हा निवडा.');
      return;
    }

    if (pincode.trim().length !== 6) {
      setErrorMessage('Please enter a valid 6-digit PIN code.');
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

      const cleanDistrict = district.split('(')[0].trim();

      const res = await register({
        name: ownerName.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        password: password,
        role: 'seller',
        state: 'Maharashtra',
        district: cleanDistrict,
        village_taluka: villageCity.trim(),
        pincode: pincode.trim(),
        business_name: businessName.trim(),
        license_no: licenseNo.trim(),
        address: shopAddress.trim(),
        product_categories: selectedCategoryNames,
        language: 'mr',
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
            <View style={styles.phoneInputRow}>
              <View style={styles.countryCodeBox}>
                <Ionicons name="flag-outline" size={15} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.countryCodeText}>+91</Text>
              </View>
              <TextInput
                style={[styles.textInput, styles.phoneTextInput]}
                placeholder="98231 56789"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                maxLength={10}
                value={phone}
                onChangeText={setPhone}
              />
            </View>
            <View style={styles.inputHelperRow}>
              <Ionicons name="time-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.inputHelperText}>OTP will be sent to verify your business phone number</Text>
            </View>
          </View>

          {/* Email Address */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRowBetween}>
              <Text style={styles.inputLabel}>
                Email Address / ई-मेल पत्ता <Text style={styles.requiredStar}>*</Text>
              </Text>
            </View>
            <View style={styles.inputFieldWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="patil.krushiseva@gmail.com"
                placeholderTextColor="#94a3b8"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>
            <View style={styles.inputHelperRow}>
              <Ionicons name="mail-unread-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.inputHelperText}>Verification OTP will be dispatched strictly to this email</Text>
            </View>
          </View>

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

          {/* Shop Address */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Shop Address / दुकानाचा पत्ता <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.inputFieldWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="Shop No. 14, APMC Market Yard, Station Rd"
                placeholderTextColor="#94a3b8"
                value={shopAddress}
                onChangeText={setShopAddress}
              />
            </View>
          </View>

          {/* Village or City */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Village or City / गाव किंवा शहर <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.inputFieldWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="Niphad / निफाड"
                placeholderTextColor="#94a3b8"
                value={villageCity}
                onChangeText={setVillageCity}
              />
            </View>
          </View>

          {/* District */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              District / जिल्हा <Text style={styles.requiredStar}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.dropdownPickerBox}
              activeOpacity={0.8}
              onPress={() => setShowDistrictModal(true)}
            >
              <Text style={styles.pickerValueText}>{district}</Text>
              <Ionicons name="chevron-down" size={18} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* PIN Code */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              PIN Code / पिन कोड <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.inputFieldWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="422303"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
                maxLength={6}
                value={pincode}
                onChangeText={setPincode}
              />
            </View>
          </View>

          {/* GPS Map Location Card */}
          <View style={styles.gpsLocationSection}>
            <View style={styles.gpsActionRow}>
              <View style={styles.verifiedGpsBadge}>
                <Ionicons name="checkmark-circle" size={14} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.verifiedGpsText}>Verified Coordinates</Text>
              </View>

              <TouchableOpacity
                style={styles.getGpsBtn}
                onPress={() => setGpsLocationCaptured(!gpsLocationCaptured)}
                activeOpacity={0.8}
              >
                <Ionicons name="navigate-outline" size={14} color="#065f46" style={{ marginRight: 4 }} />
                <Text style={styles.getGpsBtnText}>Get Location on Map / GPS</Text>
              </TouchableOpacity>
            </View>

            {/* GPS Detail Box */}
            <View style={styles.gpsCoordinatesCard}>
              <Text style={styles.gpsLocTitle}>GPS Pin Location:</Text>
              <Text style={styles.gpsLocName}>APMC Market Yard, Niphad</Text>
              <Text style={styles.gpsCoordsText}>Latitude: 20.0799° N</Text>
              <Text style={styles.gpsCoordsText}>Longitude: 74.1106° E (Accuracy: 12m)</Text>

              {/* Visual mini-map mock */}
              <View style={styles.miniMapVisual}>
                <View style={styles.mapGridLine1} />
                <View style={styles.mapGridLine2} />
                <View style={styles.mapCenterPill}>
                  <Ionicons name="location" size={14} color="#dc2626" style={{ marginRight: 4 }} />
                  <Text style={styles.mapPillText}>Krushi Kendra Store</Text>
                </View>
                <Text style={styles.mapFooterLocation}>📍 Niphad Sub-District Hub</Text>
              </View>
            </View>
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
                  <Ionicons name="document-text" size={20} color="#059669" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fileNameText}>Fertilizer_license.pdf</Text>
                  <Text style={styles.fileSizeText}>12.4 MB • Uploaded & Scanned</Text>
                </View>
                <TouchableOpacity style={styles.fileActionBtn}>
                  <Ionicons name="eye-outline" size={18} color="#64748b" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.fileActionBtn}
                  onPress={() => setLicenseFileUploaded(false)}
                >
                  <Ionicons name="trash-outline" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.uploadDashedBox}
                activeOpacity={0.8}
                onPress={() => setLicenseFileUploaded(true)}
              >
                <Ionicons name="cloud-upload-outline" size={24} color="#059669" />
                <Text style={styles.uploadBoxText}>Click to upload Fertilizer or Seed License</Text>
                <View style={styles.selectFileBtn}>
                  <Text style={styles.selectFileBtnText}>Select File / फाइल निवडा</Text>
                </View>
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
                  <Ionicons name="document-text" size={20} color="#059669" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fileNameText}>Shop_Establishment_PAN.pdf</Text>
                  <Text style={styles.fileSizeText}>1.8 MB • Uploaded</Text>
                </View>
                <TouchableOpacity
                  style={styles.fileActionBtn}
                  onPress={() => setGstFileUploaded(false)}
                >
                  <Ionicons name="trash-outline" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.uploadDashedBox}
                activeOpacity={0.8}
                onPress={() => setGstFileUploaded(true)}
              >
                <Ionicons name="cloud-upload-outline" size={24} color="#059669" />
                <Text style={styles.uploadBoxText}>Click to upload shop establishment certificate or PAN</Text>
                <View style={styles.selectFileBtn}>
                  <Text style={styles.selectFileBtnText}>Select File / फाइल निवडा</Text>
                </View>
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

      {/* District Picker Modal */}
      <Modal
        visible={showDistrictModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowDistrictModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select District / जिल्हा निवडा</Text>
              <TouchableOpacity onPress={() => setShowDistrictModal(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 350 }}>
              {MAHARASHTRA_DISTRICTS.map((d) => (
                <TouchableOpacity
                  key={d}
                  style={[styles.districtItem, district === d && styles.districtItemActive]}
                  onPress={() => {
                    setDistrict(d);
                    setShowDistrictModal(false);
                  }}
                >
                  <Text style={[styles.districtItemText, district === d && styles.districtItemTextActive]}>
                    {d}
                  </Text>
                  {district === d ? <Ionicons name="checkmark" size={18} color="#059669" /> : null}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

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
});
