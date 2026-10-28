import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, Award, ShieldCheck, Check, Eye, EyeOff,
  AlertCircle, Lock, Mail, Phone, User, MapPin, Building,
  Sprout, Loader2, X, AlertTriangle, Calendar, CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { IoniconsLeaf } from './KrushiLinkLogo';
import {
  STATE_DISTRICTS_MAP,
  SUPPORTED_STATES,
  ALLOWED_PERSONAL_DOMAINS
} from '../constants/locationData';

const NURSERY_SPECIALTIES = [
  { id: 'mango', label: 'Mango Grafts (हापूस / केसर आंबा कलमे)' },
  { id: 'pomegranate', label: 'Pomegranate Bhagwa (भगवा डाळिंब कलमे)' },
  { id: 'guava', label: 'Guava Sardar / VNR (पेरू कलमे)' },
  { id: 'citrus', label: 'Citrus & Mosambi (संत्रा / मोसंबी कलमे)' },
  { id: 'custard_apple', label: 'Custard Apple NMK-1 (सीताफळ कलमे)' },
  { id: 'vegetable_seedlings', label: 'Vegetable Seedlings (टोमॅटो / मिरची रोपे)' },
  { id: 'exotic', label: 'Dragon Fruit & Fig (ड्रॅगन फ्रूट / अंजीर)' },
  { id: 'timber_forestry', label: 'Timber & Forestry (सागवान / बांबू रोपे)' },
];

const MOTHER_STOCK_SOURCES = [
  'MPKV Rahuri / महात्मा फुले कृषी विद्यापीठ',
  'Dr. PDKV Akola / डॉ. पंजाबराव देशमुख कृषी विद्यापीठ',
  'ICAR - NRC on Pomegranate / डाळिंब संशोधन केंद्र',
  'Directorate of Horticulture Maharashtra / कृषी आयुक्तालय',
  'Govt Approved Certified Mother Orchard / प्रमाणित मातृवृक्ष बाग',
];

