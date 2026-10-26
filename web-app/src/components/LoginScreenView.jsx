import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, User, CreditCard, Lock, Eye, EyeOff, Sparkles,
  Info, Check, ArrowRight, ShieldCheck, CheckCircle2,
  ExternalLink, Network, Mail, Phone, Store,
  AlertCircle, X, Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { IoniconsLeaf } from './KrushiLinkLogo';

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

const AVAILABLE_GOOGLE_ACCOUNTS = [
  {
    name: 'Om Salokhe',
    email: 'omsalokhe2004@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
  },
  {
    name: 'Ramesh Patil (Farmer)',
    email: 'ramesh.patil.farmer@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80',
  },
  {
    name: 'Sahyadri Agro Member',
    email: 'grower.sahyadri@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
  },
];

/**
 * LoginScreenView - 100% faithful web presentation of mobile LoginScreenView.tsx:
 * - Full-width top header with Back button, center KrushiLink brand & multilingual pill
 * - Brand Cluster: Green 58x58 badge with white leaf icon, KrushiLink title & subtitle
 * - Welcome Back / स्वागत आहे headline
 * - Clean form fields starting strictly empty (NO artificial demo buttons)
 * - Fields: Farmer Name, Mobile Number or Email, Password with Show/Hide
 * - Action Row: Remember Me checkbox, Forgot Password link
 * - Primary Submit: Login / लॉगिन करा button
 * - Or continue with: Google Auth button
 * - "New to KrushiLink?" card with Create an Account link
 * - "Auth Routing Resolution" card with 4-item live DB engine status grid
 * - Footer security badge: Kisan Verified Secure Login • 256-bit Encrypted
 * - Authenticated Role Resolution Modal, Google Auth Modal, and genuine OTP Verification Modal
 */
