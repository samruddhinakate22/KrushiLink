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
  { id: 'seeds', label: 'Seeds & Seedlings (बियाणे)' },
  { id: 'fertilizers', label: 'Fertilizers & Nutrients (खते)' },
  { id: 'protection', label: 'Crop Protection (कीटकनाशके)' },
  { id: 'irrigation', label: 'Irrigation & Drip (ठिबक सिंचन)' },
  { id: 'tools', label: 'Agri Tools & Equip (अवजारे)' },
  { id: 'feed', label: 'Feed & Bio-Inputs (पशुखाद्य)' },
];

export const SellerRegistrationView = ({
  onBack,
  onGoToLogin,
  onSuccessRegister,
  selectedRoles = [],
  isExtension = false,
  existingUser = null,
}) => {
  const { register, addRole, verifyOtp, sendOtp, language, setLanguage, t } = useAuth();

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

    if (score <= 25) return { label: 'Weak / कमकुवत', percent: 25, color: '#ef4444' };
    if (score <= 50) return { label: 'Fair / मध्यम', percent: 50, color: '#f59e0b' };
    if (score <= 75) return { label: 'Good / चांगले', percent: 75, color: '#3b82f6' };
    return { label: 'Strong / मजबूत', percent: 100, color: '#10b981' };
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
        setErrorMessage('Please enter Registered Shop/Agri Center Name / कृषी केंद्राचे नाव प्रविष्ट करा.');
        return;
      }
      if (!licenseNo.trim()) {
        setErrorMessage('Please enter Fertilizer, Seed, or Pesticide License / GST Number.');
        return;
      }
      if (!shopAddress.trim()) {
        setErrorMessage('Please enter Shop Physical Address / दुकानाचा पत्ता प्रविष्ट करा.');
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
          setErrorMessage(res.message || 'Failed to complete seller setup.');
        }
      } catch (err) {
        setErrorMessage(err.message || 'Failed to complete seller setup.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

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
      setErrorMessage('Business Email is required. All verification OTPs are dispatched strictly to email.');
      return;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address format.');
      return;
    }
    const domain = cleanEmail.split('@')[1];
    if (!ALLOWED_PERSONAL_DOMAINS.includes(domain)) {
      setErrorMessage(
        `Work/professional email domain '@${domain}' is not allowed. Please enter your personal email address (@gmail.com, @yahoo.com, etc.).`
      );
      return;
    }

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
        setErrorMessage(res.message || 'Seller Registration failed. Please check details.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Seller Registration failed. Please check details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    const cleaned = enteredOtp.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setOtpError('Please enter the complete 6-digit OTP code.');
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
        setOtpError(res.message || 'Invalid or expired OTP. Please try again.');
      }
    } catch (err) {
      setOtpError(err?.message || 'OTP verification failed.');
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
      setOtpError(err?.message || 'Failed to resend OTP.');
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
            title="Back to Role Selection"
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
                कृषी सेवा केंद्र नोंदणी / Agri Shop Seller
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
              EN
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
              हिंदी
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
              Agri Shop Seller / कृषी केंद्र
            </span>
          </div>

          <h1 style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0' }}>
            Register Agri Input Shop
          </h1>
          <div style={{ fontSize: '15px', fontWeight: '700', color: '#0284c7', marginBottom: '6px' }}>
            कृषी सेवा केंद्र नोंदणी
          </div>
          <p style={{ fontSize: '13px', color: '#64748b', margin: 0, lineHeight: '1.5' }}>
            Sell certified seeds, fertilizers, pesticides, and tools directly to thousands of verified farmers with digital order management.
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
              <User size={16} /> 1. Owner & Contact Information / मालकाची माहिती
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Owner Full Name / मालकाचे पूर्ण नाव <span style={{ color: '#dc2626' }}>*</span>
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
                    Business Mobile Number / मोबाईल नंबर <span style={{ color: '#dc2626' }}>*</span>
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
                    Business Email / ई-मेल पत्ता <span style={{ color: '#dc2626' }}>*</span>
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
                    Verification OTP will be dispatched to this email address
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
                  <Lock size={16} /> 2. Security & Password / पासवर्ड सुरक्षा
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                      Create Password / पासवर्ड तयार करा <span style={{ color: '#dc2626' }}>*</span>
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
                          <span style={{ color: '#64748b' }}>Strength:</span>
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
                      Confirm Password / पासवर्ड पुष्टी करा <span style={{ color: '#dc2626' }}>*</span>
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
                        <Check size={12} /> Passwords match / पासवर्ड जुळले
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
              <Store size={16} /> 3. Shop & Business Details / दुकानाची माहिती
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Shop Legal Name / दुकानाचे नाव <span style={{ color: '#dc2626' }}>*</span>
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
                  Agri License / GSTIN / परवाना क्रमांक <span style={{ color: '#dc2626' }}>*</span>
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
                Product Categories Sold / विक्री वर्ग <span style={{ color: '#dc2626' }}>*</span>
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
                      <span>{cat.label}</span>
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
              <MapPin size={16} /> 4. Shop Location & Address / दुकानाचा पत्ता
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  State / राज्य <span style={{ color: '#dc2626' }}>*</span>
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
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  PIN Code / पिन कोड <span style={{ color: '#dc2626' }}>*</span>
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
                  District / जिल्हा <span style={{ color: '#dc2626' }}>*</span>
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
                  <option value="">Select District / जिल्हा निवडा</option>
                  {availableDistricts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Village or City / गाव किंवा शहर <span style={{ color: '#dc2626' }}>*</span>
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
                      <option value="">Select Village/City</option>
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
                      Other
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
                        List
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                Shop Full Street Address / दुकानाचा संपूर्ण पत्ता <span style={{ color: '#dc2626' }}>*</span>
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
              <strong>MahaAgri / APMC Verification Requirement:</strong> All new seller accounts require state license verification before inventory can be published to local farmers.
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
                I agree to the <strong>Merchant Terms of Service</strong>, Fertilizers & Seeds Control Order compliance, and KrushiLink digital escrow guidelines. / मी सर्व अटी आणि शर्ती मान्य करतो.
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
                <span>{isExtension ? 'Completing Setup...' : 'Registering Agri Shop...'}</span>
              </>
            ) : (
              <span>{isExtension ? 'Complete Setup & Open Dashboard / नोंदणी पूर्ण करा व डॅशबोर्ड सुरू करा' : 'Register Agri Shop / दुकान नोंदणी करा'}</span>
            )}
          </button>

          {/* Already have account */}
          <div style={{ textAlign: 'center', fontSize: '13px', color: '#64748b' }}>
            Already have an account?{' '}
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
              Sign In to Existing Account / लॉगिन करा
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
              Verify Business Email
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 20px 0', lineHeight: '1.45' }}>
              We have dispatched a 6-digit verification code to <br />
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
              {otpLoading ? <Loader2 size={18} className="animate-spin" /> : <span>Verify & Continue / पडताळणी करा</span>}
            </button>

            <div style={{ fontSize: '12.5px', color: '#64748b' }}>
              Didn't receive code?{' '}
              {otpTimer > 0 ? (
                <span style={{ fontWeight: '700', color: '#0284c7' }}>Resend in {otpTimer}s</span>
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
                  Resend OTP / पुन्हा पाठवा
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
