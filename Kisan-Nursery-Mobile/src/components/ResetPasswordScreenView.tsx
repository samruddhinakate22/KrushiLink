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
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { LanguageKey } from '@/constants/translations';

interface ResetPasswordScreenViewProps {
  onBack: () => void;
  onSuccess: () => void;
}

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

export const ResetPasswordScreenView: React.FC<ResetPasswordScreenViewProps> = ({
  onBack,
  onSuccess,
}) => {
  const { forgotPassword, verifyResetOtp, resetPassword, language, setLanguage } = useAuth();

  // Multi-step flow: 1: Request Code -> 2: Enter OTP -> 3: New Password -> 4: Success
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State - strictly NO default values
  const [emailInput, setEmailInput] = useState<string>('');
  const [maskedEmail, setMaskedEmail] = useState<string>('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  // Feedback states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [resendCountdown, setResendCountdown] = useState<number>(45);

  const otpInputsRef = useRef<(TextInput | null)[]>([]);

  // Countdown timer for resend OTP
  useEffect(() => {
    let timer: any = null;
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
  const validatePersonalEmail = (email: string): { valid: boolean; error: string } => {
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
        error: `Work or professional email domain '@${domain}' is not allowed. Please enter your personal email address (e.g., @gmail.com, @yahoo.com, @outlook.com).`,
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

  // Step 1: Send OTP to registered email
  const handleRequestOtp = async () => {
    setErrorMessage('');
    const emailVal = validatePersonalEmail(emailInput);
    if (!emailVal.valid) {
      setErrorMessage(emailVal.error);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await forgotPassword(emailInput.trim().toLowerCase());
      if (res.success) {
        setMaskedEmail(res.masked_email || emailInput.trim().toLowerCase());
        setResendCountdown(45);
        setCurrentStep(2);
      } else {
        setErrorMessage(res.message || 'Failed to dispatch verification code.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'No registered account found with this email. Please check your email.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 2: Handle OTP box typing
  const handleOtpChange = (text: string, index: number) => {
    setErrorMessage('');
    const digit = text.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = digit;
    setOtpDigits(updated);

    // Auto advance focus to next digit box
    if (digit && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async () => {
    setErrorMessage('');
    const enteredOtp = otpDigits.join('');
    if (enteredOtp.length !== 6) {
      setErrorMessage('Please enter the complete 6-digit verification code.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verifyResetOtp(emailInput.trim().toLowerCase(), enteredOtp);
      if (res.success) {
        setCurrentStep(3);
      } else {
        setErrorMessage(res.message || 'Invalid or expired OTP code.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid verification code. Please check and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 2: Resend OTP
  const handleResendOtp = async () => {
    if (resendCountdown > 0 || isSubmitting) return;
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      const res = await forgotPassword(emailInput.trim().toLowerCase());
      if (res.success) {
        setResendCountdown(45);
        setOtpDigits(['', '', '', '', '', '']);
        Alert.alert('Code Resent', `A new 6-digit code has been dispatched to ${emailInput.trim()}`);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to resend OTP.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async () => {
    setErrorMessage('');
    if (!isPasswordValid) {
      setErrorMessage('Please satisfy all password criteria before proceeding.');
      return;
    }

    setIsSubmitting(true);
    try {
      const enteredOtp = otpDigits.join('');
      const res = await resetPassword({
        email: emailInput.trim().toLowerCase(),
        otp: enteredOtp,
        new_password: newPassword,
      });

      if (res.success) {
        setCurrentStep(4);
      } else {
        setErrorMessage(res.message || 'Password update failed.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Password reset failed. Please ensure OTP is valid and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>

        {/* Center Brand */}
        <View style={styles.centerBrand}>
          <View style={styles.brandLeafBadge}>
            <Ionicons name="leaf" size={16} color="#ffffff" />
          </View>
          <View>
            <Text style={styles.brandTitle}>KrushiLink</Text>
            <Text style={styles.brandSub}>पासवर्ड रीसेट • Reset Password</Text>
          </View>
        </View>

        {/* Language Pill */}
        <View style={styles.langPill}>
          {(['mr', 'en', 'hi'] as LanguageKey[]).map((lang) => (
            <TouchableOpacity
              key={lang}
              style={[styles.langItem, language === lang && styles.langItemActive]}
              onPress={() => setLanguage(lang)}
            >
              <Text style={[styles.langText, language === lang && styles.langTextActive]}>
                {lang === 'mr' ? 'मराठी' : lang === 'hi' ? 'हिन्दी' : 'EN'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Banner Section */}
        <View style={styles.bannerCard}>
          <View style={styles.protocolBadge}>
            <Ionicons name="shield-checkmark" size={14} color="#065f46" />
            <Text style={styles.protocolBadgeText}>Security Protocol / सुरक्षा</Text>
          </View>
          <Text style={styles.headlineTitle}>Reset Your Password / तुमचा पासवर्ड रीसेट करा</Text>
          <Text style={styles.headlineSubtitle}>
            Enter your registered email address to receive a secure one-time verification code.
          </Text>
        </View>

        {/* Stepper Bar */}
        <View style={styles.stepperWrap}>
          <View style={styles.stepperHeader}>
            <Text style={styles.stepperLabel}>RESET PROGRESS</Text>
            <Text style={styles.stepperCounter}>Step {currentStep} of 3</Text>
          </View>

          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width:
                    currentStep === 1
                      ? '33%'
                      : currentStep === 2
                      ? '66%'
                      : currentStep === 3
                      ? '90%'
                      : '100%',
                },
              ]}
            />
          </View>

          <View style={styles.stepLabelsRow}>
            <View style={[styles.stepChip, currentStep === 1 && styles.stepChipActive]}>
              <Text style={[styles.stepChipText, currentStep === 1 && styles.stepChipTextActive]}>
                1. Request Code
              </Text>
            </View>
            <View style={[styles.stepChip, currentStep === 2 && styles.stepChipActive]}>
              <Text style={[styles.stepChipText, currentStep === 2 && styles.stepChipTextActive]}>
                2. Enter OTP
              </Text>
            </View>
            <View style={[styles.stepChip, currentStep === 3 && styles.stepChipActive]}>
              <Text style={[styles.stepChipText, currentStep === 3 && styles.stepChipTextActive]}>
                3. New Password
              </Text>
            </View>
          </View>
        </View>

        {/* Error Alert Box */}
        {errorMessage ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#dc2626" style={{ marginRight: 8, marginTop: 1 }} />
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* ================= STEP 1: Email Input ================= */}
        {currentStep === 1 && (
          <View style={styles.formCard}>
            <View style={styles.cardHeaderRow}>
              <View>
                <Text style={styles.cardTitle}>Step 1: Account Identifier</Text>
                <Text style={styles.cardSubtitle}>ओळख माहिती प्रविष्ट करा</Text>
              </View>
              <View style={styles.identityBadge}>
                <Text style={styles.identityBadgeText}>Email OTP</Text>
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                Registered Email Address / नोंदणीकृत ईमेल <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={styles.inputBox}>
                <Ionicons name="mail-outline" size={18} color="#64748b" style={{ marginLeft: 12, marginRight: 8 }} />
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. patil@farmer.in or ramesh@gmail.com"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={emailInput}
                  onChangeText={(val) => {
                    setEmailInput(val);
                    setErrorMessage('');
                  }}
                />
              </View>
              <Text style={styles.fieldHelper}>
                We will transmit an instant 6-digit OTP to this registered email profile. Work/professional emails are rejected.
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.primaryBtn, isSubmitting && styles.btnDisabled]}
              onPress={handleRequestOtp}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <>
                  <Text style={styles.primaryBtnText}>
                    Send Verification Code / पडताळणी कोड पाठवा
                  </Text>
                  <Ionicons name="arrow-forward" size={18} color="#ffffff" style={{ marginLeft: 8 }} />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.architectureNoticeCard}>
              <Ionicons name="shield-checkmark-outline" size={18} color="#059669" style={{ marginRight: 8, marginTop: 1 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.archNoticeTitle}>Production Architecture Notice</Text>
                <Text style={styles.archNoticeDesc}>
                  Password reset is strictly enforced via real backend cryptographic tokens, Email OTP dispatch (SMTP), and secure database hashing. No SMS OTP is used.
                </Text>
              </View>
            </View>

            <TouchableOpacity style={styles.backToLoginRow} onPress={onBack}>
              <Ionicons name="arrow-back-outline" size={16} color="#065f46" />
              <Text style={styles.backToLoginText}>Back to Login / लॉगिनकडे परत जा</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ================= STEP 2: Verify Email OTP (Matching Image 2) ================= */}
        {currentStep === 2 && (
          <View style={styles.formCard}>
            <View style={styles.centerIconWrap}>
              <View style={styles.emailIconCircle}>
                <Ionicons name="mail" size={32} color="#059669" />
              </View>
            </View>

            <Text style={styles.step2Title}>Verify Your Email</Text>
            <Text style={styles.step2TitleMr}>तुमचा ईमेल पत्ता पडताळणी करा</Text>
            <Text style={styles.step2Desc}>
              We have dispatched a 6-digit verification code to your registered email for secure identity validation.
            </Text>

            {/* Masked Email Badge */}
            <View style={styles.maskedEmailBadge}>
              <Ionicons name="lock-closed" size={14} color="#065f46" style={{ marginRight: 6 }} />
              <Text style={styles.maskedEmailText}>{maskedEmail}</Text>
              <TouchableOpacity
                style={styles.changeEmailBtn}
                onPress={() => {
                  setCurrentStep(1);
                  setErrorMessage('');
                }}
              >
                <Text style={styles.changeEmailText}>Change / बदला</Text>
                <Ionicons name="pencil-outline" size={12} color="#065f46" style={{ marginLeft: 3 }} />
              </TouchableOpacity>
            </View>

            {/* 6-Digit OTP Box Grid */}
            <View style={styles.otpSectionHeader}>
              <Text style={styles.otpSectionLabel}>Enter 6-Digit Code / कोड प्रविष्ट करा</Text>
            </View>

            <View style={styles.otpGridRow}>
              {otpDigits.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => {
                    otpInputsRef.current[index] = ref;
                  }}
                  style={[styles.otpBoxInput, digit ? styles.otpBoxInputFilled : null]}
                  keyboardType="number-pad"
                  maxLength={1}
                  value={digit}
                  onChangeText={(text) => handleOtpChange(text, index)}
                  onKeyPress={(e) => handleOtpKeyPress(e, index)}
                  selectTextOnFocus
                />
              ))}
            </View>

            {/* Resend Timer Row */}
            <View style={styles.resendCard}>
              <View style={styles.timerRow}>
                <Ionicons name="time-outline" size={16} color="#065f46" style={{ marginRight: 6 }} />
                <Text style={styles.timerText}>
                  Resend in 00:{resendCountdown < 10 ? `0${resendCountdown}` : resendCountdown}s / {resendCountdown} सेकंद
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.resendBtn, resendCountdown > 0 && styles.btnDisabled]}
                onPress={handleResendOtp}
                disabled={resendCountdown > 0 || isSubmitting}
              >
                <Ionicons name="reload-outline" size={14} color={resendCountdown === 0 ? '#065f46' : '#94a3b8'} style={{ marginRight: 4 }} />
                <Text style={[styles.resendBtnText, resendCountdown === 0 && styles.resendBtnTextActive]}>
                  Resend Code / पुन्हा पाठवा
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.spamNoticeRow}>
              <Ionicons name="information-circle-outline" size={14} color="#d97706" style={{ marginRight: 4 }} />
              <Text style={styles.spamNoticeText}>Didn't receive email? Check Spam folder (स्पॅम फोल्डर तपासा)</Text>
            </View>

            {/* Verify CTA */}
            <TouchableOpacity
              style={[styles.primaryBtn, isSubmitting && styles.btnDisabled]}
              onPress={handleVerifyOtp}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <>
                  <Text style={styles.primaryBtnText}>Verify Email & Continue | ईमेल पडताळा आणि पुढे जा</Text>
                  <Ionicons name="arrow-forward" size={18} color="#ffffff" style={{ marginLeft: 8 }} />
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.backToLoginRow} onPress={() => setCurrentStep(1)}>
              <Ionicons name="arrow-back-outline" size={16} color="#065f46" />
              <Text style={styles.backToLoginText}>Change Email / ईमेल बदला</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ================= STEP 3: Enter New Password ================= */}
        {currentStep === 3 && (
          <View style={styles.formCard}>
            <View style={styles.cardHeaderRow}>
              <View>
                <Text style={styles.cardTitle}>Step 3: Create New Password</Text>
                <Text style={styles.cardSubtitle}>नवीन पासवर्ड तयार करा</Text>
              </View>
              <View style={styles.identityBadge}>
                <Text style={styles.identityBadgeText}>Enforce Security</Text>
              </View>
            </View>

            {/* New Password */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                New Password / नवीन पासवर्ड <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={styles.inputBox}>
                <Ionicons name="lock-closed-outline" size={18} color="#64748b" style={{ marginLeft: 12, marginRight: 8 }} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter 8+ character strong password"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showNewPassword}
                  value={newPassword}
                  onChangeText={(val) => {
                    setNewPassword(val);
                    setErrorMessage('');
                  }}
                />
                <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)} style={styles.eyeBtn}>
                  <Ionicons name={showNewPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color="#64748b" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                Confirm Password / पासवर्ड निश्चित करा <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={styles.inputBox}>
                <Ionicons name="shield-checkmark-outline" size={18} color="#64748b" style={{ marginLeft: 12, marginRight: 8 }} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Re-enter your new password"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={(val) => {
                    setConfirmPassword(val);
                    setErrorMessage('');
                  }}
                />
                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeBtn}>
                  <Ionicons name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color="#64748b" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Password Validation Checklist */}
            <View style={styles.checklistCard}>
              <Text style={styles.checklistTitle}>Security Criteria Requirements:</Text>
              <View style={styles.checkItem}>
                <Ionicons
                  name={hasMinLength ? 'checkmark-circle' : 'ellipse-outline'}
                  size={16}
                  color={hasMinLength ? '#059669' : '#94a3b8'}
                />
                <Text style={[styles.checkText, hasMinLength && styles.checkTextActive]}>
                  At least 8 characters / किमान ८ अक्षरे
                </Text>
              </View>
              <View style={styles.checkItem}>
                <Ionicons
                  name={hasUppercase ? 'checkmark-circle' : 'ellipse-outline'}
                  size={16}
                  color={hasUppercase ? '#059669' : '#94a3b8'}
                />
                <Text style={[styles.checkText, hasUppercase && styles.checkTextActive]}>
                  At least 1 uppercase letter (A-Z) / एक मोठे अक्षर
                </Text>
              </View>
              <View style={styles.checkItem}>
                <Ionicons
                  name={hasLowercase ? 'checkmark-circle' : 'ellipse-outline'}
                  size={16}
                  color={hasLowercase ? '#059669' : '#94a3b8'}
                />
                <Text style={[styles.checkText, hasLowercase && styles.checkTextActive]}>
                  At least 1 lowercase letter (a-z) / एक लहान अक्षर
                </Text>
              </View>
              <View style={styles.checkItem}>
                <Ionicons
                  name={hasDigit ? 'checkmark-circle' : 'ellipse-outline'}
                  size={16}
                  color={hasDigit ? '#059669' : '#94a3b8'}
                />
                <Text style={[styles.checkText, hasDigit && styles.checkTextActive]}>
                  At least 1 number (0-9) / एक अंक
                </Text>
              </View>
              <View style={styles.checkItem}>
                <Ionicons
                  name={hasSymbol ? 'checkmark-circle' : 'ellipse-outline'}
                  size={16}
                  color={hasSymbol ? '#059669' : '#94a3b8'}
                />
                <Text style={[styles.checkText, hasSymbol && styles.checkTextActive]}>
                  At least 1 special symbol (!@#$%^&*) / एक विशेष चिन्ह
                </Text>
              </View>
              <View style={styles.checkItem}>
                <Ionicons
                  name={passwordsMatch ? 'checkmark-circle' : 'ellipse-outline'}
                  size={16}
                  color={passwordsMatch ? '#059669' : '#94a3b8'}
                />
                <Text style={[styles.checkText, passwordsMatch && styles.checkTextActive]}>
                  Passwords match / दोन्ही पासवर्ड जुळतात
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.primaryBtn, (!isPasswordValid || isSubmitting) && styles.btnDisabled]}
              onPress={handleResetPassword}
              disabled={!isPasswordValid || isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <>
                  <Text style={styles.primaryBtnText}>Save New Password / पासवर्ड जतन करा</Text>
                  <Ionicons name="arrow-forward" size={18} color="#ffffff" style={{ marginLeft: 8 }} />
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* ================= STEP 4: Success View ================= */}
        {currentStep === 4 && (
          <View style={styles.formCard}>
            <View style={styles.centerIconWrap}>
              <View style={[styles.emailIconCircle, { backgroundColor: '#dcfce7', borderColor: '#86efac' }]}>
                <Ionicons name="checkmark-circle" size={48} color="#059669" />
              </View>
            </View>

            <Text style={styles.step2Title}>Password Changed Successfully!</Text>
            <Text style={styles.step2TitleMr}>पासवर्ड यशस्वीरीत्या बदलला आहे!</Text>
            <Text style={styles.step2Desc}>
              Your account password has been cryptographically updated and securely stored in the database. You can now login with your registered credentials.
            </Text>

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={onSuccess}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryBtnText}>Proceed to Login / लॉगिनकडे जा</Text>
              <Ionicons name="arrow-forward" size={18} color="#ffffff" style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          </View>
        )}

        {/* Helpline Section */}
        <View style={styles.helplineCard}>
          <View style={styles.helplineLeft}>
            <View style={styles.helplineIconCircle}>
              <Ionicons name="headset-outline" size={20} color="#059669" />
            </View>
            <View>
              <Text style={styles.helplineTitle}>Kisan Support Helpline</Text>
              <Text style={styles.helplineNumber}>1800-KRUSHI / 1800-425-1555 (Toll Free)</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.callBtn}
            onPress={() => Linking.openURL('tel:18004251555')}
            activeOpacity={0.8}
          >
            <Ionicons name="call" size={14} color="#059669" style={{ marginRight: 4 }} />
            <Text style={styles.callBtnText}>Call</Text>
          </TouchableOpacity>
        </View>

        {/* Security Footer */}
        <View style={styles.securityFooter}>
          <Ionicons name="lock-closed" size={14} color="#059669" style={{ marginRight: 6 }} />
          <Text style={styles.securityFooterText}>
            256-Bit SSL Encrypted • KrushiLink Security Protocol v2.4
          </Text>
        </View>
        <Text style={styles.infraText}>
          Kisan Agritech Digital Gateway & Urban Market Connect
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6fbf7',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandLeafBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  brandTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#065f46',
  },
  brandSub: {
    fontSize: 10.5,
    color: '#64748b',
  },
  langPill: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    padding: 2,
  },
  langItem: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  langItemActive: {
    backgroundColor: '#059669',
  },
  langText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  langTextActive: {
    color: '#ffffff',
    fontWeight: '800',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  bannerCard: {
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  protocolBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  protocolBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#065f46',
    marginLeft: 4,
  },
  headlineTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#064e3b',
    marginBottom: 4,
  },
  headlineSubtitle: {
    fontSize: 12.5,
    color: '#047857',
    lineHeight: 18,
  },
  stepperWrap: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 16,
  },
  stepperHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepperLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748b',
    letterSpacing: 0.5,
  },
  stepperCounter: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#059669',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#059669',
    borderRadius: 999,
  },
  stepLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#f8fafc',
  },
  stepChipActive: {
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  stepChipText: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '600',
  },
  stepChipTextActive: {
    color: '#065f46',
    fontWeight: '800',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  errorBannerText: {
    fontSize: 12.5,
    color: '#dc2626',
    flex: 1,
    lineHeight: 17,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 1,
  },
  identityBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  identityBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  requiredStar: {
    color: '#dc2626',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    height: 48,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#0f172a',
    paddingHorizontal: 8,
  },
  eyeBtn: {
    padding: 10,
    marginRight: 4,
  },
  fieldHelper: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 5,
    lineHeight: 15,
  },
  primaryBtn: {
    backgroundColor: '#059669',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 4,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  architectureNoticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },
  archNoticeTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#166534',
    marginBottom: 2,
  },
  archNoticeDesc: {
    fontSize: 11,
    color: '#15803d',
    lineHeight: 15,
  },
  backToLoginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 6,
  },
  backToLoginText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#065f46',
    marginLeft: 6,
  },
  // Step 2 Styles
  centerIconWrap: {
    alignItems: 'center',
    marginBottom: 12,
  },
  emailIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#d1fae5',
    borderWidth: 1.5,
    borderColor: '#6ee7b7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  step2Title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
  },
  step2TitleMr: {
    fontSize: 14,
    fontWeight: '700',
    color: '#065f46',
    textAlign: 'center',
    marginTop: 2,
    marginBottom: 6,
  },
  step2Desc: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 17,
    marginBottom: 14,
  },
  maskedEmailBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'center',
    marginBottom: 16,
  },
  maskedEmailText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#065f46',
  },
  changeEmailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
    paddingLeft: 10,
    borderLeftWidth: 1,
    borderLeftColor: '#a7f3d0',
  },
  changeEmailText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065f46',
  },
  otpSectionHeader: {
    marginBottom: 10,
  },
  otpSectionLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#334155',
    textAlign: 'center',
  },
  otpGridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  otpBoxInput: {
    width: 44,
    height: 52,
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
    backgroundColor: '#f8fafc',
  },
  otpBoxInputFilled: {
    borderColor: '#059669',
    backgroundColor: '#ecfdf5',
  },
  resendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f0fdf4',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timerText: {
    fontSize: 11.5,
    color: '#065f46',
    fontWeight: '600',
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resendBtnText: {
    fontSize: 11.5,
    color: '#94a3b8',
    fontWeight: '600',
  },
  resendBtnTextActive: {
    color: '#065f46',
    fontWeight: '800',
  },
  spamNoticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  spamNoticeText: {
    fontSize: 11,
    color: '#b45309',
  },
  // Step 3 Checklist
  checklistCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 12,
    marginBottom: 16,
  },
  checklistTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
    marginBottom: 8,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  checkText: {
    fontSize: 11.5,
    color: '#64748b',
    marginLeft: 8,
  },
  checkTextActive: {
    color: '#059669',
    fontWeight: '700',
  },
  // Helpline Card
  helplineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ecfdf5',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    padding: 12,
    marginBottom: 14,
  },
  helplineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  helplineIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  helplineTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#065f46',
  },
  helplineNumber: {
    fontSize: 11,
    color: '#047857',
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  callBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },
  securityFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  securityFooterText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
  },
  infraText: {
    fontSize: 10.5,
    color: '#94a3b8',
    textAlign: 'center',
  },
});
