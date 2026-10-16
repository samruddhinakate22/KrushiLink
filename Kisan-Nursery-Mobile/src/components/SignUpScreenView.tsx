import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GoogleAuthModal } from '@/components/GoogleAuthModal';
import { OtpModalView } from '@/components/OtpModalView';
import { useAuth } from '@/context/AuthContext';
import { LanguageKey } from '@/constants/translations';

interface SignUpScreenViewProps {
  onGoToLogin: () => void;
  onSuccessRegister: () => void;
}

export const SignUpScreenView: React.FC<SignUpScreenViewProps> = ({
  onGoToLogin,
  onSuccessRegister,
}) => {
  const { register, language, setLanguage, t } = useAuth();
  const [fullName, setFullName] = useState<string>('');
  const [mobileNumber, setMobileNumber] = useState<string>('');
  const [emailAddress, setEmailAddress] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [agreeTerms, setAgreeTerms] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [googleModalVisible, setGoogleModalVisible] = useState<boolean>(false);
  const [otpModalVisible, setOtpModalVisible] = useState<boolean>(false);

  // Strict 10 digits
  const handlePhoneChange = (text: string) => {
    setErrorMessage('');
    const digits = text.replace(/\D/g, '').slice(0, 10);
    setMobileNumber(digits);
  };

  // 5-Point Password Criteria
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const isPasswordValid = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecial;

  const handleRegister = async () => {
    setErrorMessage('');

    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    if (!mobileNumber || mobileNumber.length !== 10) {
      setErrorMessage('Mobile number must be strictly 10 digits.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
      setErrorMessage('Please enter a valid 10-digit Indian mobile number (starts with 6, 7, 8, or 9).');
      return;
    }

    if (emailAddress.trim()) {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(emailAddress.trim())) {
        setErrorMessage('Please enter a valid email address.');
        return;
      }
    }

    if (!isPasswordValid) {
      setErrorMessage('Password must meet all 5 criteria (8+ characters, uppercase, lowercase, number, symbol).');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Password and Confirm Password do not match.');
      return;
    }

    if (!agreeTerms) {
      setErrorMessage('Please accept the Terms of Service & Privacy Policy.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await register({
        name: fullName.trim(),
        phone: mobileNumber,
        email: emailAddress.trim().toLowerCase() || undefined,
        password: password,
        role: 'farmer',
        district: 'Nashik',
      });

      if (res.success) {
        setOtpModalVisible(true);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed. Please verify your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Navigation Header matching Stitch design */}
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={onGoToLogin} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={20} color="#00652c" />
          <Text style={styles.backBtnText}>Back</Text>
        </TouchableOpacity>

        {/* Regional Language Selector Pill */}
        <View style={styles.langPillContainer}>
          <TouchableOpacity
            style={[styles.langBtn, language === 'en' && styles.langBtnActive]}
            onPress={() => setLanguage('en')}
            activeOpacity={0.8}
          >
            <Text style={[styles.langBtnText, language === 'en' && styles.langBtnTextActive]}>EN</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.langBtn, language === 'mr' && styles.langBtnActive]}
            onPress={() => setLanguage('mr')}
            activeOpacity={0.8}
          >
            <Text style={[styles.langBtnText, language === 'mr' && styles.langBtnTextActive]}>मराठी</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.langBtn, language === 'hi' && styles.langBtnActive]}
            onPress={() => setLanguage('hi')}
            activeOpacity={0.8}
          >
            <Text style={[styles.langBtnText, language === 'hi' && styles.langBtnTextActive]}>हिन्दी</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Brand & Headline Section */}
        <View style={styles.heroSection}>
          <View style={styles.logoWrap}>
            <View style={styles.logoInnerCircle}>
              <Ionicons name="leaf" size={38} color="#15803d" />
            </View>
          </View>

          <View style={styles.portalBadge}>
            <Ionicons name="checkmark-circle" size={14} color="#15803d" />
            <Text style={styles.portalBadgeText}>Agrarian Grower Portal</Text>
          </View>

          <Text style={styles.headlineTitle}>Create Account</Text>
          <Text style={styles.headlineSubtitle}>
            Register to discover certified seedlings and verified nurseries near you.
          </Text>
        </View>

        {/* Registration Form Card */}
        <View style={styles.formCard}>
          {/* Full Name */}
          <View style={styles.formGroup}>
            <Text style={styles.fieldLabel}>
              Full Name <Text style={styles.starText}>*</Text>
            </Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={18} color="#6f7a6e" style={styles.leftIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Ramesh Patil"
                placeholderTextColor="#6f7a6e"
                value={fullName}
                onChangeText={(t) => {
                  setErrorMessage('');
                  setFullName(t);
                }}
              />
            </View>
          </View>

          {/* Mobile Number with +91 prefix */}
          <View style={styles.formGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.fieldLabel}>
                Mobile Number <Text style={styles.starText}>*</Text>
              </Text>
              <Text style={styles.otpLabel}>OTP verification</Text>
            </View>

            <View style={styles.phoneInputContainer}>
              <View style={styles.phonePrefixBox}>
                <Ionicons name="call-outline" size={16} color="#6f7a6e" style={{ marginRight: 4 }} />
                <Text style={styles.prefixText}>+91</Text>
              </View>
              <TextInput
                style={styles.phoneTextInput}
                placeholder="98765 43210"
                placeholderTextColor="#6f7a6e"
                keyboardType="number-pad"
                maxLength={10}
                value={mobileNumber}
                onChangeText={handlePhoneChange}
              />
              <Text style={styles.digitCounter}>{mobileNumber.length}/10</Text>
            </View>

            <View style={styles.helperRow}>
              <Ionicons name="information-circle-outline" size={13} color="#15803d" />
              <Text style={styles.helperText}>For OTP confirmation and dispatched sapling alerts</Text>
            </View>
          </View>

          {/* Email Address */}
          <View style={styles.formGroup}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={18} color="#6f7a6e" style={styles.leftIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="name@example.com"
                placeholderTextColor="#6f7a6e"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={emailAddress}
                onChangeText={(t) => {
                  setErrorMessage('');
                  setEmailAddress(t);
                }}
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.formGroup}>
            <Text style={styles.fieldLabel}>
              Password <Text style={styles.starText}>*</Text>
            </Text>
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={18} color="#6f7a6e" style={styles.leftIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="Minimum 8 characters"
                placeholderTextColor="#6f7a6e"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(t) => {
                  setErrorMessage('');
                  setPassword(t);
                }}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeToggleBtn}>
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color="#6f7a6e" />
              </TouchableOpacity>
            </View>

            {/* Live 5-Point Security Indicators */}
            <View style={styles.securityChecklist}>
              <Text style={styles.securityTitle}>Password Requirements:</Text>
              <View style={styles.checkItem}>
                <Ionicons name={hasMinLength ? 'checkmark-circle' : 'ellipse-outline'} size={13} color={hasMinLength ? '#15803d' : '#9ca3af'} />
                <Text style={[styles.checkItemText, hasMinLength && styles.checkItemTextActive]}>At least 8 characters</Text>
              </View>
              <View style={styles.checkItem}>
                <Ionicons name={hasUppercase ? 'checkmark-circle' : 'ellipse-outline'} size={13} color={hasUppercase ? '#15803d' : '#9ca3af'} />
                <Text style={[styles.checkItemText, hasUppercase && styles.checkItemTextActive]}>1 uppercase letter (A-Z)</Text>
              </View>
              <View style={styles.checkItem}>
                <Ionicons name={hasLowercase ? 'checkmark-circle' : 'ellipse-outline'} size={13} color={hasLowercase ? '#15803d' : '#9ca3af'} />
                <Text style={[styles.checkItemText, hasLowercase && styles.checkItemTextActive]}>1 lowercase letter (a-z)</Text>
              </View>
              <View style={styles.checkItem}>
                <Ionicons name={hasNumber ? 'checkmark-circle' : 'ellipse-outline'} size={13} color={hasNumber ? '#15803d' : '#9ca3af'} />
                <Text style={[styles.checkItemText, hasNumber && styles.checkItemTextActive]}>1 number (0-9)</Text>
              </View>
              <View style={styles.checkItem}>
                <Ionicons name={hasSpecial ? 'checkmark-circle' : 'ellipse-outline'} size={13} color={hasSpecial ? '#15803d' : '#9ca3af'} />
                <Text style={[styles.checkItemText, hasSpecial && styles.checkItemTextActive]}>1 special symbol (!@#$%^&*)</Text>
              </View>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={styles.formGroup}>
            <Text style={styles.fieldLabel}>
              Confirm Password <Text style={styles.starText}>*</Text>
            </Text>
            <View style={styles.inputContainer}>
              <Ionicons name="shield-checkmark-outline" size={18} color="#6f7a6e" style={styles.leftIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="Re-enter your password"
                placeholderTextColor="#6f7a6e"
                secureTextEntry={!showPassword}
                value={confirmPassword}
                onChangeText={(t) => {
                  setErrorMessage('');
                  setConfirmPassword(t);
                }}
              />
            </View>
          </View>

          {/* Terms Checkbox */}
          <TouchableOpacity
            style={styles.termsContainer}
            onPress={() => setAgreeTerms(!agreeTerms)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={agreeTerms ? 'checkbox' : 'square-outline'}
              size={20}
              color={agreeTerms ? '#15803d' : '#6f7a6e'}
            />
            <Text style={styles.termsText}>
              I agree to the <Text style={styles.termsLink}>Terms of Service</Text> & <Text style={styles.termsLink}>Privacy Policy</Text>
            </Text>
          </TouchableOpacity>

          {/* Error Message Alert Banner */}
          {errorMessage ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color="#ba1a1a" />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Primary Submit Button (Height 56px) */}
          <TouchableOpacity
            style={[styles.primaryBtn, isSubmitting && styles.primaryBtnDisabled]}
            onPress={handleRegister}
            disabled={isSubmitting}
            activeOpacity={0.85}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <>
                <Text style={styles.primaryBtnText}>Create Account</Text>
                <Ionicons name="arrow-forward" size={18} color="#ffffff" />
              </>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerLabel}>OR SIGN UP WITH</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google Button */}
          <TouchableOpacity
            style={styles.googleBtn}
            onPress={() => setGoogleModalVisible(true)}
            activeOpacity={0.85}
          >
            <Image
              source={{ uri: 'https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg' }}
              style={styles.googleIcon}
            />
            <Text style={styles.googleBtnText}>Sign up with Google</Text>
          </TouchableOpacity>
        </View>

        {/* Prompt: Already have an account? */}
        <View style={styles.loginPromptRow}>
          <Text style={styles.loginPromptText}>Already have an account?</Text>
          <TouchableOpacity onPress={onGoToLogin}>
            <Text style={styles.loginPromptLink}>Log In</Text>
          </TouchableOpacity>
        </View>

        {/* Footer Support Banner */}
        <View style={styles.supportBanner}>
          <View style={styles.supportIconCircle}>
            <Ionicons name="headset" size={20} color="#002109" />
          </View>
          <View style={styles.supportInfo}>
            <Text style={styles.supportTitle}>Kisan Support: Free Farmer Helpline</Text>
            <Text style={styles.supportSub}>
              <Text style={styles.supportPhone}>1800-120-5678</Text> • Govt. Certified Nurseries
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Google Chooser Modal */}
      <GoogleAuthModal
        visible={googleModalVisible}
        onClose={() => setGoogleModalVisible(false)}
        onSuccess={onSuccessRegister}
      />

      {/* Real-time OTP Modal */}
      <OtpModalView
        visible={otpModalVisible}
        identifier={emailAddress.trim().toLowerCase() || mobileNumber}
        type={emailAddress ? 'email' : 'phone'}
        farmerName={fullName.trim()}
        onClose={() => setOtpModalVisible(false)}
        onSuccess={() => {
          setOtpModalVisible(false);
          onSuccessRegister();
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eaffeb',
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    gap: 4,
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#00652c',
  },
  langPillContainer: {
    flexDirection: 'row',
    backgroundColor: '#dcf4de',
    borderRadius: 20,
    padding: 2,
    borderWidth: 1,
    borderColor: '#becabc',
  },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
  },
  langBtnActive: {
    backgroundColor: '#15803d',
  },
  langBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#3f493f',
  },
  langBtnTextActive: {
    color: '#ffffff',
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 36,
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  logoWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#becabc',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 10,
  },
  logoInnerCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#e1fae4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  portalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e1fae4',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 5,
    borderWidth: 1,
    borderColor: '#becabc',
    marginBottom: 8,
  },
  portalBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#00652c',
  },
  headlineTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0b2012',
    letterSpacing: -0.4,
  },
  headlineSubtitle: {
    fontSize: 13,
    color: '#3f493f',
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 290,
    lineHeight: 18,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#becabc',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 14,
  },
  formGroup: {
    marginBottom: 14,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0b2012',
    marginBottom: 6,
  },
  starText: {
    color: '#ba1a1a',
    fontWeight: '800',
  },
  otpLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#becabc',
    borderRadius: 10,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    height: 50,
  },
  leftIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#0b2012',
  },
  eyeToggleBtn: {
    padding: 6,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#becabc',
    borderRadius: 10,
    backgroundColor: '#ffffff',
    height: 50,
    overflow: 'hidden',
  },
  phonePrefixBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e1fae4',
    paddingHorizontal: 10,
    height: '100%',
    borderRightWidth: 1,
    borderRightColor: '#becabc',
  },
  prefixText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0b2012',
  },
  phoneTextInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#0b2012',
    paddingHorizontal: 10,
  },
  digitCounter: {
    paddingRight: 10,
    fontSize: 11,
    color: '#6f7a6e',
    fontWeight: '600',
  },
  helperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  helperText: {
    fontSize: 11,
    color: '#3f493f',
  },
  securityChecklist: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 3,
  },
  securityTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 2,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkItemText: {
    fontSize: 11,
    color: '#64748b',
  },
  checkItemTextActive: {
    color: '#15803d',
    fontWeight: '600',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 8,
  },
  termsText: {
    fontSize: 12,
    color: '#3f493f',
    flex: 1,
    lineHeight: 16,
  },
  termsLink: {
    color: '#15803d',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffdad6',
    padding: 10,
    borderRadius: 8,
    gap: 6,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 12,
    color: '#ba1a1a',
    fontWeight: '600',
    flex: 1,
  },
  primaryBtn: {
    backgroundColor: '#15803d',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#15803d',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  primaryBtnDisabled: {
    backgroundColor: '#9ca3af',
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#becabc',
  },
  dividerLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6f7a6e',
    paddingHorizontal: 8,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#becabc',
    backgroundColor: '#ffffff',
    gap: 8,
  },
  googleIcon: {
    width: 18,
    height: 18,
  },
  googleBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0b2012',
  },
  loginPromptRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    marginVertical: 10,
  },
  loginPromptText: {
    fontSize: 13,
    color: '#3f493f',
  },
  loginPromptLink: {
    fontSize: 13,
    fontWeight: '800',
    color: '#00652c',
    textDecorationLine: 'underline',
  },
  supportBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcf4de',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#becabc',
    gap: 10,
    marginTop: 6,
  },
  supportIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#6bff8f',
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportInfo: {
    flex: 1,
  },
  supportTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0b2012',
  },
  supportSub: {
    fontSize: 11,
    color: '#3f493f',
    marginTop: 2,
  },
  supportPhone: {
    fontWeight: '800',
    color: '#00652c',
  },
});
