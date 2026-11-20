import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft, Mail, Lock, Eye, EyeOff, ShieldCheck, CheckCircle2,
  AlertCircle, Loader2, ArrowRight, RefreshCw, KeyRound, Check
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

/**
 * ResetPasswordView
 * 4-Step Password Reset Flow connected to real backend endpoints:
 * 1. Request Code: POST /api/auth/forgot-password
 * 2. Verify OTP: POST /api/auth/verify-reset-otp
 * 3. New Password: POST /api/auth/reset-password
 * 4. Success Confirmation
 */
export const ResetPasswordView = ({
  onBack,
  onGoToLogin,
}) => {
  const { forgotPassword, verifyResetOtp, resetPassword, language, setLanguage, t } = useAuth();

  // Multi-step flow: 1: Request Code -> 2: Enter OTP -> 3: New Password -> 4: Success
  const [currentStep, setCurrentStep] = useState(1);

  // Form State - strictly starts empty without simulation
  const [emailInput, setEmailInput] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Feedback states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successNotice, setSuccessNotice] = useState('');
  const [resendCountdown, setResendCountdown] = useState(45);

  const otpInputsRef = useRef([]);

  // Countdown timer for resend OTP
  useEffect(() => {
    let timer = null;
    if (currentStep === 2 && resendCountdown > 0) {
      timer = setInterval(() => {
        setResendCountdown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [currentStep, resendCountdown]);

  // Validation functions
  const validatePersonalEmail = (email) => {
    const clean = email.trim().toLowerCase();
    if (!clean) {
      return { valid: false, error: 'Please enter your registered email address.' };
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(clean)) {
      return { valid: false, error: 'Please enter a valid email address format.' };
    }
    const domain = clean.split('@')[1];
    if (!ALLOWED_PERSONAL_DOMAINS.includes(domain)) {
      return {
        valid: false,
        error: `Work or professional email domain '@${domain}' is not allowed. Please enter your personal email address (e.g. @gmail.com, @yahoo.com, @farmer.in).`,
      };
    }
    return { valid: true, error: '' };
  };

  // Password criteria checking: uppercase, lowercase, digit, symbol, min 8 chars
  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasDigit = /[0-9]/.test(newPassword);
  const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;

  const isPasswordValid =
    hasMinLength && hasUppercase && hasLowercase && hasDigit && hasSymbol && passwordsMatch;

  // Step 1: Send OTP to registered email via backend
  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setSuccessNotice('');
    const emailVal = validatePersonalEmail(emailInput);
    if (!emailVal.valid) {
      setErrorMessage(emailVal.error);
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanEmail = emailInput.trim().toLowerCase();
      const res = await forgotPassword(cleanEmail);
      if (res && res.success) {
        setMaskedEmail(res.masked_email || cleanEmail);
        setResendCountdown(45);
        setOtpDigits(['', '', '', '', '', '']);
        setCurrentStep(2);
      } else {
        setErrorMessage(res?.message || 'Failed to dispatch verification code. Please try again.');
      }
    } catch (err) {
      const msg = err?.message || '';
      if (msg.includes('Failed to fetch') || msg.includes('Network request failed')) {
        setErrorMessage('Cannot reach KrushiLink backend server at http://127.0.0.1:8000. Please verify the server is running.');
      } else {
        setErrorMessage(msg || 'No registered account found with this email. Please check your email.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 2: Handle OTP box typing
  const handleOtpChange = (text, index) => {
    setErrorMessage('');
    const digit = text.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = digit;
    setOtpDigits(updated);

    if (digit && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  // Step 2: Verify OTP via backend
  const handleVerifyOtp = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    const enteredOtp = otpDigits.join('');
    if (enteredOtp.length !== 6) {
      setErrorMessage('Please enter the complete 6-digit verification code.');
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanEmail = emailInput.trim().toLowerCase();
      const res = await verifyResetOtp(cleanEmail, enteredOtp);
      if (res && res.success) {
        setCurrentStep(3);
      } else {
        setErrorMessage(res?.message || 'Invalid or expired OTP code.');
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Invalid verification code. Please check and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 2: Resend OTP via backend
  const handleResendOtp = async () => {
    if (resendCountdown > 0 || isSubmitting) return;
    setErrorMessage('');
    setSuccessNotice('');
    setIsSubmitting(true);
    try {
      const cleanEmail = emailInput.trim().toLowerCase();
      const res = await forgotPassword(cleanEmail);
      if (res && res.success) {
        setResendCountdown(45);
        setOtpDigits(['', '', '', '', '', '']);
        setSuccessNotice(`A fresh 6-digit verification code has been dispatched to ${cleanEmail}`);
      } else {
        setErrorMessage(res?.message || 'Failed to resend OTP.');
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Failed to resend OTP. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 3: Reset Password via backend
  const handleResetPassword = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    if (!isPasswordValid) {
      setErrorMessage('Please satisfy all password criteria before proceeding.');
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanEmail = emailInput.trim().toLowerCase();
      const enteredOtp = otpDigits.join('');
      const res = await resetPassword(cleanEmail, enteredOtp, newPassword);
      if (res && res.success) {
        setCurrentStep(4);
      } else {
        setErrorMessage(res?.message || 'Password update failed.');
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Password reset failed. Please ensure OTP is valid and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="krushilink-reset-password-page"
      style={{
        backgroundColor: '#f6fbf7',
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '0 16px 40px 16px',
        boxSizing: 'border-box',
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Top Header Bar */}
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 0',
          marginBottom: '12px',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <button
          onClick={currentStep > 1 && currentStep < 4 ? () => setCurrentStep((s) => s - 1) : onBack}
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
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IoniconsLeaf size={16} color="#ffffff" />
          </div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: '900', color: '#064e3b', lineHeight: '1.2' }}>
              KrushiLink
            </div>
            <div style={{ fontSize: '10px', fontWeight: '600', color: '#059669' }}>
              {t('resetPasswordTitle')}
            </div>
          </div>
        </div>

        {/* Language Switcher Pill */}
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
              padding: '4px 8px',
              borderRadius: '14px',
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
              padding: '4px 8px',
              borderRadius: '14px',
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
              padding: '4px 8px',
              borderRadius: '14px',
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

      {/* Main Container Card */}
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
      >
        {/* Step Indicator Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            padding: '12px 16px',
            marginBottom: '16px',
          }}
        >
          {[
            { step: 1, label: t('step1RequestCode') },
            { step: 2, label: t('step2VerifyOtp') },
            { step: 3, label: t('step3NewPassword') },
            { step: 4, label: t('step4Success') },
          ].map((item) => {
            const isActive = currentStep === item.step;
            const isCompleted = currentStep > item.step;
            return (
              <div
                key={item.step}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  opacity: isActive || isCompleted ? 1 : 0.45,
                }}
              >
                <div
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: isCompleted ? '#059669' : isActive ? '#059669' : '#e2e8f0',
                    color: isCompleted || isActive ? '#ffffff' : '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: '800',
                  }}
                >
                  {isCompleted ? <Check size={14} /> : item.step}
                </div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: isActive ? '800' : '600',
                    color: isActive ? '#064e3b' : '#64748b',
                    display: 'none',
                    '@media (minWidth: 420px)': { display: 'inline' },
                  }}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Card Body */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            border: '1px solid #d1fae5',
            boxShadow: '0 6px 20px rgba(5, 150, 105, 0.08)',
            padding: '28px 24px',
            boxSizing: 'border-box',
          }}
        >
          {/* Header Title & Subtitle */}
          <div style={{ textAlign: 'center', marginBottom: '22px' }}>
            <div
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '16px',
                backgroundColor: currentStep === 4 ? '#ecfdf5' : '#f0fdf4',
                color: '#059669',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '12px',
                border: '1.5px solid #a7f3d0',
              }}
            >
              {currentStep === 1 && <Mail size={24} />}
              {currentStep === 2 && <KeyRound size={24} />}
              {currentStep === 3 && <Lock size={24} />}
              {currentStep === 4 && <CheckCircle2 size={28} color="#059669" />}
            </div>
            <h2
              style={{
                fontSize: '20px',
                fontWeight: '900',
                color: '#0f172a',
                margin: '0 0 6px 0',
                letterSpacing: '-0.3px',
              }}
            >
              {currentStep === 1 && t('resetPasswordTitle')}
              {currentStep === 2 && t('enter6DigitCode')}
              {currentStep === 3 && t('newPasswordLabel')}
              {currentStep === 4 && t('passwordResetSuccessTitle')}
            </h2>
            <p
              style={{
                fontSize: '12.5px',
                color: '#64748b',
                margin: 0,
                lineHeight: '1.45',
              }}
            >
              {currentStep === 1 && t('resetPasswordSubtitle')}
              {currentStep === 2 && `${t('codeSentNotice')} ${maskedEmail}`}
              {currentStep === 3 && 'Choose a strong password matching KrushiLink security guidelines.'}
              {currentStep === 4 && t('passwordResetSuccessDesc')}
            </p>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div
              style={{
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '12px',
                padding: '12px',
                marginBottom: '18px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
              }}
            >
              <AlertCircle size={18} color="#dc2626" style={{ flexShrink: 0, marginTop: '1px' }} />
              <div style={{ fontSize: '12px', color: '#b91c1c', lineHeight: '1.4' }}>
                {errorMessage}
              </div>
            </div>
          )}

          {/* Success Banner */}
          {successNotice && (
            <div
              style={{
                backgroundColor: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '12px',
                padding: '12px',
                marginBottom: '18px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
              }}
            >
              <CheckCircle2 size={18} color="#15803d" style={{ flexShrink: 0, marginTop: '1px' }} />
              <div style={{ fontSize: '12px', color: '#166534', lineHeight: '1.4' }}>
                {successNotice}
              </div>
            </div>
          )}

          {/* ================= STEP 1: REQUEST CODE ================= */}
          {currentStep === 1 && (
            <form onSubmit={handleRequestOtp}>
              <div style={{ marginBottom: '18px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: '700',
                    color: '#334155',
                    marginBottom: '6px',
                  }}
                >
                  {t('registeredEmailLabel')}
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
                  <Mail size={18} color="#64748b" style={{ marginRight: '8px', flexShrink: 0 }} />
                  <input
                    type="email"
                    placeholder=""
                    autoComplete="email"
                    value={emailInput}
                    onChange={(e) => {
                      setErrorMessage('');
                      setEmailInput(e.target.value);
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
                <div style={{ fontSize: '11px', color: '#059669', marginTop: '6px', fontWeight: '600' }}>
                  Supported personal domains: @gmail.com, @yahoo.com, @outlook.com, @farmer.in, etc.
                </div>
              </div>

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
                  fontSize: '14px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  opacity: isSubmitting ? 0.7 : 1,
                  boxShadow: '0 3px 6px rgba(5, 150, 105, 0.3)',
                }}
              >
                {isSubmitting ? (
                  <Loader2 size={18} className="spin" />
                ) : (
                  <>
                    <span>{t('sendVerificationCodeBtn')}</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ================= STEP 2: ENTER OTP ================= */}
          {currentStep === 2 && (
            <form onSubmit={handleVerifyOtp}>
              <div style={{ marginBottom: '20px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '10px',
                    marginBottom: '16px',
                  }}
                >
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (otpInputsRef.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(e.target.value, index)}
                      onKeyDown={(e) => handleOtpKeyDown(e, index)}
                      style={{
                        width: '46px',
                        height: '52px',
                        borderRadius: '12px',
                        border: digit ? '2px solid #059669' : '1.5px solid #cbd5e1',
                        backgroundColor: digit ? '#ecfdf5' : '#f8fafc',
                        textAlign: 'center',
                        fontSize: '20px',
                        fontWeight: '800',
                        color: '#064e3b',
                        outline: 'none',
                      }}
                    />
                  ))}
                </div>

                {/* Resend Action */}
                <div style={{ textAlign: 'center', fontSize: '12px', color: '#64748b' }}>
                  {resendCountdown > 0 ? (
                    <span>
                      {t('resendCodeIn')} <strong>{resendCountdown}s</strong>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={isSubmitting}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#059669',
                        fontWeight: '800',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '12px',
                      }}
                    >
                      <RefreshCw size={13} />
                      <span>{t('resendCodeBtn')}</span>
                    </button>
                  )}
                </div>
              </div>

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
                  fontSize: '14px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  opacity: isSubmitting ? 0.7 : 1,
                  boxShadow: '0 3px 6px rgba(5, 150, 105, 0.3)',
                }}
              >
                {isSubmitting ? (
                  <Loader2 size={18} className="spin" />
                ) : (
                  <>
                    <span>{t('verifyCodeBtn')}</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ================= STEP 3: NEW PASSWORD ================= */}
          {currentStep === 3 && (
            <form onSubmit={handleResetPassword}>
              {/* New Password */}
              <div style={{ marginBottom: '14px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: '700',
                    color: '#334155',
                    marginBottom: '6px',
                  }}
                >
                  {t('newPasswordLabel')}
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
                  <Lock size={18} color="#64748b" style={{ marginRight: '8px', flexShrink: 0 }} />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder=""
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      setErrorMessage('');
                      setNewPassword(e.target.value);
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
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#059669',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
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
                  {t('confirmPasswordLabel')}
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
                  <Lock size={18} color="#64748b" style={{ marginRight: '8px', flexShrink: 0 }} />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder=""
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setErrorMessage('');
                      setConfirmPassword(e.target.value);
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
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#059669',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Password Requirements Checklist */}
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  marginBottom: '20px',
                }}
              >
                <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#475569', marginBottom: '8px' }}>
                  {t('passwordCriteriaTitle')}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '6px' }}>
                  {[
                    { label: t('reqMinChars'), satisfied: hasMinLength },
                    { label: t('reqUppercase'), satisfied: hasUppercase },
                    { label: t('reqLowercase'), satisfied: hasLowercase },
                    { label: t('reqDigit'), satisfied: hasDigit },
                    { label: t('reqSymbol'), satisfied: hasSymbol },
                    { label: t('reqMatch'), satisfied: passwordsMatch },
                  ].map((rule, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '11px',
                        color: rule.satisfied ? '#059669' : '#64748b',
                        fontWeight: rule.satisfied ? '700' : '500',
                      }}
                    >
                      <div
                        style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          backgroundColor: rule.satisfied ? '#10b981' : '#cbd5e1',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Check size={10} />
                      </div>
                      <span>{rule.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isPasswordValid}
                style={{
                  width: '100%',
                  backgroundColor: isPasswordValid ? '#059669' : '#94a3b8',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: isSubmitting || !isPasswordValid ? 'not-allowed' : 'pointer',
                  opacity: isSubmitting ? 0.7 : 1,
                  boxShadow: isPasswordValid ? '0 3px 6px rgba(5, 150, 105, 0.3)' : 'none',
                }}
              >
                {isSubmitting ? (
                  <Loader2 size={18} className="spin" />
                ) : (
                  <>
                    <span>{t('updatePasswordBtn')}</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ================= STEP 4: SUCCESS ================= */}
          {currentStep === 4 && (
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  backgroundColor: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  borderRadius: '16px',
                  padding: '16px',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  textAlign: 'left',
                }}
              >
                <ShieldCheck size={28} color="#059669" style={{ flexShrink: 0 }} />
                <div style={{ fontSize: '12px', color: '#065f46', lineHeight: '1.45' }}>
                  Your password has been encrypted and verified against KrushiLink backend authentication server.
                </div>
              </div>

              <button
                type="button"
                onClick={onGoToLogin}
                style={{
                  width: '100%',
                  backgroundColor: '#059669',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 3px 6px rgba(5, 150, 105, 0.3)',
                }}
              >
                <span>{t('proceedToSignInBtn')}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          )}

          {/* Footer Back to Login Link */}
          {currentStep !== 4 && (
            <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '12.5px', color: '#64748b' }}>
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
                  fontSize: '12.5px',
                }}
              >
                {t('backToLogin')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordView;
