import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';
import { nurseryCart } from '@/services/nurseryCartService';
import { apiService } from '@/services/apiService';
import { RazorpayCheckoutModal, RazorpaySuccessData } from '@/components/RazorpayCheckoutModal';

interface FarmerNurseryCheckoutViewProps {
  onBack: () => void;
  onNavigate: (screen: string, params?: any) => void;
}

export const FarmerNurseryCheckoutView: React.FC<FarmerNurseryCheckoutViewProps> = ({
  onBack,
  onNavigate,
}) => {
  const { user, language, setLanguage, refreshOrders } = useAuth();
  const summary = nurseryCart.getSummary();
  const cartItems = nurseryCart.getItems();

  // Contact details
  const [farmerName, setFarmerName] = useState('रमेश सखाराम पाटील');
  const [farmerPhone, setFarmerPhone] = useState('+91 98221 44890');
  const [farmerAddress, setFarmerAddress] = useState(
    'मु. पो. वणी, ता. दिंडोरी, जि. नाशिक - ४२२२०४ (Wani, Dindori, Nashik)'
  );
  const [isEditingContact, setIsEditingContact] = useState(false);

  // Fulfillment & slots
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [pickupDate, setPickupDate] = useState('सोमवार, २४ जून २०२४');
  const [selectedSlot, setSelectedSlot] = useState<'morning' | 'afternoon' | 'evening'>('morning');

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cards' | 'kcc'>('upi');
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showRazorpayModal, setShowRazorpayModal] = useState(false);

  const handleRazorpayBookingSuccess = async (rzpData: RazorpaySuccessData) => {
    setShowRazorpayModal(false);
    setIsProcessing(true);
    try {
      const nowFormatted = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

      // Create order in SQLite database with real-time timestamps
      const res = await apiService.createOrder({
        user_id: user?.id || 1,
        nursery_id: 'sahyadri-hitech-nursery',
        crop_name: 'टोमॅटो - अभिनव F1 + मिरची - सिंजेंटा तेजा-४',
        variety: `${cartItems.length || 2} वाण (${summary.totalTrays || 15} ट्रे)`,
        quantity: summary.totalSeedlings || 1560,
        price_per_unit: 1.15,
        total_amount: summary.totalOrderValue || 1808.0,
        delivery_address:
          fulfillment === 'pickup'
            ? 'रोपवाटिका थेट गेट पिकअप (Gate Pickup Slot) सोमवार, २४ जून • सकाळी ०८:०० ते ११:००'
            : farmerAddress,
        delivery_district: 'Nashik',
        contact_phone: farmerPhone,
        status: 'बुकिंग निश्चित (Confirmed)',
        expected_delivery: `${pickupDate}, सकाळी ०८:०० ते ११:००`,
        placed_at: nowFormatted,
        delivered_at: 'Pending Delivery',
        payment_method: `Razorpay (${rzpData.method})`,
        payment_id: rzpData.payment_id,
        razorpay_order_id: rzpData.order_id,
      });

      await refreshOrders();

      // Show alert & route to My Nursery Bookings
      Alert.alert(
        'बुकिंग निश्चित झाले! (Booking Confirmed)',
        `आपले बुकिंग यशस्वीरीत्या नोंदवले गेले आहे.\nऑर्डर आयडी: ${res?.order?.order_number || '#KL-NUR-2024-8902'}\nRazorpay Payment ID: ${rzpData.payment_id}\n२०% टोकन भरले: ₹३६२.००\nपिकअप तारीख: ${pickupDate}`,
        [
          {
            text: 'बुकिंग ट्रॅक करा ➔',
            onPress: () => {
              onNavigate('farmer_nursery_bookings');
            },
          },
        ]
      );
    } catch (e: any) {
      console.warn('Booking create error', e);
      await refreshOrders();
      onNavigate('farmer_nursery_bookings');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!acceptedTerms) {
      Alert.alert('अटी व शर्ती', 'कृपया पुढे जाण्यासाठी नियम व अटी मान्य करा.');
      return;
    }

    // Trigger Razorpay payment gateway
    setShowRazorpayModal(true);
  };

  return (
    <View style={styles.container}>
      {/* Top Header App Bar */}
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>

        <View style={styles.headerTitleBox}>
          <View style={styles.krushiIconWrap}>
            <Ionicons name="leaf" size={14} color="#ffffff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>KrushiLink</Text>
            <Text style={styles.headerSub}>रोपवाटिका चेकआउट (Checkout)</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.langPill}
          onPress={() => setLanguage(language === 'mr' ? 'en' : 'mr')}
          activeOpacity={0.7}
        >
          <Text style={styles.langPillText}>A/अ मराठी | EN</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Escrow Protection Banner */}
        <View style={styles.escrowBanner}>
          <Ionicons name="shield-checkmark" size={20} color="#15803d" style={{ marginRight: 8, marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.escrowBannerTitle}>
              सुरक्षित कृषी एस्क्रो बुकिंग (Escrow Protected)
            </Text>
            <Text style={styles.escrowBannerSub}>
              गेटवर रोपे तपासूनच उर्वरित रक्कम अदा करा
            </Text>
          </View>
          <View style={styles.escrow100Badge}>
            <Text style={styles.escrow100Text}>१००% सुरक्षित</Text>
          </View>
        </View>

        {/* Nursery Info Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.nurseryName}>सह्याद्री हाय-टेक ॲग्रो रोपवाटिका</Text>
                <View style={styles.mahagovtBadge}>
                  <Text style={styles.mahagovtBadgeText}>महा-कृषी प्रमाणित</Text>
                </View>
              </View>
              <Text style={styles.nurserySub}>Sahyadri Hi-Tech Agro Nursery</Text>
              <Text style={styles.licenseText}>प्रमाणपत्र क्र: #MH-NSK-2021-0842</Text>
              <Text style={styles.addressText}>
                दिंडोरी रोड, म्हसरूळ, जि. नाशिक (Nashik, Maharashtra)
              </Text>
            </View>
          </View>
        </View>

        {/* Farmer Contact Card */}
        <View style={styles.card}>
          <View style={styles.contactHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="person-circle-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.cardHeading}>शेतकरी माहिती (Farmer Contact)</Text>
            </View>
            <TouchableOpacity onPress={() => setIsEditingContact(true)}>
              <Text style={styles.editLink}>✏️ संपादित करा (Edit)</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.farmerDetailsBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
              <Text style={styles.farmerNameText}>{farmerName}</Text>
              <View style={styles.otpBadge}>
                <Ionicons name="checkmark-circle" size={11} color="#15803d" style={{ marginRight: 3 }} />
                <Text style={styles.otpBadgeText}>OTP Verified Kisan</Text>
              </View>
            </View>
            <Text style={styles.farmerPhoneText}>📞 {farmerPhone}</Text>
            <Text style={styles.farmerAddressText}>📍 {farmerAddress}</Text>
          </View>
        </View>

        {/* Fulfillment Option Card */}
        <View style={styles.card}>
          <View style={styles.fulfillmentHeader}>
            <Ionicons name="car-outline" size={18} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.cardHeading}>रोपे मिळवण्याची पद्धत (Fulfillment Option)</Text>
          </View>

          <View style={styles.fulfillmentChoiceRow}>
            <TouchableOpacity
              style={[
                styles.choiceTab,
                fulfillment === 'pickup' && styles.choiceTabActive,
              ]}
              onPress={() => setFulfillment('pickup')}
            >
              <Ionicons
                name="storefront-outline"
                size={16}
                color={fulfillment === 'pickup' ? '#15803d' : '#64748b'}
              />
              <Text
                style={[
                  styles.choiceTabText,
                  fulfillment === 'pickup' && styles.choiceTabTextActive,
                ]}
              >
                रोपवाटिका थेट पिकअप
              </Text>
              <Text style={styles.choiceSub}>गेट भेट (Self Pickup) - मोफत</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.choiceTab,
                fulfillment === 'delivery' && styles.choiceTabActive,
              ]}
              onPress={() => setFulfillment('delivery')}
            >
              <Ionicons
                name="car-outline"
                size={16}
                color={fulfillment === 'delivery' ? '#15803d' : '#64748b'}
              />
              <Text
                style={[
                  styles.choiceTabText,
                  fulfillment === 'delivery' && styles.choiceTabTextActive,
                ]}
              >
                शेतावर डिलिव्हरी
              </Text>
              <Text style={styles.choiceSub}>टेम्पो द्वारे सशुल्क</Text>
            </TouchableOpacity>
          </View>

          {/* Pickup Date Selection */}
          <Text style={styles.subHeading}>पिकअप तारीख निवडा (Pickup Date)</Text>
          <View style={styles.dateSelectorBox}>
            <Ionicons name="calendar" size={16} color="#15803d" style={{ marginRight: 8 }} />
            <Text style={styles.dateSelectorText}>{pickupDate}</Text>
            <View style={styles.selectedPill}>
              <Text style={styles.selectedPillText}>निवडले</Text>
            </View>
          </View>

          {/* Time Slot Selection */}
          <Text style={styles.subHeading}>पिकअप वेळ स्लॉट (Time Slot Selection)</Text>

          <TouchableOpacity
            style={[styles.slotCard, selectedSlot === 'morning' && styles.slotCardActive]}
            onPress={() => setSelectedSlot('morning')}
          >
            <Ionicons
              name={selectedSlot === 'morning' ? 'radio-button-on' : 'radio-button-off'}
              size={18}
              color={selectedSlot === 'morning' ? '#15803d' : '#94a3b8'}
              style={{ marginRight: 8 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.slotTitle}>
                सकाळी ०८:०० ते ११:०० (Morning Slot)
              </Text>
              <Text style={styles.slotSub}>
                रोपांचे आरोग्य उत्तम राहते (Best for Saplings)
              </Text>
            </View>
            <Ionicons name="sunny-outline" size={16} color="#d97706" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.slotCard, selectedSlot === 'afternoon' && styles.slotCardActive]}
            onPress={() => setSelectedSlot('afternoon')}
          >
            <Ionicons
              name={selectedSlot === 'afternoon' ? 'radio-button-on' : 'radio-button-off'}
              size={18}
              color={selectedSlot === 'afternoon' ? '#15803d' : '#94a3b8'}
              style={{ marginRight: 8 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.slotTitle}>दुपारी १२:०० ते ०३:०० (Afternoon Slot)</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.slotCard, selectedSlot === 'evening' && styles.slotCardActive]}
            onPress={() => setSelectedSlot('evening')}
          >
            <Ionicons
              name={selectedSlot === 'evening' ? 'radio-button-on' : 'radio-button-off'}
              size={18}
              color={selectedSlot === 'evening' ? '#15803d' : '#94a3b8'}
              style={{ marginRight: 8 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.slotTitle}>संध्याकाळी ०४:०० ते ०७:०० (Evening Slot)</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.slotAdviceBox}>
            <Ionicons name="leaf-outline" size={14} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.slotAdviceText}>
              सल्ला: सकाळच्या वेळेत रोपांची मुळे व गागोबा सुदृढ राहते, वाहन भरताना रोपे सुरक्षित राहतील व लागवड सुलभ होईल.
            </Text>
          </View>
        </View>

        {/* Seedling Summary */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="basket-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.cardHeading}>निवडलेली रोपे (Seedling Summary)</Text>
            </View>
            <View style={styles.totalBadge}>
              <Text style={styles.totalBadgeText}>एकूण १५ ट्रे (१,५६० रोपे)</Text>
            </View>
          </View>

          <View style={styles.seedlingItemRow}>
            <View style={styles.seedlingIcon}>
              <Ionicons name="leaf" size={14} color="#15803d" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.seedlingItemTitle}>टोमॅटो - अभिनव F1</Text>
              <Text style={styles.seedlingItemSub}>१० ट्रे • १,०४० निरोगी रोपे (२२ दिवस)</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.seedlingItemTotal}>₹९३६.००</Text>
              <Text style={styles.seedlingItemRate}>₹०.९० / रोप</Text>
            </View>
          </View>

          <View style={styles.seedlingItemRow}>
            <View style={styles.seedlingIcon}>
              <Ionicons name="leaf" size={14} color="#15803d" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.seedlingItemTitle}>मिरची - सिंजेंटा तेजा-४</Text>
              <Text style={styles.seedlingItemSub}>५ ट्रे • ५२० कडक रोपे (२४ दिवस)</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.seedlingItemTotal}>₹५७२.००</Text>
              <Text style={styles.seedlingItemRate}>₹१.१० / रोप</Text>
            </View>
          </View>
        </View>

        {/* Advance Calculation Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="receipt-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.cardHeading}>
              किंमत तपशील व टोकन अनामत (Advance Calculation)
            </Text>
          </View>

          <View style={styles.calcRow}>
            <Text style={styles.calcLabel}>मूळ रोपे किंमत (Plants Subtotal)</Text>
            <Text style={styles.calcVal}>₹१,५०८.००</Text>
          </View>

          <View style={styles.calcRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.calcLabel}>प्रो-ट्रे अनामत सुरक्षा ठेव (Refundable Tray Deposit) </Text>
              <Ionicons name="information-circle-outline" size={13} color="#64748b" />
            </View>
            <Text style={styles.calcVal}>₹३००.००</Text>
          </View>

          <View style={styles.calcRow}>
            <Text style={styles.calcLabel}>पिकअप थेट शुल्क (Pickup Fee)</Text>
            <Text style={styles.calcVal}>मोफत (₹०.००)</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.calcRow}>
            <Text style={styles.totalOrderLabel}>एकूण बुकिंग मूल्य (Total Order Value)</Text>
            <Text style={styles.totalOrderVal}>₹१,८०८.००</Text>
          </View>

          {/* Highlighted 20% Advance Token Box */}
          <View style={styles.highlightTokenBox}>
            <View style={styles.highlightTopRow}>
              <View style={styles.highlightBadge}>
                <Text style={styles.highlightBadgeText}>हायलाईट देय</Text>
              </View>
              <Text style={styles.highlightTitle}>२०% टोकन ॲडव्हान्स (Pay Advance Now)</Text>
              <Text style={styles.highlightAmount}>₹३६२.००</Text>
            </View>
            <Text style={styles.highlightBalance}>
              उर्वरित प्रत्यक्ष मिळकतीच्या वेळी देय (८०% + ट्रे ठेव): ₹१,४४६.००
            </Text>
          </View>
        </View>

        {/* Payment Method Selector */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="card-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.cardHeading}>पेमेंट पद्धत निवडा (Payment Method)</Text>
          </View>

          <TouchableOpacity
            style={[styles.payMethodOption, paymentMethod === 'upi' && styles.payMethodOptionActive]}
            onPress={() => setPaymentMethod('upi')}
          >
            <Ionicons
              name={paymentMethod === 'upi' ? 'radio-button-on' : 'radio-button-off'}
              size={18}
              color={paymentMethod === 'upi' ? '#15803d' : '#94a3b8'}
              style={{ marginRight: 8 }}
            />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.payMethodTitle}>UPI / क्युआर कोड</Text>
                <View style={styles.fastBadge}>
                  <Text style={styles.fastBadgeText}>जलद</Text>
                </View>
              </View>
              <Text style={styles.payMethodSub}>Google Pay, PhonePe, Paytm, BHIM</Text>
            </View>
            <Ionicons name="qr-code-outline" size={20} color="#15803d" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.payMethodOption, paymentMethod === 'cards' && styles.payMethodOptionActive]}
            onPress={() => setPaymentMethod('cards')}
          >
            <Ionicons
              name={paymentMethod === 'cards' ? 'radio-button-on' : 'radio-button-off'}
              size={18}
              color={paymentMethod === 'cards' ? '#15803d' : '#94a3b8'}
              style={{ marginRight: 8 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.payMethodTitle}>नेट बँकिंग / डेबिट-क्रेडिट कार्ड</Text>
              <Text style={styles.payMethodSub}>सर्व प्रमुख सहकार्यात्मक व राष्ट्रीय बँका</Text>
            </View>
            <Ionicons name="card" size={18} color="#64748b" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.payMethodOption, paymentMethod === 'kcc' && styles.payMethodOptionActive]}
            onPress={() => setPaymentMethod('kcc')}
          >
            <Ionicons
              name={paymentMethod === 'kcc' ? 'radio-button-on' : 'radio-button-off'}
              size={18}
              color={paymentMethod === 'kcc' ? '#15803d' : '#94a3b8'}
              style={{ marginRight: 8 }}
            />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.payMethodTitle}>किसान क्रेडिट कार्ड (KCC / Agri Pay)</Text>
                <View style={styles.kccBadge}>
                  <Text style={styles.kccBadgeText}>विशेष</Text>
                </View>
              </View>
              <Text style={styles.payMethodSub}>शून्य प्रक्रिया शुल्क व तात्काळ पडताळणी</Text>
            </View>
            <Ionicons name="business-outline" size={18} color="#64748b" />
          </TouchableOpacity>

          <View style={styles.securityReminder}>
            <Ionicons name="lock-closed" size={13} color="#15803d" style={{ marginRight: 6, marginTop: 2 }} />
            <Text style={styles.securityReminderText}>
              पेमेंट गेटवे सुरक्षित आहे. रोपे बुकिंग निश्चित होईपर्यंत टोकन रक्कम एस्क्रोमध्ये सुरक्षित राहील. Never claim payment success without gateway confirmation.
            </Text>
          </View>
        </View>

        {/* Terms & Policies */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="document-text-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.cardHeading}>रद्द धोरण व रोपांची हमी (Terms & Policy)</Text>
            <View style={styles.escrowPolicyBadge}>
              <Text style={styles.escrowPolicyBadgeText}>एस्कॉ-गॅरंटी नियम सुरक्षितता</Text>
            </View>
          </View>

          <View style={styles.policyPoints}>
            <Text style={styles.pointText}>
              • <Text style={styles.pointBold}>पूर्ण परतावा:</Text> २४ तास आधी बुकिंग रद्द केल्यास १००% टोकन ॲडव्हान्स थेट बँक खात्यावर परत होईल.
            </Text>
            <Text style={styles.pointText}>
              • <Text style={styles.pointBold}>गुणवत्ता हमी:</Text> रोपांची मुळे न भरलेल्या रोगट रोपांचे गेटवर तपासणी करून पावती व मोफत रीप्लेसमेंट मिळेल.
            </Text>
            <Text style={styles.pointText}>
              • <Text style={styles.pointBold}>ट्रे अनामत परतावा:</Text> रिकामे प्रो-ट्रे परत आणल्यावर अनामत ठेव (डिपॉझिट) तात्काळ रोख किंवा UPI ने परत मिळेल.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.termsCheckboxRow}
            onPress={() => setAcceptedTerms(!acceptedTerms)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={acceptedTerms ? 'checkbox' : 'square-outline'}
              size={20}
              color={acceptedTerms ? '#15803d' : '#94a3b8'}
              style={{ marginRight: 8 }}
            />
            <Text style={styles.termsCheckboxText}>
              मी रोपवाटिका नियम, रद्द करण्याचे अटी व पेमेंट करार मान्य करतो/करते. (I Accept Nursery Terms & Cancellation Policy)
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Edit Contact Modal */}
      <Modal visible={isEditingContact} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>शेतकरी संपर्क माहिती संपादित करा</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="शेतकऱ्याचे नाव"
              value={farmerName}
              onChangeText={setFarmerName}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="मोबाईल नंबर"
              value={farmerPhone}
              onChangeText={setFarmerPhone}
              keyboardType="phone-pad"
            />
            <TextInput
              style={[styles.modalInput, { height: 70 }]}
              placeholder="पत्ता"
              value={farmerAddress}
              onChangeText={setFarmerAddress}
              multiline
            />
            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsEditingContact(false)}
              >
                <Text style={styles.modalCancelText}>रद्द करा</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={() => setIsEditingContact(false)}
              >
                <Text style={styles.modalSaveText}>जतन करा</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Sticky Bottom Bar */}
      <View style={styles.stickyBottomBar}>
        <View style={styles.stickyLeftCol}>
          <Text style={styles.payTokenLabel}>आता देय टोकन (Pay Token):</Text>
          <Text style={styles.payTokenValue}>
            ₹३६२.०० <Text style={styles.payTokenSub}>(२०% ॲडव्हान्स)</Text>
          </Text>
        </View>

        <TouchableOpacity
          style={styles.payAdvanceBtn}
          onPress={handleConfirmBooking}
          disabled={isProcessing}
          activeOpacity={0.85}
        >
          {isProcessing ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <>
              <Text style={styles.payAdvanceBtnText}>बुकिंग निश्चित करा (Pay Advance)</Text>
              <Ionicons name="arrow-forward" size={16} color="#ffffff" style={{ marginLeft: 6 }} />
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Farmer Bottom Nav */}
      <FarmerBottomNav
        activeTab="cart"
        onNavigate={(screen) => onNavigate(screen)}
      />

      {/* Razorpay Payment Modal */}
      <RazorpayCheckoutModal
        visible={showRazorpayModal}
        amount={summary.tokenAdvance || 362}
        orderTitle="रोपवाटिका रोपे बुकिंग टोकन (20% Advance)"
        orderSubtitle="Kisan Escrow Protected Seedling Booking"
        prefill={{
          name: farmerName,
          phone: farmerPhone,
          email: user?.email || undefined,
        }}
        onSuccess={handleRazorpayBookingSuccess}
        onClose={() => setShowRazorpayModal(false)}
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
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  headerTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 12,
  },
  krushiIconWrap: {
    width: 24,
    height: 24,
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
  },
  headerSub: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  langPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  langPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 90,
  },
  escrowBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#86efac',
    marginBottom: 10,
  },
  escrowBannerTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  escrowBannerSub: {
    fontSize: 10,
    color: '#166534',
  },
  escrow100Badge: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  escrow100Text: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  nurseryName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
    marginRight: 6,
  },
  mahagovtBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  mahagovtBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  nurserySub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  licenseText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
    marginTop: 2,
  },
  addressText: {
    fontSize: 10,
    color: '#475569',
    marginTop: 2,
  },
  contactHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  editLink: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  farmerDetailsBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
  },
  farmerNameText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    marginRight: 6,
  },
  otpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  otpBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  farmerPhoneText: {
    fontSize: 11,
    color: '#334155',
    marginTop: 2,
    fontWeight: '600',
  },
  farmerAddressText: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    lineHeight: 15,
  },
  fulfillmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  fulfillmentChoiceRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  choiceTab: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  choiceTabActive: {
    backgroundColor: '#f0fdf4',
    borderColor: '#86efac',
  },
  choiceTabText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginTop: 4,
  },
  choiceTabTextActive: {
    color: '#15803d',
  },
  choiceSub: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 2,
  },
  subHeading: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
    marginTop: 6,
  },
  dateSelectorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 8,
  },
  dateSelectorText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
    flex: 1,
  },
  selectedPill: {
    backgroundColor: '#15803d',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  selectedPillText: {
    fontSize: 9,
    color: '#ffffff',
    fontWeight: '800',
  },
  slotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  slotCardActive: {
    backgroundColor: '#f0fdf4',
    borderColor: '#86efac',
  },
  slotTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  slotSub: {
    fontSize: 9,
    color: '#15803d',
  },
  slotAdviceBox: {
    flexDirection: 'row',
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 6,
    marginTop: 4,
    alignItems: 'flex-start',
  },
  slotAdviceText: {
    fontSize: 10,
    color: '#166534',
    lineHeight: 14,
    flex: 1,
  },
  totalBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 'auto',
  },
  totalBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  seedlingItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  seedlingIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f0fdf4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  seedlingItemTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  seedlingItemSub: {
    fontSize: 10,
    color: '#64748b',
  },
  seedlingItemTotal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  seedlingItemRate: {
    fontSize: 9,
    color: '#64748b',
  },
  calcRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  calcLabel: {
    fontSize: 11,
    color: '#475569',
  },
  calcVal: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 6,
  },
  totalOrderLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  totalOrderVal: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  highlightTokenBox: {
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  highlightTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  highlightBadge: {
    backgroundColor: '#15803d',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    marginRight: 6,
  },
  highlightBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#ffffff',
  },
  highlightTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
    flex: 1,
  },
  highlightAmount: {
    fontSize: 15,
    fontWeight: '900',
    color: '#15803d',
  },
  highlightBalance: {
    fontSize: 10,
    color: '#166534',
    fontWeight: '600',
  },
  payMethodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  payMethodOptionActive: {
    borderColor: '#86efac',
    backgroundColor: '#f0fdf4',
  },
  payMethodTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  payMethodSub: {
    fontSize: 10,
    color: '#64748b',
  },
  fastBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  fastBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#15803d',
  },
  kccBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  kccBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#b45309',
  },
  securityReminder: {
    flexDirection: 'row',
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 6,
    marginTop: 4,
  },
  securityReminderText: {
    fontSize: 9,
    color: '#166534',
    lineHeight: 13,
    flex: 1,
  },
  escrowPolicyBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 'auto',
  },
  escrowPolicyBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  policyPoints: {
    gap: 4,
    marginVertical: 6,
  },
  pointText: {
    fontSize: 10,
    color: '#475569',
    lineHeight: 14,
  },
  pointBold: {
    fontWeight: '700',
    color: '#0f172a',
  },
  termsCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  termsCheckboxText: {
    fontSize: 10,
    color: '#334155',
    flex: 1,
    lineHeight: 14,
    fontWeight: '600',
  },
  stickyBottomBar: {
    position: 'absolute',
    bottom: 56,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#cbd5e1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  stickyLeftCol: {
    flex: 1,
  },
  payTokenLabel: {
    fontSize: 10,
    color: '#64748b',
  },
  payTokenValue: {
    fontSize: 14,
    fontWeight: '900',
    color: '#15803d',
  },
  payTokenSub: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '500',
  },
  payAdvanceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  payAdvanceBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
  },
  modalTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
    marginBottom: 10,
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 6,
  },
  modalCancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
  },
  modalCancelText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  modalSaveBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#15803d',
  },
  modalSaveText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
});