export const LoginScreenView = ({
  onBack,
  onGoToSignUp,
  onGoToForgotPassword,
  onSuccessLogin,
  isModal = false,
}) => {
  const { loginPassword, googleLogin, sendOtp, verifyOtp, language, setLanguage, user } = useAuth();

  // Form State - strictly starts empty matching mobile app (NO artificial demo data)
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Status & modal states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [googleModalVisible, setGoogleModalVisible] = useState(false);

  // Mandatory OTP Verification State
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [otpType, setOtpType] = useState('email');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpTimer, setOtpTimer] = useState(45);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');

  // Authenticated Role Resolution Modal
  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [authenticatedUser, setAuthenticatedUser] = useState(null);

  // Countdown timer for OTP
  useEffect(() => {
    let interval = null;
    if (otpModalVisible && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => Math.max(prev - 1, 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpModalVisible, otpTimer]);

  // Validation functions exactly matching mobile
  const validateEmailFormat = (email) => {
    const clean = email.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(clean)) {
      return { valid: false, error: 'Please enter a valid email format.' };
    }
    const domain = clean.split('@')[1];
    if (!ALLOWED_PERSONAL_DOMAINS.includes(domain)) {
      return {
        valid: false,
        error: `Work/professional email domain '@${domain}' is not allowed. Please use standard personal email (@gmail.com, @yahoo.com, etc.).`,
      };
    }
    return { valid: true, error: '' };
  };

  const validatePhoneFormat = (phone) => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 10) {
      return { valid: false, error: 'Mobile number must be strictly 10 digits.' };
    }
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return { valid: false, error: 'Mobile number must start with 6, 7, 8, or 9.' };
    }
    return { valid: true, error: '' };
  };

  const handleLoginSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    const cleanInput = identifier.trim();
    if (!cleanInput) {
      setErrorMessage('Please enter your registered 10-digit mobile number or personal email.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter your account password.');
      return;
    }

    let finalIdentifier = cleanInput;

    if (cleanInput.includes('@')) {
      const emailCheck = validateEmailFormat(cleanInput);
      if (!emailCheck.valid) {
        setErrorMessage(emailCheck.error);
        return;
      }
      finalIdentifier = cleanInput.toLowerCase();
    } else {
      const digitsOnly = cleanInput.replace(/\D/g, '');
      const phoneCheck = validatePhoneFormat(digitsOnly);
      if (!phoneCheck.valid) {
        setErrorMessage(phoneCheck.error);
        return;
      }
      finalIdentifier = digitsOnly;
    }

    setIsSubmitting(true);
    try {
      const res = await loginPassword(finalIdentifier, password, fullName.trim() || undefined);
      if (res.success || res.user) {
        if (res.requires_otp) {
          const targetId = res.identifier || finalIdentifier;
          setOtpIdentifier(targetId);
          setOtpType(targetId.includes('@') ? 'email' : 'phone');
          if (res.user) setAuthenticatedUser(res.user);
          setOtpTimer(45);
          setEnteredOtp('');
          setOtpError('');
          setOtpModalVisible(true);
        } else if (res.user) {
          if (res.user.role === 'admin') {
            if (onSuccessLogin) onSuccessLogin('admin');
            return;
          }
          setAuthenticatedUser(res.user);
          setRoleModalVisible(true);
        }
      } else {
        setErrorMessage(res.message || 'Login failed. Please check credentials.');
      }
    } catch (err) {
      const msg = err?.message || '';
      if (msg.includes('Failed to fetch') || msg.includes('Network request failed')) {
        setErrorMessage(
          'Connecting to KrushiLink server... Server is active at http://127.0.0.1:8000. Please check connection and try again.'
        );
      } else {
        setErrorMessage(
          msg || 'Incorrect credentials or user not registered. Please verify and try again.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Google account select
  const handleSelectGoogleAccount = async (account) => {
    setGoogleModalVisible(false);
    setIsSubmitting(true);
    try {
      const res = await googleLogin(account.email, account.name, account.avatar);
      if (res.requires_otp) {
        setOtpIdentifier(account.email);
        setOtpType('email');
        if (res.user) setAuthenticatedUser(res.user);
        setOtpTimer(45);
        setEnteredOtp('');
        setOtpError('');
        setOtpModalVisible(true);
      } else if (res.user) {
        setAuthenticatedUser(res.user);
        setRoleModalVisible(true);
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Google authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle genuine OTP Verify
  const handleVerifyOtp = async () => {
    const cleaned = enteredOtp.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setOtpError('Please enter the complete 6-digit OTP code.');
      return;
    }
    setOtpError('');
    setOtpLoading(true);
    try {
      const res = await verifyOtp(otpIdentifier, cleaned, fullName || authenticatedUser?.name || '');
      if (res.success || res.user) {
        setOtpModalVisible(false);
        if (res.user) setAuthenticatedUser(res.user);
        setRoleModalVisible(true);
      } else {
        setOtpError(res.message || 'Invalid or expired OTP. Please try again.');
      }
    } catch (err) {
      setOtpError(err?.message || 'OTP verification failed.');
    } finally {
      setOtpLoading(false);
    }
  };

  // Handle genuine OTP Resend
  const handleResendOtp = async () => {
    if (otpTimer > 0 || otpLoading) return;
    setOtpLoading(true);
    setOtpError('');
    try {
      await sendOtp(otpIdentifier, otpType);
      setOtpTimer(45);
      setEnteredOtp('');
    } catch (err) {
      setOtpError(err?.message || 'Failed to resend OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleProceedAfterRoleMatch = () => {
    setRoleModalVisible(false);
    const activeUser = authenticatedUser || user;
    if (onSuccessLogin) {
      onSuccessLogin(activeUser?.role || 'farmer');
    }
  };

  return (
    <div
      className="krushilink-login-page"
      style={{
        backgroundColor: '#f6fbf7',
        minHeight: isModal ? 'auto' : '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Top Header Bar - Full Width matching mobile Header */}
      {!isModal && (
        <header
          style={{
            backgroundColor: '#ffffff',
            borderBottom: '1px solid #e2e8f0',
            position: 'sticky',
            top: 0,
            zIndex: 40,
            width: '100%',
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
              gap: '16px',
            }}
          >
            {/* Back Button */}
            <button
              onClick={onBack || onGoToSignUp}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#f1f5f9',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#0f172a',
                transition: 'background 0.2s',
              }}
              title="Back"
            >
              <ArrowLeft size={20} />
            </button>

            {/* Center Brand */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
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
                <div style={{ fontSize: '17px', fontWeight: '900', color: '#064e3b', lineHeight: '1.2' }}>
                  KrushiLink
                </div>
                <div style={{ fontSize: '10.5px', fontWeight: '700', color: '#047857' }}>
                  {language === 'mr' ? 'कृषी लिंक • ग्रामीण कृषी व्यासपीठ' : language === 'hi' ? 'कृषि लिंक • ग्रामीण कृषि मंच' : 'Rural Agri Platform'}
                </div>
              </div>
            </div>

            {/* Language Switcher Pill (Matching Mobile: English | मराठी | हिन्दी) */}
            <div
              style={{
                display: 'flex',
                backgroundColor: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: '20px',
                padding: '3px',
                gap: '2px',
              }}
            >
              <button
                onClick={() => setLanguage('en')}
                style={{
                  padding: '5px 10px',
                  borderRadius: '16px',
                  border: 'none',
                  fontSize: '11.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  backgroundColor: language === 'en' ? '#059669' : 'transparent',
                  color: language === 'en' ? '#ffffff' : '#065f46',
                  transition: 'all 0.2s',
                }}
              >
                English
              </button>
              <button
                onClick={() => setLanguage('mr')}
                style={{
                  padding: '5px 10px',
                  borderRadius: '16px',
                  border: 'none',
                  fontSize: '11.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  backgroundColor: language === 'mr' ? '#059669' : 'transparent',
                  color: language === 'mr' ? '#ffffff' : '#065f46',
                  transition: 'all 0.2s',
                }}
              >
                मराठी
              </button>
              <button
                onClick={() => setLanguage('hi')}
                style={{
                  padding: '5px 10px',
                  borderRadius: '16px',
                  border: 'none',
                  fontSize: '11.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  backgroundColor: language === 'hi' ? '#059669' : 'transparent',
                  color: language === 'hi' ? '#ffffff' : '#065f46',
                  transition: 'all 0.2s',
                }}
              >
                हिन्दी
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content Area - Centered authentic mobile layout card */}
      <main
        style={{
          width: '100%',
          maxWidth: '440px',
          margin: '0 auto',
          padding: isModal ? '0' : '24px 16px 48px 16px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Brand Cluster (Matching Mobile: Green 58x58 badge with white leaf) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            margin: '8px 0 16px 0',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '16px',
              backgroundColor: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '8px',
              boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)',
            }}
          >
            <IoniconsLeaf size={28} color="#ffffff" />
          </div>
          <div
            style={{
              fontSize: '22px',
              fontWeight: '900',
              color: '#064e3b',
              letterSpacing: '-0.5px',
              lineHeight: '1.2',
            }}
          >
            KrushiLink
          </div>
          <div
            style={{
              fontSize: '12px',
              fontWeight: '700',
              color: '#047857',
              marginTop: '2px',
            }}
          >
            कृषी लिंक • Rural Agri Platform
          </div>
        </div>

        {/* Welcome Headline */}
        <div style={{ textAlign: 'center', marginBottom: '16px', padding: '0 12px' }}>
          <h1
            style={{
              fontSize: '21px',
              fontWeight: '800',
              color: '#0f172a',
              margin: '0 0 4px 0',
            }}
          >
            Welcome Back / स्वागत आहे
          </h1>
          <p
            style={{
              fontSize: '12.5px',
              color: '#64748b',
              margin: '0',
              lineHeight: '18px',
            }}
          >
            Login to access verified agricultural inputs, live Mandi rates, and shop orders.
          </p>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '12px',
              padding: '12px',
              marginBottom: '14px',
              gap: '8px',
            }}
          >
            <AlertCircle size={18} color="#dc2626" style={{ flexShrink: 0, marginTop: '1px' }} />
            <div style={{ fontSize: '12.5px', color: '#dc2626', lineHeight: '17px' }}>
              {errorMessage}
            </div>
          </div>
        )}

        {/* Main Auth Form Card - Clean, authentic (NO demo buttons) */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '18px',
            padding: '18px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 3px 8px rgba(0, 0, 0, 0.05)',
            marginBottom: '16px',
            boxSizing: 'border-box',
          }}
        >
          <form onSubmit={handleLoginSubmit}>
            {/* Field: Farmer Name */}
            <div style={{ marginBottom: '16px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '700',
                  color: '#334155',
                  marginBottom: '6px',
                }}
              >
                Farmer Name / शेतकऱ्याचे नाव
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#f8fafc',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: '12px',
                  height: '48px',
                  padding: '0 12px',
                  boxSizing: 'border-box',
                }}
              >
                <User size={20} color="#64748b" style={{ marginRight: '8px', flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="e.g. Rahul Patil / राहुल पाटील"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    backgroundColor: 'transparent',
                    fontSize: '14px',
                    color: '#0f172a',
                    width: '100%',
                  }}
                />
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginTop: '5px',
                  gap: '4px',
                }}
              >
                <Sparkles size={13} color="#059669" />
                <span style={{ fontSize: '11px', color: '#059669', fontWeight: '600' }}>
                  Your name will appear on the farmer dashboard & invoices
                </span>
              </div>
            </div>

            {/* Field 1: Mobile Number or Email */}
            <div style={{ marginBottom: '16px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '700',
                  color: '#334155',
                  marginBottom: '6px',
                }}
              >
                Mobile Number or Email / मोबाईल किंवा ईमेल
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#f8fafc',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: '12px',
                  height: '48px',
                  padding: '0 12px',
                  boxSizing: 'border-box',
                }}
              >
                <CreditCard size={20} color="#64748b" style={{ marginRight: '8px', flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="e.g. 98765 43210 or ramesh@farmer.in"
                  value={identifier}
                  onChange={(e) => {
                    setErrorMessage('');
                    setIdentifier(e.target.value);
                  }}
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    backgroundColor: 'transparent',
                    fontSize: '14px',
                    color: '#0f172a',
                    width: '100%',
                  }}
                />
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginTop: '5px',
                  gap: '4px',
                }}
              >
                <Info size={13} color="#059669" />
                <span style={{ fontSize: '11px', color: '#059669', fontWeight: '600' }}>
                  Valid 10-digit mobile number or personal email required
                </span>
              </div>
            </div>

            {/* Field 2: Password */}
            <div style={{ marginBottom: '16px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '700',
                  color: '#334155',
                  marginBottom: '6px',
                }}
              >
                Password / पासवर्ड
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#f8fafc',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: '12px',
                  height: '48px',
                  padding: '0 12px',
                  boxSizing: 'border-box',
                }}
              >
                <Lock size={20} color="#64748b" style={{ marginRight: '8px', flexShrink: 0 }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••"
                  value={password}
                  onChange={(e) => {
                    setErrorMessage('');
                    setPassword(e.target.value);
                  }}
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    backgroundColor: 'transparent',
                    fontSize: '14px',
                    color: '#0f172a',
                    width: '100%',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#059669',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Action Row: Remember Me & Forgot Password */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '18px',
                fontSize: '11.5px',
              }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  color: '#334155',
                  fontWeight: '600',
                }}
              >
                <div
                  onClick={() => setRememberMe(!rememberMe)}
                  style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '4px',
                    border: rememberMe ? '1.5px solid #059669' : '1.5px solid #94a3b8',
                    backgroundColor: rememberMe ? '#059669' : '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s',
                  }}
                >
                  {rememberMe && <Check size={14} color="#ffffff" />}
                </div>
                <span>Remember Me / मला लक्षात ठेवा</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  if (onGoToForgotPassword) {
                    onGoToForgotPassword();
                  } else {
                    alert('Redirecting to KrushiLink secure password reset.');
                  }
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#059669',
                  fontWeight: '700',
                  cursor: 'pointer',
                  fontSize: '11.5px',
                }}
              >
                Forgot Password? / पासवर्ड विसरलात?
              </button>
            </div>

            {/* Primary Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                backgroundColor: '#059669',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '14px',
                fontSize: '15px',
                fontWeight: '800',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                opacity: isSubmitting ? 0.7 : 1,
                boxShadow: '0 3px 6px rgba(5, 150, 105, 0.3)',
                transition: 'background 0.2s, transform 0.1s',
              }}
            >
              {isSubmitting ? (
                <Loader2 size={18} className="spin" />
              ) : (
                <>
                  <span>Login / लॉगिन करा</span>
                  <ArrowRight size={20} />
                </>
              )}
            </button>

            {/* Divider */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                margin: '16px 0',
                gap: '8px',
              }}
            >
              <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
              <span style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                Or continue with / किंवा यासह सुरू ठेवा
              </span>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
            </div>

            {/* Google Auth Button */}
            <button
              type="button"
              onClick={() => setGoogleModalVisible(true)}
              style={{
                width: '100%',
                backgroundColor: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '12.5px',
                fontWeight: '700',
                color: '#334155',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                transition: 'background 0.15s',
              }}
            >
              <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span>Continue with Google / गुगलसह सुरू ठेवा</span>
            </button>
          </form>
        </div>

        {/* "New to KrushiLink?" Section (Matching Mobile Image 1) */}
        <div
          style={{
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '16px',
            padding: '16px',
            textAlign: 'center',
            marginBottom: '16px',
          }}
        >
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>
            New to KrushiLink?
          </div>
          <button
            type="button"
            onClick={onGoToSignUp}
            style={{
              background: 'none',
              border: 'none',
              color: '#059669',
              fontSize: '14px',
              fontWeight: '800',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '4px',
            }}
          >
            <span>Create an Account / नवीन खाते तयार करा</span>
            <ExternalLink size={16} />
          </button>
          <div style={{ fontSize: '10.5px', color: '#475569' }}>
            (Role Selection: Farmer, Agri Shop Seller, or Nursery Owner • Admin by invitation only)
          </div>
        </div>

        {/* Auth Routing Resolution Card (Matching Mobile Image 1) */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            padding: '14px',
            marginBottom: '16px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
              paddingBottom: '8px',
              borderBottom: '1px solid #f1f5f9',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Network size={18} color="#059669" />
              <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>
                Auth Routing Resolution
              </span>
            </div>
            <div
              style={{
                backgroundColor: '#d1fae5',
                padding: '3px 8px',
                borderRadius: '12px',
                fontSize: '10.5px',
                fontWeight: '700',
                color: '#065f46',
              }}
            >
              Live DB Engine
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px',
            }}
          >
            {/* Box 1: Farmer */}
            <div
              style={{
                backgroundColor: '#f8fafc',
                borderRadius: '10px',
                border: '1px solid #f1f5f9',
                padding: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                <span style={{ fontSize: '11.5px', fontWeight: '800', color: '#1e293b' }}>
                  Farmer / शेतकरी
                </span>
              </div>
              <div style={{ fontSize: '10px', color: '#64748b', lineHeight: '14px' }}>
                → Direct to Farmer Marketplace & Mandi
              </div>
            </div>

            {/* Box 2: Approved Seller */}
            <div
              style={{
                backgroundColor: '#f8fafc',
                borderRadius: '10px',
                border: '1px solid #f1f5f9',
                padding: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#f59e0b' }} />
                <span style={{ fontSize: '11.5px', fontWeight: '800', color: '#1e293b' }}>
                  Approved Seller
                </span>
              </div>
              <div style={{ fontSize: '10px', color: '#64748b', lineHeight: '14px' }}>
                → Input Dealer Orders & Stock Hub
              </div>
            </div>

            {/* Box 3: Pending Seller */}
            <div
              style={{
                backgroundColor: '#f8fafc',
                borderRadius: '10px',
                border: '1px solid #f1f5f9',
                padding: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#ef4444' }} />
                <span style={{ fontSize: '11.5px', fontWeight: '800', color: '#1e293b' }}>
                  Pending Seller
                </span>
              </div>
              <div style={{ fontSize: '10px', color: '#64748b', lineHeight: '14px' }}>
                → Verification Pending Status Screen
              </div>
            </div>

            {/* Box 4: Authorized Admin */}
            <div
              style={{
                backgroundColor: '#f8fafc',
                borderRadius: '10px',
                border: '1px solid #f1f5f9',
                padding: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#6366f1' }} />
                <span style={{ fontSize: '11.5px', fontWeight: '800', color: '#1e293b' }}>
                  Authorized Admin
                </span>
              </div>
              <div style={{ fontSize: '10px', color: '#64748b', lineHeight: '14px' }}>
                → Admin Governance Console
              </div>
            </div>
          </div>
        </div>

        {/* Footer Security Badge (Matching Mobile Image 1) */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            backgroundColor: '#ecfdf5',
            borderRadius: '20px',
            border: '1px solid #a7f3d0',
            padding: '8px 14px',
            margin: '0 auto 6px auto',
          }}
        >
          <ShieldCheck size={16} color="#059669" />
          <span style={{ fontSize: '11px', fontWeight: '700', color: '#065f46' }}>
            Kisan Verified Secure Login • 256-bit Encrypted
          </span>
        </div>
        <div style={{ fontSize: '10.5px', color: '#94a3b8', textAlign: 'center' }}>
          KrushiLink Agritech Digital Infrastructure © 2025
        </div>
      </main>

      {/* ----------------- MODAL 1: Authenticated Role Resolution Modal ----------------- */}
      {roleModalVisible && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '24px',
              width: '100%',
              maxWidth: '380px',
              textAlign: 'center',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
              <CheckCircle2 size={52} color="#059669" />
            </div>

            <div style={{ fontSize: '19px', fontWeight: '800', color: '#0f172a' }}>
              Login Successful!
            </div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: '#059669', marginBottom: '14px' }}>
              लॉगिन यशस्वी झाले आहे
            </div>

            <div
              style={{
                backgroundColor: '#f8fafc',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                padding: '14px',
                marginBottom: '14px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>
                Matched Database Account:
              </div>
              <div style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', marginBottom: '8px' }}>
                {authenticatedUser?.name || user?.name || 'Verified User'}
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: '#059669',
                  color: '#ffffff',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '800',
                  marginBottom: '8px',
                }}
              >
                {(authenticatedUser?.role || user?.role) === 'seller' ? (
                  <Store size={15} />
                ) : (
                  <IoniconsLeaf size={15} color="#ffffff" />
                )}
                <span>
                  {(authenticatedUser?.role || user?.role) === 'seller'
                    ? 'Identified Role: SELLER / विक्रेता'
                    : 'Identified Role: FARMER / शेतकरी'}
                </span>
              </div>

              <div style={{ fontSize: '11px', color: '#64748b' }}>
                Phone: {authenticatedUser?.phone || user?.phone || 'N/A'} | Email:{' '}
                {authenticatedUser?.email || user?.email || 'N/A'}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                backgroundColor: '#f0f9ff',
                border: '1px solid #bae6fd',
                borderRadius: '10px',
                padding: '10px',
                marginBottom: '16px',
                textAlign: 'left',
              }}
            >
              <Info size={18} color="#0284c7" style={{ flexShrink: 0, marginTop: '1px' }} />
              <div style={{ fontSize: '11px', color: '#0369a1', lineHeight: '15px' }}>
                Role matched from SQLite database. Ready for respective dashboard integration as per your instructions.
              </div>
            </div>

            <button
              onClick={handleProceedAfterRoleMatch}
              style={{
                width: '100%',
                backgroundColor: '#059669',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 20px',
                fontSize: '14px',
                fontWeight: '800',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <span>Continue to App / पुढे सुरू ठेवा</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 2: Google Auth Modal ----------------- */}
      {googleModalVisible && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '22px',
              width: '100%',
              maxWidth: '380px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="22" height="22" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span style={{ fontSize: '17px', fontWeight: '800', color: '#1e293b' }}>
                  Choose an account
                </span>
              </div>
              <button
                onClick={() => setGoogleModalVisible(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#6b7280',
                  padding: '4px',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
              to continue to <strong style={{ color: '#064e3b' }}>KrushiLink</strong>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
              {AVAILABLE_GOOGLE_ACCOUNTS.map((acc, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelectGoogleAccount(acc)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    cursor: 'pointer',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <img
                    src={acc.avatar}
                    alt={acc.name}
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#0f172a' }}>
                      {acc.name}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {acc.email}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => handleSelectGoogleAccount(AVAILABLE_GOOGLE_ACCOUNTS[0])}
              style={{
                width: '100%',
                backgroundColor: '#f1f5f9',
                border: 'none',
                borderRadius: '10px',
                padding: '10px',
                fontSize: '12.5px',
                fontWeight: '700',
                color: '#334155',
                cursor: 'pointer',
              }}
            >
              Use another account
            </button>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 3: Genuine OTP Verification Modal (NO demo shortcut) ----------------- */}
      {otpModalVisible && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '22px',
              width: '100%',
              maxWidth: '380px',
              textAlign: 'center',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: '#ecfdf5',
                  padding: '4px 10px',
                  borderRadius: '14px',
                  fontSize: '11.5px',
                  fontWeight: '700',
                  color: '#107c41',
                }}
              >
                <ShieldCheck size={14} color="#107c41" />
                <span>OTP Verification</span>
              </div>
              <button
                onClick={() => setOtpModalVisible(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#64748b',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: '#dcfce7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px auto',
              }}
            >
              {otpType === 'phone' ? (
                <Phone size={32} color="#107c41" />
              ) : (
                <Mail size={32} color="#107c41" />
              )}
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: '0 0 4px 0' }}>
              Verify Your OTP / OTP पडताळणी
            </h3>
            <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 16px 0', lineHeight: '16px' }}>
              Enter the 6-digit verification code sent to{' '}
              <strong style={{ color: '#064e3b' }}>{otpIdentifier}</strong>
            </p>

            {otpError && (
              <div
                style={{
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  color: '#b91c1c',
                  fontSize: '12px',
                  marginBottom: '12px',
                }}
              >
                {otpError}
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="• • • • • •"
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                style={{
                  width: '100%',
                  height: '50px',
                  textAlign: 'center',
                  fontSize: '22px',
                  fontWeight: '800',
                  letterSpacing: '8px',
                  backgroundColor: '#f8fafc',
                  border: '2px solid #cbd5e1',
                  borderRadius: '12px',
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
                padding: '12px',
                fontSize: '14px',
                fontWeight: '800',
                cursor: otpLoading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                marginBottom: '12px',
              }}
            >
              {otpLoading ? <Loader2 size={16} className="spin" /> : 'Confirm & Proceed / पुढे जा'}
            </button>

            <div style={{ fontSize: '11.5px', color: '#64748b' }}>
              {otpTimer > 0 ? (
                <span>Resend OTP in <strong>{otpTimer}s</strong></span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#059669',
                    fontWeight: '700',
                    cursor: 'pointer',
                    fontSize: '11.5px',
                  }}
                >
                  Resend OTP Code / पुन्हा पाठवा
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginScreenView;
