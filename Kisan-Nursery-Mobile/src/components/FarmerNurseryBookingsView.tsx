import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';
import { apiService, OrderItem } from '@/services/apiService';

interface FarmerNurseryBookingsViewProps {
  onBack: () => void;
  onNavigate: (screen: string, params?: any) => void;
}

export const FarmerNurseryBookingsView: React.FC<FarmerNurseryBookingsViewProps> = ({
  onBack,
  onNavigate,
}) => {
  const { user, language, setLanguage } = useAuth();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'preparing'>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchOrders = async () => {
    setIsRefreshing(true);
    try {
      const data = await apiService.getUserOrders(user?.id || 1);
      if (data && data.length > 0) {
        setOrders(data);
      } else {
        const all = await apiService.getAllOrders();
        const nurseryOrders = all.filter((o) => String(o.order_number || '').includes('KL-NUR') || o.nursery_id);
        setOrders(nurseryOrders.length > 0 ? nurseryOrders : all);
      }
    } catch (e) {
      console.warn('Failed to load orders', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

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
            <Text style={styles.headerSub}>माझी रोपे बुकिंग (My Nursery Bookings)</Text>
          </View>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            style={styles.langPill}
            onPress={() => setLanguage(language === 'mr' ? 'en' : 'mr')}
            activeOpacity={0.7}
          >
            <Text style={styles.langPillText}>मराठी | EN</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconBtn} onPress={fetchOrders} activeOpacity={0.7}>
            <Ionicons name="refresh" size={18} color="#334155" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="time-outline" size={18} color="#334155" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="बुकिंग आयडी, रोपवाटिका किंवा वाण शोधा"
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity style={styles.filterSquareBtn} activeOpacity={0.7}>
            <Ionicons name="options-outline" size={15} color="#15803d" style={{ marginRight: 3 }} />
            <Text style={styles.filterSquareText}>फिल्टर्स २</Text>
          </TouchableOpacity>
        </View>

        {/* Govt Accreditation & Sort Row */}
        <View style={styles.metaRow}>
          <View style={styles.govtRecognizedBadge}>
            <Ionicons name="shield-checkmark" size={12} color="#15803d" style={{ marginRight: 4 }} />
            <Text style={styles.govtRecognizedText}>शासकीय मान्यताप्राप्त हाय-टेक रोपवाटिका</Text>
          </View>
          <TouchableOpacity style={styles.sortBtn} activeOpacity={0.7}>
            <Text style={styles.sortText}>क्रमवारी: नवीनतम प्रथम</Text>
            <Ionicons name="chevron-down" size={13} color="#475569" style={{ marginLeft: 3 }} />
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'upcoming' && styles.tabActive]}
            onPress={() => setActiveTab('upcoming')}
          >
            <Ionicons
              name="calendar"
              size={14}
              color={activeTab === 'upcoming' ? '#ffffff' : '#475569'}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.tabText, activeTab === 'upcoming' && styles.tabTextActive]}>
              आगामी / Upcoming (३)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'preparing' && styles.tabActive]}
            onPress={() => setActiveTab('preparing')}
          >
            <Text style={[styles.tabText, activeTab === 'preparing' && styles.tabTextActive]}>
              तयारी सुरू / Preparing (१)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Live Sync Status Strip */}
        <View style={styles.syncStrip}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <View style={styles.liveGreenDot} />
            <Text style={styles.syncText}>
              थेट स्थिती समक्रमित (Live Synced) • २४ जून २०२४
            </Text>
          </View>
          <TouchableOpacity style={styles.reloadBtn} onPress={fetchOrders} activeOpacity={0.7}>
            <Ionicons name="arrow-down" size={12} color="#15803d" style={{ marginRight: 2 }} />
            <Text style={styles.reloadBtnText}>ऑर्डर व रिलोड करा</Text>
          </TouchableOpacity>
        </View>

        {/* Dynamic Orders mapped directly from SQLite Database */}
        {orders.length > 0 ? (
          orders.map((ord, idx) => {
            const ordStatus = String(ord.status || '');
            const isHardening = ordStatus.includes('हार्डनिंग') || ordStatus.includes('18 Days');
            const isReady = ordStatus.includes('सज्ज') || ordStatus.includes('Ready');
            const isConfirmed = !isHardening && !isReady;
            const tokenPaid = ord.advance_escrow_paid || Math.round((ord.total_amount || 1000) * 0.2);
            const remaining = (ord.total_amount || 1000) - tokenPaid;
            
            const nurIdStr = String(ord.nursery_id || '').toLowerCase();
            const ordNumStr = String(ord.order_number || '');
            const isGodavari = nurIdStr.includes('godavari') || ordNumStr.includes('7819');
            const isYashwant = nurIdStr.includes('yashwant') || ordNumStr.includes('6540');
            const isMauli = nurIdStr.includes('mauli');

            const nurseryTitle = isGodavari
              ? 'गोदावरी कृषी हाय-टेक नर्सरी (Godavari Hi-Tech)'
              : isYashwant
              ? 'यशवंत कृषी रोपवाटिका (Nashik Road)'
              : isMauli
              ? 'माउली हाय-टेक नर्सरी'
              : 'सह्याद्री हाय-टेक ॲग्रो रोपवाटिका';

            const nurserySub = isGodavari
              ? 'निफाड, नाशिक (Niphad, Nashik)'
              : isYashwant
              ? 'गेट पिकअप • आज संध्याकाळी ०६:५० पर्यंत'
              : isMauli
              ? 'साक्री - नाशिक महामार्ग • २४.० किमी अंतर'
              : 'Sahyadri Hi-Tech Agro Nursery';

            const license = isGodavari
              ? '#MH-NSK-2019-0612'
              : isYashwant
              ? '#MH-NSK-2022-1104'
              : isMauli
              ? '#MH-NSK-2023-1490'
              : '#MH-NSK-2021-0842';

            const cropParts = String(ord.crop_name || '').split('+');

            return (
              <View key={ord.id || ord.order_number || idx} style={styles.orderCard}>
                <View style={styles.orderTopLine}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.orderNumber}>
                      {ordNumStr.startsWith('#') ? ordNumStr : `#${ordNumStr}`}
                    </Text>
                    <TouchableOpacity
                      style={{ marginLeft: 4 }}
                      onPress={() => Alert.alert('कॉपी केले', `${ord.order_number} कॉपी केले आहे.`)}
                    >
                      <Ionicons name="copy-outline" size={14} color="#64748b" />
                    </TouchableOpacity>
                  </View>
                  <View
                    style={
                      isReady
                        ? styles.statusReady
                        : isHardening
                        ? styles.statusHardening
                        : styles.statusConfirmed
                    }
                  >
                    <Text
                      style={
                        isReady
                          ? styles.statusReadyText
                          : isHardening
                          ? styles.statusHardeningText
                          : styles.statusConfirmedText
                      }
                    >
                      {ord.status || 'बुकिंग निश्चित (Confirmed)'}
                    </Text>
                  </View>
                </View>
                <View style={{ marginTop: 4, marginBottom: 8, gap: 2 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="time-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
                    <Text style={styles.orderDate}>
                      नोंदणी वेळ (Placed): <Text style={{ fontWeight: '700', color: '#0f172a' }}>{ord.placed_at || (ord.created_at ? new Date(ord.created_at).toLocaleString('mr-IN') : '१० जून २०२४, १०:३० AM')}</Text>
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="cube-outline" size={13} color="#d97706" style={{ marginRight: 4 }} />
                    <Text style={styles.orderDate}>
                      प्राप्त / डिलिव्हरी वेळ: <Text style={{ fontWeight: '700', color: '#0f172a' }}>{ord.delivered_at || ord.expected_delivery || 'प्रक्रिया सुरू आहे (In Transit)'}</Text>
                    </Text>
                  </View>
                  {ord.payment_id ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="shield-checkmark" size={13} color="#0284c7" style={{ marginRight: 4 }} />
                      <Text style={{ fontSize: 11, color: '#0369a1', fontWeight: '600' }}>
                        {ord.payment_method || 'Razorpay Escrow'} • Ref: {ord.payment_id}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.nurseryLineRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardNurseryName}>{nurseryTitle}</Text>
                    <Text style={styles.cardNurserySub}>{nurserySub}</Text>
                  </View>
                  <View style={styles.licenseMiniBadge}>
                    <Text style={styles.licenseMiniBadgeText}>{license}</Text>
                  </View>
                </View>

                {/* Logistics Slot Pill */}
                {isGodavari ? (
                  <View style={styles.deliverySlotPill}>
                    <Ionicons name="car-outline" size={15} color="#d97706" style={{ marginRight: 6 }} />
                    <Text style={styles.deliverySlotText}>
                      बांधावर डिलिव्हरी (Farm Delivery) • {ord.expected_delivery || '२८ जून २०२४'}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.slotPillCard}>
                    <View style={styles.slotStoreIcon}>
                      <Ionicons name="storefront" size={16} color="#15803d" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 8 }}>
                      <Text style={styles.slotPillTitle}>
                        गेट पिकअप (Gate Pickup Slot) {ord.expected_delivery || 'सोमवार, २४ जून'}
                      </Text>
                      <Text style={styles.slotPillSub}>
                        सकाळी ०८:०० ते ११:०० दरम्यान उपलब्ध (Slot Confirmed)
                      </Text>
                    </View>
                  </View>
                )}

                {/* Reserved Plants Box */}
                <View style={styles.reservedBox}>
                  <Text style={styles.reservedBoxHeading}>बुक केलेली रोपे (RESERVED PLANTS)</Text>
                  {cropParts.map((crop, cIdx) => (
                    <View key={cIdx} style={styles.reservedPlantItem}>
                      <View style={isHardening ? styles.amberBullet : styles.greenBullet} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.reservedPlantName}>{crop.trim()}</Text>
                        <Text style={styles.reservedPlantSub}>
                          {cIdx === 0 && ord.variety ? ord.variety : '५ प्रो-ट्रे (Pro-Trays)'}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.reservedPlantQty}>
                          {cIdx === 0 ? `${ord.quantity || '१,०४०'} रोपे` : '५२० रोपे'}
                        </Text>
                        <Text style={styles.reservedPlantRate}>
                          {isHardening ? 'रोपे तयार होत आहेत' : '₹९४ प्रति / ट्रे'}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Payment Breakdown Line */}
                <View style={styles.paymentBox}>
                  <View style={styles.paymentLineRow}>
                    <Text style={styles.paymentTotalLabel}>एकूण ऑर्डर मूल्य (Total Value):</Text>
                    <Text style={styles.paymentTotalVal}>₹{ord.total_amount?.toFixed(2) || '१,८०८.००'}</Text>
                  </View>
                  <View style={styles.tokenLineRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="checkmark-circle" size={13} color="#15803d" style={{ marginRight: 4 }} />
                      <Text style={styles.tokenPaidText}>२०% टोकन भरले (Paid Online UPI):</Text>
                    </View>
                    <Text style={styles.tokenPaidVal}>₹{tokenPaid.toFixed(2)} ▾</Text>
                  </View>
                  <Text style={styles.balanceHighlight}>
                    उर्वरित देय (Remaining at Pickup): ₹{remaining.toFixed(2)} (गेटवर देय)
                  </Text>
                </View>

                {/* Card Actions Row */}
                <View style={styles.cardActionsRow}>
                  <TouchableOpacity
                    style={isReady ? styles.gatePassBtn : styles.viewDetailsBtn}
                    onPress={() => onNavigate('farmer_booking_timeline', { orderId: ord.order_number })}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name={isReady ? 'qr-code-outline' : 'document-text-outline'}
                      size={14}
                      color="#ffffff"
                      style={{ marginRight: 6 }}
                    />
                    <Text style={isReady ? styles.gatePassBtnText : styles.viewDetailsBtnText}>
                      {isReady ? 'गेट पास / QR दाखवा' : 'तपशील पहा (View Details)'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.directionBtn}
                    onPress={() => Linking.openURL('https://maps.google.com/?q=20.0874,74.0112')}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="navigate-outline" size={14} color="#0f172a" style={{ marginRight: 4 }} />
                    <Text style={styles.directionBtnText}>दिशा / गेट</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.callIconBtn}
                    onPress={() => Linking.openURL('tel:9822144800')}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="call-outline" size={16} color="#0f172a" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        ) : null}

        {/* Empty State / Browse Nurseries */}
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="car-outline" size={24} color="#64748b" />
          </View>
          <Text style={styles.emptyTitle}>कोणतीही बुकिंग या स्थितीत उपलब्ध नाही</Text>
          <Text style={styles.emptySub}>
            (No bookings currently out for delivery) • नवीन प्रमाणित निरोगी रोपांसाठी आजच आपल्या परिसरातील रोपवाटिका शोधा व स्लॉट बुक करा.
          </Text>
          <TouchableOpacity
            style={styles.browseNurseriesBtn}
            onPress={() => onNavigate('nearby_nurseries')}
            activeOpacity={0.85}
          >
            <Ionicons name="search" size={14} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.browseNurseriesBtnText}>नवीन रोपे शोधा (Browse Nurseries)</Text>
          </TouchableOpacity>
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
  langPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  langPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#0f172a',
  },
  filterSquareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  filterSquareText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  govtRecognizedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  govtRecognizedText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sortText: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '600',
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  tabActive: {
    backgroundColor: '#15803d',
    borderColor: '#15803d',
  },
  tabText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  syncStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 10,
  },
  liveGreenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16a34a',
    marginRight: 6,
  },
  syncText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  reloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reloadBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  orderCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  orderTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNumber: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  statusConfirmed: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusConfirmedText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  statusHardening: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusHardeningText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#b45309',
  },
  statusReady: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusReadyText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  orderDate: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
    marginBottom: 6,
  },
  nurseryLineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardNurseryName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  cardNurserySub: {
    fontSize: 10,
    color: '#64748b',
  },
  licenseMiniBadge: {
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  licenseMiniBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803d',
  },
  slotPillCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  slotStoreIcon: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotPillTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  slotPillSub: {
    fontSize: 10,
    color: '#15803d',
  },
  deliverySlotPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  deliverySlotText: {
    fontSize: 10,
    color: '#92400e',
    fontWeight: '700',
  },
  reservedBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  reservedBoxHeading: {
    fontSize: 10,
    fontWeight: '800',
    color: '#475569',
    marginBottom: 6,
  },
  reservedPlantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  greenBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16a34a',
    marginRight: 6,
  },
  amberBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#d97706',
    marginRight: 6,
  },
  reservedPlantName: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  reservedPlantSub: {
    fontSize: 9,
    color: '#64748b',
  },
  reservedPlantQty: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  reservedPlantRate: {
    fontSize: 9,
    color: '#64748b',
  },
  paymentBox: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 6,
    marginBottom: 8,
  },
  paymentLineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  paymentTotalLabel: {
    fontSize: 11,
    color: '#475569',
  },
  paymentTotalVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  tokenLineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  tokenPaidText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '600',
  },
  tokenPaidVal: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  tokenEscrowText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  balanceHighlight: {
    fontSize: 10,
    fontWeight: '700',
    color: '#b45309',
    marginTop: 2,
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  viewDetailsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#15803d',
    borderRadius: 6,
    paddingVertical: 8,
  },
  viewDetailsBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  directionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  directionBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  callIconBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  gatePassBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#15803d',
    borderRadius: 6,
    paddingVertical: 8,
  },
  gatePassBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  detailsOutlineBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsOutlineText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginVertical: 10,
  },
  emptyIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  emptyTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
  },
  emptySub: {
    fontSize: 10,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 14,
    marginTop: 4,
    marginBottom: 10,
  },
  browseNurseriesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  browseNurseriesBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
});

