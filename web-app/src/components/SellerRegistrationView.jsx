import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, Store, ShieldCheck, Check, Eye, EyeOff,
  AlertCircle, Lock, Mail, Phone, User, MapPin, Building,
  Package, Loader2, X, AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { IoniconsLeaf } from './KrushiLinkLogo';
import {
  STATE_DISTRICTS_MAP,
  SUPPORTED_STATES,
  ALLOWED_PERSONAL_DOMAINS
} from '../constants/locationData';

const PRODUCT_CATEGORIES = [
  { id: 'seeds', label: 'Seeds & Seedlings (बियाणे)', labelKey: 'auth_catSeeds' },
  { id: 'fertilizers', label: 'Fertilizers & Nutrients (खते)', labelKey: 'auth_catFertilizers' },
  { id: 'protection', label: 'Crop Protection (कीटकनाशके)', labelKey: 'auth_catProtection' },
  { id: 'irrigation', label: 'Irrigation & Drip (ठिबक सिंचन)', labelKey: 'auth_catIrrigation' },
  { id: 'tools', label: 'Agri Tools & Equip (अवजारे)', labelKey: 'auth_catTools' },
  { id: 'feed', label: 'Feed & Bio-Inputs (पशुखाद्य)', labelKey: 'auth_catFeed' },
];

