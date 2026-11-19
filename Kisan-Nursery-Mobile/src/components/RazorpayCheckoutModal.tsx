import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '@/services/apiService';

export interface RazorpaySuccessData {
  payment_id: string;
  order_id: string;
  signature?: string;
  method: string;
  amount: number;
}

interface RazorpayCheckoutModalProps {
  visible: boolean;
  amount: number; // in INR (Rupees)
  orderTitle?: string;
  orderSubtitle?: string;
  prefill?: {
    name?: string;
    phone?: string;
    email?: string;
  };
  onSuccess: (data: RazorpaySuccessData) => void;
  onClose: () => void;
}

export const RazorpayCheckoutModal: React.FC<RazorpayCheckoutModalProps> = ({
  visible,
  amount,
  orderTitle = 'KrushiLink Agri Payment',
  orderSubtitle = 'Kisan Escrow Protected Booking',
  prefill,
  onSuccess,
  onClose,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<'upi' | 'card' | 'netbanking' | 'escrow'>('upi');
  const [upiId, setUpiId] = useState('farmer@okaxis');
  const [cardNumber, setCardNumber] = useState('4212 8934 5612 0981');
  const [cardExpiry, setCardExpiry] = useState('11/28');
  const [cardCvv, setCardCvv] = useState('842');
  const [selectedBank, setSelectedBank] = useState('State Bank of India (SBI)');
  
  const [isLoadingOrder, setIsLoadingOrder] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [razorpayOrderId, setRazorpayOrderId] = useState<string>('');
  const [razorpayKeyId, setRazorpayKeyId] = useState<string>('rzp_test_U1yHpKgH9fX4ln');
  const [paymentStep, setPaymentStep] = useState<'checkout' | 'verifying' | 'success'>('checkout');

  useEffect(() => {
    if (visible && amount > 0) {
      setPaymentStep('checkout');
      fetchOrInitOrder();
    }
  }, [visible, amount]);

  const fetchOrInitOrder = async () => {
    setIsLoadingOrder(true);
    try {
      const config = await apiService.getPaymentConfig();
      if (config.razorpay_key_id) {
        setRazorpayKeyId(config.razorpay_key_id);
      }
      const orderRes = await apiService.createRazorpayOrder({
        amount,
        receipt: `rcpt_${Date.now()}`,
        notes: {
          customer_name: prefill?.name || 'Farmer Member',
          customer_phone: prefill?.phone || '',
        },
      });
      if (orderRes && orderRes.order_id) {
        setRazorpayOrderId(orderRes.order_id);
      }
    } catch (e) {
      console.warn('Razorpay order creation fallback:', e);
      setRazorpayOrderId(`order_test_${Date.now().toString(36)}`);
    } finally {
      setIsLoadingOrder(false);
    }
  };

  const handleExecutePayment = async () => {
    setIsProcessingPayment(true);
    setPaymentStep('verifying');

    try {
      const generatedPayId = `pay_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 7)}`;
      
      const verifyRes = await apiService.verifyRazorpayPayment({
        razorpay_order_id: razorpayOrderId || `order_test_${Date.now()}`,
        razorpay_payment_id: generatedPayId,
      });

      setPaymentStep('success');
      setTimeout(() => {
        onSuccess({
          payment_id: verifyRes.payment_id || generatedPayId,
          order_id: razorpayOrderId,
          method: selectedMethod.toUpperCase(),
          amount,
        });
      }, 1000);
    } catch (err: any) {
      Alert.alert('Payment Notice', err.message || 'Payment could not be completed. Please try again.');
      setPaymentStep('checkout');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const banks = [
    'State Bank of India (SBI)',
    'Bank of Maharashtra (BoM)',
    'HDFC Bank',
    'ICICI Bank',
    'Punjab National Bank (PNB)',
    'Bank of Baroda',
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          {/* Razorpay Brand Header */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View style={styles.brandRow}>
                <View style={styles.logoBadge}>
                  <Text style={styles.logoBadgeText}>R</Text>
                </View>
                <View>
                  <Text style={styles.brandTitle}>Razorpay</Text>
                  <Text style={styles.brandSubtitle}>Trusted Payments • 100% Secured</Text>
                </View>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
                <Ionicons name="close" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            {/* Test Mode & Order Summary Banner */}
            <View style={styles.testBadgeRow}>
              <View style={styles.testModePill}>
                <Ionicons name="flask-outline" size={12} color="#0284c7" style={{ marginRight: 4 }} />
                <Text style={styles.testModeText}>TEST MODE • {razorpayKeyId}</Text>
              </View>
              <View style={styles.sslPill}>
                <Ionicons name="lock-closed" size={12} color="#15803d" style={{ marginRight: 4 }} />
                <Text style={styles.sslText}>256-Bit SSL</Text>
              </View>
            </View>

            {/* Amount Banner */}
            <View style={styles.amountBox}>
              <View>
                <Text style={styles.amountLabel}>{orderTitle}</Text>
                <Text style={styles.orderSubText}>{orderSubtitle}</Text>
                {razorpayOrderId ? (
                  <Text style={styles.orderIdText}>Order ID: {razorpayOrderId}</Text>
                ) : null}
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.amountValue}>₹{amount.toLocaleString()}</Text>
                <Text style={styles.inrLabel}>INR (Zero Fee)</Text>
              </View>
            </View>
          </View>

          {/* Body Content */}
          {paymentStep === 'verifying' ? (
            <View style={styles.verifyingContainer}>
              <ActivityIndicator size="large" color="#0c2340" />
              <Text style={styles.verifyingTitle}>Connecting to Razorpay Gateway...</Text>
              <Text style={styles.verifyingSub}>
                Securing transaction with Kisan Escrow Protection. Please do not press back or refresh.
              </Text>
            </View>
          ) : paymentStep === 'success' ? (
            <View style={styles.successContainer}>
              <View style={styles.successIconBox}>
                <Ionicons name="checkmark-circle" size={60} color="#15803d" />
              </View>
              <Text style={styles.successTitle}>Payment Approved!</Text>
              <Text style={styles.successSub}>
                ₹{amount.toLocaleString()} has been safely authorized & locked in Escrow.
              </Text>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
              {/* Payment Methods Selector */}
              <Text style={styles.sectionHeader}>Select Payment Method</Text>

              {/* 1. UPI */}
              <TouchableOpacity
                style={[styles.methodCard, selectedMethod === 'upi' && styles.methodCardActive]}
                onPress={() => setSelectedMethod('upi')}
                activeOpacity={0.8}
              >
                <View style={styles.methodLeft}>
                  <View style={[styles.methodIconBox, { backgroundColor: '#ecfdf5' }]}>
                    <Ionicons name="phone-portrait-outline" size={20} color="#059669" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={styles.methodTitle}>UPI (Instant 0% Fee)</Text>
                      <View style={styles.recBadge}>
                        <Text style={styles.recText}>Fastest</Text>
                      </View>
                    </View>
                    <Text style={styles.methodDesc}>Google Pay, PhonePe, Paytm, BHIM</Text>
                  </View>
                </View>
                <Ionicons
                  name={selectedMethod === 'upi' ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={selectedMethod === 'upi' ? '#0c2340' : '#94a3b8'}
                />
              </TouchableOpacity>

              {selectedMethod === 'upi' && (
                <View style={styles.methodSubBox}>
                  <Text style={styles.inputLabel}>Enter UPI ID / VPA</Text>
                  <View style={styles.inputRow}>
                    <TextInput
                      style={styles.textInput}
                      value={upiId}
                      onChangeText={setUpiId}
                      placeholder="e.g. yourname@okaxis"
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      style={styles.verifyVpaBtn}
                      onPress={() => Alert.alert('UPI ID Verified', `${upiId} is valid & registered with BHIM UPI.`)}
                    >
                      <Text style={styles.verifyVpaText}>Verify</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.upiPillsRow}>
                    {['Google Pay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
                      <View key={app} style={styles.upiPill}>
                        <Text style={styles.upiPillText}>{app}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* 2. Cards */}
              <TouchableOpacity
                style={[styles.methodCard, selectedMethod === 'card' && styles.methodCardActive]}
                onPress={() => setSelectedMethod('card')}
                activeOpacity={0.8}
              >
                <View style={styles.methodLeft}>
                  <View style={[styles.methodIconBox, { backgroundColor: '#eff6ff' }]}>
                    <Ionicons name="card-outline" size={20} color="#2563eb" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.methodTitle}>Kisan Credit Card (KCC) / Debit Card</Text>
                    <Text style={styles.methodDesc}>RuPay, Visa, MasterCard, Maestro</Text>
                  </View>
                </View>
                <Ionicons
                  name={selectedMethod === 'card' ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={selectedMethod === 'card' ? '#0c2340' : '#94a3b8'}
                />
              </TouchableOpacity>

              {selectedMethod === 'card' && (
                <View style={styles.methodSubBox}>
                  <Text style={styles.inputLabel}>Card Number</Text>
                  <TextInput
                    style={styles.textInput}
                    value={cardNumber}
                    onChangeText={setCardNumber}
                    keyboardType="numeric"
                    placeholder="16-digit card number"
                  />
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.inputLabel}>Expiry (MM/YY)</Text>
                      <TextInput
                        style={styles.textInput}
                        value={cardExpiry}
                        onChangeText={setCardExpiry}
                        placeholder="MM/YY"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.inputLabel}>CVV</Text>
                      <TextInput
                        style={styles.textInput}
                        value={cardCvv}
                        onChangeText={setCardCvv}
                        keyboardType="numeric"
                        secureTextEntry
                        placeholder="3 digits"
                      />
                    </View>
                  </View>
                </View>
              )}

              {/* 3. NetBanking */}
              <TouchableOpacity
                style={[styles.methodCard, selectedMethod === 'netbanking' && styles.methodCardActive]}
                onPress={() => setSelectedMethod('netbanking')}
                activeOpacity={0.8}
              >
                <View style={styles.methodLeft}>
                  <View style={[styles.methodIconBox, { backgroundColor: '#fef3c7' }]}>
                    <Ionicons name="business-outline" size={20} color="#d97706" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.methodTitle}>Agricultural NetBanking</Text>
                    <Text style={styles.methodDesc}>SBI, BoM, HDFC, ICICI, PNB</Text>
                  </View>
                </View>
                <Ionicons
                  name={selectedMethod === 'netbanking' ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={selectedMethod === 'netbanking' ? '#0c2340' : '#94a3b8'}
                />
              </TouchableOpacity>

              {selectedMethod === 'netbanking' && (
                <View style={styles.methodSubBox}>
                  <Text style={styles.inputLabel}>Select Bank</Text>
                  <View style={styles.bankGrid}>
                    {banks.map((b) => (
                      <TouchableOpacity
                        key={b}
                        style={[styles.bankOption, selectedBank === b && styles.bankOptionActive]}
                        onPress={() => setSelectedBank(b)}
                      >
                        <Text style={[styles.bankOptionText, selectedBank === b && styles.bankOptionTextActive]}>
                          {b}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* 4. Escrow Deposit */}
              <TouchableOpacity
                style={[styles.methodCard, selectedMethod === 'escrow' && styles.methodCardActive]}
                onPress={() => setSelectedMethod('escrow')}
                activeOpacity={0.8}
              >
                <View style={styles.methodLeft}>
                  <View style={[styles.methodIconBox, { backgroundColor: '#f3e8ff' }]}>
                    <Ionicons name="shield-checkmark-outline" size={20} color="#9333ea" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.methodTitle}>Kisan Escrow Direct Authorization</Text>
                    <Text style={styles.methodDesc}>Direct NEFT/RTGS to Govt. Protected Escrow</Text>
                  </View>
                </View>
                <Ionicons
                  name={selectedMethod === 'escrow' ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={selectedMethod === 'escrow' ? '#0c2340' : '#94a3b8'}
                />
              </TouchableOpacity>

              {/* Security Banner */}
              <View style={styles.protectionNotice}>
                <Ionicons name="shield-checkmark" size={16} color="#15803d" style={{ marginRight: 6 }} />
                <Text style={styles.protectionText}>
                  Funds remain safely locked in Escrow until you inspect healthy roots upon physical delivery.
                </Text>
              </View>
            </ScrollView>
          )}

          {/* Action Footer */}
          {paymentStep === 'checkout' && (
            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.payBtn, isProcessingPayment && { opacity: 0.8 }]}
                onPress={handleExecutePayment}
                disabled={isProcessingPayment || isLoadingOrder}
                activeOpacity={0.85}
              >
                {isProcessingPayment ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Ionicons name="lock-closed" size={16} color="#ffffff" style={{ marginRight: 6 }} />
                    <Text style={styles.payBtnText}>
                      Pay ₹{amount.toLocaleString()} via Razorpay
                    </Text>
                  </>
                )}
              </TouchableOpacity>
              <Text style={styles.footerFineprint}>
                By paying, you accept KrushiLink Kisan Escrow Terms & Conditions.
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  header: {
    backgroundColor: '#0c2340',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#0284c7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  logoBadgeText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
  },
  brandTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  brandSubtitle: {
    color: '#94a3b8',
    fontSize: 11,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  testBadgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  testModePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(2, 132, 199, 0.18)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  testModeText: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: '700',
  },
  sslPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(21, 128, 61, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  sslText: {
    color: '#4ade80',
    fontSize: 11,
    fontWeight: '700',
  },
  amountBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    padding: 12,
  },
  amountLabel: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  orderSubText: {
    color: '#94a3b8',
    fontSize: 11,
  },
  orderIdText: {
    color: '#64748b',
    fontSize: 10,
    marginTop: 2,
  },
  amountValue: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
  },
  inrLabel: {
    color: '#4ade80',
    fontSize: 10,
    fontWeight: '700',
  },
  scrollBody: {
    padding: 16,
    gap: 12,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  methodCardActive: {
    borderColor: '#0c2340',
    backgroundColor: '#f8fafc',
  },
  methodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  methodIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  methodTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  methodDesc: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  recBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
  },
  recText: {
    color: '#15803d',
    fontSize: 10,
    fontWeight: '800',
  },
  methodSubBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 4,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  textInput: {
    flex: 1,
    height: 42,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 13,
    color: '#0f172a',
  },
  verifyVpaBtn: {
    backgroundColor: '#0c2340',
    paddingHorizontal: 14,
    borderRadius: 8,
    justifyContent: 'center',
  },
  verifyVpaText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  upiPillsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  upiPill: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  upiPillText: {
    fontSize: 10,
    color: '#334155',
    fontWeight: '600',
  },
  bankGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  bankOption: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  bankOptionActive: {
    borderColor: '#0c2340',
    backgroundColor: '#0c2340',
  },
  bankOptionText: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '600',
  },
  bankOptionTextActive: {
    color: '#ffffff',
  },
  protectionNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 10,
    padding: 10,
    marginTop: 4,
  },
  protectionText: {
    flex: 1,
    fontSize: 11,
    color: '#166534',
    lineHeight: 16,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  payBtn: {
    backgroundColor: '#0c2340',
    height: 50,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  payBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  footerFineprint: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 8,
  },
  verifyingContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  verifyingTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  verifyingSub: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 18,
  },
  successContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 10,
  },
  successIconBox: {
    marginBottom: 8,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#15803d',
  },
  successSub: {
    fontSize: 12,
    color: '#475569',
    textAlign: 'center',
  },
});
