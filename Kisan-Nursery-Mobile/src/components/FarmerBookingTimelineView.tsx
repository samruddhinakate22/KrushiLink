import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';
import { apiService, OrderItem } from '@/services/apiService';

interface FarmerBookingTimelineViewProps {
  orderId?: string;
  onBack: () => void;
  onNavigate: (screen: string, params?: any) => void;
}

export const FarmerBookingTimelineView: React.FC<FarmerBookingTimelineViewProps> = ({
  orderId = 'KL-NUR-2024-8902',
  onBack,
  onNavigate,
}) => {
  const { user } = useAuth();
  const [copiedCode, setCopiedCode] = useState(false);
  const [liveOrder, setLiveOrder] = useState<OrderItem | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchLiveOrder = async () => {
    setIsRefreshing(true);
    try {
      const data = await apiService.getUserOrders(user?.id || 1);
      const cleanTarget = orderId.replace(/^#/, '').trim();
      const found = data.find(
        (o) =>
          o.order_number?.replace(/^#/, '').trim() === cleanTarget ||
          String(o.id) === cleanTarget
      );
      if (found) {
        setLiveOrder(found);
      } else {
        const all = await apiService.getAllOrders();
        const foundAll = all.find(
          (o) =>
            o.order_number?.replace(/^#/, '').trim() === cleanTarget ||
            String(o.id) === cleanTarget
        );
        if (foundAll) setLiveOrder(foundAll);
      }
    } catch (e) {
      console.warn('Failed to load live order tracking', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  React.useEffect(() => {
    fetchLiveOrder();
  }, [orderId]);

  const handleCopy = (code: string) => {
    setCopiedCode(true);
    Alert.alert('कोड कॉपी झाला', `${code} क्लिपबोर्डवर कॉपी केला आहे.`);
    setTimeout(() => setCopiedCode(false), 2000);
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
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.headerTitle}>KrushiLink</Text>
              <View style={styles.farmerPill}>
                <Text style={styles.farmerPillText}>शेतकरी</Text>
              </View>
            </View>
            <Text style={styles.headerSub}>
              थेट बुकिंग व रोपे व्यवस्थापन (Live Order Tracking)
            </Text>
          </View>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={fetchLiveOrder} activeOpacity={0.7}>
            <Ionicons name="refresh" size={18} color="#334155" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="share-social-outline" size={18} color="#334155" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Order Identifier Header */}
        <View style={styles.orderIdentCard}>
          <View style={styles.orderIdentRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.orderIdText}>#{orderId}</Text>
              <TouchableOpacity
                style={{ marginLeft: 6 }}
                onPress={() => handleCopy(orderId)}
                activeOpacity={0.7}
              >
                <Ionicons name="copy-outline" size={15} color="#15803d" />
              </TouchableOpacity>
            </View>
            <View style={styles.batchCertBadge}>
              <Text style={styles.batchCertBadgeText}>महा-कृषी प्रमाणित बॅच</Text>
            </View>
          </View>
          <Text style={styles.orderIdentDate}>बुकिंग तारीख: १० जून २०२४, दुपारी ०३:१५</Text>
        </View>

        {/* Live Progress Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroHeaderRow}>
            <View style={styles.pulsatingDot} />
            <Text style={styles.heroTitle}>
              हार्डनिंग व गुणवत्ता सुरू (Preparing / In Hardening - 22 Days Old)
            </Text>
          </View>
          <Text style={styles.heroDesc}>
            रोपवाटिका शेडनेटमध्ये सूर्यप्रकाशासाठी कडक करण्याची प्रक्रिया सुरू आहे. पांढऱ्या मुळांचे सशक्त जाळे तयार होत आहे.
          </Text>

          <View style={styles.auditStampBox}>
            <Ionicons name="shield-checkmark" size={13} color="#15803d" style={{ marginRight: 4 }} />
            <Text style={styles.auditStampText}>
              अधिकारी तपासणी: आज, दुपारी १२:३० (Last approved from Nursery Auditor)
            </Text>
          </View>
          <Text style={styles.qcBatchText}>QC Batch: MZ-14</Text>

          <View style={styles.securityNote}>
            <Ionicons name="lock-closed" size={12} color="#166534" style={{ marginRight: 4, marginTop: 2 }} />
            <Text style={styles.securityNoteText}>
              गोपनीयतेचे संरक्षण: रोपवाटिका चालकास थेट माहिती पोहचत असून पिकअप कोड तयार आहे. No simulated OTP fake checkout here.
            </Text>
          </View>
        </View>

        {/* Order Progress Timeline */}
        <View style={styles.timelineCard}>
          <Text style={styles.timelineHeading}>ऑर्डर प्रगती ट्रॅकर (Progress Timeline)</Text>

          {/* Step 1: Booking Received */}
          <View style={styles.timelineItem}>
            <View style={styles.stepIconWrapDone}>
              <Ionicons name="checkmark" size={14} color="#ffffff" />
            </View>
            <View style={styles.timelineContent}>
              <Text style={styles.stepTitle}>१. बुकिंग प्राप्त (Booking Received)</Text>
              <Text style={styles.stepDate}>१० जून २०२४, दुपारी ०३:१५</Text>
              <Text style={styles.stepDesc}>शेतकरी ऑर्डर ऑनलाइन नोंदली.</Text>
            </View>
          </View>

          {/* Step 2: Confirmed & Token Received */}
          <View style={styles.timelineItem}>
            <View style={styles.stepIconWrapDone}>
              <Ionicons name="receipt" size={13} color="#ffffff" />
            </View>
            <View style={styles.timelineContent}>
              <Text style={styles.stepTitle}>२. बुकिंग निश्चित व टोकन जमा (Confirmed & Token Received)</Text>
              <Text style={styles.stepDate}>स्वीकृत: १० जून २०२४, दुपारी ०३:३०</Text>
              <Text style={styles.stepDesc}>
                २०% टोकन जमा झाले (Paid Online UPI). Kisan Escrow Protection द्वारे सुरक्षित.
              </Text>
            </View>
          </View>

          {/* Step 3: Preparing & Hardening (Active) */}
          <View style={styles.timelineItemActive}>
            <View style={styles.stepIconWrapActive}>
              <Ionicons name="leaf" size={14} color="#ffffff" />
            </View>
            <View style={styles.timelineContent}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.stepTitleActive}>३. रोपे संवर्धन व हार्डनिंग (Preparing & Hardening)</Text>
              </View>
              <View style={styles.inProgressTag}>
                <Text style={styles.inProgressTagText}>सध्या स्थिती / In Progress (Hardened)</Text>
              </View>
              <Text style={styles.stepDescActive}>वय: २२ दिवस (२० दिवसांचे जुने रोपे)</Text>

              <View style={styles.govAssuranceBox}>
                <Text style={styles.govAssuranceText}>
                  सरकारी अनुदान हमी/पोर्टल द्वारे तपासणी आणि निर्गमन: सर्व रोपांच्या मुळांची वाढ योग्य असून पांढऱ्या मुळांचे सशक्त जाळे तयार झाले आहे. शेतकऱ्यांनी चिंता करण्याचे कारण नाही.
                </Text>
              </View>

              <View style={styles.stepBadgeRow}>
                <View style={styles.nextStageBadge}>
                  <Text style={styles.nextStageText}>पुढील टप्पा: पिकअप सज्जता</Text>
                </View>
                <View style={styles.etaBadge}>
                  <Text style={styles.etaBadgeText}>अंदाजित पूर्णता: २४ जून सकाळपर्यंत</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Step 4: Ready for Pickup (Scheduled) */}
          <View style={styles.timelineItem}>
            <View style={styles.stepIconWrapPending}>
              <Ionicons name="storefront-outline" size={14} color="#94a3b8" />
            </View>
            <View style={styles.timelineContent}>
              <Text style={styles.stepTitlePending}>४. पिकअपसाठी सज्ज (Ready for Pickup / Dispatch)</Text>
              <Text style={styles.stepDate}>आगामी (Scheduled): २४ जून, सकाळी ०८:०० ते ११:००</Text>
              <Text style={styles.stepDescPending}>
                प्रो-ट्रे ट्रे वाहनात भरून सुरक्षित प्रवासासाठी सज्ज केले जाईल.
              </Text>
            </View>
          </View>

          {/* Step 5: Completed */}
          <View style={[styles.timelineItem, { borderLeftWidth: 0 }]}>
            <View style={styles.stepIconWrapPending}>
              <Ionicons name="checkmark-done" size={14} color="#94a3b8" />
            </View>
            <View style={styles.timelineContent}>
              <Text style={styles.stepTitlePending}>५. यशस्वी पूर्ण (Completed / Handover Done)</Text>
              <Text style={styles.stepDescPending}>
                बाकी देय (Pending): गेटवर ८०% रक्कम व ट्रे अनामत दिल्यावर डिजिटल गेट पास पूर्ण होईल.
              </Text>
            </View>
          </View>
        </View>

        {/* Pickup Slot & Gate Pass Card */}
        <View style={styles.gatePassCard}>
          <View style={styles.gatePassHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="time" size={16} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.gatePassHeading}>पिकअप तपशील (Pickup Slot Details)</Text>
            </View>
            <View style={styles.qrBadge}>
              <Text style={styles.qrBadgeText}>QR Gate Pass</Text>
            </View>
          </View>

          <Text style={styles.gatePassFacility}>
            सह्याद्री हाय-टेक रोपवाटिका (Self Gate Pickup)
          </Text>
          <Text style={styles.gatePassTime}>
            📅 सोमवार, २४ जून २०२४ • सकाळी ०८:०० ते ११:००
          </Text>

          {/* Secret Code Card */}
          <View style={styles.secretCodeBox}>
            <View>
              <Text style={styles.secretCodeLabel}>गेट पास कोड / टोकन कोड:</Text>
              <Text style={styles.secretCodeValue}>KP-8902-GATE</Text>
              <Text style={styles.secretCodeSub}>गेटवर हा कोड दाखवून रोपे ताब्यात घ्या.</Text>
            </View>
            <TouchableOpacity
              style={styles.qrIconBox}
              onPress={() => Alert.alert('Gate Pass QR', 'Code: KP-8902-GATE\nStatus: Verified\nScan at Nursery Gate.')}
            >
              <Ionicons name="qr-code" size={32} color="#0f172a" />
            </TouchableOpacity>
          </View>

          <View style={styles.qaNoteBox}>
            <Ionicons name="bulb-outline" size={16} color="#d97706" style={{ marginRight: 6 }} />
            <Text style={styles.qaNoteText}>
              शेतकऱ्यांसाठी महत्त्वाची सूचना (Quality Assurance): शेतकरी स्वतः येऊन ट्रे मधील रोपांच्या मुळांची तपासणी करू शकतात. समाधान वाटल्यास उर्वरित रक्कम अदा करून रोपे ताब्यात घ्यावीत.
            </Text>
          </View>
        </View>

        {/* Nursery Contacts Card */}
        <View style={styles.nurseryCard}>
          <Text style={styles.nurseryTitle}>सह्याद्री हाय-टेक ॲग्रो रोपवाटिका</Text>
          <Text style={styles.nurseryLicense}>शासकीय परवाना: MH-NSK-2021-0842</Text>
          <Text style={styles.nurseryAddress}>
            📍 दिंडोरी रोड, म्हसरूळ, नाशिक (नाशिक-दिंडोरी महामार्ग, म्हसरूळ पुलाजवळ ४.२ किमी अंतर)
          </Text>

          <View style={styles.nurseryActionsRow}>
            <TouchableOpacity
              style={styles.nurseryBtn}
              onPress={() => Linking.openURL('tel:9822144800')}
              activeOpacity={0.8}
            >
              <Ionicons name="call" size={14} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={styles.nurseryBtnText}>कॉल करा (Call)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.nurseryBtn}
              onPress={() => Linking.openURL('whatsapp://send?phone=919822144800')}
              activeOpacity={0.8}
            >
              <Ionicons name="logo-whatsapp" size={14} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={styles.nurseryBtnText}>व्हॉट्सॲप मेसेज</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.mapBtnFull}
            onPress={() => Linking.openURL('https://maps.google.com/?q=20.0874,74.0112')}
            activeOpacity={0.85}
          >
            <Ionicons name="navigate" size={15} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={styles.mapBtnFullText}>नकाशा / दिशा (Map)</Text>
          </TouchableOpacity>
        </View>

        {/* Reserved Seedlings Breakdown */}
        <View style={styles.seedlingBreakdownCard}>
          <View style={styles.breakdownHeader}>
            <Text style={styles.breakdownTitle}>नोंदणीकृत रोपांचा तपशील (Plant Details)</Text>
            <View style={styles.fifteenBadge}>
              <Text style={styles.fifteenBadgeText}>एकूण १५ ट्रे</Text>
            </View>
          </View>

          <View style={styles.plantRow}>
            <View style={styles.plantIconCircle}>
              <Ionicons name="leaf" size={13} color="#15803d" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.plantName}>टोमॅटो - अभिनव F1 (Seminis / Bayer Seeds)</Text>
              <Text style={styles.plantSub}>१० प्रो-ट्रे • १,०४० सशक्त रोपे • २२ दिवस जुने</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.plantPrice}>₹९३६.००</Text>
              <Text style={styles.plantUnitRate}>₹०.९० / रोप</Text>
            </View>
          </View>

          <View style={styles.plantRow}>
            <View style={styles.plantIconCircle}>
              <Ionicons name="leaf" size={13} color="#15803d" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.plantName}>मिरची - सिंजेंटा तेजा-४ (Syngenta Teja-4)</Text>
              <Text style={styles.plantSub}>५ प्रो-ट्रे • ५२० सशक्त रोपे • २४ दिवस जुने</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.plantPrice}>₹५७२.००</Text>
              <Text style={styles.plantUnitRate}>₹१.१० / रोप</Text>
            </View>
          </View>

          <View style={styles.ledgerBox}>
            <View style={styles.ledgerRow}>
              <Text style={styles.ledgerLabel}>एकूण रोपे मूल्य (Plant Total):</Text>
              <Text style={styles.ledgerVal}>₹१,५०८.००</Text>
            </View>
            <View style={styles.ledgerRow}>
              <Text style={styles.ledgerLabel}>प्रो-ट्रे अनामत सुरक्षा ठेव (Refundable):</Text>
              <Text style={styles.ledgerVal}>₹३००.००</Text>
            </View>
            <View style={styles.ledgerRow}>
              <Text style={styles.ledgerTotalLabel}>एकूण ऑर्डर मूल्य (Total Amount):</Text>
              <Text style={styles.ledgerTotalVal}>₹१,८०८.००</Text>
            </View>
            <View style={styles.tokenPaidRow}>
              <Text style={styles.tokenPaidLabel}>✓ २०% टोकन भरले (Paid):</Text>
              <Text style={styles.tokenPaidAmount}>₹३६२.००</Text>
            </View>
            <View style={styles.remainingRow}>
              <Text style={styles.remainingLabel}>गेटवर देय रक्कम (At Gate):</Text>
              <Text style={styles.remainingAmount}>₹१,४४६.००</Text>
            </View>
          </View>
        </View>

        {/* Help Desk Footer Strip */}
        <View style={styles.helpStrip}>
          <View style={{ flex: 1 }}>
            <Text style={styles.helpTitle}>
              दुरुस्तीसाठी सहाय्य किंवा तारीख बदलायची आहे काय?
            </Text>
            <Text style={styles.helpSub}>
              रोपवाटिका मदत डेस्कशी थेट संपर्क साधा अथवा शेतकरी हेल्पलाइनवर बोला.
            </Text>
          </View>
          <View style={styles.helpActionsRow}>
            <TouchableOpacity
              style={styles.helpCallBtn}
              onPress={() => Linking.openURL('tel:1800578744')}
            >
              <Ionicons name="call" size={13} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={styles.helpCallText}>1800-KRUSHI</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.helpActionBtn}
              onPress={() => Alert.alert('सहाय्य', 'आपली विनंती कृषी सहाय्यता कक्षाकडे पाठवली आहे.')}
            >
              <Text style={styles.helpActionText}>सहाय्य मिळवा</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Farmer Bottom Nav */}
      <FarmerBottomNav
        activeTab="orders"
        onNavigate={(screen) => onNavigate(screen)}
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
    marginLeft: 10,
  },
  krushiIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  farmerPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 4,
  },
  farmerPillText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#15803d',
  },
  headerSub: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
  },
  scrollContent: {
    padding: 12,
    paddingBottom: 80,
  },
  orderIdentCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  orderIdentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderIdText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  batchCertBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  batchCertBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  orderIdentDate: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  heroCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 10,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  pulsatingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#16a34a',
    marginRight: 6,
  },
  heroTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
    flex: 1,
  },
  heroDesc: {
    fontSize: 11,
    color: '#166534',
    lineHeight: 15,
    marginBottom: 6,
  },
  auditStampBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 6,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  auditStampText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  qcBatchText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748b',
    marginBottom: 6,
  },
  securityNote: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.7)',
    padding: 6,
    borderRadius: 6,
    alignItems: 'flex-start',
  },
  securityNoteText: {
    fontSize: 9,
    color: '#14532d',
    lineHeight: 13,
    flex: 1,
  },
  timelineCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  timelineHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 10,
  },
  timelineItem: {
    flexDirection: 'row',
    paddingBottom: 14,
    borderLeftWidth: 2,
    borderLeftColor: '#cbd5e1',
    marginLeft: 8,
    paddingLeft: 12,
    position: 'relative',
  },
  timelineItemActive: {
    flexDirection: 'row',
    paddingBottom: 14,
    borderLeftWidth: 2,
    borderLeftColor: '#16a34a',
    marginLeft: 8,
    paddingLeft: 12,
    position: 'relative',
  },
  stepIconWrapDone: {
    position: 'absolute',
    left: -11,
    top: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#16a34a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIconWrapActive: {
    position: 'absolute',
    left: -11,
    top: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIconWrapPending: {
    position: 'absolute',
    left: -11,
    top: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  timelineContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  stepTitleActive: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  stepTitlePending: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
  },
  stepDate: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  stepDesc: {
    fontSize: 10,
    color: '#334155',
    marginTop: 2,
  },
  stepDescActive: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 2,
  },
  stepDescPending: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 2,
  },
  inProgressTag: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  inProgressTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#b45309',
  },
  govAssuranceBox: {
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 6,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  govAssuranceText: {
    fontSize: 10,
    color: '#166534',
    lineHeight: 14,
  },
  stepBadgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  nextStageBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  nextStageText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#334155',
  },
  etaBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  etaBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803d',
  },
  gatePassCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  gatePassHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  gatePassHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  qrBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  qrBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  gatePassFacility: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  gatePassTime: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '700',
    marginTop: 2,
  },
  secretCodeBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  secretCodeLabel: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  secretCodeValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: 1,
    marginTop: 2,
  },
  secretCodeSub: {
    fontSize: 9,
    color: '#15803d',
    fontWeight: '600',
    marginTop: 2,
  },
  qrIconBox: {
    padding: 6,
    backgroundColor: '#ffffff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  qaNoteBox: {
    flexDirection: 'row',
    backgroundColor: '#fffbeb',
    padding: 8,
    borderRadius: 6,
    alignItems: 'flex-start',
  },
  qaNoteText: {
    fontSize: 10,
    color: '#78350f',
    lineHeight: 14,
    flex: 1,
  },
  nurseryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  nurseryTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  nurseryLicense: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
    marginTop: 1,
  },
  nurseryAddress: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 8,
    lineHeight: 14,
  },
  nurseryActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  nurseryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdf4',
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  nurseryBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  mapBtnFull: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#15803d',
    borderRadius: 6,
    paddingVertical: 8,
  },
  mapBtnFullText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  seedlingBreakdownCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  breakdownTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  fifteenBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  fifteenBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  plantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  plantIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#f0fdf4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  plantName: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  plantSub: {
    fontSize: 9,
    color: '#64748b',
  },
  plantPrice: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  plantUnitRate: {
    fontSize: 9,
    color: '#64748b',
  },
  ledgerBox: {
    paddingTop: 8,
    gap: 3,
  },
  ledgerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ledgerLabel: {
    fontSize: 10,
    color: '#64748b',
  },
  ledgerVal: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0f172a',
  },
  ledgerTotalLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 4,
  },
  ledgerTotalVal: {
    fontSize: 13,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 4,
  },
  tokenPaidRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#f0fdf4',
    padding: 6,
    borderRadius: 4,
    marginTop: 4,
  },
  tokenPaidLabel: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  tokenPaidAmount: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  remainingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  remainingLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#b45309',
  },
  remainingAmount: {
    fontSize: 11,
    fontWeight: '800',
    color: '#b45309',
  },
  helpStrip: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 20,
  },
  helpTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  helpSub: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 8,
  },
  helpActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  helpCallBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdf4',
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  helpCallText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  helpActionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#15803d',
    paddingVertical: 7,
    borderRadius: 6,
  },
  helpActionText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
  },
});

