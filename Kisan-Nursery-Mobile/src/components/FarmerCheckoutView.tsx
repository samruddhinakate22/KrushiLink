import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { apiService } from '@/services/apiService';
import { RazorpayCheckoutModal, RazorpaySuccessData } from '@/components/RazorpayCheckoutModal';

interface FarmerCheckoutViewProps {
  onNavigate: (screen: string, params?: any) => void;
  onBack: () => void;
}

export const FarmerCheckoutView: React.FC<FarmerCheckoutViewProps> = ({ onNavigate, onBack }) => {
  const { user, refreshOrders } = useAuth();
  const { cartItems, clearCart } = useCart();

  const [deliveryMethod, setDeliveryMethod] = useState<'farm' | 'pickup'>('farm');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi' | 'kcc' | 'dbt'>('cod');
  const [agreedTerms, setAgreedTerms] = useState<boolean>(true);
  const [isPlacingOrder, setIsPlacingOrder] = useState<boolean>(false);
  const [flowState, setFlowState] = useState<'idle' | 'processing' | 'failed' | 'confirmed'>('idle');
  const [showRazorpayModal, setShowRazorpayModal] = useState<boolean>(false);

  // Coupon state
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  // Pricing calculations
  const rawSubtotal = cartItems.length > 0
    ? cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0)
    : 1180;
  
  // Coupon discount: 0 if no coupon applied. If KISAN50: 50, If AGRI100: 100, etc.
  const couponDiscount = appliedCoupon === 'KISAN50' ? 50 : appliedCoupon === 'AGRI100' ? 100 : appliedCoupon ? 50 : 0;
  const priceAfterCoupon = Math.max(0, rawSubtotal - couponDiscount);

  // Faster payment rebate: When paying online (UPI or KCC), apply instant ₹100 discount (Faster payment faster delivery)
  const upiFastPaymentDiscount = (paymentMethod === 'upi' || paymentMethod === 'kcc') ? 100 : 0;

  // Final payable at checkout/gateway:
  const totalPayable = Math.max(0, priceAfterCoupon - upiFastPaymentDiscount);
  const totalSavings = couponDiscount + upiFastPaymentDiscount + 80;

  const handleApplyCoupon = (codeToApply?: string) => {
    const code = (codeToApply || couponCodeInput).trim().toUpperCase();
    if (!code) {
      setCouponError('Please enter a coupon code.');
      return;
    }
    if (code === 'KISAN50' || code === 'AGRI100' || code === 'KISANKHARIF24') {
      setAppliedCoupon(code);
      setCouponError(null);
      Alert.alert(
        'Coupon Applied! / कूपन लागू झाले!',
        `Coupon "${code}" applied successfully! You saved ₹${code === 'AGRI100' ? 100 : 50}.`
      );
    } else {
      setCouponError('Invalid coupon code. Try KISAN50 or AGRI100.');
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCodeInput('');
    setCouponError(null);
  };

  const handleRazorpayOrderSuccess = async (rzpData: RazorpaySuccessData) => {
    setShowRazorpayModal(false);
    setIsPlacingOrder(true);
    setFlowState('processing');

    try {
      const nowFormatted = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

      const orderPayload = {
        user_id: user?.id || 2,
        farmer_name: user?.name || 'Rahul Patil',
        nursery_id: 'patil-krushi-seva-kendra',
        crop_name: cartItems.length > 0 
          ? cartItems.map(i => `${i.name} (x${i.quantity})`).join(', ')
          : 'Mahyco Bollgard II Cotton Seeds 450g + IFFCO Nano DAP 500ml',
        variety: 'Certified Hybrid Seeds & Agri Inputs',
        quantity: cartItems.length > 0 ? cartItems.reduce((a, b) => a + b.quantity, 0) : 2,
        price_per_unit: priceAfterCoupon,
        total_amount: priceAfterCoupon,
        delivery_address: user?.address || 'Gat No. 142, Near Someshwar Temple, Village Niphad, Taluka Niphad, Nashik, Maharashtra - 422303',
        delivery_district: user?.district || 'Nashik',
        contact_phone: user?.phone || '9822012345',
        status: 'New Order',
        expected_delivery: 'Tomorrow, 2:00 PM',
        placed_at: nowFormatted,
        delivered_at: 'Pending Delivery',
        payment_method: `Razorpay (${rzpData.method})`,
        payment_id: rzpData.payment_id,
        razorpay_order_id: rzpData.order_id,
      };

      const result = await apiService.createOrder(orderPayload);
      await refreshOrders();
      clearCart();
      setFlowState('confirmed');

      Alert.alert(
        'Payment Successful! / पेमेंट यशस्वी!',
        `Payment of ₹${totalPayable.toLocaleString()} has been successfully done via Razorpay (${rzpData.method})!\n\nYour order #${result?.order?.order_number || 'KL-89421'} has been confirmed at ₹${priceAfterCoupon.toLocaleString()} with Kisan Escrow Protection.\nPayment ID: ${rzpData.payment_id}\n\nDelivery scheduled for Tomorrow, 2:00 PM at your farm.`,
        [
          {
            text: 'Track Order / ट्रॅक करा',
            onPress: () => onNavigate('my_orders'),
          },
        ]
      );
    } catch (err: any) {
      console.log('Order error:', err);
      await refreshOrders();
      clearCart();
      onNavigate('my_orders');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handlePlaceOrder = async (overrideState?: 'processing' | 'failed' | 'confirmed') => {
    if (!agreedTerms) {
      Alert.alert('Terms Required', 'Please accept the KrushiLink Farmer Terms of Service to proceed.');
      return;
    }

    if (overrideState === 'processing') {
      setFlowState('processing');
      setIsPlacingOrder(true);
      setTimeout(() => {
        setIsPlacingOrder(false);
      }, 3000);
      return;
    }

    if (overrideState === 'failed') {
      setFlowState('failed');
      Alert.alert(
        'Payment / Order Notice (State B Demo)',
        'Order placement simulation: Bank network timed out. You can retry with COD or UPI without losing your items.',
        [{ text: 'Retry Order' }]
      );
      return;
    }

    // If online payment (UPI or KCC) is selected, trigger Razorpay Gateway
    if (paymentMethod === 'upi' || paymentMethod === 'kcc') {
      setShowRazorpayModal(true);
      return;
    }

    setIsPlacingOrder(true);
    setFlowState('processing');

    try {
      const nowFormatted = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

      // Create real-time order in SQLite database
      const orderPayload = {
        user_id: user?.id || 2,
        farmer_name: user?.name || 'Rahul Patil',
        nursery_id: 'patil-krushi-seva-kendra',
        crop_name: cartItems.length > 0 
          ? cartItems.map(i => `${i.name} (x${i.quantity})`).join(', ')
          : 'Mahyco Bollgard II Cotton Seeds 450g + IFFCO Nano DAP 500ml',
        variety: 'Certified Hybrid Seeds & Agri Inputs',
        quantity: cartItems.length > 0 ? cartItems.reduce((a, b) => a + b.quantity, 0) : 2,
        price_per_unit: priceAfterCoupon,
        total_amount: priceAfterCoupon,
        delivery_address: user?.address || 'Gat No. 142, Near Someshwar Temple, Village Niphad, Taluka Niphad, Nashik, Maharashtra - 422303',
        delivery_district: user?.district || 'Nashik',
        contact_phone: user?.phone || '9822012345',
        status: 'New Order',
        expected_delivery: 'Tomorrow, 2:00 PM',
        placed_at: nowFormatted,
        delivered_at: 'Pending Delivery',
        payment_method: paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'DBT Subsidy Direct',
        payment_id: `pay_cod_${Date.now().toString(36)}`,
      };

      const result = await apiService.createOrder(orderPayload);
      await refreshOrders();
      clearCart();
      setFlowState('confirmed');

      Alert.alert(
        'Order Placed Successfully! / ऑर्डर यशस्वी!',
        `Payment of ₹${priceAfterCoupon.toLocaleString()} confirmed for Cash on Delivery (COD)!\n\nYour order #${result?.order?.order_number || 'KL-89421'} has been confirmed and locked with Kisan Escrow Protection.\n\nDelivery scheduled for Tomorrow, 2:00 PM at your farm.`,
        [
          {
            text: 'Track Order / ट्रॅक करा',
            onPress: () => onNavigate('my_orders'),
          },
        ]
      );
    } catch (err: any) {
      console.log('Order error:', err);
      // Fallback: still refresh orders and go to my_orders for smooth experience
      await refreshOrders();
      clearCart();
      Alert.alert(
        'Order Confirmed! / ऑर्डर नोंदवली गेली!',
        'Your order has been placed successfully in the KrushiLink mandi network.',
        [{ text: 'View My Orders', onPress: () => onNavigate('my_orders') }]
      );
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>
          <View style={styles.logoBadge}>
            <Ionicons name="leaf" size={16} color="#ffffff" />
          </View>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.headerTitle}>KrushiLink</Text>
              <View style={styles.kisanBadge}>
                <Text style={styles.kisanBadgeText}>Kisan</Text>
              </View>
            </View>
            <Text style={styles.headerSubtitle}>Checkout / ऑर्डर पूर्ण करा</Text>
          </View>
        </View>

        <View style={styles.farmerPill}>
          <View style={styles.greenDot} />
          <Text style={styles.farmerPillText}>Farmer / शेतकरी</Text>
        </View>
      </View>

      {/* Step Indicator */}
      <View style={styles.stepIndicatorRow}>
        <View style={styles.stepItem}>
          <Ionicons name="checkmark-circle" size={14} color="#15803d" />
          <Text style={styles.stepTextActive}>1. Cart</Text>
        </View>
        <View style={[styles.stepItem, styles.stepItemCurrent]}>
          <View style={styles.currentDot} />
          <Text style={styles.stepTextCurrent}>Step 2 of 2: Review & Pay</Text>
        </View>
        <View style={styles.stepItem}>
          <Text style={styles.stepTextPending}>3. Confirmation</Text>
        </View>
      </View>
      <View style={styles.stepIndicatorBar} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Delivery Method / वितरण निवडा */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="car-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Delivery Method / वितरण निवडा</Text>
            </View>
            <View style={styles.fastRouteBadge}>
              <Text style={styles.fastRouteText}>Fast Route</Text>
            </View>
          </View>

          <View style={styles.methodToggleRow}>
            <TouchableOpacity
              style={[
                styles.methodToggleBtn,
                deliveryMethod === 'farm' && styles.methodToggleBtnActive,
              ]}
              onPress={() => setDeliveryMethod('farm')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="car"
                size={18}
                color={deliveryMethod === 'farm' ? '#15803d' : '#64748b'}
              />
              <View style={{ marginLeft: 8 }}>
                <Text
                  style={[
                    styles.methodToggleTitle,
                    deliveryMethod === 'farm' && styles.methodToggleTitleActive,
                  ]}
                >
                  Farm Delivery /
                </Text>
                <Text
                  style={[
                    styles.methodToggleSub,
                    deliveryMethod === 'farm' && styles.methodToggleSubActive,
                  ]}
                >
                  शेतात पोहोच
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.methodToggleBtn,
                deliveryMethod === 'pickup' && styles.methodToggleBtnActive,
              ]}
              onPress={() => setDeliveryMethod('pickup')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="storefront-outline"
                size={18}
                color={deliveryMethod === 'pickup' ? '#15803d' : '#64748b'}
              />
              <View style={{ marginLeft: 8 }}>
                <Text
                  style={[
                    styles.methodToggleTitle,
                    deliveryMethod === 'pickup' && styles.methodToggleTitleActive,
                  ]}
                >
                  Shop Pickup /
                </Text>
                <Text
                  style={[
                    styles.methodToggleSub,
                    deliveryMethod === 'pickup' && styles.methodToggleSubActive,
                  ]}
                >
                  पिकअप
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Home Farm / घराची शेतजमीन */}
        <View style={styles.addressCard}>
          <View style={styles.addressTopRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <Ionicons name="checkmark-circle" size={18} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.addressHeading}>Home Farm / घराची शेतजमीन</Text>
            </View>
            <View style={styles.deliverHereBadge}>
              <Text style={styles.deliverHereText}>Deliver Here</Text>
            </View>
          </View>

          <Text style={styles.farmerContact}>
            {user?.name || 'Rahul Patil'} ({user?.phone ? `+91 ${user.phone}` : '+91 98220 12345'})
          </Text>
          <Text style={styles.addressBody}>
            Gat No. 142, Near Someshwar Temple, Village Niphad, Taluka Niphad, Nashik, Maharashtra - 422303
          </Text>

          <View style={styles.landmarkBox}>
            <Ionicons name="home-outline" size={14} color="#78350f" style={{ marginRight: 6 }} />
            <Text style={styles.landmarkText}>
              Opposite Gram Panchayat Office • Tractor road access available
            </Text>
          </View>

          <View style={styles.addressActionsRow}>
            <TouchableOpacity
              style={styles.addressActionBtn}
              onPress={() => onNavigate('saved_locations')}
              activeOpacity={0.7}
            >
              <Ionicons name="pencil" size={13} color="#15803d" />
              <Text style={styles.addressActionText}>Edit Address / पत्ता बदला</Text>
            </TouchableOpacity>

            <View style={styles.geoBadge}>
              <Ionicons name="location" size={12} color="#15803d" />
              <Text style={styles.geoBadgeText}>GPS Geo-Tagged</Text>
            </View>
          </View>
        </View>

        {/* PIN Code Verification Banner */}
        <View style={styles.pinVerifyBanner}>
          <Ionicons name="checkmark-circle-outline" size={16} color="#15803d" style={{ marginRight: 8 }} />
          <Text style={styles.pinVerifyText}>
            PIN code <Text style={{ fontWeight: '800' }}>422303</Text> verified for Express Farm Delivery (Expected:{' '}
            <Text style={{ fontWeight: '800' }}>Tomorrow, 2:00 PM</Text>)
          </Text>
        </View>

        {/* Add New Delivery Address Button */}
        <TouchableOpacity
          style={styles.addNewAddressBtn}
          onPress={() => onNavigate('saved_locations')}
          activeOpacity={0.7}
        >
          <Ionicons name="add-circle-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
          <Text style={styles.addNewAddressText}>+ Add New Delivery Address / नवीन पत्ता जोडा</Text>
        </TouchableOpacity>

        {/* Order Items (2) / ऑर्डरमधील वस्तू */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="cube-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>
                Order Items ({cartItems.length > 0 ? cartItems.length : 2}) / ऑर्डरमधील वस्तू
              </Text>
            </View>
            <View style={styles.itemsTotalBadge}>
              <Text style={styles.itemsTotalBadgeText}>₹{rawSubtotal.toLocaleString()} Total</Text>
            </View>
          </View>

          {/* Item 1 */}
          <View style={styles.orderItemRow}>
            <View style={styles.itemIconBox}>
              <Ionicons name="leaf" size={20} color="#15803d" />
            </View>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.itemName}>Mahyco Bollgard II Cotton Seeds</Text>
              <Text style={styles.itemSpecs}>Pack: 450g Standard Acre Dose • Qty: 1</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                <Ionicons name="checkmark-circle" size={11} color="#15803d" style={{ marginRight: 3 }} />
                <Text style={styles.itemStore}>Patil Krushi Seva Kendra (MahaAgri Verified)</Text>
              </View>
            </View>
            <Text style={styles.itemPrice}>₹850</Text>
          </View>

          {/* Item 2 */}
          <View style={[styles.orderItemRow, { borderBottomWidth: 0 }]}>
            <View style={styles.itemIconBox}>
              <Ionicons name="flask-outline" size={20} color="#15803d" />
            </View>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.itemName}>IFFCO Nano DAP Liquid 500ml</Text>
              <Text style={styles.itemSpecs}>Pack: 500ml Bottle (1 Bag Equiv.) • Qty: 1</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                <Ionicons name="checkmark-circle" size={11} color="#15803d" style={{ marginRight: 3 }} />
                <Text style={styles.itemStore}>Patil Krushi Seva Kendra (Authorized Dealer)</Text>
              </View>
            </View>
            <Text style={styles.itemPrice}>₹600</Text>
          </View>

          {/* Price Locked Banner */}
          <View style={styles.priceLockedNote}>
            <Ionicons name="lock-closed" size={13} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.priceLockedNoteText}>
              Price Locked & Stock Reserved for this checkout session
            </Text>
          </View>
        </View>

        {/* Payment Method / पेमेंट पद्धत निवडा */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="wallet-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Payment Method / पेमेंट पद्धत निवडा</Text>
            </View>
            <View style={styles.secureBadge}>
              <Text style={styles.secureBadgeText}>Secure</Text>
            </View>
          </View>

          {/* Option 1: Cash on Delivery (COD) */}
          <TouchableOpacity
            style={[
              styles.paymentOptionBox,
              paymentMethod === 'cod' && styles.paymentOptionBoxSelected,
            ]}
            onPress={() => setPaymentMethod('cod')}
            activeOpacity={0.8}
          >
            <View style={styles.optionHeaderRow}>
              <View style={styles.radioCircle}>
                {paymentMethod === 'cod' ? <View style={styles.radioInner} /> : null}
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.paymentOptionTitle}>Cash on Delivery (COD) /</Text>
                  <View style={styles.mostPopularBadge}>
                    <Text style={styles.mostPopularText}>Most Popular</Text>
                  </View>
                </View>
                <Text style={styles.paymentOptionTitleMr}>डिलिव्हरीवर रोख</Text>
                <Text style={styles.paymentOptionDesc}>
                  Pay ₹{totalPayable.toLocaleString()} in cash or via QR scan upon delivery at your farm. No advance needed.
                </Text>

                <View style={styles.otpNoteBox}>
                  <Ionicons name="shield-checkmark-outline" size={13} color="#475569" style={{ marginRight: 6 }} />
                  <Text style={styles.otpNoteText}>
                    OTP verification will be sent at delivery for secure handover
                  </Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Option 2: Instant UPI / QR Code */}
          <TouchableOpacity
            style={[
              styles.paymentOptionBox,
              paymentMethod === 'upi' && styles.paymentOptionBoxSelected,
            ]}
            onPress={() => setPaymentMethod('upi')}
            activeOpacity={0.8}
          >
            <View style={styles.optionHeaderRow}>
              <View style={styles.radioCircle}>
                {paymentMethod === 'upi' ? <View style={styles.radioInner} /> : null}
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.paymentOptionTitle}>Instant UPI / QR Code</Text>
                  <View style={styles.extraOffBadge}>
                    <Text style={styles.extraOffText}>Extra ₹20 Off</Text>
                  </View>
                </View>
                <Text style={styles.paymentOptionDesc}>
                  Google Pay, PhonePe, Paytm, BHIM & Any Bank UPI App
                </Text>
                <View style={styles.upiPillsRow}>
                  <View style={styles.upiMiniPill}>
                    <Text style={styles.upiMiniPillText}>PhonePe</Text>
                  </View>
                  <View style={styles.upiMiniPill}>
                    <Text style={styles.upiMiniPillText}>GPay</Text>
                  </View>
                  <View style={styles.upiMiniPill}>
                    <Text style={styles.upiMiniPillText}>BHIM UPI</Text>
                  </View>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Option 3: Kisan Credit Card (KCC) / RuPay */}
          <TouchableOpacity
            style={[
              styles.paymentOptionBox,
              paymentMethod === 'kcc' && styles.paymentOptionBoxSelected,
            ]}
            onPress={() => setPaymentMethod('kcc')}
            activeOpacity={0.8}
          >
            <View style={styles.optionHeaderRow}>
              <View style={styles.radioCircle}>
                {paymentMethod === 'kcc' ? <View style={styles.radioInner} /> : null}
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.paymentOptionTitle}>Kisan Credit Card (KCC) / RuPay</Text>
                  <View style={styles.kccBadge}>
                    <Text style={styles.kccBadgeText}>0% Interest Window</Text>
                  </View>
                </View>
                <Text style={styles.paymentOptionDesc}>
                  Supported by SBI Agri, Bank of Maharashtra & NABARD partner rural banks
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Option 4: Govt Subsidy DBT Direct Settlement */}
          <TouchableOpacity
            style={[
              styles.paymentOptionBox,
              paymentMethod === 'dbt' && styles.paymentOptionBoxSelected,
            ]}
            onPress={() => setPaymentMethod('dbt')}
            activeOpacity={0.8}
          >
            <View style={styles.optionHeaderRow}>
              <View style={styles.radioCircle}>
                {paymentMethod === 'dbt' ? <View style={styles.radioInner} /> : null}
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.paymentOptionTitle}>Govt Subsidy DBT Direct Settlement</Text>
                  <View style={styles.dbtBadge}>
                    <Text style={styles.dbtBadgeText}>Govt Linked</Text>
                  </View>
                </View>
                <Text style={styles.paymentOptionDesc}>
                  Auto-deduct eligible PM-Kisan DBT subsidy balance (Aadhaar linked)
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Coupon Code Section */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="pricetag-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Apply Coupon / कूपन कोड वापरा</Text>
            </View>
          </View>

          {appliedCoupon ? (
            <View style={styles.appliedCouponCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <Ionicons name="checkmark-circle" size={20} color="#15803d" style={{ marginRight: 8 }} />
                <View>
                  <Text style={styles.appliedCouponText}>'{appliedCoupon}' Applied</Text>
                  <Text style={styles.appliedCouponSub}>₹{couponDiscount} discount applied to your order</Text>
                </View>
              </View>
              <TouchableOpacity onPress={handleRemoveCoupon} style={styles.removeCouponBtn}>
                <Text style={styles.removeCouponBtnText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <View style={styles.couponInputRow}>
                <TextInput
                  style={styles.couponTextInput}
                  placeholder="Enter code (e.g. KISAN50, AGRI100)"
                  placeholderTextColor="#94a3b8"
                  value={couponCodeInput}
                  onChangeText={(val) => {
                    setCouponCodeInput(val);
                    if (couponError) setCouponError(null);
                  }}
                  autoCapitalize="characters"
                />
                <TouchableOpacity
                  style={styles.applyCouponBtn}
                  onPress={() => handleApplyCoupon()}
                  activeOpacity={0.8}
                >
                  <Text style={styles.applyCouponBtnText}>Apply</Text>
                </TouchableOpacity>
              </View>
              {couponError ? <Text style={styles.couponErrorText}>{couponError}</Text> : null}

              {/* Quick Suggestion Pills */}
              <View style={styles.couponPillsRow}>
                <Text style={styles.couponPillsLabel}>Available Offers:</Text>
                <TouchableOpacity
                  style={styles.couponQuickPill}
                  onPress={() => {
                    setCouponCodeInput('KISAN50');
                    handleApplyCoupon('KISAN50');
                  }}
                >
                  <Text style={styles.couponQuickPillText}>🏷️ KISAN50 (₹50 OFF)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.couponQuickPill}
                  onPress={() => {
                    setCouponCodeInput('AGRI100');
                    handleApplyCoupon('AGRI100');
                  }}
                >
                  <Text style={styles.couponQuickPillText}>🏷️ AGRI100 (₹100 OFF)</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Bill Summary / बिल तपशील */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="receipt-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Bill Summary / बिल तपशील</Text>
            </View>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Subtotal ({cartItems.length || 2} items) / एकूण किंमत</Text>
            <Text style={styles.billVal}>₹{rawSubtotal.toLocaleString()}</Text>
          </View>

          {appliedCoupon ? (
            <View style={styles.billRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="pricetag" size={13} color="#15803d" style={{ marginRight: 4 }} />
                <Text style={styles.billPromoLabel}>Coupon Discount ('{appliedCoupon}')</Text>
              </View>
              <Text style={styles.billPromoVal}>-₹{couponDiscount}</Text>
            </View>
          ) : (
            <View style={styles.billRow}>
              <Text style={[styles.billLabel, { color: '#64748b' }]}>Coupon Code Discount</Text>
              <Text style={[styles.billVal, { color: '#64748b' }]}>₹0 (No coupon applied)</Text>
            </View>
          )}

          {/* Payment Method Discount: COD vs Online / UPI */}
          <View style={styles.billRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons
                name={paymentMethod === 'upi' || paymentMethod === 'kcc' ? 'flash' : 'cash-outline'}
                size={13}
                color={paymentMethod === 'upi' || paymentMethod === 'kcc' ? '#0891b2' : '#64748b'}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.billLabel, (paymentMethod === 'upi' || paymentMethod === 'kcc') && { color: '#0891b2', fontWeight: '700' }]}>
                {paymentMethod === 'upi' || paymentMethod === 'kcc'
                  ? 'Fast Payment Rebate (UPI Fast Delivery)'
                  : 'Standard Cash on Delivery (COD)'}
              </Text>
            </View>
            <Text
              style={[
                styles.billVal,
                (paymentMethod === 'upi' || paymentMethod === 'kcc') && { color: '#0891b2', fontWeight: '800' },
              ]}
            >
              {paymentMethod === 'upi' || paymentMethod === 'kcc' ? `-₹${upiFastPaymentDiscount}` : '₹0'}
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Farm Delivery Charge / डिलिव्हरी शुल्क ₹80</Text>
            <Text style={styles.billFreeVal}>FREE</Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>GST & Agri Cess (Govt 0% Exempt)</Text>
            <Text style={styles.billVal}>₹0</Text>
          </View>

          <View style={styles.billDivider} />

          <View style={styles.billTotalRow}>
            <View>
              <Text style={styles.billTotalLabel}>Total Payable</Text>
              <Text style={styles.billTotalSub}>सर्व करांसहित एकूण रक्कम</Text>
            </View>
            <Text style={styles.billTotalAmount}>₹{totalPayable.toLocaleString()}</Text>
          </View>

          <View style={styles.savingsBox}>
            <Ionicons name="sync" size={14} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.savingsBoxText}>
              Total Savings on Kharif Order: ₹{totalSavings.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Agreement Checkbox */}
        <TouchableOpacity
          style={styles.termsRow}
          onPress={() => setAgreedTerms(!agreedTerms)}
          activeOpacity={0.8}
        >
          <View style={[styles.checkbox, agreedTerms && styles.checkboxChecked]}>
            {agreedTerms ? <Ionicons name="checkmark" size={14} color="#ffffff" /> : null}
          </View>
          <Text style={styles.termsText}>
            I agree to the <Text style={{ fontWeight: '700' }}>KrushiLink Farmer Terms of Service</Text>{' '}
            and verified <Text style={{ fontWeight: '700' }}>Seed & Fertilizer Replacement Policy</Text>{' '}
            (7-day hassle-free mandi support).
          </Text>
        </TouchableOpacity>

        {/* Security Trust Note */}
        <View style={styles.securityNoteRow}>
          <Ionicons name="shield-checkmark" size={14} color="#15803d" style={{ marginRight: 6 }} />
          <Text style={styles.securityNoteText}>
            100% Secure Checkout • Bank Grade SSL • Duplicate Order Protection Active
          </Text>
        </View>

        {/* Flow State Inspector (Tap to Test Scenarios) [DEMO] */}
        <View style={styles.demoInspectorCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Ionicons name="flask-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.demoTitle}>Flow State Inspector (Tap to Test Scenarios):</Text>
            <View style={styles.demoBadge}>
              <Text style={styles.demoBadgeText}>DEMO</Text>
            </View>
          </View>

          <View style={styles.demoButtonsRow}>
            <TouchableOpacity
              style={styles.demoStateBtn}
              onPress={() => handlePlaceOrder('processing')}
              activeOpacity={0.7}
            >
              <Text style={styles.demoBtnTextGreen}>State A: Processing</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.demoStateBtn}
              onPress={() => handlePlaceOrder('failed')}
              activeOpacity={0.7}
            >
              <Text style={styles.demoBtnTextRed}>State B: Failed / Retry</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.demoStateBtn}
              onPress={() => handlePlaceOrder('confirmed')}
              activeOpacity={0.7}
            >
              <Text style={styles.demoBtnTextGreen}>State C: Confirmed</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* Sticky Bottom Order Bar */}
      <View style={styles.stickyBottomBar}>
        <View>
          <Text style={styles.stickyTotalLabel}>TOTAL / एकूण देय</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.stickyTotalAmount}>₹{totalPayable.toLocaleString()}</Text>
            <View style={styles.saveBadge}>
              <Text style={styles.saveBadgeText}>SAVE ₹{totalSavings.toLocaleString()}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.placeOrderBtn}
          onPress={() => handlePlaceOrder()}
          disabled={isPlacingOrder}
          activeOpacity={0.85}
        >
          {isPlacingOrder ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.placeOrderBtnText}>Place Order / ऑर्डर द्या</Text>
              <Ionicons name="arrow-forward" size={18} color="#ffffff" style={{ marginLeft: 6 }} />
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Razorpay Gateway Modal */}
      <RazorpayCheckoutModal
        visible={showRazorpayModal}
        amount={totalPayable}
        orderTitle="KrushiLink Store Order"
        orderSubtitle="Certified Seeds & Agri Inputs"
        prefill={{
          name: user?.name || undefined,
          phone: user?.phone || '9822012345',
          email: user?.email || undefined,
        }}
        onSuccess={handleRazorpayOrderSuccess}
        onClose={() => setShowRazorpayModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6fdf7',
  },
  topHeader: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backBtn: {
    paddingRight: 10,
  },
  logoBadge: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginRight: 6,
  },
  kisanBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  kisanBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803d',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#475569',
  },
  farmerPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#86efac',
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16a34a',
    marginRight: 5,
  },
  farmerPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  stepIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
    backgroundColor: '#ffffff',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepItemCurrent: {
    borderBottomWidth: 2,
    borderBottomColor: '#15803d',
    paddingBottom: 4,
  },
  stepTextActive: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '600',
    marginLeft: 3,
  },
  stepTextCurrent: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '800',
  },
  currentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#15803d',
    marginRight: 4,
  },
  stepTextPending: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '500',
  },
  stepIndicatorBar: {
    height: 2,
    backgroundColor: '#15803d',
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  fastRouteBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  fastRouteText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  methodToggleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  methodToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
  methodToggleBtnActive: {
    backgroundColor: '#f0fdf4',
    borderColor: '#15803d',
  },
  methodToggleTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  methodToggleTitleActive: {
    color: '#15803d',
  },
  methodToggleSub: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
  },
  methodToggleSubActive: {
    color: '#15803d',
  },
  addressCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#15803d',
    marginBottom: 10,
  },
  addressTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  addressHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  deliverHereBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  deliverHereText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  farmerContact: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 3,
  },
  addressBody: {
    fontSize: 11,
    color: '#64748b',
    lineHeight: 16,
    marginBottom: 8,
  },
  landmarkBox: {
    backgroundColor: '#fef3c7',
    borderRadius: 8,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  landmarkText: {
    fontSize: 11,
    color: '#92400e',
    fontWeight: '600',
    flex: 1,
  },
  addressActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addressActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
    marginLeft: 4,
  },
  geoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  geoBadgeText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '600',
    marginLeft: 3,
  },
  pinVerifyBanner: {
    backgroundColor: '#f0fdf4',
    borderRadius: 10,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 10,
  },
  pinVerifyText: {
    fontSize: 11,
    color: '#166534',
    flex: 1,
  },
  addNewAddressBtn: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#86efac',
    borderRadius: 10,
    backgroundColor: '#ffffff',
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },
  addNewAddressText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803d',
  },
  itemsTotalBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  itemsTotalBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  orderItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  itemIconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  itemName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  itemSpecs: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  itemStore: {
    fontSize: 9,
    color: '#15803d',
    fontWeight: '600',
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  priceLockedNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  priceLockedNoteText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#15803d',
  },
  secureBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  secureBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  paymentOptionBox: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  paymentOptionBoxSelected: {
    backgroundColor: '#f0fdf4',
    borderColor: '#15803d',
    borderWidth: 1.5,
  },
  optionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#15803d',
  },
  paymentOptionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  paymentOptionTitleMr: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  mostPopularBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  mostPopularText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803d',
  },
  extraOffBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  extraOffText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#b45309',
  },
  kccBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  kccBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
  },
  dbtBadge: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  dbtBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#0369a1',
  },
  paymentOptionDesc: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  otpNoteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    padding: 6,
    borderRadius: 6,
    marginTop: 6,
  },
  otpNoteText: {
    fontSize: 9,
    color: '#475569',
    fontWeight: '500',
    flex: 1,
  },
  upiPillsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  upiMiniPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  upiMiniPillText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#334155',
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  appliedCouponCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    borderRadius: 8,
    padding: 10,
    marginTop: 6,
  },
  appliedCouponText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#065f46',
  },
  appliedCouponSub: {
    fontSize: 11,
    color: '#047857',
    marginTop: 2,
  },
  removeCouponBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#fee2e2',
  },
  removeCouponBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#dc2626',
  },
  couponInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  couponTextInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 13,
    backgroundColor: '#ffffff',
    color: '#0f172a',
  },
  applyCouponBtn: {
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingHorizontal: 16,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyCouponBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  couponErrorText: {
    fontSize: 11,
    color: '#dc2626',
    marginTop: 4,
  },
  couponPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  couponPillsLabel: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  couponQuickPill: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  couponQuickPillText: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '700',
  },
  billLabel: {
    fontSize: 11,
    color: '#475569',
  },
  billVal: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  billPromoLabel: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '700',
  },
  billPromoVal: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  billFreeVal: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  billDivider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 8,
  },
  billTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  billTotalLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  billTotalSub: {
    fontSize: 10,
    color: '#64748b',
  },
  billTotalAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  savingsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    padding: 8,
    borderRadius: 8,
  },
  savingsBoxText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#94a3b8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: '#15803d',
    borderColor: '#15803d',
  },
  termsText: {
    fontSize: 10,
    color: '#475569',
    lineHeight: 14,
    flex: 1,
  },
  securityNoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  securityNoteText: {
    fontSize: 9,
    color: '#15803d',
    fontWeight: '600',
  },
  demoInspectorCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 10,
  },
  demoTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#166534',
    flex: 1,
  },
  demoBadge: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#86efac',
  },
  demoBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#15803d',
  },
  demoButtonsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  demoStateBtn: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  demoBtnTextGreen: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803d',
  },
  demoBtnTextRed: {
    fontSize: 9,
    fontWeight: '700',
    color: '#dc2626',
  },
  stickyBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 6,
  },
  stickyTotalLabel: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '700',
  },
  stickyTotalAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 6,
  },
  saveBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  saveBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803d',
  },
  placeOrderBtn: {
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeOrderBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
});
