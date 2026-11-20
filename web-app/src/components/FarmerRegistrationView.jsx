import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, Sprout, ShieldCheck, TrendingUp, Truck, Check, Eye, EyeOff,
  AlertCircle, Lock, Mail, Phone, User, MapPin, Building, Globe,
  CheckCircle2, Loader2, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { IoniconsLeaf } from './KrushiLinkLogo';
import {
  STATE_DISTRICTS_MAP,
  SUPPORTED_STATES,
  ALLOWED_PERSONAL_DOMAINS
} from '../constants/locationData';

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

export const FarmerRegistrationView = ({
  onBack,
  onGoToLogin,
  onSuccessRegister,
  selectedRoles = [],
  isExtension = false,
  existingUser = null,
}) => {
  const { register, addRole, verifyOtp, sendOtp, language, setLanguage, t } = useAuth();

  // Form State - auto-filled if isExtension
  const [fullName, setFullName] = useState(existingUser?.name || '');
  const [phone, setPhone] = useState(existingUser?.phone || '');
  const [email, setEmail] = useState(existingUser?.email || '');
  const [password, setPassword] = useState(isExtension ? 'SafePass@123' : '');
  const [confirmPassword, setConfirmPassword] = useState(isExtension ? 'SafePass@123' : '');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Location State
  const [stateName, setStateName] = useState(existingUser?.state ? `${existingUser.state} / महाराष्ट्र` : 'Maharashtra / महाराष्ट्र');
  const [district, setDistrict] = useState(existingUser?.district ? `${existingUser.district} / ${existingUser.district}` : '');
  const [pincode, setPincode] = useState(existingUser?.pincode || '');
  const [villageTaluka, setVillageTaluka] = useState(existingUser?.village_taluka || '');
  const [villageOptions, setVillageOptions] = useState([]);
  const [isLoadingVillages, setIsLoadingVillages] = useState(false);
  const [isCustomVillage, setIsCustomVillage] = useState(false);
  const [farmAddress, setFarmAddress] = useState(existingUser?.address || '');

  // Agricultural Details
  const [farmSize, setFarmSize] = useState('');
  const [selectedCrops, setSelectedCrops] = useState([]);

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

  // OTP Countdown timer
  useEffect(() => {
    let interval = null;
    if (otpModalVisible && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => Math.max(prev - 1, 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpModalVisible, otpTimer]);

  // Handle strictly 6-digit numeric PIN code input and auto-generate villages
  const handlePincodeChange = (text) => {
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
        if (list.length === 1 && !villageTaluka) {
          setVillageTaluka(list[0]);
        }

        // Auto-match state and district if available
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

  const toggleCrop = (crop) => {
    if (selectedCrops.includes(crop)) {
      setSelectedCrops(selectedCrops.filter((c) => c !== crop));
    } else {
      setSelectedCrops([...selectedCrops, crop]);
    }
  };

  const handleRegister = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    if (isExtension) {
      setIsSubmitting(true);
      try {
        const cleanDistrict = district ? district.split('/')[0].trim() : (existingUser?.district || 'Nashik');
        const cleanState = stateName ? stateName.split('/')[0].trim() : (existingUser?.state || 'Maharashtra');

        const res = await addRole({
          role: 'farmer',
          farm_size_acres: farmSize ? parseFloat(farmSize) : undefined,
          primary_crops: selectedCrops.join(', ') || 'General Agriculture',
          address: farmAddress || existingUser?.address || `${villageTaluka.trim()}, ${cleanDistrict}`,
          district: cleanDistrict,
          state: cleanState,
          village_taluka: villageTaluka.trim() || existingUser?.village_taluka || '',
          pincode: pincode.trim() || existingUser?.pincode || '422001'
        });

        if (res.success || res.user) {
          if (onSuccessRegister) onSuccessRegister('farmer');
        } else {
          setErrorMessage(res.message || 'Failed to complete farmer setup.');
        }
      } catch (err) {
        setErrorMessage(err.message || 'Failed to complete farmer setup.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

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
      setErrorMessage(
        `Work/professional email domain '@${domain}' is not allowed. Please enter your personal email address (@gmail.com, @yahoo.com, etc.).`
      );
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

      const res = await register({
        name: fullName.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        password: password,
        role: 'farmer',
        selected_roles: (selectedRoles && selectedRoles.length) ? selectedRoles.map((r) => r === 'nursery' ? 'nursery_owner' : r) : ['farmer'],
        state: cleanState,
        district: cleanDistrict,
        village_taluka: villageTaluka.trim(),
        pincode: pincode.trim(),
        farm_size_acres: farmSize ? parseFloat(farmSize) : undefined,
        primary_crops: selectedCrops.join(', '),
        language: language || 'mr',
        address: (farmAddress || `${villageTaluka.trim()}, ${cleanDistrict}, ${cleanState} - ${pincode.trim()}`).trim(),
      });

      if (res.success || res.otp_dispatched) {
        setActiveIdentifier(cleanEmail);
        setOtpTimer(45);
        setEnteredOtp('');
        setOtpError('');
        setOtpModalVisible(true);
      } else {
        setErrorMessage(res.message || 'Registration failed. Please check details.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed. Please check details.');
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
      const res = await verifyOtp(activeIdentifier, cleaned, fullName.trim(), language || 'mr');
      if (res.success || res.user) {
        setOtpModalVisible(false);
        if (onSuccessRegister) {
          onSuccessRegister('farmer');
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
                backgroundColor: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(5, 150, 105, 0.25)',
              }}
            >
              <IoniconsLeaf size={18} color="#ffffff" />
            </div>
            <div>
              <div style={{ fontSize: '18px', fontWeight: '900', color: '#064e3b', lineHeight: '1.2' }}>
                KrushiLink
              </div>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#059669' }}>
                शेतकरी नोंदणी / Farmer
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              backgroundColor: '#eef8f2',
              borderRadius: '20px',
              padding: '3px',
              border: '1px solid #ccebd7',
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
                backgroundColor: language === 'en' ? '#059669' : 'transparent',
                color: language === 'en' ? '#ffffff' : '#065f46',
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
                backgroundColor: language === 'mr' ? '#059669' : 'transparent',
                color: language === 'mr' ? '#ffffff' : '#065f46',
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
                backgroundColor: language === 'hi' ? '#059669' : 'transparent',
                color: language === 'hi' ? '#ffffff' : '#065f46',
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
            border: '1.5px solid #d1fae5',
            boxShadow: '0 4px 16px rgba(5, 150, 105, 0.08)',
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
                backgroundColor: '#ecfdf5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sprout size={24} />
            </div>
            <span
              style={{
                backgroundColor: '#ecfdf5',
                color: '#065f46',
                border: '1px solid #a7f3d0',
                fontSize: '11.5px',
                fontWeight: '800',
                padding: '4px 12px',
                borderRadius: '20px',
              }}
            >
              Farmer Mode / शेतकरी
            </span>
          </div>

          <h1 style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0' }}>
            Create Farmer Account
          </h1>
          <div style={{ fontSize: '15px', fontWeight: '700', color: '#059669', marginBottom: '6px' }}>
            शेतकरी नवीन खाते तयार करा
          </div>
          <p style={{ fontSize: '13px', color: '#64748b', margin: 0, lineHeight: '1.5' }}>
            Register to access ICAR certified grafts, transparent APMC rates, weather advisory, and doorstep village delivery.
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
          onSubmit={handleRegister}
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
          {/* SECTION 1: PERSONAL INFORMATION */}
          <div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: '800',
                color: '#059669',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <User size={16} /> 1. Personal Information / वैयक्तिक माहिती
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Full Name */}
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Farmer Full Name / शेतकऱ्याचे पूर्ण नाव <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={17} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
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

              {/* Mobile Number & Email (2 columns on tablet/desktop) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                    Mobile Number / मोबाईल नंबर <span style={{ color: '#dc2626' }}>*</span>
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
                  <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                    Strictly 10 digits starting with 6, 7, 8, or 9
                  </span>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                    Compulsory Email / ई-मेल पत्ता <span style={{ color: '#dc2626' }}>*</span>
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
                  <span style={{ fontSize: '11px', color: '#059669', marginTop: '4px', display: 'block' }}>
                    Verification OTP will be dispatched to this email address
                  </span>
                </div>
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: 0 }} />

          {/* SECTION 2: PASSWORD & CREDENTIALS */}
          {/* SECTION 2: PASSWORD & SECURITY (Hidden if extending existing user profile) */}
          {!isExtension && (
            <>
              <div>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: '800',
                    color: '#059669',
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

                    {/* Password strength indicator */}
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

          {/* SECTION 3: LOCATION & PIN CODE LOOKUP */}
          <div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: '800',
                color: '#059669',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <MapPin size={16} /> 3. Farm Location & Address / शेताचा पत्ता
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '14px' }}>
              {/* State */}
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  State / राज्य <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <select
                  value={stateName}
                  onChange={(e) => {
                    setStateName(e.target.value);
                    setDistrict('');
                    setVillageTaluka('');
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

              {/* PIN Code with Auto-Lookup */}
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
                    <Loader2 size={16} color="#059669" className="animate-spin" style={{ position: 'absolute', right: '12px', top: '13px' }} />
                  )}
                </div>
                <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                  Live Postal lookup will fetch villages & taluka
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '14px' }}>
              {/* District */}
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

              {/* Village / Taluka */}
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Village or Taluka / गाव किंवा तालुका <span style={{ color: '#dc2626' }}>*</span>
                </label>
                {villageOptions.length > 0 && !isCustomVillage ? (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <select
                      value={villageTaluka}
                      onChange={(e) => setVillageTaluka(e.target.value)}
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
                      <option value="">Select Village / गाव निवडा</option>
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
                      value={villageTaluka}
                      onChange={(e) => setVillageTaluka(e.target.value)}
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

            {/* Farm Full Address */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                Farm Address / शेताचा सविस्तर पत्ता (Landmark / गटनंबर)
              </label>
              <textarea
                value={farmAddress}
                onChange={(e) => setFarmAddress(e.target.value)}
                placeholder=""
                autoComplete="street-address"
                rows={2}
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

          {/* SECTION 4: AGRICULTURAL PROFILE */}
          <div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: '800',
                color: '#059669',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Sprout size={16} /> 4. Farm Details & Primary Crops / शेती व पिके
            </div>

            {/* Farm Size */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                Farm Size (in Acres) / शेताचे क्षेत्र (एकर)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.1"
                value={farmSize}
                onChange={(e) => setFarmSize(e.target.value)}
                placeholder=""
                style={{
                  maxWidth: '240px',
                  width: '100%',
                  padding: '11px 12px',
                  borderRadius: '10px',
                  border: '1.5px solid #cbd5e1',
                  fontSize: '13.5px',
                  outline: 'none',
                }}
              />
            </div>

            {/* Primary Crops Multi-Select */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                Primary Crops / मुख्य पिके (Select all that apply)
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {AVAILABLE_CROPS.map((crop) => {
                  const isSelected = selectedCrops.includes(crop);
                  return (
                    <button
                      key={crop}
                      type="button"
                      onClick={() => toggleCrop(crop)}
                      style={{
                        padding: '7px 14px',
                        borderRadius: '20px',
                        border: isSelected ? '1.5px solid #059669' : '1px solid #cbd5e1',
                        backgroundColor: isSelected ? '#ecfdf5' : '#ffffff',
                        color: isSelected ? '#065f46' : '#475569',
                        fontSize: '12.5px',
                        fontWeight: isSelected ? '800' : '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {isSelected && <Check size={14} color="#059669" />}
                      {crop}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: 0 }} />

          {/* SECTION 5: TERMS & COMPLIANCE */}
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
                style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: '#059669' }}
              />
              <span>
                I agree to the <strong>KrushiLink Terms of Service</strong>, Privacy Policy, and ICAR audited mother stock graft authenticity standards. / मी सर्व अटी आणि शर्ती मान्य करतो.
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              backgroundColor: '#059669',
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
              boxShadow: '0 4px 14px rgba(5, 150, 105, 0.3)',
              transition: 'background 0.2s',
            }}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>{isExtension ? 'Completing Setup...' : 'Creating Farmer Account...'}</span>
              </>
            ) : (
              <span>{isExtension ? 'Complete Setup & Open Dashboard / नोंदणी पूर्ण करा व डॅशबोर्ड सुरू करा' : 'Create Farmer Account / शेतकरी खाते तयार करा'}</span>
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
                color: '#059669',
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
                backgroundColor: '#ecfdf5',
                color: '#059669',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
              }}
            >
              <Mail size={26} />
            </div>

            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0' }}>
              Verify Farmer Email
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
                  border: '2px solid #059669',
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
                backgroundColor: '#059669',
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
                <span style={{ fontWeight: '700', color: '#059669' }}>Resend in {otpTimer}s</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#059669',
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

export default FarmerRegistrationView;