export const NurseryRegistrationView = ({
  onBack,
  onGoToLogin,
  onSuccessRegister,
}) => {
  const { register, verifyOtp, sendOtp, language, setLanguage, t } = useAuth();

  // Owner & Account - STRICTLY NO DEFAULT VALUES, starts empty
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Nursery Details
  const [nurseryName, setNurseryName] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [propagationArea, setPropagationArea] = useState('');
  const [motherStockSource, setMotherStockSource] = useState(MOTHER_STOCK_SOURCES[0]);
  const [selectedSpecialties, setSelectedSpecialties] = useState([]);

  // Nursery Address & Location
  const [nurseryAddress, setNurseryAddress] = useState('');
  const [stateName, setStateName] = useState('Maharashtra / महाराष्ट्र');
  const [district, setDistrict] = useState('');
  const [pincode, setPincode] = useState('');
  const [villageTaluka, setVillageTaluka] = useState('');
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

  const toggleSpecialty = (id) => {
    if (selectedSpecialties.includes(id)) {
      setSelectedSpecialties(selectedSpecialties.filter((s) => s !== id));
    } else {
      setSelectedSpecialties([...selectedSpecialties, id]);
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    if (!ownerName.trim()) {
      setErrorMessage("Please enter Nursery Owner's Full Name / रोपवाटिका मालकाचे नाव प्रविष्ट करा.");
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      setErrorMessage('Please enter a strictly 10-digit mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMessage('Registered Email is required. All verification OTPs are dispatched strictly to email.');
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

    if (!nurseryName.trim()) {
      setErrorMessage('Please enter Nursery Legal Name / रोपवाटिकेचे नाव प्रविष्ट करा.');
      return;
    }

    if (!licenseNo.trim()) {
      setErrorMessage('Please enter MahaAgri Nursery License or Horticulture Registration Number.');
      return;
    }

    if (selectedSpecialties.length === 0) {
      setErrorMessage('Please select at least one Certified Plant or Graft Specialty.');
      return;
    }

    if (!nurseryAddress.trim()) {
      setErrorMessage('Please enter Nursery Physical Address / रोपवाटिकेचा पत्ता प्रविष्ट करा.');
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

    if (!villageTaluka.trim()) {
      setErrorMessage('Please select or enter Village or Taluka / गाव किंवा तालुका निवडा.');
      return;
    }

    if (!agreedTerms) {
      setErrorMessage('Please agree to MahaAgri Mother Stock Certification & Escrow Protocol.');
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedSpecialtyLabels = NURSERY_SPECIALTIES.filter((s) =>
        selectedSpecialties.includes(s.id)
      )
        .map((s) => s.label.split('(')[0].trim())
        .join(', ');

      const cleanDistrict = district.split('/')[0].split('(')[0].trim();
      const cleanState = stateName.split('/')[0].trim();

      const combinedCategories = `Certified Grafts & Nursery: ${selectedSpecialtyLabels} (Mother Stock: ${motherStockSource.split('/')[0].trim()})`;

      const res = await register({
        name: ownerName.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        password: password,
        role: 'seller', // Nursery owners map to seller in backend with nursery audit details
        state: cleanState,
        district: cleanDistrict,
        village_taluka: villageTaluka.trim(),
        pincode: pincode.trim(),
        business_name: nurseryName.trim(),
        license_no: licenseNo.trim(),
        address: `${nurseryAddress.trim()}${propagationArea ? ` [Area: ${propagationArea.trim()}]` : ''}`,
        product_categories: combinedCategories,
        language: language || 'mr',
      });

      if (res.success || res.otp_dispatched) {
        setActiveIdentifier(cleanEmail);
        setOtpTimer(45);
        setEnteredOtp('');
        setOtpError('');
        setOtpModalVisible(true);
      } else {
        setErrorMessage(res.message || 'Nursery Registration failed. Please check details.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Nursery Registration failed. Please check details.');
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
          onSuccessRegister('nursery_owner');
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
                backgroundColor: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(217, 119, 6, 0.25)',
              }}
            >
              <Award size={18} color="#ffffff" />
            </div>
            <div>
              <div style={{ fontSize: '18px', fontWeight: '900', color: '#78350f', lineHeight: '1.2' }}>
                KrushiLink
              </div>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#d97706' }}>
                प्रमाणित रोपवाटिका नोंदणी / Nursery Owner
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              backgroundColor: '#fffbeb',
              borderRadius: '20px',
              padding: '3px',
              border: '1px solid #fde68a',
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
                backgroundColor: language === 'en' ? '#d97706' : 'transparent',
                color: language === 'en' ? '#ffffff' : '#92400e',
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
                backgroundColor: language === 'mr' ? '#d97706' : 'transparent',
                color: language === 'mr' ? '#ffffff' : '#92400e',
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
                backgroundColor: language === 'hi' ? '#d97706' : 'transparent',
                color: language === 'hi' ? '#ffffff' : '#92400e',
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
            border: '1.5px solid #fed7aa',
            boxShadow: '0 4px 16px rgba(217, 119, 6, 0.08)',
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
                backgroundColor: '#fffbeb',
                color: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Award size={24} />
            </div>
            <span
              style={{
                backgroundColor: '#fffbeb',
                color: '#92400e',
                border: '1px solid #fde68a',
                fontSize: '11.5px',
                fontWeight: '800',
                padding: '4px 12px',
                borderRadius: '20px',
              }}
            >
              MahaAgri Grafts • Nursery Owner
            </span>
          </div>

          <h1 style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0' }}>
            Register Certified Plant Nursery
          </h1>
          <div style={{ fontSize: '15px', fontWeight: '700', color: '#d97706', marginBottom: '6px' }}>
            प्रमाणित रोपवाटिका मालक नोंदणी
          </div>
          <p style={{ fontSize: '13px', color: '#64748b', margin: 0, lineHeight: '1.5' }}>
            List authenticated saplings, ICAR grafted fruit varieties, and polyhouse seedlings with advance booking and escrow security.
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
                color: '#d97706',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <User size={16} /> 1. Nursery Owner Details / मालकाची माहिती
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Owner Full Name / रोपवाटिका मालकाचे नाव <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={17} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Balasaheb Shinde / बाळासाहेब शिंदे"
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
                    Contact Mobile Number / मोबाईल नंबर <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={17} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="e.g. 9822334455"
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
                    Registered Email / ई-मेल पत्ता <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={17} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. shindenursery@gmail.com"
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
                  <span style={{ fontSize: '11px', color: '#d97706', marginTop: '4px', display: 'block' }}>
                    Verification OTP will be dispatched to this email address
                  </span>
                </div>
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: 0 }} />

          {/* SECTION 2: PASSWORD & SECURITY */}
          <div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: '800',
                color: '#d97706',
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
                    placeholder="Min 8 characters (A-Z, 0-9, !@#)"
                    required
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
                    placeholder="Repeat password"
                    required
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

          {/* SECTION 3: NURSERY ACCREDITATION & DETAILS */}
          <div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: '800',
                color: '#d97706',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Award size={16} /> 3. Nursery Licensing & Specialization / रोपवाटिका तपशील
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Nursery Legal Name / रोपवाटिकेचे नाव <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={nurseryName}
                  onChange={(e) => setNurseryName(e.target.value)}
                  placeholder="e.g. Sahyadri Hi-Tech Nursery & Orchards"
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
                  MahaAgri / Hort License No. / परवाना क्रमांक <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={licenseNo}
                  onChange={(e) => setLicenseNo(e.target.value)}
                  placeholder="e.g. MH-NUR-2024-8839"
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

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Propagation Area / क्षेत्र (Polyhouse / Net-shed)
                </label>
                <input
                  type="text"
                  value={propagationArea}
                  onChange={(e) => setPropagationArea(e.target.value)}
                  placeholder="e.g. 4 Acres Polyhouse & Mother Orchard"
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
                  Mother Stock Source / मातृवृक्ष प्रमाणन स्रोत
                </label>
                <select
                  value={motherStockSource}
                  onChange={(e) => setMotherStockSource(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '11px 12px',
                    borderRadius: '10px',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '13px',
                    backgroundColor: '#ffffff',
                    outline: 'none',
                    boxSizing: 'border-box',
                    cursor: 'pointer',
                  }}
                >
                  {MOTHER_STOCK_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Specialties */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                Certified Grafts & Saplings Available / उपलब्ध कलमे व रोपे <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
                {NURSERY_SPECIALTIES.map((spec) => {
                  const isSelected = selectedSpecialties.includes(spec.id);
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => toggleSpecialty(spec.id)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '12px',
                        border: isSelected ? '1.5px solid #d97706' : '1px solid #cbd5e1',
                        backgroundColor: isSelected ? '#fffbeb' : '#ffffff',
                        color: isSelected ? '#92400e' : '#475569',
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
                          border: isSelected ? '1.5px solid #d97706' : '1.5px solid #94a3b8',
                          backgroundColor: isSelected ? '#d97706' : '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {isSelected && <Check size={13} color="#ffffff" />}
                      </div>
                      <span>{spec.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: 0 }} />

          {/* SECTION 4: LOCATION & PHYSICAL ADDRESS */}
          <div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: '800',
                color: '#d97706',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <MapPin size={16} /> 4. Nursery Location & Pickup Point / रोपवाटिका पत्ता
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

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  PIN Code / पिन कोड <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => handlePincodeChange(e.target.value)}
                    placeholder="e.g. 422303"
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
                    <Loader2 size={16} color="#d97706" className="animate-spin" style={{ position: 'absolute', right: '12px', top: '13px' }} />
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
                      <option value="">Select Village/Taluka</option>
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
                      placeholder="e.g. Pimpalgaon Baswant / निफाड"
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
                Nursery Farm Full Address / रोपवाटिकेचा संपूर्ण पत्ता (Gat No. / Highway Landmark) <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <textarea
                value={nurseryAddress}
                onChange={(e) => setNurseryAddress(e.target.value)}
                placeholder="e.g. Gat No. 89/2, Nashik-Aurangabad Highway, Near Toll Plaza"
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

          {/* Quality Protocol Notice */}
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
            <ShieldCheck size={18} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ fontSize: '12px', color: '#92400e', lineHeight: '1.5' }}>
              <strong>MahaAgri Mother Stock Protocol:</strong> All nursery plant listings undergo root-health and mother orchard authentication before sapling dispatch escrow payments are released.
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
                style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: '#d97706' }}
              />
              <span>
                I certify true mother stock orchard pedigree and agree to the <strong>KrushiLink Nursery Escrow Protocol</strong> and Phytosanitary regulations. / मी मातृवृक्ष व सर्व अटी मान्य करतो.
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              backgroundColor: '#d97706',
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
              boxShadow: '0 4px 14px rgba(217, 119, 6, 0.3)',
              transition: 'background 0.2s',
            }}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Registering Certified Nursery...</span>
              </>
            ) : (
              <span>Register Certified Nursery / रोपवाटिका नोंदणी करा</span>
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
                color: '#d97706',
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
                backgroundColor: '#fffbeb',
                color: '#d97706',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
              }}
            >
              <Mail size={26} />
            </div>

            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a', margin: '0 0 6px 0' }}>
              Verify Nursery Email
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
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="• • • • • •"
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
                  border: '2px solid #d97706',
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
                backgroundColor: '#d97706',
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
                <span style={{ fontWeight: '700', color: '#d97706' }}>Resend in {otpTimer}s</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#d97706',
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

export default NurseryRegistrationView;