export const SellerRegistrationView = ({
  onBack,
  onGoToLogin,
  onSuccessRegister,
  selectedRoles = [],
  isExtension = false,
  existingUser = null,
}) => {
  const { register, addRole, verifyOtp, sendOtp, language, setLanguage, t, tLocation, tError } = useAuth();

  // Owner & Account - auto-filled if isExtension
  const [ownerName, setOwnerName] = useState(existingUser?.name || '');
  const [phone, setPhone] = useState(existingUser?.phone || '');
  const [email, setEmail] = useState(existingUser?.email || '');
  const [password, setPassword] = useState(isExtension ? 'SafePass@123' : '');
  const [confirmPassword, setConfirmPassword] = useState(isExtension ? 'SafePass@123' : '');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Shop & Business
  const [businessName, setBusinessName] = useState(isExtension ? (existingUser?.business_name || '') : '');
  const [licenseNo, setLicenseNo] = useState(isExtension ? (existingUser?.license_no || '') : '');
  const [selectedCategories, setSelectedCategories] = useState([]);

  // Shop Address & Location
  const [shopAddress, setShopAddress] = useState(existingUser?.address || '');
  const [stateName, setStateName] = useState(existingUser?.state ? `${existingUser.state} / महाराष्ट्र` : 'Maharashtra / महाराष्ट्र');
  const [district, setDistrict] = useState(existingUser?.district ? `${existingUser.district} / ${existingUser.district}` : '');
  const [pincode, setPincode] = useState(existingUser?.pincode || '');
  const [villageCity, setVillageCity] = useState(existingUser?.village_taluka || '');
  const [villageOptions, setVillageOptions] = useState([]);
  const [isLoadingVillages, setIsLoadingVillages] = useState(false);
  const [isCustomVillage, setIsCustomVillage] = useState(false);

  // Terms & Submission
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Real OTP Verification Modal State
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [activeIdentifier, setActiveIdentifier] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpTimer, setOtpTimer] = useState(45);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');

  useEffect(() => {
    let interval = null;
    if (otpModalVisible && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => Math.max(prev - 1, 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpModalVisible, otpTimer]);

  const handlePincodeChange = (text) => {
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

  const fetchVillagesForPin = async (pin) => {
    setIsLoadingVillages(true);
    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
      const data = await response.json();
      if (Array.isArray(data) && data[0]?.Status === 'Success' && Array.isArray(data[0]?.PostOffice)) {
        const offices = data[0].PostOffice;
        const list = [];
        offices.forEach((po) => {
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

        const apiState = offices[0]?.State;
        const apiDistrict = offices[0]?.District;
        if (apiState) {
          const matchedState = SUPPORTED_STATES.find(
            (s) => s.toLowerCase().split('/')[0].trim() === apiState.toLowerCase().trim()
          );
          if (matchedState) {
            setStateName(matchedState);
            if (apiDistrict) {
              const distList = STATE_DISTRICTS_MAP[matchedState] || [];
              const matchedDist = distList.find(
                (d) => d.toLowerCase().split('/')[0].trim() === apiDistrict.toLowerCase().trim()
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

  const availableDistricts = stateName ? STATE_DISTRICTS_MAP[stateName] || [] : [];

  const getPasswordStrength = () => {
    if (!password) return { label: '', percent: 0, color: '#e2e8f0' };
    let score = 0;
    if (password.length >= 8) score += 25;
    if (/[A-Z]/.test(password)) score += 25;
    if (/[0-9]/.test(password)) score += 25;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 25;

    if (score <= 25) return { label: t('auth_pwWeak'), percent: 25, color: '#ef4444' };
    if (score <= 50) return { label: t('auth_pwFair'), percent: 50, color: '#f59e0b' };
    if (score <= 75) return { label: t('auth_pwGood'), percent: 75, color: '#3b82f6' };
    return { label: t('auth_pwStrong'), percent: 100, color: '#10b981' };
  };

  const strength = getPasswordStrength();
  const passwordsMatch = password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;

  const toggleCategory = (catId) => {
    if (selectedCategories.includes(catId)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== catId));
    } else {
      setSelectedCategories([...selectedCategories, catId]);
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    if (isExtension) {
      if (!businessName.trim()) {
        setErrorMessage(t('auth_errShopNameRequired'));
        return;
      }
      if (!licenseNo.trim()) {
        setErrorMessage(t('auth_errSellerLicenseRequired'));
        return;
      }
      if (!shopAddress.trim()) {
        setErrorMessage(t('auth_errShopAddressRequired'));
        return;
      }
      setIsSubmitting(true);
      try {
        const cleanDistrict = district ? district.split('/')[0].split('(')[0].trim() : (existingUser?.district || 'Nashik');
        const cleanState = stateName ? stateName.split('/')[0].trim() : (existingUser?.state || 'Maharashtra');
        const selectedCategoryNames = PRODUCT_CATEGORIES.filter((c) =>
          selectedCategories.includes(c.id)
        ).map((c) => c.label.split('(')[0].trim()).join(', ');

        const res = await addRole({
          role: 'seller',
          business_name: businessName.trim(),
          license_no: licenseNo.trim(),
          address: shopAddress.trim(),
          district: cleanDistrict,
          state: cleanState,
          village_taluka: villageCity.trim() || existingUser?.village_taluka || '',
          pincode: pincode.trim() || existingUser?.pincode || '422001',
          product_categories: selectedCategoryNames || 'Fertilizers, Seeds & Protection'
        });

        if (res.success || res.user) {
          if (onSuccessRegister) onSuccessRegister('seller');
        } else {
          setErrorMessage(res.message ? tError(res.message) : t('auth_errSellerSetupFailed'));
        }
      } catch (err) {
        setErrorMessage(err?.message ? tError(err) : t('auth_errSellerSetupFailed'));
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!ownerName.trim()) {
      setErrorMessage(t('auth_errOwnerNameRequired'));
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      setErrorMessage(`${t('auth_errMobile10Digits')} ${t('auth_errMobileStartDigit')}`);
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMessage(t('auth_errBusinessEmailRequired'));
      return;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage(t('auth_errInvalidEmailFormat'));
      return;
    }
    const domain = cleanEmail.split('@')[1];
    if (!ALLOWED_PERSONAL_DOMAINS.includes(domain)) {
      setErrorMessage(t('auth_errWorkEmailNotAllowed', { domain }));
      return;
    }

    if (password.length < 8) {
      setErrorMessage(t('auth_errPwMinLength'));
      return;
    }
    if (!/[A-Z]/.test(password)) {
      setErrorMessage(t('auth_errPwUppercase'));
      return;
    }
    if (!/[a-z]/.test(password)) {
      setErrorMessage(t('auth_errPwLowercase'));
      return;
    }
    if (!/[0-9]/.test(password)) {
      setErrorMessage(t('auth_errPwNumber'));
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      setErrorMessage(t('auth_errPwSymbol'));
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage(t('auth_errPwMismatch'));
      return;
    }

    if (!businessName.trim()) {
      setErrorMessage(t('auth_errShopNameRequired'));
      return;
    }

    if (!licenseNo.trim()) {
      setErrorMessage(t('auth_errSellerLicenseRequired'));
      return;
    }

    if (selectedCategories.length === 0) {
      setErrorMessage(t('auth_errSelectCategory'));
      return;
    }

    if (!shopAddress.trim()) {
      setErrorMessage(t('auth_errShopAddressRequired'));
      return;
    }

    if (!stateName.trim()) {
      setErrorMessage(t('auth_errSelectState'));
      return;
    }

    if (!district.trim()) {
      setErrorMessage(t('auth_errSelectDistrict'));
      return;
    }

    if (pincode.trim().length !== 6) {
      setErrorMessage(t('auth_errValidPincode'));
      return;
    }

    if (!villageCity.trim()) {
      setErrorMessage(t('auth_errSelectVillageCity'));
      return;
    }

    if (!agreedTerms) {
      setErrorMessage(t('auth_errMerchantTerms'));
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

      const res = await register({
        name: ownerName.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        password: password,
        role: 'seller',
        selected_roles: (selectedRoles && selectedRoles.length) ? selectedRoles.map((r) => r === 'nursery' ? 'nursery_owner' : r) : ['seller'],
        state: cleanState,
        district: cleanDistrict,
        village_taluka: villageCity.trim(),
        pincode: pincode.trim(),
        business_name: businessName.trim(),
        license_no: licenseNo.trim(),
        address: shopAddress.trim(),
        product_categories: selectedCategoryNames,
        language: language || 'mr',
      });

      if (res.success || res.otp_dispatched) {
        setActiveIdentifier(cleanEmail);
        setOtpTimer(45);
        setEnteredOtp('');
        setOtpError('');
        setOtpModalVisible(true);
      } else {
        setErrorMessage(res.message ? tError(res.message) : t('auth_errSellerRegFailed'));
      }
    } catch (err) {
      setErrorMessage(err?.message ? tError(err) : t('auth_errSellerRegFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    const cleaned = enteredOtp.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setOtpError(t('auth_errEnter6DigitOtp'));
      return;
    }
    setOtpError('');
    setOtpLoading(true);
    try {
      const res = await verifyOtp(activeIdentifier, cleaned, ownerName.trim(), language || 'mr');
      if (res.success || res.user) {
        setOtpModalVisible(false);
        if (onSuccessRegister) {
          onSuccessRegister('seller');
        } else if (onGoToLogin) {
          onGoToLogin();
        }
      } else {
        setOtpError(res.message ? tError(res.message) : t('auth_errInvalidOtp'));
      }
    } catch (err) {
      setOtpError(err?.message ? tError(err) : t('auth_errOtpVerifyFailed'));
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (otpTimer > 0 || otpLoading) return;
    setOtpLoading(true);
    setOtpError('');
    try {
      await sendOtp(activeIdentifier, 'email');
      setOtpTimer(45);
      setEnteredOtp('');
    } catch (err) {
      setOtpError(err?.message ? tError(err) : t('auth_errOtpResendFailed'));
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div
      className="krushilink-registration-page"
      style={{
        backgroundColor: '#f8fafc',
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Top Header Bar */}
      <header
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <button
            onClick={onBack}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              backgroundColor: '#f1f5f9',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#0f172a',
            }}
            title={t('auth_backToRoleSelection')}
          >
            <ArrowLeft size={20} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: '#0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(2, 132, 199, 0.25)',
              }}
            >
              <Store size={18} color="#ffffff" />
            </div>
            <div>
              <div style={{ fontSize: '18px', fontWeight: '900', color: '#0c4a6e', lineHeight: '1.2' }}>
                KrushiLink
              </div>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#0284c7' }}>
                {t('auth_sellerRegBadge')}
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              backgroundColor: '#f0f9ff',
              borderRadius: '20px',
              padding: '3px',
              border: '1px solid #bae6fd',
              gap: '2px',
            }}
          >
            <button
              onClick={() => setLanguage('en')}
              style={{
                padding: '4px 10px',
                borderRadius: '16px',
                border: 'none',
                fontSize: '11px',
                fontWeight: '700',
                cursor: 'pointer',
                backgroundColor: language === 'en' ? '#0284c7' : 'transparent',
                color: language === 'en' ? '#ffffff' : '#0369a1',
              }}
            >
              English
            </button>
            <button
              onClick={() => setLanguage('mr')}
              style={{
                padding: '4px 10px',
                borderRadius: '16px',
                border: 'none',
                fontSize: '11px',
                fontWeight: '700',
                cursor: 'pointer',
                backgroundColor: language === 'mr' ? '#0284c7' : 'transparent',
                color: language === 'mr' ? '#ffffff' : '#0369a1',
              }}
            >
              मराठी
            </button>
            <button
              onClick={() => setLanguage('hi')}
              style={{
                padding: '4px 10px',
                borderRadius: '16px',
                border: 'none',
                fontSize: '11px',
                fontWeight: '700',
                cursor: 'pointer',
                backgroundColor: language === 'hi' ? '#0284c7' : 'transparent',
                color: language === 'hi' ? '#ffffff' : '#0369a1',
              }}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main
        style={{
          maxWidth: '740px',
          width: '100%',
          margin: '28px auto 60px auto',
          padding: '0 20px',
          boxSizing: 'border-box',
        }}
      >
        {/* Header Card */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            border: '1.5px solid #bae6fd',
            boxShadow: '0 4px 16px rgba(2, 132, 199, 0.08)',
            padding: '24px',
            marginBottom: '24px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                backgroundColor: '#f0f9ff',
                color: '#0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Store size={24} />
            </div>
            <span
              style={{
                backgroundColor: '#f0f9ff',
                color: '#0369a1',
                border: '1px solid #bae6fd',
                fontSize: '11.5px',
                fontWeight: '800',
                padding: '4px 12px',
                borderRadius: '20px',
              }}
            >
              {t('auth_sellerModeTag')}
            </span>
          </div>

          <h1 style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0' }}>
            {t('auth_sellerRegTitle')}
          </h1>
          <div style={{ fontSize: '15px', fontWeight: '700', color: '#0284c7', marginBottom: '6px' }}>
            {t('auth_sellerRegAccent')}
          </div>
          <p style={{ fontSize: '13px', color: '#64748b', margin: 0, lineHeight: '1.5' }}>
            {t('auth_sellerRegDesc')}
          </p>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '12px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              marginBottom: '20px',
            }}
          >
            <AlertCircle size={18} color="#dc2626" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ fontSize: '13px', color: '#b91c1c', fontWeight: '600', lineHeight: '1.4' }}>
              {errorMessage}
            </div>
          </div>
        )}

        {/* Registration Form Card */}
        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
          }}
        >
          {/* SECTION 1: OWNER & CONTACT */}
          <div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: '800',
                color: '#0284c7',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <User size={16} /> {t('auth_secOwnerContact')}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  {t('auth_ownerFullName')} <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={17} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder=""
                    autoComplete="name"
                    required
                    style={{
                      width: '100%',
                      padding: '11px 12px 11px 38px',
                      borderRadius: '10px',
                      border: '1.5px solid #cbd5e1',
                      fontSize: '13.5px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                    {t('auth_businessMobile')} <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={17} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder=""
                      autoComplete="tel"
                      required
                      style={{
                        width: '100%',
                        padding: '11px 12px 11px 38px',
                        borderRadius: '10px',
                        border: '1.5px solid #cbd5e1',
                        fontSize: '13.5px',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                    {t('auth_businessEmail')} <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={17} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder=""
                      autoComplete="email"
                      required
                      style={{
                        width: '100%',
                        padding: '11px 12px 11px 38px',
                        borderRadius: '10px',
                        border: '1.5px solid #cbd5e1',
                        fontSize: '13.5px',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '11px', color: '#0284c7', marginTop: '4px', display: 'block' }}>
                    {t('auth_otpEmailHelper')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: 0 }} />

          {/* SECTION 2: PASSWORD & SECURITY (Hidden if extending existing user profile) */}
          {!isExtension && (
            <>
              <div>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: '800',
                    color: '#0284c7',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <Lock size={16} /> {t('auth_secSecurityPassword')}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                      {t('auth_createPassword')} <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={17} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder=""
                        autoComplete="new-password"
                        required={!isExtension}
                        style={{
                          width: '100%',
                          padding: '11px 38px 11px 38px',
                          borderRadius: '10px',
                          border: '1.5px solid #cbd5e1',
                          fontSize: '13.5px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: '10px',
                          top: '11px',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#64748b',
                        }}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>

                    {password && (
                      <div style={{ marginTop: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px' }}>
                          <span style={{ color: '#64748b' }}>{t('auth_passwordStrength')}</span>
                          <span style={{ fontWeight: '800', color: strength.color }}>{strength.label}</span>
                        </div>
                        <div style={{ width: '100%', height: '4px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${strength.percent}%`,
                              height: '100%',
                              backgroundColor: strength.color,
                              transition: 'width 0.3s',
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                      {t('auth_confirmPassword')} <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={17} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder=""
                        autoComplete="new-password"
                        required={!isExtension}
                        style={{
                          width: '100%',
                          padding: '11px 38px 11px 38px',
                          borderRadius: '10px',
                          border: passwordsMatch ? '1.5px solid #10b981' : '1.5px solid #cbd5e1',
                          fontSize: '13.5px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        style={{
                          position: 'absolute',
                          right: '10px',
                          top: '11px',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#64748b',
                        }}
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {passwordsMatch && (
                      <span style={{ fontSize: '11px', color: '#10b981', fontWeight: '700', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Check size={12} /> {t('auth_passwordsMatch')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: 0 }} />
            </>
          )}

          {/* SECTION 3: SHOP & BUSINESS DETAILS */}
          <div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: '800',
                color: '#0284c7',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Store size={16} /> {t('auth_secShopDetails')}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  {t('auth_shopLegalName')} <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder=""
                  autoComplete="organization"
                  required
                  style={{
                    width: '100%',
                    padding: '11px 12px',
                    borderRadius: '10px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '13.5px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  {t('auth_agriLicenseGstin')} <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={licenseNo}
                  onChange={(e) => setLicenseNo(e.target.value)}
                  placeholder=""
                  autoComplete="off"
                  required
                  style={{
                    width: '100%',
                    padding: '11px 12px',
                    borderRadius: '10px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '13.5px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            {/* Product Categories */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                {t('auth_productCategoriesLabel')} <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
                {PRODUCT_CATEGORIES.map((cat) => {
                  const isSelected = selectedCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '12px',
                        border: isSelected ? '1.5px solid #0284c7' : '1px solid #cbd5e1',
                        backgroundColor: isSelected ? '#f0f9ff' : '#ffffff',
                        color: isSelected ? '#0369a1' : '#475569',
                        fontSize: '12.5px',
                        fontWeight: isSelected ? '800' : '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        textAlign: 'left',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '4px',
                          border: isSelected ? '1.5px solid #0284c7' : '1.5px solid #94a3b8',
                          backgroundColor: isSelected ? '#0284c7' : '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {isSelected && <Check size={13} color="#ffffff" />}
                      </div>
                      <span>{t(cat.labelKey)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: 0 }} />

          {/* SECTION 4: LOCATION & ADDRESS */}
          <div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: '800',
                color: '#0284c7',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <MapPin size={16} /> {t('auth_secShopLocation')}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  {t('state')} <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <select
                  value={stateName}
                  onChange={(e) => {
                    setStateName(e.target.value);
                    setDistrict('');
                    setVillageCity('');
                  }}
                  required
                  style={{
                    width: '100%',
                    padding: '11px 12px',
                    borderRadius: '10px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '13.5px',
                    backgroundColor: '#ffffff',
                    outline: 'none',
                    boxSizing: 'border-box',
                    cursor: 'pointer',
                  }}
                >
                  {SUPPORTED_STATES.map((s) => (
                    <option key={s} value={s}>
                      {tLocation(s)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  {t('pincode')} <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => handlePincodeChange(e.target.value)}
                    placeholder=""
                    autoComplete="postal-code"
                    maxLength={6}
                    required
                    style={{
                      width: '100%',
                      padding: '11px 36px 11px 12px',
                      borderRadius: '10px',
                      border: '1.5px solid #cbd5e1',
                      fontSize: '13.5px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                  {isLoadingVillages && (
                    <Loader2 size={16} color="#0284c7" className="animate-spin" style={{ position: 'absolute', right: '12px', top: '13px' }} />
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  {t('district')} <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '11px 12px',
                    borderRadius: '10px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '13.5px',
                    backgroundColor: '#ffffff',
                    outline: 'none',
                    boxSizing: 'border-box',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">{t('selectDistrict')}</option>
                  {availableDistricts.map((d) => (
                    <option key={d} value={d}>
                      {tLocation(d)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  {t('auth_villageOrCity')} <span style={{ color: '#dc2626' }}>*</span>
                </label>
                {villageOptions.length > 0 && !isCustomVillage ? (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <select
                      value={villageCity}
                      onChange={(e) => setVillageCity(e.target.value)}
                      required
                      style={{
                        flex: 1,
                        padding: '11px 12px',
                        borderRadius: '10px',
                        border: '1.5px solid #cbd5e1',
                        fontSize: '13.5px',
                        backgroundColor: '#ffffff',
                        outline: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <option value="">{t('auth_selectVillageCity')}</option>
                      {villageOptions.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setIsCustomVillage(true)}
                      style={{
                        padding: '0 12px',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#f8fafc',
                        fontSize: '11.5px',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      {t('auth_otherBtn')}
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={villageCity}
                      onChange={(e) => setVillageCity(e.target.value)}
                      placeholder=""
                      autoComplete="address-level2"
                      required
                      style={{
                        flex: 1,
                        padding: '11px 12px',
                        borderRadius: '10px',
                        border: '1.5px solid #cbd5e1',
                        fontSize: '13.5px',
                        outline: 'none',
                      }}
                    />
                    {villageOptions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setIsCustomVillage(false)}
                        style={{
                          padding: '0 12px',
                          borderRadius: '10px',
                          border: '1px solid #cbd5e1',
                          backgroundColor: '#f8fafc',
                          fontSize: '11.5px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        {t('auth_listBtn')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                {t('auth_shopAddressLabel')} <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <textarea
                value={shopAddress}
                onChange={(e) => setShopAddress(e.target.value)}
                placeholder=""
                autoComplete="street-address"
                rows={2}
                required
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1.5px solid #cbd5e1',
                  fontSize: '13.5px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit',
                }}
              />
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: 0 }} />

          {/* Verification Notice */}
          <div
            style={{
              backgroundColor: '#fffbeb',
              border: '1px solid #fde68a',
              borderRadius: '12px',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
            }}
          >
            <AlertTriangle size={18} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ fontSize: '12px', color: '#92400e', lineHeight: '1.5' }}>
              <strong>{t('auth_sellerVerifyReqTitle')}</strong> {t('auth_sellerVerifyReqDesc')}
            </div>
          </div>

          {/* Terms Checkbox */}
          <div>
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                cursor: 'pointer',
                fontSize: '12.5px',
                color: '#334155',
                lineHeight: '1.45',
              }}
            >
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: '#0284c7' }}
              />
              <span>
                {t('auth_sellerTermsPrefix')} <strong>{t('auth_sellerTermsLink')}</strong>{t('auth_sellerTermsSuffix')}
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              backgroundColor: '#0284c7',
              color: '#ffffff',
              border: 'none',
              borderRadius: '14px',
              padding: '14px',
              fontSize: '15px',
              fontWeight: '800',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)',
              transition: 'background 0.2s',
            }}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>{isExtension ? t('auth_completingSetup') : t('auth_registeringShop')}</span>
              </>
            ) : (
              <span>{isExtension ? t('auth_completeSetupOpenDash') : t('auth_registerShopBtn')}</span>
            )}
          </button>

          {/* Already have account */}
          <div style={{ textAlign: 'center', fontSize: '13px', color: '#64748b' }}>
            {t('alreadyHaveAccountQuestion')}{' '}
            <button
              type="button"
              onClick={onGoToLogin}
              style={{
                background: 'none',
                border: 'none',
                color: '#0284c7',
                fontWeight: '800',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              {t('auth_signInExisting')}
            </button>
          </div>
        </form>
      </main>

      {/* Realtime OTP Verification Modal */}
      {otpModalVisible && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
            backdropFilter: 'blur(4px)',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '24px',
              maxWidth: '440px',
              width: '100%',
              padding: '28px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              position: 'relative',
              textAlign: 'center',
            }}
          >
            <button
              onClick={() => setOtpModalVisible(false)}
              style={{
                position: 'absolute',
                right: '16px',
                top: '16px',
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748b',
              }}
            >
              <X size={16} />
            </button>

            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: '#f0f9ff',
                color: '#0284c7',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
              }}
            >
              <Mail size={26} />
            </div>

            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0' }}>
              {t('auth_verifyBusinessEmail')}
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 20px 0', lineHeight: '1.45' }}>
              {t('auth_otpDispatchedTo')} <br />
              <strong style={{ color: '#0f172a' }}>{activeIdentifier}</strong>
            </p>

            {otpError && (
              <div
                style={{
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '10px',
                  padding: '10px',
                  fontSize: '12.5px',
                  color: '#b91c1c',
                  marginBottom: '16px',
                }}
              >
                {otpError}
              </div>
            )}

            <div style={{ marginBottom: '18px' }}>
              <input
                type="text"
                inputMode="numeric"
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder=""
                autoComplete="one-time-code"
                maxLength={6}
                style={{
                  width: '100%',
                  maxWidth: '220px',
                  padding: '12px',
                  textAlign: 'center',
                  fontSize: '24px',
                  letterSpacing: '8px',
                  fontWeight: '800',
                  borderRadius: '12px',
                  border: '2px solid #0284c7',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <button
              onClick={handleVerifyOtp}
              disabled={otpLoading}
              style={{
                width: '100%',
                backgroundColor: '#0284c7',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '13px',
                fontSize: '15px',
                fontWeight: '800',
                cursor: otpLoading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginBottom: '14px',
              }}
            >
              {otpLoading ? <Loader2 size={18} className="animate-spin" /> : <span>{t('auth_verifyAndContinue')}</span>}
            </button>

            <div style={{ fontSize: '12.5px', color: '#64748b' }}>
              {t('auth_didntReceiveCode')}{' '}
              {otpTimer > 0 ? (
                <span style={{ fontWeight: '700', color: '#0284c7' }}>{t('auth_resendInSec', { seconds: otpTimer })}</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#0284c7',
                    fontWeight: '800',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  {t('resendCodeBtn')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerRegistrationView;
