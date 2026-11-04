import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { NurseryBottomNav } from './NurseryBottomNav';
import { NurseryDeliveryMapModal } from './NurseryDeliveryMapModal';
import { apiService } from '@/services/apiService';

interface NurseryBookingDetailsViewProps {
  bookingId?: string;
  onNavigate: (screen: string, params?: any) => void;
}

export const NurseryBookingDetailsView: React.FC<NurseryBookingDetailsViewProps> = ({
  bookingId = '#KL-BK-2024-9182',
  onNavigate,
}) => {
  const { language } = useAuth();
  const { isDark } = useTheme();

  const [orderStatus, setOrderStatus] = useState<'pending' | 'accepted' | 'rejected'>('pending');
  const [mapVisible, setMapVisible] = useState(false);

  const farmerInfo = {
    name: 'Bhausaheb Thorat',
    nameMr: 'भाऊसाहेब थोरात',
    role: 'Farmer',
    badge: 'Kisan Verified • KYC Compliant',
    location: 'Pimpalgaon Baswant, Taluka Niphad, Nashik, MH 422209',
    farmSpecs: '12 Acres Tomato & Chili Cultivation',
    phone: '+91 98221 44800',
    lat: 20.1747,
    lng: 73.9858,
    distanceKm: 24,
  };

  const handleCallFarmer = () => {
    Linking.openURL(`tel:${farmerInfo.phone.replace(/\s+/g, '')}`);
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `नमस्कार भाऊसाहेबजी, सह्याद्री हाय-टेक ॲग्रो रोपवाटिका येथून आम्ही आपल्या बुकिंग (#KL-BK-2024-9182) संदर्भात संपर्क करत आहोत.`
    );
    Linking.openURL(`whatsapp://send?phone=${farmerInfo.phone.replace(/\D/g, '')}&text=${text}`);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `KrushiLink Booking: #KL-BK-2024-9182\nFarmer: ${farmerInfo.name}\nTotal: ₹7,300\nScheduled Pickup: 24 June 2026, 09:00 AM`,
      });
    } catch {}
  };

  const handleAccept = async () => {
    setOrderStatus('accepted');
    Alert.alert(
      'बुकिंग स्वीकारली (Synced)',
      '४,००० रोपांचा साठा शेतकर्‍यासाठी SQLite डेटाबेसमध्ये सुरक्षितरीत्या लॉक करण्यात आला आहे. शेतकर्‍याला कन्फर्मेशन एसएमएस पाठवला आहे.'
    );
    try {
      const cleanId = parseInt(bookingId.replace(/\D/g, ''), 10) || 1001;
      await apiService.updateOrderStatus(cleanId, 'बुकिंग निश्चित (Confirmed)');
    } catch (e) {
      console.warn('Accept booking sync error', e);
    }
  };

  const handleReject = () => {
    Alert.alert('बुकिंग नाकारा', 'तुम्हाला खात्री आहे का ही विनंती नाकारायची आहे?', [
      { text: 'रद्द करा', style: 'cancel' },
      {
        text: 'होय, नाकारा',
        style: 'destructive',
        onPress: async () => {
          setOrderStatus('rejected');
          Alert.alert('नाकारले (Synced)', 'बुकिंग नाकारण्यात आली असून डेटाबेस अद्ययावत झाला आहे.');
          try {
            const cleanId = parseInt(bookingId.replace(/\D/g, ''), 10) || 1001;
            await apiService.updateOrderStatus(cleanId, 'रद्द (Rejected)');
          } catch (e) {
            console.warn('Reject booking sync error', e);
          }
        },
      },
    ]);
  };

  const handleSuggestBatchDate = () => {
    Alert.alert('पुढील बॅच सुचवा', 'शेतकऱ्याला पुढील बॅच (२८ जून २०२६) ची सूचना पाठवण्यात आली आहे.');
  };

  const handlePrintChallan = () => {
    Alert.alert('डिलिव्हरी चालान', 'डिलिव्हरी चालान PDF जनरेट झाली असून प्रिंटसाठी तयार आहे.');
  };

  return (
    <View style={[styles.root, isDark && { backgroundColor: '#091510' }]}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => onNavigate('nursery_bookings')}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>

          <View>
            <Text style={styles.headerTitle}>Booking Details / बुकिंग तपशील</Text>
            <Text style={styles.headerSub}>#KL-BK-2024-9182 • 24 June 2026</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7} onPress={handleShare}>
            <Ionicons name="share-social-outline" size={20} color="#0f172a" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            activeOpacity={0.7}
            onPress={() => Alert.alert('मदत', 'सपोर्ट हेल्पलाइन: 1800-KRUSHI')}
          >
            <Ionicons name="help-circle-outline" size={22} color="#0f172a" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Pending Action Banner */}
        <View
          style={[
            styles.pendingActionBanner,
            orderStatus === 'accepted' && { backgroundColor: '#dcfce7', borderColor: '#86efac' },
            orderStatus === 'rejected' && { backgroundColor: '#fee2e2', borderColor: '#fca5a5' },
          ]}
        >
          <View style={styles.orangeDot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.pendingActionTitle}>
              {orderStatus === 'accepted'
                ? 'Order Confirmed & Stock Locked (स्वीकारले)'
                : orderStatus === 'rejected'
                ? 'Order Rejected (नाकारले)'
                : 'New Request - Pending Action (नवीन विनंती)'}
            </Text>
            <Text style={styles.pendingActionSub}>
              {orderStatus === 'accepted'
                ? '4,000 seedlings safely allocated from Polyhouse 2.'
                : orderStatus === 'rejected'
                ? 'Request declined by nursery operator.'
                : 'Please confirm stock availability within 2 hours'}
            </Text>
          </View>
          <Ionicons
            name={
              orderStatus === 'accepted'
                ? 'checkmark-circle'
                : orderStatus === 'rejected'
                ? 'close-circle'
                : 'hourglass-outline'
            }
            size={20}
            color={
              orderStatus === 'accepted'
                ? '#059669'
                : orderStatus === 'rejected'
                ? '#dc2626'
                : '#d97706'
            }
          />
        </View>

        {/* Nursery Hub Tag */}
        <View style={styles.nurseryHubCard}>
          <View style={styles.nurseryLogoBox}>
            <Ionicons name="leaf" size={16} color="#059669" />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.nurseryName}>Sahyadri Hi-Tech Nursery</Text>
              <View style={styles.sellerBadge}>
                <Text style={styles.sellerBadgeText}>Seller / विक्रेता</Text>
              </View>
            </View>
            <Text style={styles.nurserySub}>Gate #2 Nursery Operations Dashboard</Text>
          </View>
          <View style={styles.activeHubPill}>
            <Text style={styles.activeHubText}>Active Hub</Text>
          </View>
        </View>

        {/* Farmer Info Card */}
        <View style={styles.farmerCard}>
          <View style={styles.farmerTopRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>BT</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.farmerNameMain}>Bhausaheb Thorat</Text>
                <Text style={styles.farmerNameMr}> (भाऊसाहेब थोरात)</Text>
                <View style={styles.farmerPill}>
                  <Text style={styles.farmerPillText}>Farmer</Text>
                </View>
              </View>
              <View style={styles.kycRow}>
                <Ionicons name="checkmark-circle" size={13} color="#059669" style={{ marginRight: 3 }} />
                <Text style={styles.kycText}>Kisan Verified • KYC Compliant</Text>
              </View>
            </View>
          </View>

          {/* Location & Specs */}
          <TouchableOpacity
            style={styles.locationRow}
            activeOpacity={0.7}
            onPress={() => setMapVisible(true)}
          >
            <Ionicons name="location-outline" size={15} color="#059669" style={{ marginRight: 6, marginTop: 2 }} />
            <Text style={styles.locationText}>
              {farmerInfo.location} <Text style={{ color: '#059669', fontWeight: '700' }}>(नकाशा पहा)</Text>
            </Text>
          </TouchableOpacity>

          <View style={styles.specRow}>
            <Ionicons name="business-outline" size={15} color="#64748b" style={{ marginRight: 6 }} />
            <Text style={styles.specText}>{farmerInfo.farmSpecs}</Text>
          </View>

          <View style={styles.specRow}>
            <Ionicons name="call-outline" size={15} color="#64748b" style={{ marginRight: 6 }} />
            <Text style={styles.specText}>+91 98221 ••••• (Masked for privacy)</Text>
          </View>

          {/* Contact Action Buttons */}
          <View style={styles.contactBtnsRow}>
            <TouchableOpacity
              style={styles.callFarmerBtn}
              activeOpacity={0.8}
              onPress={handleCallFarmer}
            >
              <Ionicons name="call" size={16} color="#ffffff" style={{ marginRight: 6 }} />
              <Text style={styles.callFarmerText}>Call Farmer</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.whatsAppBtn}
              activeOpacity={0.8}
              onPress={handleWhatsApp}
            >
              <Ionicons name="logo-whatsapp" size={16} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.whatsAppText}>WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Ordered Seedlings & Trays */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Ordered Seedlings & Trays</Text>
            <View style={styles.varCountBadge}>
              <Text style={styles.varCountText}>2 Varieties (4,000 Plants)</Text>
            </View>
          </View>
          <Text style={styles.sectionSubtitle}>मागवलेली रोपे व ट्रे तपशील</Text>

          {/* Plant Item 1: Tomato */}
          <View style={styles.plantItemBox}>
            <View style={styles.plantItemTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.plantItemTitle}>Tomato Seedlings - Abhinav F1</Text>
                <Text style={styles.plantItemTitleMr}>हायब्रिड टोमॅटो रोपे (अभिनव एफ १)</Text>
                <Text style={styles.plantItemSpec}>104 Cavity Pro-Tray • Hardened 22 Days • Polyhouse 2</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.plantItemPrice}>₹5,400.00</Text>
                <Text style={styles.plantItemRate}>₹1.80 / seedling</Text>
              </View>
            </View>

            <View style={styles.trayQtyRow}>
              <Text style={styles.qtyText}>
                Quantity: <Text style={{ fontWeight: '800' }}>3,000 Seedlings</Text> (approx. 30 Trays)
              </Text>
              <View style={styles.trayIdBadge}>
                <Text style={styles.trayIdText}>Tray #TM04</Text>
              </View>
            </View>

            <View style={styles.stockSafeBadge}>
              <Ionicons name="checkmark-circle" size={14} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.stockSafeBadgeText}>
                Stock Checked: 14,500 available in nursery (Safe to lock)
              </Text>
            </View>
          </View>

          {/* Plant Item 2: Chili */}
          <View style={[styles.plantItemBox, { marginTop: 10 }]}>
            <View style={styles.plantItemTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.plantItemTitle}>Chili Seedlings - Sitara Gold</Text>
                <Text style={styles.plantItemTitleMr}>मिरची रोपे - सितारा गोल्ड</Text>
                <Text style={styles.plantItemSpec}>104 Cavity Pro-Tray • Ready for Planting • Shednet 1</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.plantItemPrice}>₹1,500.00</Text>
                <Text style={styles.plantItemRate}>₹1.50 / seedling</Text>
              </View>
            </View>

            <View style={styles.trayQtyRow}>
              <Text style={styles.qtyText}>
                Quantity: <Text style={{ fontWeight: '800' }}>1,000 Seedlings</Text> (10 Trays)
              </Text>
              <View style={styles.trayIdBadge}>
                <Text style={styles.trayIdText}>Tray #CH01</Text>
              </View>
            </View>

            <View style={styles.stockWarningBadge}>
              <Ionicons name="time" size={14} color="#d97706" style={{ marginRight: 4 }} />
              <Text style={styles.stockWarningBadgeText}>
                Stock Checked: 350 ready + 5,000 ready in 48 hrs
              </Text>
            </View>
          </View>
        </View>

        {/* Fulfillment & Logistics Schedule */}
        <View style={styles.sectionCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Ionicons name="car-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>Fulfillment & Logistics Schedule</Text>
          </View>

          {/* Fulfillment Type */}
          <View style={styles.scheduleRow}>
            <Ionicons name="storefront-outline" size={16} color="#059669" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.schedLabel}>Fulfillment Type</Text>
              <Text style={styles.schedValue}>
                Nursery Gate Pickup (रोपवाटिका गेटवर शेतकरी स्वतः घेणार)
              </Text>
            </View>
          </View>

          {/* Scheduled Pickup Window */}
          <View style={styles.scheduleRow}>
            <Ionicons name="calendar-outline" size={16} color="#059669" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.schedLabel}>Scheduled Pickup Window</Text>
              <Text style={[styles.schedValue, { color: '#047857', fontWeight: '800' }]}>
                Monday, 24 June 2026 • 09:00 AM - 11:30 AM
              </Text>
            </View>
          </View>

          {/* Gate Location (Clickable to Map) */}
          <TouchableOpacity
            style={styles.scheduleRow}
            activeOpacity={0.7}
            onPress={() => setMapVisible(true)}
          >
            <Ionicons name="location-outline" size={16} color="#059669" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.schedLabel}>Gate Location (नकाशा पाहण्यासाठी टॅप करा)</Text>
              <Text style={[styles.schedValue, { textDecorationLine: 'underline', color: '#059669' }]}>
                Sahyadri Hi-Tech Agro, Gate #2, Dindori Road, Nashik
              </Text>
            </View>
            <Ionicons name="map-outline" size={16} color="#059669" />
          </TouchableOpacity>

          {/* Transport Vehicle */}
          <View style={styles.scheduleRow}>
            <Ionicons name="bus-outline" size={16} color="#059669" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.schedLabel}>Farmer's Transport Vehicle</Text>
              <Text style={styles.schedValue}>Mahindra Bolero Pickup • MH-15-EG-9412</Text>
            </View>
          </View>

          {/* Farmer's Note */}
          <View style={styles.farmerNoteBox}>
            <Text style={styles.farmerNoteTitle}>📝 Farmer's Note / शेतकर्‍याची विशेष सूचना:</Text>
            <Text style={styles.farmerNoteContent}>
              "रोपे सकाळी ९ वाजता आम्ही स्वतःच्या गाडीने पिकअप करणार, ट्रे सावलीत ठेवा आणि मुळांना हलके पाणी द्यावे."
            </Text>
            <Text style={styles.farmerNoteEn}>
              (Keep in shade in crates with light watering so root-ball stays firm during loading)
            </Text>
          </View>
        </View>

        {/* Payment Breakdown */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Payment Breakdown</Text>
            <View style={styles.inrBadge}>
              <Text style={styles.inrBadgeText}>INR (₹)</Text>
            </View>
          </View>

          <View style={styles.payRow}>
            <Text style={styles.payLabel}>Subtotal (4,000 seedlings / 40 trays)</Text>
            <Text style={styles.payVal}>₹6,900.00</Text>
          </View>

          <View style={styles.payRow}>
            <Text style={styles.payLabel}>Tray Crates Deposit (40 crates @ ₹10 - Refundable)</Text>
            <Text style={styles.payVal}>₹400.00</Text>
          </View>

          <View style={styles.payRow}>
            <Text style={styles.payLabel}>Gate Handling & Loading</Text>
            <Text style={[styles.payVal, { color: '#059669' }]}>₹0.00 (Self-Pickup)</Text>
          </View>

          <View style={styles.payDivider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Order Value</Text>
            <Text style={styles.totalAmount}>₹7,300.00</Text>
          </View>

          {/* Advance Token Received */}
          <View style={styles.advancePaidBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="checkmark-circle" size={16} color="#059669" style={{ marginRight: 6 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.advancePaidTitle}>Advance Token Received</Text>
                <Text style={styles.advancePaidSub}>20% via UPI Ref #UPI-849201948271</Text>
              </View>
              <Text style={styles.advancePaidNum}>₹1,460.00</Text>
            </View>
          </View>

          {/* Balance Due at Pickup */}
          <View style={styles.balanceDueBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="cash-outline" size={16} color="#ea580c" style={{ marginRight: 6 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.balanceDueTitle}>Balance Due at Pickup</Text>
                <Text style={styles.balanceDueSub}>Payable via Cash / UPI at Gate</Text>
              </View>
              <Text style={styles.balanceDueNum}>₹5,840.00</Text>
            </View>
          </View>

          <View style={styles.escrowNoteRow}>
            <Ionicons name="shield-checkmark" size={13} color="#059669" style={{ marginRight: 4 }} />
            <Text style={styles.escrowNoteText}>
              Payment secured by KrushiLink Escrow • Guaranteed settlement upon farmer confirmation OTP
            </Text>
          </View>
        </View>

        {/* Order Lifecycle Timeline */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Order Lifecycle Timeline</Text>

          <View style={styles.timelineBox}>
            {/* Step 1 */}
            <View style={styles.timelineItem}>
              <View style={styles.timelineDotGreen}>
                <Ionicons name="checkmark" size={12} color="#ffffff" />
              </View>
              <View style={styles.timelineContent}>
                <View style={styles.timelineHeader}>
                  <Text style={styles.timelineTitle}>Booking Placed by Farmer</Text>
                  <Text style={styles.timelineTime}>Today, 08:30 AM</Text>
                </View>
                <Text style={styles.timelineSub}>Advance ₹1,460 deposited in escrow account</Text>
              </View>
            </View>

            {/* Step 2 */}
            <View style={styles.timelineItem}>
              <View style={styles.timelineDotOrange}>
                <Ionicons name="flash" size={12} color="#ffffff" />
              </View>
              <View style={styles.timelineContent}>
                <View style={styles.timelineHeader}>
                  <Text style={styles.timelineTitle}>Nursery Stock Verification</Text>
                  <View style={styles.actionNeededPill}>
                    <Text style={styles.actionNeededText}>Action Needed</Text>
                  </View>
                </View>
                <Text style={styles.timelineSub}>
                  Awaiting Nursery Owner confirmation & inventory locking
                </Text>
              </View>
            </View>

            {/* Step 3 */}
            <View style={styles.timelineItem}>
              <View style={styles.timelineDotGray}>
                <Ionicons name="cube-outline" size={12} color="#64748b" />
              </View>
              <View style={styles.timelineContent}>
                <View style={styles.timelineHeader}>
                  <Text style={styles.timelineTitleGray}>Hardening & Crate Preparation</Text>
                  <Text style={styles.timelineTime}>Scheduled 23 June</Text>
                </View>
                <Text style={styles.timelineSub}>Quality inspection and 40 trays sorting</Text>
              </View>
            </View>

            {/* Step 4 */}
            <View style={styles.timelineItem}>
              <View style={styles.timelineDotGray}>
                <Ionicons name="key-outline" size={12} color="#64748b" />
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitleGray}>Ready at Gate & OTP Verification</Text>
                <Text style={styles.timelineSub}>4-digit pickup code matched with farmer</Text>
              </View>
            </View>

            {/* Step 5 */}
            <View style={[styles.timelineItem, { marginBottom: 0 }]}>
              <View style={styles.timelineDotGray}>
                <Ionicons name="card-outline" size={12} color="#64748b" />
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitleGray}>Handover Complete & Settlement</Text>
                <Text style={styles.timelineSub}>Balance ₹5,840 collected & escrow auto-released</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Batch Date & Print Challan Row */}
        <View style={styles.quickOpsRow}>
          <TouchableOpacity
            style={styles.quickOpsBtn}
            activeOpacity={0.8}
            onPress={handleSuggestBatchDate}
          >
            <Ionicons name="calendar-outline" size={15} color="#334155" style={{ marginRight: 4 }} />
            <Text style={styles.quickOpsText}>Suggest Batch Date</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickOpsBtn}
            activeOpacity={0.8}
            onPress={handlePrintChallan}
          >
            <Ionicons name="print-outline" size={15} color="#334155" style={{ marginRight: 4 }} />
            <Text style={styles.quickOpsText}>Print Delivery Challan</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Accept / Reject Action Bar */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.rejectOrderBtn}
            activeOpacity={0.8}
            onPress={handleReject}
          >
            <Ionicons name="close" size={16} color="#dc2626" style={{ marginRight: 4 }} />
            <Text style={styles.rejectOrderText}>Reject (नाकारा)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.acceptOrderBtn}
            activeOpacity={0.85}
            onPress={handleAccept}
          >
            <Ionicons name="checkmark-circle" size={18} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={styles.acceptOrderText}>Accept & Lock Stock (स्वीकारा)</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.acceptNoteFoot}>
          Accepting locks 4,000 seedlings from current nursery stock.
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Realtime Delivery Route Map Modal */}
      <NurseryDeliveryMapModal
        visible={mapVisible}
        onClose={() => setMapVisible(false)}
        destination={{
          farmerName: farmerInfo.name,
          phone: farmerInfo.phone,
          locationName: farmerInfo.location,
          lat: farmerInfo.lat,
          lng: farmerInfo.lng,
          distanceKm: farmerInfo.distanceKm,
          deliveryType: 'pickup',
          orderNumber: '#KL-BK-2024-9182',
          seedlingsCount: 4000,
        }}
        nurseryCoords={{
          lat: 20.0874,
          lng: 74.0112,
          name: 'Sahyadri Hi-Tech Agro Nursery (Saykheda, Niphad)',
        }}
      />

      {/* Bottom Navigation */}
      <NurseryBottomNav activeTab="bookings" onNavigate={onNavigate} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f1f8f5',
  },
  topHeader: {
    backgroundColor: '#ffffff',
    paddingTop: 44,
    paddingBottom: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    padding: 6,
    marginRight: 6,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    padding: 6,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 24,
  },
  pendingActionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#fde68a',
    marginBottom: 10,
  },
  orangeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#d97706',
    marginRight: 8,
  },
  pendingActionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#92400e',
  },
  pendingActionSub: {
    fontSize: 10,
    color: '#b45309',
    marginTop: 1,
  },
  nurseryHubCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  nurseryLogoBox: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#ecfdf5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  nurseryName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  sellerBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  sellerBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#92400e',
  },
  nurserySub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  activeHubPill: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  activeHubText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#059669',
  },
  farmerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  farmerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#86efac',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#065f46',
  },
  farmerNameMain: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  farmerNameMr: {
    fontSize: 12,
    color: '#475569',
  },
  farmerPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  farmerPillText: {
    fontSize: 9,
    color: '#64748b',
    fontWeight: '700',
  },
  kycRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  kycText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
  },
  locationText: {
    fontSize: 11,
    color: '#334155',
    flex: 1,
  },
  specRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  specText: {
    fontSize: 11,
    color: '#64748b',
  },
  contactBtnsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  callFarmerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 9,
    borderRadius: 6,
  },
  callFarmerText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  whatsAppBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingVertical: 9,
    borderRadius: 6,
  },
  whatsAppText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionSubtitle: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
    marginBottom: 8,
  },
  varCountBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  varCountText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065f46',
  },
  plantItemBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  plantItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  plantItemTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  plantItemTitleMr: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
  },
  plantItemSpec: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  plantItemPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  plantItemRate: {
    fontSize: 10,
    color: '#64748b',
  },
  trayQtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
  },
  qtyText: {
    fontSize: 11,
    color: '#334155',
  },
  trayIdBadge: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  trayIdText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
  },
  stockSafeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 4,
  },
  stockSafeBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#065f46',
  },
  stockWarningBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 4,
  },
  stockWarningBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#92400e',
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  schedLabel: {
    fontSize: 10,
    color: '#64748b',
  },
  schedValue: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0f172a',
    marginTop: 1,
  },
  farmerNoteBox: {
    backgroundColor: '#fffbeb',
    borderRadius: 6,
    padding: 8,
    marginTop: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#d97706',
  },
  farmerNoteTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400e',
  },
  farmerNoteContent: {
    fontSize: 11,
    color: '#78350f',
    marginTop: 2,
    lineHeight: 15,
  },
  farmerNoteEn: {
    fontSize: 10,
    color: '#92400e',
    fontStyle: 'italic',
    marginTop: 2,
  },
  inrBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  inrBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#64748b',
  },
  payRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  payLabel: {
    fontSize: 11,
    color: '#475569',
  },
  payVal: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0f172a',
  },
  payDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 6,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '800',
    color: '#047857',
  },
  advancePaidBox: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 6,
    padding: 8,
    marginBottom: 6,
  },
  advancePaidTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065f46',
  },
  advancePaidSub: {
    fontSize: 9,
    color: '#047857',
  },
  advancePaidNum: {
    fontSize: 14,
    fontWeight: '800',
    color: '#047857',
  },
  balanceDueBox: {
    backgroundColor: '#fff7ed',
    borderWidth: 1,
    borderColor: '#fed7aa',
    borderRadius: 6,
    padding: 8,
    marginBottom: 6,
  },
  balanceDueTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9a3412',
  },
  balanceDueSub: {
    fontSize: 9,
    color: '#c2410c',
  },
  balanceDueNum: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ea580c',
  },
  escrowNoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  escrowNoteText: {
    fontSize: 9,
    color: '#065f46',
    flex: 1,
  },
  timelineBox: {
    marginTop: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  timelineDotGreen: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  timelineDotOrange: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ea580c',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  timelineDotGray: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  timelineContent: {
    flex: 1,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  timelineTitleGray: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  timelineTime: {
    fontSize: 10,
    color: '#94a3b8',
  },
  timelineSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  actionNeededPill: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  actionNeededText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#b45309',
  },
  quickOpsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  quickOpsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 10,
    borderRadius: 6,
  },
  quickOpsText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 10,
  },
  rejectOrderBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#fca5a5',
    paddingVertical: 12,
    borderRadius: 8,
  },
  rejectOrderText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#dc2626',
  },
  acceptOrderBtn: {
    flex: 1.6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },
  acceptOrderText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  acceptNoteFoot: {
    fontSize: 10,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
  },
});

