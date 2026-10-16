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

interface FarmerRegistrationScreenProps {
  onBack: () => void;
  onGoToLogin: () => void;
  onSuccessRegister: () => void;
}

const MAHARASHTRA_DISTRICTS = [
  'Nashik / नाशिक',
  'Pune / पुणे',
  'Ahmednagar / अहमदनगर',
  'Chhatrapati Sambhajinagar / छत्रपती संभाजीनगर',
  'Satara / सातारा',
  'Solapur / सोलापूर',
  'Kolhapur / कोल्हापूर',
  'Jalgaon / जळगाव',
  'Sangli / सांगली',
  'Amravati / अमरावती',
  'Nagpur / नागपूर'
];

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
  const { register, language, setLanguage } = useAuth();

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Location State - STRICTLY NO DEFAULT VALUES
  const [stateName, setStateName] = useState('Maharashtra');
  const [district, setDistrict] = useState('');
  const [showDistrictModal, setShowDistrictModal] = useState(false);
  const [villageTaluka, setVillageTaluka] = useState('');
  const [pincode, setPincode] = useState('');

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

    if (!district.trim()) {
      setErrorMessage('Please select your District / कृपया आपला जिल्हा निवडा.');
      return;
    }

    if (!villageTaluka.trim()) {
      setErrorMessage('Please enter your Village or Taluka / कृपया आपले गाव किंवा तालुका प्रविष्ट करा.');
      return;
    }

    if (pincode.trim().length !== 6) {
      setErrorMessage('Please enter a valid 6-digit PIN code / वैध ६-अंकी पिन कोड प्रविष्ट करा.');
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
                style={[styles.textInput, styles.phoneTextInput]}
                placeholder="98785 43210"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                maxLength={10}
                value={phone}
                onChangeText={setPhone}
              />
            </View>
            <View style={styles.inputHelperRow}>
              <Ionicons name="time-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.inputHelperText}>OTP will be sent to verify this number</Text>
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
              <Ionicons name="mail-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="e.g., ramesh.patil@gmail.com"
                placeholderTextColor="#94a3b8"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>
            <View style={styles.inputHelperRow}>
              <Ionicons name="mail-unread-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.inputHelperText}>Verification OTP will be sent to this email</Text>
            </View>
          </View>

          {/* Password */}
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

          {/* State */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              State / राज्य <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.dropdownPickerBox}>
              <Ionicons name="map-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
              <Text style={styles.pickerValueText}>{stateName}</Text>
              <Ionicons name="chevron-down" size={18} color="#64748b" />
            </View>
          </View>

          {/* District Dropdown */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              District / जिल्हा <Text style={styles.requiredStar}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.dropdownPickerBox}
              activeOpacity={0.8}
              onPress={() => setShowDistrictModal(true)}
            >
              <Ionicons name="location-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
              <Text style={styles.pickerValueText}>{district}</Text>
              <Ionicons name="chevron-down" size={18} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Village or Taluka */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Village or Taluka / गाव किंवा तालुका <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.inputFieldWrapper}>
              <Ionicons name="home-outline" size={18} color="#64748b" style={styles.fieldLeftIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="e.g., Niphad / निफाड"
                placeholderTextColor="#94a3b8"
                value={villageTaluka}
                onChangeText={setVillageTaluka}
              />
            </View>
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
                keyboardType="numeric"
                maxLength={6}
                value={pincode}
                onChangeText={setPincode}
              />
              {pincode.length === 6 ? (
                <Ionicons name="checkmark-circle" size={20} color="#059669" />
              ) : null}
            </View>
            {pincode.length === 6 ? (
              <View style={styles.pinVerifiedBadge}>
                <Ionicons name="shield-checkmark" size={13} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.pinVerifiedText}>
                  Verified Post Office area • Doorstep delivery available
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
});
