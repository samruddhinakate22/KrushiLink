
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';

interface OtpModalViewProps {
  visible: boolean;
  identifier: string;
  type: 'phone' | 'email';
  farmerName?: string;
  onSuccess: () => void;
  onClose: () => void;
}

export const OtpModalView: React.FC<OtpModalViewProps> = ({
  visible,
  identifier,
  type,
  farmerName = '',
  onSuccess,
  onClose,
}) => {
  const { verifyOtp, sendOtp, t } = useAuth();

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(45);
  const [errorMessage, setErrorMessage] = useState('');

  // Reset the modal when a new verification session opens.
  useEffect(() => {
    if (visible) {
      setOtp('');
      setErrorMessage('');
      setResendTimer(45);
      setLoading(false);
    }
  }, [visible, identifier, type]);

  // Countdown timer for resending OTP.
  useEffect(() => {
    if (!visible || resendTimer <= 0) {
      return;
    }

    const timer = setTimeout(() => {
      setResendTimer((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearTimeout(timer);
  }, [visible, resendTimer]);

  // Verify the entered OTP.
  const handleVerify = async () => {
    const cleanedOtp = otp.trim();

    if (!/^\d{6}$/.test(cleanedOtp)) {
      setErrorMessage('Please enter the complete 6-digit OTP code.');
      return;
    }

    setErrorMessage('');
    setLoading(true);

    try {
      const result = await verifyOtp(
        identifier.trim(),
        cleanedOtp,
        farmerName
      );

      if (result.success) {
        setOtp('');
        onSuccess();
      } else {
        setErrorMessage(
          result.message || 'Invalid or expired OTP. Please try again.'
        );
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'OTP verification failed. Please try again.';

      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  // Request a new OTP.
  const handleResend = async () => {
    if (resendTimer > 0 || loading) {
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      await sendOtp(identifier.trim(), type);

      setOtp('');
      setResendTimer(45);

      Alert.alert(
        'OTP Dispatched',
        `A new OTP request has been sent to ${identifier}.`
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to resend OTP. Please try again.';

      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.topRow}>
            <View style={styles.badgeStripe}>
              <Ionicons
                name="shield-checkmark"
                size={14}
                color="#107c41"
              />
              <Text style={styles.badgeStripeText}>
                OTP Verification
              </Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              disabled={loading}
              accessibilityLabel="Close OTP verification"
            >
              <Ionicons name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Icon */}
          <View style={styles.iconCircle}>
            <Ionicons
              name={
                type === 'phone'
                  ? 'phone-portrait-outline'
                  : 'mail-outline'
              }
              size={32}
              color="#107c41"
            />
          </View>

          {/* Heading */}
          <Text style={styles.title}>
            {t.otpVerification || 'Verify Your OTP'}
          </Text>

          <Text style={styles.subtitle}>
            Enter the 6-digit verification code sent to{' '}
            <Text style={styles.targetIdentifier}>
              {identifier}
            </Text>
          </Text>

          {/* OTP Input */}
          <View style={styles.otpInputWrap}>
            <TextInput
              style={styles.otpInput}
              placeholder="• • • • • •"
              placeholderTextColor="#94a3b8"
              keyboardType="number-pad"
              maxLength={6}
              value={otp}
              onChangeText={(value) => {
                setOtp(value.replace(/\D/g, '').slice(0, 6));
                setErrorMessage('');
              }}
              editable={!loading}
              autoFocus={visible}
              accessibilityLabel="Enter six-digit OTP"
              returnKeyType="done"
              onSubmitEditing={handleVerify}
            />
          </View>

          {/* Error Message */}
          {errorMessage ? (
            <View style={styles.errorCard}>
              <Ionicons
                name="alert-circle"
                size={16}
                color="#dc2626"
              />
              <Text style={styles.errorText}>
                {errorMessage}
              </Text>
            </View>
          ) : null}

          {/* Verify Button */}
          <TouchableOpacity
            style={[
              styles.verifyBtn,
              (otp.length !== 6 || loading) && styles.btnDisabled,
            ]}
            onPress={handleVerify}
            disabled={otp.length !== 6 || loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <>
                <Text style={styles.verifyBtnText}>
                  {t.verifyAndContinue || 'Verify & Continue'}
                </Text>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color="#ffffff"
                />
              </>
            )}
          </TouchableOpacity>

          {/* Resend OTP */}
          <View style={styles.resendRow}>
            {resendTimer > 0 ? (
              <Text style={styles.timerText}>
                Resend code in {resendTimer}s
              </Text>
            ) : (
              <TouchableOpacity
                onPress={handleResend}
                disabled={loading}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.resendLinkText,
                    loading && styles.disabledText,
                  ]}
                >
                  Didn't receive the code? Resend OTP
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#ffffff',
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  topRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  badgeStripe: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  badgeStripeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  closeBtn: {
    padding: 4,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#ecfdf5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#a7f3d0',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: '#064e3b',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 12,
    color: '#475569',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 18,
  },
  targetIdentifier: {
    fontWeight: '800',
    color: '#0f172a',
  },
  otpInputWrap: {
    width: '100%',
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  otpInput: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 10,
    color: '#064e3b',
    textAlign: 'center',
    width: '100%',
    paddingVertical: 4,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
    marginBottom: 14,
    width: '100%',
  },
  errorText: {
    fontSize: 11,
    color: '#dc2626',
    fontWeight: '600',
    flex: 1,
  },
  verifyBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    width: '100%',
    gap: 8,
    shadowColor: '#107c41',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  btnDisabled: {
    backgroundColor: '#94a3b8',
    shadowOpacity: 0,
    elevation: 0,
  },
  verifyBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
  resendRow: {
    marginTop: 16,
    alignItems: 'center',
  },
  timerText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  resendLinkText: {
    fontSize: 13,
    color: '#107c41',
    fontWeight: '800',
  },
  disabledText: {
    opacity: 0.5,
  },
});
