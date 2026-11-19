import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { NurseryBottomNav } from '@/components/NurseryBottomNav';
import { MultiRoleSwitchModal } from '@/components/MultiRoleSwitchModal';
import { apiService } from '@/services/apiService';

interface NurseryHomeDashboardViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const NurseryHomeDashboardView: React.FC<NurseryHomeDashboardViewProps> = ({
  onNavigate,
}) => {
  const { user, language, setLanguage } = useAuth();
  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [isOpenForOrders, setIsOpenForOrders] = useState(true);
  const [totalSaplings, setTotalSaplings] = useState('68,500');
  const [totalVarieties, setTotalVarieties] = useState('42 Types');
  const [pendingOrdersCount, setPendingOrdersCount] = useState('18 Bookings');
  const [monthlyRevenue, setMonthlyRevenue] = useState('₹1,84,500');

  React.useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const [crops, summary, allOrders] = await Promise.all([
          apiService.getCrops(undefined, undefined, 'Nashik'),
          apiService.getOrdersSummary(undefined, 'sahyadri-hitech-nursery'),
          apiService.getAllOrders(),
        ]);
        if (crops && crops.length > 0) {
          const totalStock = crops.reduce((sum, c) => sum + (c.available_quantity || 0), 0);
          if (totalStock > 0) setTotalSaplings(totalStock.toLocaleString('en-IN'));
          setTotalVarieties(`${crops.length} Types`);
        }
        if (allOrders && allOrders.length > 0) {
          const pending = allOrders.filter((o) => !o.status?.includes('Delivered') && !o.status?.includes('पूर्ण'));
          setPendingOrdersCount(`${pending.length} Bookings`);
          const totalRev = allOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
          if (totalRev > 0) setMonthlyRevenue(`₹${totalRev.toLocaleString('en-IN')}`);
        }
      } catch (e) {
        console.warn('Dashboard live metrics fetch error', e);
      }
    };
    fetchMetrics();
  }, []);

  const ownerDisplayName = user?.name || 'Dattatray Patil';
  const nurseryDisplayName = user?.business_name || 'Sahyadri Hi-Tech Agro Nursery';
  const locationDisplayName = user?.village_taluka
    ? `${user.village_taluka} (${user.district || 'Nashik'})`
    : 'Saykheda, Niphad (Nashik)';

  const handleToggleOrders = (val: boolean) => {
    setIsOpenForOrders(val);
    Alert.alert(
      'Nursery Order Status',
      val
        ? 'रोपवाटिका आता शेतकऱ्यांच्या नवीन ऑर्डर्स व आगाऊ बुकिंगसाठी खुली आहे.'
        : 'रोपवाटिका तात्पुरती बुकिंगसाठी बंद करण्यात आली आहे.'
    );
  };

  const handleCallFarmer = (farmer: string, phone: string) => {
    Alert.alert('Call Farmer', `Calling ${farmer} at ${phone}...`);
  };

  const handleMarkHandedOver = (orderNum: string) => {
    Alert.alert(
      'Order Handed Over',
      `Order ${orderNum} रोपे शेतकऱ्याकडे सुपूर्द करण्यात आली आहेत आणि अंतिम पेमेंट पूर्ण झाले आहे.`
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Header App Bar */}
      <View style={styles.topAppBar}>
        <View style={styles.brandRow}>
          <View style={styles.brandIconMini}>
            <Ionicons name="leaf" size={17} color="#ffffff" />
          </View>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.brandTitle}>KrushiLink</Text>
              <View style={styles.hubPill}>
                <Text style={styles.hubPillText}>शेतीविकास Hub</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 1 }}>
              <Ionicons name="location-sharp" size={12} color="#059669" style={{ marginRight: 2 }} />
              <Text style={styles.locationText}>{locationDisplayName}</Text>
            </View>
          </View>
        </View>

        {/* Language & Notification Bell */}
        <View style={styles.headerRightActions}>
          <TouchableOpacity
            style={styles.roleSwitchBtn}
            activeOpacity={0.7}
            onPress={() => setRoleModalVisible(true)}
          >
            <Ionicons name="apps" size={17} color="#059669" />
          </TouchableOpacity>

          <View style={styles.langCapsule}>
            <TouchableOpacity
              style={[styles.langOption, language === 'mr' && styles.langOptionActive]}
              onPress={() => setLanguage('mr')}
            >
              <Text style={[styles.langText, language === 'mr' && styles.langTextActive]}>मराठी</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.langOption, language === 'en' && styles.langOptionActive]}
              onPress={() => setLanguage('en')}
            >
              <Text style={[styles.langText, language === 'en' && styles.langTextActive]}>EN</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.notifBtn}
            activeOpacity={0.7}
            onPress={() => onNavigate('nursery_notifications')}
          >
            <Ionicons name="notifications-outline" size={22} color="#0f172a" />
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>2</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeTopRow}>
            <View style={styles.govtCertifiedBadge}>
              <Ionicons name="shield-checkmark" size={12} color="#065f46" style={{ marginRight: 3 }} />
              <Text style={styles.govtCertifiedText}>नर्सरी चालक पोर्टल • Govt. Certified</Text>
            </View>
          </View>

          <Text style={styles.welcomeHeading}>Namaste, {ownerDisplayName}!</Text>
          <Text style={styles.welcomeSubHeading}>नमस्कार, {ownerDisplayName} | {nurseryDisplayName}</Text>

          {/* Plant entity badge */}
          <View style={styles.nurseryEntityBox}>
            <View style={styles.nurseryEntityIcon}>
              <Ionicons name="business" size={16} color="#059669" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.nurseryEntityName}>{nurseryDisplayName}</Text>
              <Text style={styles.nurseryEntitySub}>सह्याद्री हाय-टेक ॲग्रो रोपवाटिका • Reg: MH-NSK-2021</Text>
            </View>
          </View>

          {/* Nursery Status Toggle */}
          <View style={styles.statusToggleRow}>
            <View style={styles.statusDotLive} />
            <View style={{ flex: 1, marginLeft: 6 }}>
              <Text style={styles.statusToggleTitle}>Nursery Status: Open for Orders</Text>
              <Text style={styles.statusToggleSub}>शेतकरी थेट खरेदी व ऑनलाइन बुकिंग सुरू आहे</Text>
            </View>
            <Switch
              value={isOpenForOrders}
              onValueChange={handleToggleOrders}
              trackColor={{ false: '#cbd5e1', true: '#a7f3d0' }}
              thumbColor={isOpenForOrders ? '#059669' : '#f8fafc'}
            />
          </View>
        </View>

        {/* Live Metrics Header */}
        <View style={styles.sectionHeaderRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="stats-chart" size={16} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>रोपवाटिका सांख्यिकी (Live Metrics)</Text>
          </View>
          <Text style={styles.todayUpdatedTag}>Today Updated</Text>
        </View>

        {/* Revenue Card (Large) */}
        <View style={styles.revenueCard}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="cash-outline" size={15} color="#ecfdf5" style={{ marginRight: 4 }} />
              <Text style={styles.revenueLabel}>MONTHLY REVENUE / मासिक उत्पन्न</Text>
            </View>
            <Text style={styles.revenueAmount}>{monthlyRevenue}</Text>
            <View style={styles.revenueGrowthPill}>
              <Text style={styles.revenueGrowthText}>+22% vs last mo</Text>
            </View>
            <Text style={styles.revenueSub}>34 paid dispatches finalized in May</Text>
          </View>
          <View style={styles.revenueGraphIcon}>
            <Ionicons name="trending-up" size={28} color="#ffffff" />
          </View>
        </View>

        {/* 4 Metrics Grid */}
        <View style={styles.metricsGrid}>
          {/* Metric 1 */}
          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardLabel}>उपलब्ध रोपे साठा</Text>
              <Ionicons name="calendar-outline" size={14} color="#059669" />
            </View>
            <Text style={styles.metricCardValue}>{totalSaplings}</Text>
            <Text style={styles.metricCardSubBold}>Saplings Ready</Text>
            <Text style={styles.metricCardSubLight}>Trays & Grafted Pots</Text>
          </View>

          {/* Metric 2 */}
          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardLabel}>एकूण व्हरायटी</Text>
              <Ionicons name="leaf-outline" size={14} color="#059669" />
            </View>
            <Text style={styles.metricCardValue}>{totalVarieties}</Text>
            <Text style={styles.metricCardSubBold}>+4 new grafts</Text>
            <Text style={styles.metricCardSubLight}>Vegetables & Fruits</Text>
          </View>

          {/* Metric 3 */}
          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardLabel}>प्रलंबित बुकिंग्ज</Text>
              <Ionicons name="file-tray-full-outline" size={14} color="#ea580c" />
            </View>
            <Text style={[styles.metricCardValue, { color: '#ea580c' }]}>{pendingOrdersCount}</Text>
            <Text style={styles.metricCardSubBold}>Batch Readiness Check</Text>
            <View style={styles.actionNeededPill}>
              <Text style={styles.actionNeededPillText}>Action Needed</Text>
            </View>
          </View>

          {/* Metric 4 */}
          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardLabel}>डिलिव्हरी ऑर्डर्स</Text>
              <Ionicons name="checkmark-done-circle-outline" size={14} color="#15803d" />
            </View>
            <Text style={[styles.metricCardValue, { color: '#15803d' }]}>34 Orders</Text>
            <Text style={styles.metricCardSubBold}>Ready for Pickup</Text>
            <View style={styles.dispatchPill}>
              <Text style={styles.dispatchPillText}>Dispatch Ready</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions Header */}
        <View style={styles.sectionHeaderRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="flash-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>जलद कृती (Quick Actions)</Text>
          </View>
        </View>

        {/* Quick Actions Grid */}
        <View style={styles.quickActionsGrid}>
          {/* Action 1: Add Plants */}
          <TouchableOpacity
            style={styles.quickActionCardGreen}
            activeOpacity={0.8}
            onPress={() => onNavigate('nursery_add_plant')}
          >
            <Ionicons name="add-circle-outline" size={24} color="#ffffff" style={{ marginBottom: 6 }} />
            <Text style={styles.quickActionGreenTitle}>Add Plants</Text>
            <Text style={styles.quickActionGreenSub}>नवीन रोपे जोडा</Text>
          </TouchableOpacity>

          {/* Action 2: Manage Inventory */}
          <TouchableOpacity
            style={styles.quickActionCardWhite}
            activeOpacity={0.8}
            onPress={() => onNavigate('nursery_inventory')}
          >
            <Ionicons name="cube-outline" size={22} color="#059669" style={{ marginBottom: 6 }} />
            <Text style={styles.quickActionWhiteTitle}>Manage Inventory</Text>
            <Text style={styles.quickActionWhiteSub}>स्टॉक व्यवस्थापन</Text>
          </TouchableOpacity>

          {/* Action 3: View Bookings with Badge */}
          <TouchableOpacity
            style={styles.quickActionCardWhite}
            activeOpacity={0.8}
            onPress={() => onNavigate('nursery_bookings')}
          >
            <View style={styles.qaBadgeTop}>
              <Text style={styles.qaBadgeTopText}>18 New</Text>
            </View>
            <Ionicons name="calendar-outline" size={22} color="#059669" style={{ marginBottom: 6 }} />
            <Text style={styles.quickActionWhiteTitle}>View Bookings</Text>
            <Text style={styles.quickActionWhiteSub}>आजची बुकिंग</Text>
          </TouchableOpacity>

          {/* Action 4: Update Availability */}
          <TouchableOpacity
            style={styles.quickActionCardWhite}
            activeOpacity={0.8}
            onPress={() => onNavigate('nursery_schedule')}
          >
            <Ionicons name="calendar-clear-outline" size={22} color="#059669" style={{ marginBottom: 6 }} />
            <Text style={styles.quickActionWhiteTitle}>Update Availability</Text>
            <Text style={styles.quickActionWhiteSub}>हंगाम उपलब्धता</Text>
          </TouchableOpacity>
        </View>

        {/* Action Alerts Card */}
        <View style={styles.alertsCard}>
          <View style={styles.alertsHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="notifications" size={16} color="#dc2626" style={{ marginRight: 6 }} />
              <Text style={styles.alertsTitle}>महत्वाच्या सूचना (ACTION ALERTS)</Text>
            </View>
            <View style={styles.urgentBadge}>
              <Text style={styles.urgentBadgeText}>2 Urgent</Text>
            </View>
          </View>

          {/* Alert Item 1 */}
          <View style={styles.alertItemBoxRed}>
            <View style={styles.alertItemHeader}>
              <Ionicons name="warning-outline" size={16} color="#dc2626" style={{ marginRight: 6 }} />
              <Text style={styles.alertItemTitle}>Tomato Plug Trays (Abhinav)</Text>
              <View style={styles.lowStockBadge}>
                <Text style={styles.lowStockBadgeText}>Low Stock</Text>
              </View>
            </View>
            <Text style={styles.alertItemDesc}>
              Only <Text style={{ fontWeight: '800' }}>350 saplings</Text> left in hardening tunnel. 3 farmers have wishlist alerts.
            </Text>
            <TouchableOpacity style={styles.alertLinkRow} activeOpacity={0.7} onPress={() => onNavigate('nursery_add_plant')}>
              <Text style={styles.alertLinkText}>Add Fresh Sowing Batch →</Text>
            </TouchableOpacity>
          </View>

          {/* Alert Item 2 */}
          <View style={styles.alertItemBoxGreen}>
            <View style={styles.alertItemHeader}>
              <Ionicons name="time-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.alertItemTitle}>Kesar Mango Grafts (Batch #104)</Text>
              <View style={styles.maturingSoonBadge}>
                <Text style={styles.maturingSoonBadgeText}>Maturing soon</Text>
              </View>
            </View>
            <Text style={styles.alertItemDesc}>
              Maturing in <Text style={{ fontWeight: '800' }}>3 days</Text> • 1,200 grafted plants ready for pickup dispatch.
            </Text>
            <TouchableOpacity style={styles.alertLinkRow} activeOpacity={0.7}>
              <Text style={styles.alertLinkText}>Notify Pre-booked Farmers →</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Polyhouse Environment Monitoring */}
        <View style={styles.polyhouseCard}>
          <Ionicons name="thermometer-outline" size={22} color="#059669" style={{ marginRight: 10 }} />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={styles.polyhouseTitle}>पॉलीहाऊस वातावरण (Tunnel 1 & 2)</Text>
              <View style={styles.optimalPill}>
                <Text style={styles.optimalPillText}>Optimal</Text>
              </View>
            </View>
            <Text style={styles.polyhouseSub}>Temp: 28°C • Humidity: 68% • Hardening Stage</Text>
          </View>
        </View>

        {/* Weekly Booking Volume Chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeaderRow}>
            <Text style={styles.chartTitle}>Weekly Booking Volume</Text>
            <View style={styles.daysBadge}>
              <Text style={styles.daysBadgeText}>७ दिवस</Text>
            </View>
          </View>
          <Text style={styles.chartSubtitle}>या आठवड्यातील आवक बुकिंग: ₹48,200</Text>

          {/* Simple Clean Bar Chart (7 days) */}
          <View style={styles.barChartContainer}>
            {[
              { day: 'सोम', height: 28, color: '#cbd5e1' },
              { day: 'मंगळ', height: 38, color: '#cbd5e1' },
              { day: 'बुध', height: 48, color: '#a7f3d0' },
              { day: 'गुरु', height: 60, color: '#6ee7b7' },
              { day: 'शुक्र', height: 85, color: '#059669' },
              { day: 'शनि', height: 75, color: '#047857' },
              { day: 'रवि', height: 65, color: '#065f46' },
            ].map((bar, i) => (
              <View key={i} style={styles.barCol}>
                <View style={[styles.barFill, { height: bar.height, backgroundColor: bar.color }]} />
                <Text style={styles.barLabel}>{bar.day}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Recent Orders Section */}
        <View style={styles.sectionHeaderRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="reader-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>अलिकडील ऑर्डर्स व बुकिंग्स (Recent Orders)</Text>
          </View>
          <TouchableOpacity activeOpacity={0.7} onPress={() => onNavigate('nursery_bookings')}>
            <Text style={styles.viewAllText}>सर्व पहा (View All)</Text>
          </TouchableOpacity>
        </View>

        {/* Order Card 1 */}
        <View style={styles.orderCard}>
          <View style={styles.orderCardTopRow}>
            <Text style={styles.orderNum}>#KL-NUR-9842 • आज, 09:30 AM</Text>
            <View style={styles.readyPickupBadge}>
              <Text style={styles.readyPickupBadgeText}>Ready for Pickup</Text>
            </View>
          </View>

          <View style={styles.orderBodyRow}>
            <Image
              source={require('../../assets/images/nursery_banner.png')}
              style={styles.orderThumb}
              resizeMode="cover"
            />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.orderItemName}>2,000 Mahyco Tomato Seedlings</Text>
              <Text style={styles.orderItemSub}>२० ट्रे (20 Pro-trays) • Hardened batch</Text>
              <View style={styles.orderFarmerRow}>
                <Text style={styles.orderFarmerText}>शेतकरी: Ramesh Patil (Dindori)</Text>
                <Text style={styles.tokenPaidText}>Token: ₹2,400 Paid</Text>
              </View>
            </View>
          </View>

          <View style={styles.orderActionsRow}>
            <TouchableOpacity
              style={styles.callFarmerBtn}
              onPress={() => handleCallFarmer('Ramesh Patil', '+91 98221 44012')}
              activeOpacity={0.8}
            >
              <Ionicons name="call-outline" size={14} color="#065f46" style={{ marginRight: 4 }} />
              <Text style={styles.callFarmerBtnText}>Call Farmer</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.handoverBtn}
              onPress={() => handleMarkHandedOver('KL-NUR-9842')}
              activeOpacity={0.8}
            >
              <Ionicons name="checkmark-done" size={15} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.handoverBtnText}>Mark Handed Over</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Order Card 2 */}
        <View style={styles.orderCard}>
          <View style={styles.orderCardTopRow}>
            <Text style={styles.orderNum}>#KL-NUR-9839 • काल, 04:15 PM</Text>
            <View style={styles.batchGrowingBadge}>
              <Text style={styles.batchGrowingBadgeText}>Batch Growing</Text>
            </View>
          </View>

          <View style={styles.orderBodyRow}>
            <Image
              source={require('../../assets/images/nursery_banner.png')}
              style={styles.orderThumb}
              resizeMode="cover"
            />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.orderItemName}>500 Taiwan 786 Papaya Saplings</Text>
              <Text style={styles.orderItemSub}>Sowing in Progress • Ready: 25 May</Text>
              <Text style={styles.orderFarmerText}>शेतकरी: Vilas Jadhav (Yeola) Advance ₹5,000</Text>
            </View>
          </View>

          <View style={styles.growthAgeRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="leaf-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.growthAgeText}>Seeding Age: Day 12 of 30</Text>
            </View>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.updateStageText}>Update Growth Stage →</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Best-Sellers Section */}
        <View style={styles.sectionHeaderRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="star-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>सर्वाधिक मागणी असलेली रोपे (Best-Sellers)</Text>
          </View>
          <Text style={styles.todayUpdatedTag}>हंगाम ट्रेंड</Text>
        </View>

        {/* Best Seller 1 */}
        <View style={styles.bestSellerItem}>
          <Image
            source={require('../../assets/images/nursery_banner.png')}
            style={styles.bestSellerThumb}
            resizeMode="cover"
          />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Text style={styles.bestSellerTitle}>Kesar Mango Grafted</Text>
              <Text style={styles.bestSellerPrice}>₹140 <Text style={styles.perUnit}>/plant</Text></Text>
            </View>
            <Text style={styles.bestSellerSub}>केशर आंबा कलमी • 2-Year Rootstock</Text>
            <View style={styles.stockSoldRow}>
              <Text style={styles.soldBadge}>3,450 Sold</Text>
              <Text style={styles.inStockBadge}>In Stock: 850</Text>
            </View>
          </View>
        </View>

        {/* Best Seller 2 */}
        <View style={styles.bestSellerItem}>
          <Image
            source={require('../../assets/images/nursery_banner.png')}
            style={styles.bestSellerThumb}
            resizeMode="cover"
          />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Text style={styles.bestSellerTitle}>Tomato US-440 Plug ...</Text>
              <Text style={styles.bestSellerPrice}>₹1.80 <Text style={styles.perUnit}>/seedling</Text></Text>
            </View>
            <Text style={styles.bestSellerSub}>यूएस-४४० टोमॅटो रोपे • 104 cavity trays</Text>
            <View style={styles.stockSoldRow}>
              <Text style={styles.soldBadge}>22,000 Sold</Text>
              <Text style={styles.inStockBadge}>In Stock: 14,000</Text>
            </View>
          </View>
        </View>

        {/* Best Seller 3 */}
        <View style={styles.bestSellerItem}>
          <Image
            source={require('../../assets/images/nursery_banner.png')}
            style={styles.bestSellerThumb}
            resizeMode="cover"
          />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Text style={styles.bestSellerTitle}>Taiwan 786 Red Lady ...</Text>
              <Text style={styles.bestSellerPrice}>₹20.00 <Text style={styles.perUnit}>/sapling</Text></Text>
            </View>
            <Text style={styles.bestSellerSub}>रेड लेडी पपई रोपे • High Yield</Text>
            <View style={styles.stockSoldRow}>
              <Text style={styles.soldBadge}>8,500 Sold</Text>
              <Text style={styles.inStockBadge}>In Stock: 3,200</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Multi-Role Switcher Modal */}
      <MultiRoleSwitchModal
        visible={roleModalVisible}
        currentRole="nursery"
        onClose={() => setRoleModalVisible(false)}
        onNavigateScreen={onNavigate}
        onSelectRole={(role) => {
          setRoleModalVisible(false);
          if (role === 'farmer') onNavigate('home');
          else if (role === 'nursery') onNavigate('nursery_dashboard');
          else if (role === 'seller') onNavigate('seller_dashboard');
          else if (role === 'admin') onNavigate('admin_dashboard');
        }}
      />

      {/* Bottom Navigation Bar */}
      <NurseryBottomNav activeTab="home" onNavigate={onNavigate} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6fbf7',
  },
  topAppBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 44,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  brandIconMini: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  brandTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#064e3b',
  },
  hubPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
    marginLeft: 6,
  },
  hubPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#15803d',
  },
  locationText: {
    fontSize: 10.5,
    color: '#64748b',
    fontWeight: '600',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langCapsule: {
    flexDirection: 'row',
    backgroundColor: '#e6f4ea',
    borderRadius: 12,
    padding: 2,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  langOption: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  langOptionActive: {
    backgroundColor: '#065f46',
  },
  langText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  langTextActive: {
    color: '#ffffff',
  },
  roleSwitchBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  notifBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    backgroundColor: '#dc2626',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: {
    color: '#ffffff',
    fontSize: 9.5,
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  welcomeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  welcomeTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  govtCertifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  govtCertifiedText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065f46',
  },
  welcomeHeading: {
    fontSize: 19,
    fontWeight: '900',
    color: '#0f172a',
  },
  welcomeSubHeading: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 12,
  },
  nurseryEntityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  nurseryEntityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  nurseryEntityName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#065f46',
  },
  nurseryEntitySub: {
    fontSize: 10,
    color: '#047857',
  },
  statusToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statusDotLive: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
  },
  statusToggleTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  statusToggleSub: {
    fontSize: 10,
    color: '#64748b',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  todayUpdatedTag: {
    fontSize: 10.5,
    color: '#059669',
    fontWeight: '700',
  },
  revenueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#065f46',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#065f46',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  revenueLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#a7f3d0',
    letterSpacing: 0.5,
  },
  revenueAmount: {
    fontSize: 26,
    fontWeight: '900',
    color: '#ffffff',
    marginVertical: 4,
  },
  revenueGrowthPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#047857',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 4,
  },
  revenueGrowthText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6ee7b7',
  },
  revenueSub: {
    fontSize: 10,
    color: '#d1fae5',
  },
  revenueGraphIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  metricCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  metricCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  metricCardLabel: {
    fontSize: 10.5,
    color: '#64748b',
    fontWeight: '600',
  },
  metricCardValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  metricCardSubBold: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#334155',
    marginTop: 2,
  },
  metricCardSubLight: {
    fontSize: 10,
    color: '#64748b',
  },
  actionNeededPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#ffedd5',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
    marginTop: 4,
  },
  actionNeededPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#c2410c',
  },
  dispatchPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
    marginTop: 4,
  },
  dispatchPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  quickActionCardGreen: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#059669',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionGreenTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  quickActionGreenSub: {
    fontSize: 10,
    color: '#d1fae5',
  },
  quickActionCardWhite: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    position: 'relative',
  },
  qaBadgeTop: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#ea580c',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
  },
  qaBadgeTopText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  quickActionWhiteTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  quickActionWhiteSub: {
    fontSize: 10,
    color: '#64748b',
  },
  alertsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#fca5a5',
    marginBottom: 14,
  },
  alertsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  alertsTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#991b1b',
  },
  urgentBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  urgentBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#b91c1c',
  },
  alertItemBoxRed: {
    backgroundColor: '#fff1f2',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#fecdd3',
  },
  alertItemBoxGreen: {
    backgroundColor: '#f0fdf4',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  alertItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  alertItemTitle: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  lowStockBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  lowStockBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#dc2626',
  },
  maturingSoonBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  maturingSoonBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  alertItemDesc: {
    fontSize: 10.5,
    color: '#475569',
    lineHeight: 14,
  },
  alertLinkRow: {
    marginTop: 4,
  },
  alertLinkText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#059669',
  },
  polyhouseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 14,
  },
  polyhouseTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  optimalPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  optimalPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  polyhouseSub: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
  },
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 14,
  },
  chartHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chartTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  daysBadge: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  daysBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#334155',
  },
  chartSubtitle: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 12,
  },
  barChartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 95,
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 4,
  },
  barCol: {
    alignItems: 'center',
    width: 32,
  },
  barFill: {
    width: 22,
    borderRadius: 4,
  },
  barLabel: {
    fontSize: 9.5,
    color: '#64748b',
    marginTop: 4,
  },
  viewAllText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  orderCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 10,
  },
  orderCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderNum: {
    fontSize: 11,
    fontWeight: '800',
    color: '#475569',
  },
  readyPickupBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  readyPickupBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  batchGrowingBadge: {
    backgroundColor: '#ffedd5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  batchGrowingBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#c2410c',
  },
  orderBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderThumb: {
    width: 58,
    height: 58,
    borderRadius: 8,
  },
  orderItemName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  orderItemSub: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 1,
  },
  orderFarmerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 3,
  },
  orderFarmerText: {
    fontSize: 10,
    color: '#475569',
  },
  tokenPaidText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },
  orderActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  callFarmerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingVertical: 7,
  },
  callFarmerBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  handoverBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    borderRadius: 8,
    paddingVertical: 7,
  },
  handoverBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  growthAgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  growthAgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  updateStageText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#059669',
  },
  bestSellerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 8,
  },
  bestSellerThumb: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  bestSellerTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  bestSellerPrice: {
    fontSize: 13,
    fontWeight: '900',
    color: '#059669',
  },
  perUnit: {
    fontSize: 9.5,
    fontWeight: '600',
    color: '#64748b',
  },
  bestSellerSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  stockSoldRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  soldBadge: {
    fontSize: 9,
    fontWeight: '700',
    color: '#065f46',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  inStockBadge: {
    fontSize: 9,
    color: '#475569',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
});

