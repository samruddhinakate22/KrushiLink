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
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GoogleAuthModal } from '@/components/GoogleAuthModal';
import { OtpModalView } from '@/components/OtpModalView';
import { useAuth } from '@/context/AuthContext';
import { LanguageKey } from '@/constants/translations';
import { UserProfile, apiService } from '@/services/apiService';

interface LoginScreenViewProps {
  onBack?: () => void;
  onGoToSignUp: () => void;
  onGoToForgotPassword?: () => void;
  onSuccessLogin: (role?: string) => void;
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

export const LoginScreenView: React.FC<LoginScreenViewProps> = ({
  onBack,
  onGoToSignUp,
  onGoToForgotPassword,
  onSuccessLogin,
}) => {
  const { loginPassword, language, setLanguage, user } = useAuth();

  // Form State - STRICTLY NO DEFAULT VALUES, starts empty
  const [fullName, setFullName] = useState<string>('');
  const [identifier, setIdentifier] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(false);

  // Status & modal states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [googleModalVisible, setGoogleModalVisible] = useState<boolean>(false);

  // Mandatory OTP Verification State: Without OTP verification, user cannot log in
  const [otpModalVisible, setOtpModalVisible] = useState<boolean>(false);
  const [otpIdentifier, setOtpIdentifier] = useState<string>('');
  const [otpType, setOtpType] = useState<'phone' | 'email'>('email');

  // Authenticated Role Resolution Modal (matches database role detection)
  const [roleModalVisible, setRoleModalVisible] = useState<boolean>(false);
  const [authenticatedUser, setAuthenticatedUser] = useState<UserProfile | null>(null);

  // Helper validation for personal email
  const validateEmailFormat = (email: string): { valid: boolean; error: string } => {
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

  // Helper validation for phone number: strictly 10 digits starting with 6,7,8,9
  const validatePhoneFormat = (phone: string): { valid: boolean; error: string } => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 10) {
      return { valid: false, error: 'Mobile number must be strictly 10 digits.' };
    }
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return { valid: false, error: 'Mobile number must start with 6, 7, 8, or 9.' };
    }
    return { valid: true, error: '' };
  };

  const handleIdentifierChange = (text: string) => {
    setErrorMessage('');
    setIdentifier(text);
  };

  const handlePasswordChange = (text: string) => {
    setErrorMessage('');
    setPassword(text);
  };

  const handleLoginSubmit = async () => {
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

    // Check if input is email or phone
    if (cleanInput.includes('@')) {
      const emailCheck = validateEmailFormat(cleanInput);
      if (!emailCheck.valid) {
        setErrorMessage(emailCheck.error);
        return;
      }
      finalIdentifier = cleanInput.toLowerCase();
    } else {
      // Must be phone number: strictly 10 digits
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
      if (res.success) {
        if (res.requires_otp) {
          // Without OTP verification the user cannot log into the account
          const targetId = res.identifier || finalIdentifier;
          setOtpIdentifier(targetId);
          setOtpType(targetId.includes('@') ? 'email' : 'phone');
          if (res.user) {
            setAuthenticatedUser(res.user);
          }
          setOtpModalVisible(true);
        } else if (res.user) {
          // Direct navigation for all verified roles
          setAuthenticatedUser(res.user);
          if (res.user.role === 'admin') {
            onSuccessLogin('admin');
            return;
          } else if (res.user.role === 'nursery' || res.user.role === 'nursery_owner') {
            onSuccessLogin('nursery_dashboard');
            return;
          } else if (res.user.role === 'seller') {
            onSuccessLogin('seller');
            return;
          } else {
            onSuccessLogin('farmer');
            return;
          }
        }
      } else {
        setErrorMessage(res.message || 'Login failed. Please check credentials.');
      }
    } catch (err: any) {
      const msg = err?.message || '';
      if (msg.includes('Failed to fetch') || msg.includes('Network request failed') || msg.includes('Aborted')) {
        setErrorMessage(
          `Cannot reach KrushiLink backend (${apiService.baseUrl}). Please ensure backend is running and your device is on the same network.`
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

  const handleProceedAfterRoleMatch = () => {
    setRoleModalVisible(false);
    const activeUser = authenticatedUser || user;
    if (activeUser?.role === 'nursery' || activeUser?.role === 'nursery_owner') {
      onSuccessLogin('nursery_dashboard');
    } else if (activeUser?.role) {
      onSuccessLogin(activeUser.role);
    } else {
      onSuccessLogin();
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Header Bar */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={onBack || onGoToSignUp}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>

        {/* Language Switcher Pill (Matching Image 1: English | मराठी | हिन्दी) */}
        <View style={styles.langPill}>
          <TouchableOpacity
            style={[styles.langOption, language === 'en' && styles.langOptionActive]}
            onPress={() => setLanguage('en')}
          >
            <Text style={[styles.langText, language === 'en' && styles.langTextActive]}>
              English
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.langOption, language === 'mr' && styles.langOptionActive]}
            onPress={() => setLanguage('mr')}
          >
            <Text style={[styles.langText, language === 'mr' && styles.langTextActive]}>
              मराठी
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.langOption, language === 'hi' && styles.langOptionActive]}
            onPress={() => setLanguage('hi')}
          >
            <Text style={[styles.langText, language === 'hi' && styles.langTextActive]}>
              हिन्दी
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Brand Cluster (Matching Image 1: Green rounded icon with leaf) */}
        <View style={styles.brandCluster}>
          <View style={styles.logoBadge}>
            <Ionicons name="leaf" size={28} color="#ffffff" />
          </View>
          <Text style={styles.brandTitle}>KrushiLink</Text>
          <Text style={styles.brandSubtitle}>कृषी लिंक • Rural Agri Platform</Text>
        </View>

        {/* Welcome Headline */}
        <View style={styles.headlineSection}>
          <Text style={styles.headlineTitle}>Welcome Back / स्वागत आहे</Text>
          <Text style={styles.headlineSubtitle}>
            Login to access verified agricultural inputs, live Mandi rates, and shop orders.
          </Text>
        </View>

        {/* Error Alert Box */}
        {errorMessage ? (
          <View style={styles.errorAlertCard}>
            <Ionicons name="alert-circle" size={18} color="#dc2626" style={{ marginRight: 8, marginTop: 1 }} />
            <Text style={styles.errorAlertText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Main Auth Form Card */}
        <View style={styles.formCard}>
          {/* Field: Farmer Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Farmer Name / शेतकऱ्याचे नाव
            </Text>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="person-outline"
                size={20}
                color="#64748b"
                style={{ marginLeft: 12, marginRight: 8 }}
              />
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Rahul Patil / राहुल पाटील"
                placeholderTextColor="#94a3b8"
                autoCapitalize="words"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>
            <View style={styles.helperRow}>
              <Ionicons name="sparkles-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.helperText}>
                Your name will appear on the farmer dashboard & invoices
              </Text>
            </View>
          </View>

          {/* Field 1: Mobile Number or Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Mobile Number or Email / मोबाईल किंवा ईमेल
            </Text>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="card-outline"
                size={20}
                color="#64748b"
                style={{ marginLeft: 12, marginRight: 8 }}
              />
              <TextInput
                style={styles.textInput}
                placeholder="e.g. 98765 43210 or ramesh@farmer.in"
                placeholderTextColor="#94a3b8"
                autoCapitalize="none"
                autoCorrect={false}
                value={identifier}
                onChangeText={handleIdentifierChange}
              />
            </View>
            <View style={styles.helperRow}>
              <Ionicons name="information-circle-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.helperText}>
                Valid 10-digit mobile number or personal email required
              </Text>
            </View>
          </View>

          {/* Field 2: Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Password / पासवर्ड</Text>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color="#64748b"
                style={{ marginLeft: 12, marginRight: 8 }}
              />
              <TextInput
                style={styles.textInput}
                placeholder="••••••••••"
                placeholderTextColor="#94a3b8"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={handlePasswordChange}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
                accessibilityLabel="Toggle password visibility"
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#059669"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Action Row: Remember Me & Forgot Password */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setRememberMe(!rememberMe)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkboxBox, rememberMe && styles.checkboxBoxActive]}>
                {rememberMe ? <Ionicons name="checkmark" size={14} color="#ffffff" /> : null}
              </View>
              <Text style={styles.checkboxLabel}>
                Remember Me / मला लक्षात ठेवा
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                if (onGoToForgotPassword) {
                  onGoToForgotPassword();
                } else {
                  Alert.alert('Reset Password', 'Redirecting to secure password reset.');
                }
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.forgotPasswordLink}>
                Forgot Password? / पासवर्ड विसरलात?
              </Text>
            </TouchableOpacity>
          </View>

          {/* Primary Submit Button */}
          <TouchableOpacity
            style={[styles.primaryBtn, isSubmitting && styles.btnDisabled]}
            onPress={handleLoginSubmit}
            disabled={isSubmitting}
            activeOpacity={0.85}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <>
                <Text style={styles.primaryBtnText}>Login / लॉगिन करा</Text>
                <Ionicons name="arrow-forward" size={20} color="#ffffff" style={{ marginLeft: 8 }} />
              </>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>
              Or continue with / किंवा यासह सुरू ठेवा
            </Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google Auth Button */}
          <TouchableOpacity
            style={styles.socialBtn}
            onPress={() => setGoogleModalVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="logo-google" size={18} color="#ea4335" style={{ marginRight: 8 }} />
            <Text style={styles.socialBtnText}>
              Continue with Google / गुगलसह सुरू ठेवा
            </Text>
          </TouchableOpacity>
        </View>

        {/* "New to KrushiLink?" Section (Matching Image 1) */}
        <View style={styles.signupBox}>
          <Text style={styles.signupBoxTitle}>New to KrushiLink?</Text>
          <TouchableOpacity
            style={styles.signupLinkBtn}
            onPress={onGoToSignUp}
            activeOpacity={0.7}
          >
            <Text style={styles.signupLinkText}>
              Create an Account / नवीन खाते तयार करा
            </Text>
            <Ionicons name="open-outline" size={16} color="#059669" style={{ marginLeft: 6 }} />
          </TouchableOpacity>
          <Text style={styles.signupNote}>
            (Role Selection: Farmer or Input Dealer • Admin by invitation only)
          </Text>
        </View>

        {/* Auth Routing Resolution Card (Matching Image 1) */}
        <View style={styles.routingCard}>
          <View style={styles.routingHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="git-network-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.routingTitle}>Auth Routing Resolution</Text>
            </View>
            <View style={styles.routingSimBadge}>
              <Text style={styles.routingSimBadgeText}>Live DB Engine</Text>
            </View>
          </View>

          <View style={styles.routingGrid}>
            {/* Box 1: Farmer */}
            <View style={styles.routingGridItem}>
              <View style={styles.roleTitleRow}>
                <View style={[styles.statusDot, { backgroundColor: '#10b981' }]} />
                <Text style={styles.roleItemTitle}>Farmer / शेतकरी</Text>
              </View>
              <Text style={styles.roleItemDesc}>
                → Direct to Farmer Marketplace & Mandi
              </Text>
            </View>

            {/* Box 2: Approved Seller */}
            <View style={styles.routingGridItem}>
              <View style={styles.roleTitleRow}>
                <View style={[styles.statusDot, { backgroundColor: '#f59e0b' }]} />
                <Text style={styles.roleItemTitle}>Approved Seller</Text>
              </View>
              <Text style={styles.roleItemDesc}>
                → Input Dealer Orders & Stock Hub
              </Text>
            </View>

            {/* Box 3: Pending Seller */}
            <View style={styles.routingGridItem}>
              <View style={styles.roleTitleRow}>
                <View style={[styles.statusDot, { backgroundColor: '#ef4444' }]} />
                <Text style={styles.roleItemTitle}>Pending Seller</Text>
              </View>
              <Text style={styles.roleItemDesc}>
                → Verification Pending Status Screen
              </Text>
            </View>

            {/* Box 4: Authorized Admin */}
            <View style={styles.routingGridItem}>
              <View style={styles.roleTitleRow}>
                <View style={[styles.statusDot, { backgroundColor: '#6366f1' }]} />
                <Text style={styles.roleItemTitle}>Authorized Admin</Text>
              </View>
              <Text style={styles.roleItemDesc}>
                → Admin Governance Console
              </Text>
            </View>
          </View>
        </View>

        {/* Footer Security Badge (Matching Image 1) */}
        <View style={styles.secureBadgePill}>
          <Ionicons name="shield-checkmark" size={16} color="#059669" style={{ marginRight: 6 }} />
          <Text style={styles.secureBadgeText}>
            Kisan Verified Secure Login • 256-bit Encrypted
          </Text>
        </View>
        <Text style={styles.copyrightText}>
          KrushiLink Agritech Digital Infrastructure © 2025
        </Text>
      </ScrollView>

      {/* Authenticated Role Resolution Modal */}
      <Modal
        visible={roleModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setRoleModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.roleModalCard}>
            <View style={styles.modalCheckCircle}>
              <Ionicons name="checkmark-circle" size={48} color="#059669" />
            </View>

            <Text style={styles.modalRoleTitle}>Login Successful!</Text>
            <Text style={styles.modalRoleTitleMr}>लॉगिन यशस्वी झाले आहे</Text>

            <View style={styles.roleResolutionCard}>
              <Text style={styles.resLabel}>Matched Database Account:</Text>
              <Text style={styles.resName}>{authenticatedUser?.name || user?.name || 'Verified User'}</Text>
              
              <View style={styles.roleResolvedPill}>
                <Ionicons
                  name={
                    (authenticatedUser?.role || user?.role) === 'seller'
                      ? 'storefront'
                      : (authenticatedUser?.role || user?.role) === 'nursery' || (authenticatedUser?.role || user?.role) === 'nursery_owner'
                      ? 'leaf'
                      : 'leaf'
                  }
                  size={16}
                  color="#ffffff"
                  style={{ marginRight: 6 }}
                />
                <Text style={styles.roleResolvedPillText}>
                  {(authenticatedUser?.role || user?.role) === 'seller'
                    ? 'Identified Role: SELLER / विक्रेता'
                    : (authenticatedUser?.role || user?.role) === 'nursery' || (authenticatedUser?.role || user?.role) === 'nursery_owner'
                    ? 'Identified Role: NURSERY OWNER / रोपवाटिका चालक'
                    : 'Identified Role: FARMER / शेतकरी'}
                </Text>
              </View>

              <Text style={styles.resDetail}>
                Phone: {authenticatedUser?.phone || user?.phone || 'N/A'} | Email: {authenticatedUser?.email || user?.email || 'N/A'}
              </Text>
            </View>

            <View style={styles.dashboardNoticeCard}>
              <Ionicons name="information-circle" size={18} color="#0284c7" style={{ marginRight: 8 }} />
              <Text style={styles.dashboardNoticeText}>
                Role matched from SQLite database. Ready for respective dashboard integration as per your next instructions.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.modalProceedBtn}
              onPress={handleProceedAfterRoleMatch}
              activeOpacity={0.85}
            >
              <Text style={styles.modalProceedBtnText}>Continue to App / पुढे सुरू ठेवा</Text>
              <Ionicons name="arrow-forward" size={18} color="#ffffff" style={{ marginLeft: 6 }} />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Google Login Simulation Modal with Mandatory OTP Verification */}
      <GoogleAuthModal
        visible={googleModalVisible}
        onClose={() => setGoogleModalVisible(false)}
        onSuccess={(role) => onSuccessLogin(role || 'farmer')}
        onRequiresOtp={(email, role, userRecord) => {
          setOtpIdentifier(email);
          setOtpType('email');
          if (userRecord) {
            setAuthenticatedUser(userRecord);
          }
          setOtpModalVisible(true);
        }}
      />

      {/* Mandatory OTP Verification Modal (Without this verification, user cannot log in) */}
      <OtpModalView
        visible={otpModalVisible}
        identifier={otpIdentifier}
        type={otpType}
        farmerName={fullName || authenticatedUser?.name || user?.name || ''}
        onSuccess={() => {
          setOtpModalVisible(false);
          const targetRole = authenticatedUser?.role || user?.role || 'farmer';
          if (targetRole === 'admin') {
            onSuccessLogin('admin');
          } else if (targetRole === 'seller') {
            onSuccessLogin('seller');
          } else if (targetRole === 'nursery' || targetRole === 'nursery_owner') {
            onSuccessLogin('nursery_dashboard');
          } else {
            onSuccessLogin('farmer');
          }
        }}
        onClose={() => {
          setOtpModalVisible(false);
        }}
      />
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
    paddingBottom: 10,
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
  langPill: {
    flexDirection: 'row',
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    borderRadius: 20,
    padding: 3,
  },
  langOption: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  langOptionActive: {
    backgroundColor: '#059669',
  },
  langText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#065f46',
  },
  langTextActive: {
    color: '#ffffff',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  brandCluster: {
    alignItems: 'center',
    marginVertical: 12,
  },
  logoBadge: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#064e3b',
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#047857',
    marginTop: 2,
  },
  headlineSection: {
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  headlineTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 4,
  },
  headlineSubtitle: {
    fontSize: 12.5,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 18,
  },
  errorAlertCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  errorAlertText: {
    fontSize: 12.5,
    color: '#dc2626',
    flex: 1,
    lineHeight: 17,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  inputWrapper: {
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
  helperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  helperText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkboxBox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#94a3b8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    backgroundColor: '#ffffff',
  },
  checkboxBoxActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  checkboxLabel: {
    fontSize: 11.5,
    color: '#334155',
    fontWeight: '600',
  },
  forgotPasswordLink: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#059669',
  },
  primaryBtn: {
    backgroundColor: '#059669',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  btnDisabled: {
    opacity: 0.65,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e2e8f0',
  },
  dividerText: {
    fontSize: 11.5,
    color: '#94a3b8',
    marginHorizontal: 8,
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 12,
    borderRadius: 12,
  },
  socialBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#334155',
  },
  signupBox: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  signupBoxTitle: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
  signupLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  signupLinkText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#059669',
  },
  signupNote: {
    fontSize: 10.5,
    color: '#475569',
    textAlign: 'center',
  },
  routingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    marginBottom: 16,
  },
  routingHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  routingTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  routingSimBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  routingSimBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#065f46',
  },
  routingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  routingGridItem: {
    width: '48.5%',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    padding: 10,
    marginBottom: 8,
  },
  roleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  roleItemTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#1e293b',
  },
  roleItemDesc: {
    fontSize: 10,
    color: '#64748b',
    lineHeight: 14,
  },
  secureBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ecfdf5',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignSelf: 'center',
    marginBottom: 6,
  },
  secureBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065f46',
  },
  copyrightText: {
    fontSize: 10.5,
    color: '#94a3b8',
    textAlign: 'center',
  },
  // Modal styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  roleModalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 22,
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
  },
  modalCheckCircle: {
    marginBottom: 10,
  },
  modalRoleTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
  },
  modalRoleTitleMr: {
    fontSize: 14,
    fontWeight: '700',
    color: '#059669',
    textAlign: 'center',
    marginBottom: 14,
  },
  roleResolutionCard: {
    width: '100%',
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    alignItems: 'center',
    marginBottom: 14,
  },
  resLabel: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 2,
  },
  resName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 8,
  },
  roleResolvedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 8,
  },
  roleResolvedPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  resDetail: {
    fontSize: 11,
    color: '#64748b',
    textAlign: 'center',
  },
  dashboardNoticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#bae6fd',
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
  },
  dashboardNoticeText: {
    fontSize: 11,
    color: '#0369a1',
    lineHeight: 15,
    flex: 1,
  },
  modalProceedBtn: {
    backgroundColor: '#059669',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    width: '100%',
  },
  modalProceedBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
});
