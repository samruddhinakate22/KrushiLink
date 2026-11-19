import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { apiService } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';
import { RazorpayCheckoutModal, RazorpaySuccessData } from '@/components/RazorpayCheckoutModal';

interface PaymentScreenViewProps {
  bookingData: any;
  onBack: () => void;
  onPaymentSuccess: (confirmedOrder: any) => void;
}

export const PaymentScreenView: React.FC<PaymentScreenViewProps> = ({
  bookingData,
  onBack,
  onPaymentSuccess,
}) => {
  const { user, refreshOrders } = useAuth();
  const [selectedMethod, setSelectedMethod] = useState<string>('upi');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [showRazorpayModal, setShowRazorpayModal] = useState<boolean>(false);

  const paymentOptions = [
    {
      id: 'razorpay',
      title: 'Razorpay Gateway (UPI, Cards, NetBanking)',
      desc: 'Official 100% Escrow Protected • Key: rzp_test_U1yHpKgH9fX4ln',
      icon: 'shield-checkmark',
      recommended: true,
    },
    {
      id: 'upi',
      title: 'Direct UPI / Google Pay / PhonePe',
      desc: 'Instant 0% transaction fee via BHIM UPI',
      icon: 'phone-portrait-outline',
    },
    {
      id: 'kcc',
      title: 'Kisan Credit Card (KCC) / Debit Card',
      desc: 'Govt. Subsidized Agriculture Credit Card',
      icon: 'card-outline',
    },
    {
      id: 'netbanking',
      title: 'Agricultural NetBanking',
      desc: 'SBI, Bank of Maharashtra, HDFC, ICICI',
      icon: 'business-outline',
    },
    {
      id: 'escrow_direct',
      title: 'Direct Bank NEFT / RTGS Escrow',
      desc: 'Direct transfer to Kisan Nursery Escrow Account',
      icon: 'shield-checkmark-outline',
    },
  ];

  const handleRazorpaySuccess = async (rzpData: RazorpaySuccessData) => {
    setShowRazorpayModal(false);
    setIsProcessing(true);
    setErrorMessage('');
    try {
      const nowFormatted = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

      const orderPayload = {
        user_id: user?.id || 1,
        nursery_id: bookingData.crop?.nursery_id || 1,
        crop_name: bookingData.crop?.name,
        variety: bookingData.crop?.variety,
        quantity: bookingData.quantity,
        price_per_unit: bookingData.unitPrice,
        total_amount: bookingData.totalAmount,
        delivery_address: bookingData.deliveryAddress,
        delivery_district: bookingData.deliveryDistrict || 'Nashik',
        contact_phone: bookingData.contactPhone,
        payment_method: `Razorpay (${rzpData.method})`,
        payment_id: rzpData.payment_id,
        razorpay_order_id: rzpData.order_id,
        placed_at: nowFormatted,
        delivered_at: 'Pending Delivery',
        status: 'Confirmed',
      };

      const result = await apiService.createOrder(orderPayload);
      if (result) {
        await refreshOrders();
        onPaymentSuccess(result.order || result);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Order registration failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayNow = async () => {
    // Open Razorpay Checkout Modal
    setShowRazorpayModal(true);
  };

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title="Escrow Payment" subtitle="100% Protected Advance Lock" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Payable Amount Top Banner */}
        <View style={styles.amountBanner}>
          <Text style={styles.amountBannerLabel}>Advance 20% Escrow Amount</Text>
          <Text style={styles.amountBannerVal}>₹{bookingData.advanceEscrow20?.toLocaleString()}</Text>
          <Text style={styles.amountBannerSub}>
            Balance ₹{bookingData.balanceOnDelivery?.toLocaleString()} payable upon live root verification on delivery
          </Text>
        </View>

        {/* Order Brief */}
        <View style={styles.briefCard}>
          <View style={styles.briefRow}>
            <Text style={styles.briefLabel}>Seedling Cultivar:</Text>
            <Text style={styles.briefVal}>
              {bookingData.crop?.name} ({bookingData.crop?.variety})
            </Text>
          </View>
          <View style={styles.briefRow}>
            <Text style={styles.briefLabel}>Quantity:</Text>
            <Text style={styles.briefVal}>{bookingData.quantity} Saplings</Text>
          </View>
          <View style={styles.briefRow}>
            <Text style={styles.briefLabel}>Delivery Hub:</Text>
            <Text style={styles.briefVal}>{bookingData.deliveryDistrict}</Text>
          </View>
        </View>

        {/* Payment Methods */}
        <Text style={styles.sectionTitle}>Select Payment Method</Text>

        <View style={styles.methodsList}>
          {paymentOptions.map((opt) => (
            <TouchableOpacity
              key={opt.id}
              style={[
                styles.methodItem,
                selectedMethod === opt.id && styles.methodItemActive,
              ]}
              onPress={() => setSelectedMethod(opt.id)}
              activeOpacity={0.8}
            >
              <View style={styles.methodLeft}>
                <View
                  style={[
                    styles.methodIconWrap,
                    selectedMethod === opt.id && styles.methodIconActive,
                  ]}
                >
                  <Ionicons
                    name={opt.icon as any}
                    size={20}
                    color={selectedMethod === opt.id ? '#107c41' : '#64748b'}
                  />
                </View>
                <View style={styles.methodInfo}>
                  <View style={styles.methodTitleRow}>
                    <Text style={styles.methodTitle}>{opt.title}</Text>
                    {opt.recommended && (
                      <View style={styles.recBadge}>
                        <Text style={styles.recBadgeText}>Instant</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.methodDesc}>{opt.desc}</Text>
                </View>
              </View>

              <Ionicons
                name={selectedMethod === opt.id ? 'radio-button-on' : 'radio-button-off'}
                size={20}
                color={selectedMethod === opt.id ? '#107c41' : '#cbd5e1'}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Govt Escrow Guarantee Card */}
        <View style={styles.guaranteeBox}>
          <Ionicons name="shield-checkmark" size={24} color="#15803d" />
          <View style={{ flex: 1 }}>
            <Text style={styles.guaranteeTitle}>ICAR Escrow Security Guarantee</Text>
            <Text style={styles.guaranteeDesc}>
              Your advance payment is held safely in Kisan Nursery Escrow and is not released to the nursery until you verify sapling root health and genuine cultivar authenticity at your farm.
            </Text>
          </View>
        </View>

        {/* Error Message */}
        {errorMessage ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color="#dc2626" />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Pay Button */}
        <TouchableOpacity
          style={[styles.payBtn, isProcessing && styles.btnDisabled]}
          onPress={handlePayNow}
          disabled={isProcessing}
          activeOpacity={0.85}
        >
          {isProcessing ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <>
              <Text style={styles.payBtnText}>
                Pay ₹{bookingData.advanceEscrow20?.toLocaleString()} with Razorpay
              </Text>
              <Ionicons name="lock-closed" size={16} color="#ffffff" />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Official Razorpay Payment Sheet */}
      <RazorpayCheckoutModal
        visible={showRazorpayModal}
        amount={bookingData.advanceEscrow20 || 360}
        orderTitle={bookingData.crop?.name || 'Certified Seedlings'}
        orderSubtitle="20% Advance Escrow Payment"
        prefill={{
          name: user?.name || undefined,
          phone: bookingData.contactPhone,
          email: user?.email || undefined,
        }}
        onSuccess={handleRazorpaySuccess}
        onClose={() => setShowRazorpayModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  amountBanner: {
    backgroundColor: '#064e3b',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  amountBannerLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#a7f3d0',
  },
  amountBannerVal: {
    fontSize: 32,
    fontWeight: '900',
    color: '#ffffff',
    marginVertical: 4,
  },
  amountBannerSub: {
    fontSize: 11,
    color: '#d1fae5',
    textAlign: 'center',
    lineHeight: 16,
  },
  briefCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 6,
  },
  briefRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  briefLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  briefVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 6,
  },
  methodsList: {
    gap: 10,
  },
  methodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
  methodItemActive: {
    borderColor: '#107c41',
    backgroundColor: '#f0fdf4',
  },
  methodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  methodIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodIconActive: {
    backgroundColor: '#dcfce7',
  },
  methodInfo: {
    flex: 1,
  },
  methodTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  methodTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  recBadge: {
    backgroundColor: '#107c41',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  recBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#ffffff',
  },
  methodDesc: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  guaranteeBox: {
    flexDirection: 'row',
    backgroundColor: '#ecfdf5',
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  guaranteeTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#065f46',
  },
  guaranteeDesc: {
    fontSize: 11,
    color: '#334155',
    lineHeight: 16,
    marginTop: 2,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    padding: 10,
    borderRadius: 10,
    gap: 6,
  },
  errorText: {
    fontSize: 12,
    color: '#dc2626',
    fontWeight: '600',
  },
  payBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    shadowColor: '#107c41',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  btnDisabled: {
    backgroundColor: '#94a3b8',
  },
  payBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
});
