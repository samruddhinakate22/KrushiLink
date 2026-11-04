import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { NurseryBottomNav } from './NurseryBottomNav';

interface NurseryNotificationsViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const NurseryNotificationsView: React.FC<NurseryNotificationsViewProps> = ({
  onNavigate,
}) => {
  const { language } = useAuth();
  const { isDark } = useTheme();

  const [activeFilter, setActiveFilter] = useState<'all' | 'bookings' | 'stock' | 'payment' | 'reviews'>('all');
  const [readAll, setReadAll] = useState(false);

  const handleAcceptQuick = (orderId: string) => {
    Alert.alert('ऑर्डर स्वीकारली', `${orderId} ची विनंती स्वीकारली असून साठा सुरक्षितरीत्या लॉक झाला आहे.`);
  };

  const handleViewCertificate = () => {
    Alert.alert(
      'रोपवाटिका परवाना (Nursery License)',
      'परवाना क्रमांक: MH-NSK-2021-0042\nकृषी आयुक्तालय, महाराष्ट्र शासन प्रमाणित.\nवैधता: ३१ मार्च २०२६ पर्यंत.'
    );
  };

  const handleViewReceipt = () => {
    Alert.alert(
      'पेमेंट पावती (Payment Receipt)',
      'NEFT UTR: 1189202103\nरक्कम: ₹34,500.00\nखाते: HDFC Bank A/C **4512\nकंपनी: सह्याद्री फार्मर प्रोड्यूसर कंपनी'
    );
  };

  const handlePreferences = () => {
    Alert.alert(
      'सूचना सेटिंग्ज',
      'ध्वनी अलर्ट: चालू\nएसएमएस: सक्रिय\nव्हॉट्सॲप अलर्ट्स: होय'
    );
  };

  return (
    <View style={[styles.root, isDark && { backgroundColor: '#091510' }]}>
      {/* Operator Mode Bar */}
      <View style={styles.operatorBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={styles.greenLiveDot} />
          <Text style={styles.operatorText}>रोपवाटिका मोड - Nursery Operator Mode</Text>
        </View>
        <TouchableOpacity
          style={styles.operatorUserBtn}
          onPress={() => Alert.alert('ऑपरेटर', 'सध्याचे लॉगिन: निकम (मुख्य व्यवस्थापक)')}
        >
          <Ionicons name="person-circle-outline" size={14} color="#ffffff" style={{ marginRight: 3 }} />
          <Text style={styles.operatorUserText}>लॉगिन: निकम</Text>
        </TouchableOpacity>
      </View>

      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => onNavigate('nursery_dashboard')}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>

          <View>
            <Text style={styles.headerTitle}>सूचना व नोटिफिकेशन्स</Text>
            <Text style={styles.headerSub}>Nursery Order & Stock Alerts</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          {!readAll && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>९ नवीन सूचना</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.markReadBtn}
            activeOpacity={0.7}
            onPress={() => {
              setReadAll(true);
              Alert.alert('सर्व सूचना वाचल्या', 'सर्व नोटिफिकेशन्स वाचले म्हणून चिन्हांकित झाले.');
            }}
          >
            <Ionicons name="checkmark-done" size={15} color="#059669" style={{ marginRight: 2 }} />
            <Text style={styles.markReadText}>वाचले</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {[
            { key: 'all', label: 'सर्व (All 18)' },
            { key: 'bookings', label: 'बुकिंग (Bookings) 8' },
            { key: 'stock', label: 'साठा (Stock Alert) 4' },
            { key: 'payment', label: 'पेमेंट (Payment) 4' },
            { key: 'reviews', label: 'अभिप्राय (Reviews) 2' },
          ].map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterChip, activeFilter === f.key && styles.filterChipActive]}
              onPress={() => setActiveFilter(f.key as any)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  activeFilter === f.key && styles.filterChipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Group 1: आज (Today) */}
        <View style={styles.groupHeaderRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles.todayBullet} />
            <Text style={styles.groupHeaderTitle}>आज (Today)</Text>
          </View>
          <Text style={styles.groupHeaderCount}>४ नवीन संदेश</Text>
        </View>

        <View style={{ gap: 10 }}>
          {/* Notification 1: Booking Request */}
          {(activeFilter === 'all' || activeFilter === 'bookings') && (
            <View style={[styles.notifCard, !readAll && styles.notifCardUnread]}>
              <View style={styles.notifTopRow}>
                <View style={styles.notifIconCircleGreen}>
                  <Ionicons name="receipt-outline" size={16} color="#059669" />
                </View>

                <View style={{ flex: 1, marginLeft: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={styles.bookingTypePill}>
                      <Text style={styles.bookingTypePillText}>नवीन बुकिंग • New Request</Text>
                    </View>
                    <View style={styles.urgentOrderBadge}>
                      <Text style={styles.urgentOrderBadgeText}>★ तातडीची ऑर्डर</Text>
                    </View>
                  </View>

                  <Text style={styles.notifTitle}>नवीन रोपवाटिका बुकिंग विनंती (#KL-BK-9182)</Text>
                  <Text style={styles.notifBody}>
                    <Text style={{ fontWeight: '800' }}>भाऊसाहेब थोरात</Text> यांनी ३,००० अभिनव F1 टोमॅटो रोपे (३० ट्रे) बुक केली आहेत. पिकअप तारीख: <Text style={{ fontWeight: '700' }}>२४ जून, सकाळी ९:०० AM</Text>.
                  </Text>
                </View>
              </View>

              <View style={styles.notifFooterRow}>
                <Text style={styles.notifTime}>२ मिनिटांपूर्वी • Advance ₹१,४६० जमा</Text>
                <View style={styles.notifActionBtns}>
                  <TouchableOpacity
                    style={styles.acceptNotifBtn}
                    activeOpacity={0.8}
                    onPress={() => handleAcceptQuick('#KL-BK-9182')}
                  >
                    <Ionicons name="checkmark" size={13} color="#ffffff" style={{ marginRight: 3 }} />
                    <Text style={styles.acceptNotifBtnText}>स्वीकारा (Accept)</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.detailsNotifBtn}
                    activeOpacity={0.8}
                    onPress={() => onNavigate('nursery_booking_details', { bookingId: '#KL-BK-2024-9182' })}
                  >
                    <Text style={styles.detailsNotifBtnText}>तपशील पहा &gt;</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {/* Notification 2: Payment Received */}
          {(activeFilter === 'all' || activeFilter === 'payment') && (
            <View style={styles.notifCard}>
              <View style={styles.notifTopRow}>
                <View style={styles.notifIconCircleEmerald}>
                  <Ionicons name="cash-outline" size={16} color="#10b981" />
                </View>

                <View style={{ flex: 1, marginLeft: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={styles.paymentTypePill}>
                      <Text style={styles.paymentTypePillText}>पेमेंट जमा • Payment</Text>
                    </View>
                    <View style={styles.verifiedNeftBadge}>
                      <Text style={styles.verifiedNeftBadgeText}>NEFT Verified</Text>
                    </View>
                  </View>

                  <Text style={styles.notifTitle}>खात्यात ₹३४,५०० NEFT रक्कम जमा झाली</Text>
                  <Text style={styles.notifBody}>
                    सह्याद्री फार्मर प्रोड्यूसर कंपनीची बल्क टोमॅटो रोपे ऑर्डर (#KL-BK-8910) साठी थेट बँक खात्यात वर्ग करण्यात आली.
                  </Text>
                </View>
              </View>

              <View style={styles.notifFooterRow}>
                <Text style={styles.notifTime}>१ तासापूर्वी • HDFC Bank A/C **4512</Text>
                <TouchableOpacity
                  style={styles.viewReceiptBtn}
                  activeOpacity={0.8}
                  onPress={handleViewReceipt}
                >
                  <Ionicons name="receipt-outline" size={13} color="#065f46" style={{ marginRight: 3 }} />
                  <Text style={styles.viewReceiptBtnText}>पावती पहा (View Receipt)</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Notification 3: Stock Alert */}
          {(activeFilter === 'all' || activeFilter === 'stock') && (
            <View style={[styles.notifCard, styles.notifCardAlert]}>
              <View style={styles.notifTopRow}>
                <View style={styles.notifIconCircleOrange}>
                  <Ionicons name="warning-outline" size={16} color="#dc2626" />
                </View>

                <View style={{ flex: 1, marginLeft: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={styles.stockAlertPill}>
                      <Text style={styles.stockAlertPillText}>कमी साठा • Stock Alert</Text>
                    </View>
                    <View style={styles.stockLeftPill}>
                      <Text style={styles.stockLeftPillText}>शिल्लक: ३५० रोपे</Text>
                    </View>
                  </View>

                  <Text style={[styles.notifTitle, { color: '#dc2626' }]}>
                    कमी साठा इशारा: मिरची रोपे (सितारा गोल्ड)
                  </Text>
                  <Text style={styles.notifBody}>
                    शेडनेट १ मधील तयार रोपे केवळ <Text style={{ fontWeight: '800' }}>३५० शिल्लक</Text> आहेत. पुढील बॅच २८ जून रोजी तयार होईल. उपलब्ध साठा तातडीने अपडेट करा.
                  </Text>
                </View>
              </View>

              <View style={styles.notifFooterRow}>
                <Text style={styles.notifTime}>३ तासापूर्वी • Stock Shortfall Danger</Text>
                <TouchableOpacity
                  style={styles.manageStockBtn}
                  activeOpacity={0.8}
                  onPress={() => onNavigate('nursery_inventory')}
                >
                  <Ionicons name="cube-outline" size={13} color="#ffffff" style={{ marginRight: 4 }} />
                  <Text style={styles.manageStockBtnText}>इन्व्हेंटरी व्यवस्थापित करा</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Notification 4: New Review */}
          {(activeFilter === 'all' || activeFilter === 'reviews') && (
            <View style={styles.notifCard}>
              <View style={styles.notifTopRow}>
                <View style={styles.notifIconCircleYellow}>
                  <Ionicons name="chatbubble-ellipses-outline" size={16} color="#d97706" />
                </View>

                <View style={{ flex: 1, marginLeft: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={styles.reviewTypePill}>
                      <Text style={styles.reviewTypePillText}>अभिप्राय • New 5★ Review</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginLeft: 6 }}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Ionicons key={s} name="star" size={11} color="#f59e0b" />
                      ))}
                    </View>
                  </View>

                  <Text style={styles.notifTitle}>संजय शिंदे यांनी ५-स्टार रेटिंग दिली</Text>
                  <View style={styles.quoteBox}>
                    <Text style={styles.quoteText}>
                      "शेडनेट रोपांची लागवड पूर्ण, एकही रोप सुकले नाही, उत्कृष्ट मुळे आणि टवटवीत रोपे"
                    </Text>
                    <Text style={styles.quotePhotos}>📷 २ फोटो जोडले आहेत</Text>
                  </View>
                </View>
              </View>

              <View style={styles.notifFooterRow}>
                <Text style={styles.notifTime}>५ तासापूर्वी • Sitara Gold Chili</Text>
                <TouchableOpacity
                  style={styles.replyReviewBtn}
                  activeOpacity={0.8}
                  onPress={() => onNavigate('nursery_reviews')}
                >
                  <Ionicons name="arrow-undo-outline" size={13} color="#065f46" style={{ marginRight: 3 }} />
                  <Text style={styles.replyReviewBtnText}>उत्तर द्या (Reply to Farmer)</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Group 2: काल व पूर्वी (Yesterday & Earlier) */}
        <View style={[styles.groupHeaderRow, { marginTop: 16 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.todayBullet, { backgroundColor: '#94a3b8' }]} />
            <Text style={styles.groupHeaderTitle}>काल व पूर्वी (Yesterday & Earlier)</Text>
          </View>
          <Text style={styles.groupHeaderCount}>वाचलेले अभिलेख</Text>
        </View>

        <View style={{ gap: 10 }}>
          {/* Notification 5: Gate Pickup */}
          {(activeFilter === 'all' || activeFilter === 'bookings') && (
            <View style={styles.notifCardMuted}>
              <View style={styles.notifTopRow}>
                <View style={styles.notifIconCircleGray}>
                  <Ionicons name="car-outline" size={16} color="#475569" />
                </View>

                <View style={{ flex: 1, marginLeft: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={styles.grayTypePill}>
                      <Text style={styles.grayTypePillText}>गेट पिकअप • Gate Pickup</Text>
                    </View>
                    <View style={styles.completeBadge}>
                      <Text style={styles.completeBadgeText}>✓ पूर्ण झाले</Text>
                    </View>
                  </View>

                  <Text style={styles.notifTitle}>किसनराव गायकवाड यांनी ५० केसर आंबा कलमे घेतली</Text>
                  <Text style={styles.notifBody}>
                    गेट क्रमांक २ वरून यशस्वी पिकअप पूर्ण झाले. ओटीपी प्रमाणीकरण यशस्वी (OTP: #8204 Verified).
                  </Text>
                </View>
              </View>

              <View style={styles.notifFooterRow}>
                <Text style={styles.notifTime}>काल, ०५:३० PM • Gate Pass ID: #GP-8831</Text>
              </View>
            </View>
          )}

          {/* Notification 6: Verification Renewal */}
          <View style={styles.notifCardMuted}>
            <View style={styles.notifTopRow}>
              <View style={styles.notifIconCircleGreen}>
                <Ionicons name="shield-checkmark-outline" size={16} color="#059669" />
              </View>

              <View style={{ flex: 1, marginLeft: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={styles.bookingTypePill}>
                    <Text style={styles.bookingTypePillText}>खाते पडताळणी • Verification</Text>
                  </View>
                  <View style={styles.agriDeptBadge}>
                    <Text style={styles.agriDeptBadgeText}>Govt Agri Dept</Text>
                  </View>
                </View>

                <Text style={styles.notifTitle}>रोपवाटिका परवाना नूतनीकरण यशस्वी!</Text>
                <Text style={styles.notifBody}>
                  महाराष्ट्र शासन कृषी विभाग (Nursery License: MH-NSK-2021-0042) KrushiLink पोर्टलवर ३१ मार्च २०२६ पर्यंत नूतनीकृत करण्यात आला आहे.
                </Text>
              </View>
            </View>

            <View style={styles.notifFooterRow}>
              <Text style={styles.notifTime}>२ दिवसांपूर्वी • Official Compliance Notice</Text>
              <TouchableOpacity
                style={styles.viewCertificateBtn}
                activeOpacity={0.8}
                onPress={handleViewCertificate}
              >
                <Ionicons name="download-outline" size={13} color="#065f46" style={{ marginRight: 3 }} />
                <Text style={styles.viewCertificateBtnText}>प्रमाणपत्र पहा (View Certificate)</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Notification 7: Announcement */}
          <View style={styles.notifCardMuted}>
            <View style={styles.notifTopRow}>
              <View style={styles.notifIconCircleOrange}>
                <Ionicons name="megaphone-outline" size={16} color="#059669" />
              </View>

              <View style={{ flex: 1, marginLeft: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={styles.grayTypePill}>
                    <Text style={styles.grayTypePillText}>प्लॅटफॉर्म सूचना • Announcement</Text>
                  </View>
                  <View style={styles.seasonBadge}>
                    <Text style={styles.seasonBadgeText}>सत्र अंदाज</Text>
                  </View>
                </View>

                <Text style={styles.notifTitle}>खरीप हंगाम २०२६: शेतकरी मागणी २०% ने वाढली</Text>
                <Text style={styles.notifBody}>
                  नाशिक, दिंडोरी आणि येवला पट्ट्यात टोमॅटो व मिरची रोपांसाठी उच्च मागणी नोंदवली जात आहे. आपल्या उपलब्ध स्लॉट व ट्रे क्षमतेचे योग्य नियोजन करा.
                </Text>
              </View>
            </View>

            <View style={styles.notifFooterRow}>
              <Text style={styles.notifTime}>३ दिवसांपूर्वी • KrushiLink Agro Advisory</Text>
            </View>
          </View>
        </View>

        {/* Alert Preferences Box */}
        <View style={styles.preferencesBox}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="notifications-circle-outline" size={24} color="#059669" style={{ marginRight: 8 }} />
              <View>
                <Text style={styles.prefTitle}>सूचना सेटिंग्ज (Alert Preferences)</Text>
                <Text style={styles.prefSub}>SMS, रिंगटोन व व्हॉट्सॲप अलर्ट्स नियंत्रित करा</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.prefChangeBtn} onPress={handlePreferences}>
              <Text style={styles.prefChangeText}>बदला</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.prefChecksRow}>
            <View style={styles.prefCheckItem}>
              <Ionicons name="checkmark-circle" size={14} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.prefCheckText}>ध्वनी अलर्ट: चालू</Text>
            </View>

            <View style={styles.prefCheckItem}>
              <Ionicons name="checkmark-circle" size={14} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.prefCheckText}>SMS: सक्रिय</Text>
            </View>

            <View style={styles.prefCheckItem}>
              <Ionicons name="checkmark-circle" size={14} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.prefCheckText}>WhatsApp: होय</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.emptyStatePreviewBtn}
          onPress={() => Alert.alert('माहिती', 'सर्व नवीन ऑर्डर्स व अपडेट्स वेळेवर पाहण्यासाठी सूचना तपासत रहा.')}
        >
          <Text style={styles.emptyStatePreviewText}>रिक्त स्थिती दाखवा (Preview Empty State Mode)</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Bottom Navigation */}
      <NurseryBottomNav activeTab="home" onNavigate={onNavigate} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f1f8f5',
  },
  operatorBar: {
    backgroundColor: '#064e3b',
    paddingTop: 42,
    paddingBottom: 6,
    paddingHorizontal: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greenLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
    marginRight: 6,
  },
  operatorText: {
    color: '#a7f3d0',
    fontSize: 10,
    fontWeight: '700',
  },
  operatorUserBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  operatorUserText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
  },
  topHeader: {
    backgroundColor: '#ffffff',
    paddingVertical: 10,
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
    fontSize: 10,
    color: '#64748b',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  unreadBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  unreadBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
  },
  markReadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  markReadText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 24,
  },
  filterScroll: {
    marginBottom: 10,
  },
  filterChip: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    marginRight: 6,
  },
  filterChipActive: {
    backgroundColor: '#064e3b',
    borderColor: '#064e3b',
  },
  filterChipText: {
    fontSize: 10,
    color: '#334155',
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  groupHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  todayBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#059669',
    marginRight: 6,
  },
  groupHeaderTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  groupHeaderCount: {
    fontSize: 10,
    color: '#64748b',
  },
  notifCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  notifCardUnread: {
    borderColor: '#86efac',
    backgroundColor: '#f9fdfa',
  },
  notifCardAlert: {
    borderColor: '#fecaca',
    backgroundColor: '#fffbfa',
  },
  notifCardMuted: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    opacity: 0.9,
  },
  notifTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  notifIconCircleGreen: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifIconCircleEmerald: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifIconCircleOrange: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fee2e2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifIconCircleYellow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fef3c7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifIconCircleGray: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookingTypePill: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
  },
  bookingTypePillText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#065f46',
  },
  urgentOrderBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  urgentOrderBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#dc2626',
  },
  paymentTypePill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
  },
  paymentTypePillText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#065f46',
  },
  verifiedNeftBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  verifiedNeftBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#475569',
  },
  stockAlertPill: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
  },
  stockAlertPillText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#dc2626',
  },
  stockLeftPill: {
    backgroundColor: '#fef2f2',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  stockLeftPillText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#b91c1c',
  },
  reviewTypePill: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
  },
  reviewTypePillText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#92400e',
  },
  grayTypePill: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
  },
  grayTypePillText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#475569',
  },
  completeBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  completeBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#065f46',
  },
  agriDeptBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  agriDeptBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#065f46',
  },
  seasonBadge: {
    backgroundColor: '#ffedd5',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  seasonBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#c2410c',
  },
  notifTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 3,
  },
  notifBody: {
    fontSize: 11,
    color: '#475569',
    marginTop: 2,
    lineHeight: 15,
  },
  quoteBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 6,
    padding: 6,
    marginTop: 4,
    borderLeftWidth: 2,
    borderLeftColor: '#f59e0b',
  },
  quoteText: {
    fontSize: 10,
    color: '#334155',
    fontStyle: 'italic',
  },
  quotePhotos: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 2,
  },
  notifFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  notifTime: {
    fontSize: 9,
    color: '#94a3b8',
    flex: 1,
  },
  notifActionBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  acceptNotifBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 4,
  },
  acceptNotifBtnText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
  },
  detailsNotifBtn: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 4,
  },
  detailsNotifBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  viewReceiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 4,
  },
  viewReceiptBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065f46',
  },
  manageStockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#854d0e',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 4,
  },
  manageStockBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
  },
  replyReviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  replyReviewBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065f46',
  },
  viewCertificateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 4,
  },
  viewCertificateBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065f46',
  },
  preferencesBox: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 14,
  },
  prefTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  prefSub: {
    fontSize: 10,
    color: '#64748b',
  },
  prefChangeBtn: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  prefChangeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  prefChecksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  prefCheckItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  prefCheckText: {
    fontSize: 10,
    color: '#065f46',
    fontWeight: '600',
  },
  emptyStatePreviewBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  emptyStatePreviewText: {
    fontSize: 10,
    color: '#94a3b8',
    textDecorationLine: 'underline',
  },
});

