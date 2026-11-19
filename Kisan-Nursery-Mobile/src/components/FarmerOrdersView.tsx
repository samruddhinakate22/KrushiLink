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
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';
import { apiService, OrderItem } from '@/services/apiService';

interface FarmerOrdersViewProps {
  onNavigate: (screen: string, params?: any) => void;
  onBack: () => void;
}

export const FarmerOrdersView: React.FC<FarmerOrdersViewProps> = ({ onNavigate, onBack }) => {
  const { user, orders: contextOrders, refreshOrders } = useAuth();
  const { addToCart } = useCart();

  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'cancelled'>('active');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [liveOrders, setLiveOrders] = useState<OrderItem[]>([]);

  const loadOrders = async () => {
    try {
      if (user?.id) {
        const data = await apiService.getUserOrders(user.id);
        if (data && data.length > 0) {
          setLiveOrders(data);
        } else if (contextOrders && contextOrders.length > 0) {
          setLiveOrders(contextOrders);
        }
      }
    } catch {
      if (contextOrders && contextOrders.length > 0) {
        setLiveOrders(contextOrders);
      }
    }
  };

  useEffect(() => {
    loadOrders();
  }, [user?.id, contextOrders]);

  const onRefresh = async () => {
    setIsRefreshing(true);
    await refreshOrders();
    await loadOrders();
    setIsRefreshing(false);
  };

  const handleCallSeller = (phone: string = '9822012345', sellerName: string = 'Patil Krushi Seva Kendra') => {
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert('Contact Seller', `Calling ${sellerName}: ${phone}`);
    });
  };

  const handleCallSupport = () => {
    Linking.openURL('tel:18001801551').catch(() => {
      Alert.alert('Kisan Helpline', 'Calling Kisan Call Center Toll-Free: 1800-180-1551');
    });
  };

  const handleReorder = (orderName: string, price: number) => {
    addToCart({
      id: Math.floor(Math.random() * 9000) + 1000,
      name: orderName,
      pack_size: 'Standard Pack (Reorder)',
      shop_name: 'Patil Krushi Seva Kendra',
      price: price,
      original_price: price + 60,
      quantity: 1,
      in_stock: true,
      image_url: 'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?auto=format&fit=crop&w=400&q=80',
    });
    Alert.alert(
      'Reorder Added! / कार्टमध्ये जोडले',
      `"${orderName}" has been added to your cart at locked farmer price.`,
      [
        { text: 'Keep Browsing' },
        { text: 'Go to Cart / कार्ट पहा', onPress: () => onNavigate('cart') },
      ]
    );
  };

  // Filter orders according to active tab and search query
  const filteredOrders = liveOrders.filter((ord) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      ord.order_number.toLowerCase().includes(q) ||
      ord.crop_name.toLowerCase().includes(q) ||
      ord.variety.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeTab === 'active') {
      return (
        ord.status === 'Dispatched' ||
        ord.status === 'Processing' ||
        ord.status === 'Confirmed' ||
        ord.status === 'In Transit'
      );
    }
    if (activeTab === 'completed') {
      return ord.status === 'Delivered' || ord.status === 'Completed';
    }
    if (activeTab === 'cancelled') {
      return ord.status === 'Cancelled';
    }
    return true;
  });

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
            <Text style={styles.headerTitle}>KrushiLink</Text>
            <Text style={styles.headerSubtitle}>शेतकरी बाजारपेठ</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={styles.farmerPill}>
            <View style={styles.greenDot} />
            <Text style={styles.farmerPillText}>Farmer / शेतकरी</Text>
          </View>
          <TouchableOpacity
            style={styles.helpIconBtn}
            onPress={handleCallSupport}
            activeOpacity={0.7}
          >
            <Ionicons name="help-circle-outline" size={22} color="#334155" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Screen Title & Filter Row */}
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.screenTitle}>My Orders / माझी ऑर्डर्स</Text>
          <Text style={styles.screenSub}>Track your farm supplies & mandi delivery status</Text>
        </View>
        <TouchableOpacity
          style={styles.filterBtn}
          onPress={() => Alert.alert('Filters', 'Showing orders for Kharif & Rabi seasons')}
          activeOpacity={0.7}
        >
          <Ionicons name="filter" size={14} color="#334155" style={{ marginRight: 4 }} />
          <Text style={styles.filterBtnText}>Filter</Text>
        </TouchableOpacity>
      </View>

      {/* Category Toggle: Agro Supplies vs Nursery Plant Bookings */}
      <View style={styles.orderCategorySwitchRow}>
        <View style={[styles.orderCategoryPill, styles.orderCategoryPillActive]}>
          <Ionicons name="cube" size={14} color="#15803d" style={{ marginRight: 5 }} />
          <Text style={styles.orderCategoryPillTextActive}>कृषी दुकाने ऑर्डर्स</Text>
        </View>
        <TouchableOpacity
          style={styles.orderCategoryPill}
          onPress={() => onNavigate('farmer_nursery_bookings')}
          activeOpacity={0.8}
        >
          <Ionicons name="leaf" size={14} color="#15803d" style={{ marginRight: 5 }} />
          <Text style={styles.orderCategoryPillText}>माझी रोपे बुकिंग ➔</Text>
          <View style={styles.badgeMiniGreen}>
            <Text style={styles.badgeMiniGreenText}>3</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Search Input Bar */}
      <View style={styles.searchBarWrapper}>
        <Ionicons name="search" size={18} color="#64748b" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by Order ID, seed, fertilizer / शोध करा..."
          placeholderTextColor="#94a3b8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity activeOpacity={0.7}>
          <Ionicons name="mic-outline" size={18} color="#15803d" />
        </TouchableOpacity>
      </View>

      {/* Order Status Tabs */}
      <View style={styles.tabNavRow}>
        <TouchableOpacity
          style={[styles.tabNavItem, activeTab === 'active' && styles.tabNavItemActive]}
          onPress={() => setActiveTab('active')}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabNavText, activeTab === 'active' && styles.tabNavTextActive]}>
            Active Orders (2)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabNavItem, activeTab === 'completed' && styles.tabNavItemActive]}
          onPress={() => setActiveTab('completed')}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabNavText, activeTab === 'completed' && styles.tabNavTextActive]}>
            Completed (5)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabNavItem, activeTab === 'cancelled' && styles.tabNavItemActive]}
          onPress={() => setActiveTab('cancelled')}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabNavText, activeTab === 'cancelled' && styles.tabNavTextActive]}>
            Cancelled (1)
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#15803d']} />}
      >
        {/* Live Delivery Status Banner */}
        <View style={styles.liveDeliveryBanner}>
          <Ionicons name="car-outline" size={20} color="#15803d" style={{ marginRight: 10 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.liveDeliveryHeading}>Live Delivery Update / थेट स्थिती</Text>
            <Text style={styles.liveDeliveryDesc}>
              Rural dispatch vehicle is currently en route to Niphad cluster. Farm delivery expected by tomorrow.
            </Text>
          </View>
        </View>

        {/* Live Orders from SQLite Realtime Database */}
        {filteredOrders.length > 0 ? (
          filteredOrders.map((ord) => {
            const isDelivered = ord.status === 'Delivered' || ord.status === 'Completed';
            const isDispatched = ord.status === 'Dispatched' || ord.status === 'In Transit';
            return (
              <View key={ord.id || ord.order_number} style={styles.orderCard}>
                {/* Header Row */}
                <View style={styles.cardHeaderRow}>
                  <View>
                    <Text style={styles.orderIdText}>#{ord.order_number}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                      <Ionicons name="time-outline" size={11} color="#059669" style={{ marginRight: 3 }} />
                      <Text style={styles.orderDateText}>नोंदणी वेळ (Placed): {ord.placed_at || ord.created_at || 'Recent'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 1 }}>
                      <Ionicons name="cube-outline" size={11} color="#d97706" style={{ marginRight: 3 }} />
                      <Text style={{ fontSize: 11, color: '#475569', fontWeight: '600' }}>
                        प्राप्त / वितरण: {ord.delivered_at || ord.expected_delivery || 'प्रक्रिया सुरू आहे'}
                      </Text>
                    </View>
                  </View>
                  <View style={isDelivered ? styles.deliveredPill : isDispatched ? styles.dispatchedPill : styles.processingPill}>
                    <Ionicons
                      name={isDelivered ? 'checkmark-circle-outline' : isDispatched ? 'car' : 'sync'}
                      size={12}
                      color={isDelivered ? '#15803d' : isDispatched ? '#15803d' : '#0284c7'}
                      style={{ marginRight: 4 }}
                    />
                    <Text style={isDelivered ? styles.deliveredPillText : isDispatched ? styles.dispatchedPillText : styles.processingPillText}>
                      {ord.status || 'New Order'}
                    </Text>
                  </View>
                </View>

                {/* Seller Store Badge */}
                <View style={styles.storeRow}>
                  <Ionicons name="storefront-outline" size={14} color="#334155" style={{ marginRight: 6 }} />
                  <Text style={styles.storeName}>KrushiLink Verified Agro Mandi</Text>
                  <View style={styles.mahaAgriBadge}>
                    <Text style={styles.mahaAgriText}>Realtime DB Sync</Text>
                  </View>
                </View>

                {/* Crop Item Row */}
                <View style={styles.itemRow}>
                  <View style={styles.itemIconCircle}>
                    <Ionicons name="leaf" size={16} color="#15803d" />
                  </View>
                  <View style={{ flex: 1, paddingRight: 6 }}>
                    <Text style={styles.cardItemName}>{ord.crop_name}</Text>
                    <Text style={styles.cardItemSpecs}>
                      {ord.variety} • Qty: {ord.quantity} Unit(s)
                    </Text>
                  </View>
                  <Text style={styles.cardItemPrice}>₹{ord.total_amount?.toLocaleString()}</Text>
                </View>

                {/* Bill Summary Strip & Razorpay Badge */}
                <View style={styles.billStrip}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="shield-checkmark" size={14} color="#0284c7" style={{ marginRight: 5 }} />
                    <Text style={styles.billStripLabel}>{ord.payment_method || 'Razorpay Escrow'}:</Text>
                    <Text style={styles.billStripAmount}>₹{ord.total_amount?.toLocaleString()}</Text>
                  </View>
                  <Text style={styles.paymentVerifiedText}>
                    {ord.payment_id ? `Ref: ${ord.payment_id.slice(0, 14)}...` : 'Payment Verified'}
                  </Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.cardActionsRow}>
                  <TouchableOpacity
                    style={styles.trackOrderBtn}
                    onPress={() => onNavigate('track_order', { orderId: ord.id })}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="git-commit-outline" size={16} color="#ffffff" style={{ marginRight: 6 }} />
                    <Text style={styles.trackOrderBtnText}>Track Order / थेट ट्रॅक करा</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.contactSellerBtn}
                    onPress={() => handleCallSeller(ord.farmer_phone || '9822012345', 'KrushiLink Mandi Support')}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="call-outline" size={15} color="#15803d" style={{ marginRight: 4 }} />
                    <Text style={styles.contactSellerBtnText}>Support / संपर्क</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        ) : null}

        {/* Order Card 1: Dispatched #KL-89421 */}
        <View style={styles.orderCard}>
          {/* Header Row */}
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.orderIdText}>#KL-89421</Text>
              <Text style={styles.orderDateText}>24 Oct 2024, 03:15 PM</Text>
            </View>
            <View style={styles.dispatchedPill}>
              <Ionicons name="car" size={12} color="#15803d" style={{ marginRight: 4 }} />
              <View>
                <Text style={styles.dispatchedPillText}>Dispatched /</Text>
                <Text style={styles.dispatchedPillTextMr}>मार्गावर</Text>
              </View>
            </View>
          </View>

          {/* Seller Store Badge */}
          <View style={styles.storeRow}>
            <Ionicons name="storefront-outline" size={14} color="#334155" style={{ marginRight: 6 }} />
            <Text style={styles.storeName}>Patil Krushi Seva Kendra</Text>
            <View style={styles.mahaAgriBadge}>
              <Text style={styles.mahaAgriText}>MahaAgri Verified</Text>
            </View>
          </View>

          {/* Items */}
          <View style={styles.itemRow}>
            <View style={styles.itemIconCircle}>
              <Ionicons name="leaf" size={16} color="#15803d" />
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              <Text style={styles.cardItemName}>Mahyco Bollgard II Cotton Seeds 450g</Text>
              <Text style={styles.cardItemSpecs}>Qty: 1 Bag • Certified Hybrid</Text>
            </View>
            <Text style={styles.cardItemPrice}>₹850</Text>
          </View>

          <View style={styles.itemRow}>
            <View style={styles.itemIconCircle}>
              <Ionicons name="flask-outline" size={16} color="#0284c7" />
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              <Text style={styles.cardItemName}>IFFCO Nano DAP Liquid 500ml</Text>
              <Text style={styles.cardItemSpecs}>Qty: 1 Bottle • Nano Fertilizer</Text>
            </View>
            <Text style={styles.cardItemPrice}>₹600</Text>
          </View>

          {/* Bill Summary Strip */}
          <View style={styles.billStrip}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="cash-outline" size={15} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.billStripLabel}>Total Bill (Paid via COD):</Text>
              <Text style={styles.billStripAmount}>₹1,300</Text>
            </View>
            <Text style={styles.billStripNote}>Pay upon delivery</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.cardActionsRow}>
            <TouchableOpacity
              style={styles.trackOrderBtn}
              onPress={() => onNavigate('track_order', { orderId: 1 })}
              activeOpacity={0.8}
            >
              <Ionicons name="git-commit-outline" size={16} color="#ffffff" style={{ marginRight: 6 }} />
              <Text style={styles.trackOrderBtnText}>Track Order / तपशील पहा</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactSellerBtn}
              onPress={() => handleCallSeller('9822012345', 'Patil Krushi Seva Kendra')}
              activeOpacity={0.8}
            >
              <Ionicons name="call-outline" size={15} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={styles.contactSellerBtnText}>Contact Seller</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Order Card 2: Processing #KL-89104 */}
        <View style={styles.orderCard}>
          {/* Header Row */}
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.orderIdText}>#KL-89104</Text>
              <Text style={styles.orderDateText}>24 Oct 2024, 11:20 AM</Text>
            </View>
            <View style={styles.processingPill}>
              <Ionicons name="sync" size={12} color="#0284c7" style={{ marginRight: 4 }} />
              <View>
                <Text style={styles.processingPillText}>Processing /</Text>
                <Text style={styles.processingPillTextMr}>प्रक्रिया सुरु</Text>
              </View>
            </View>
          </View>

          {/* Store Name */}
          <View style={styles.storeRow}>
            <Ionicons name="storefront-outline" size={14} color="#334155" style={{ marginRight: 6 }} />
            <Text style={styles.storeName}>Godavari Kisan Hardware</Text>
          </View>

          {/* Item */}
          <View style={styles.itemRow}>
            <View style={styles.itemIconCircle}>
              <Ionicons name="water-outline" size={16} color="#0284c7" />
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              <Text style={styles.cardItemName}>Jain 16mm Drip Lateral Pipe 100m</Text>
              <Text style={styles.cardItemSpecs}>Qty: 1 Bundle • Heavy Duty UV Protected</Text>
            </View>
            <Text style={styles.cardItemPrice}>₹1,180</Text>
          </View>

          {/* Bill Summary Strip */}
          <View style={styles.billStrip}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="checkmark-circle" size={15} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.billStripLabel}>Paid via UPI:</Text>
              <Text style={styles.billStripAmount}>₹1,180</Text>
            </View>
            <Text style={styles.paymentVerifiedText}>Payment Verified</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.cardActionsRow}>
            <TouchableOpacity
              style={styles.viewDetailsOutlineBtn}
              onPress={() => onNavigate('track_order', { orderId: 2 })}
              activeOpacity={0.8}
            >
              <Ionicons name="information-circle-outline" size={16} color="#334155" style={{ marginRight: 6 }} />
              <Text style={styles.viewDetailsText}>View Details / तपशील</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactSellerOutlineBtn}
              onPress={() => handleCallSeller('9822998877', 'Godavari Kisan Hardware')}
              activeOpacity={0.8}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={15} color="#334155" style={{ marginRight: 4 }} />
              <Text style={styles.contactSellerOutlineText}>Contact Seller</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Past Order Preview / मागील खरेदी */}
        <View style={styles.pastOrdersHeaderRow}>
          <Text style={styles.pastOrdersTitle}>Past Order Preview / मागील खरेदी</Text>
          <TouchableOpacity onPress={() => setActiveTab('completed')} activeOpacity={0.7}>
            <Text style={styles.viewAllText}>View All (5)</Text>
          </TouchableOpacity>
        </View>

        {/* Past Order Card: Delivered #KL-87650 */}
        <View style={styles.orderCard}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.orderIdText}>#KL-87650</Text>
              <Text style={styles.orderDateText}>12 Oct 2024</Text>
            </View>
            <View style={styles.deliveredPill}>
              <Ionicons name="checkmark-circle-outline" size={12} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={styles.deliveredPillText}>Delivered / पोहोचवले</Text>
            </View>
          </View>

          <Text style={styles.deliveredToNote}>Delivered to Rahul Patil Farm</Text>

          <View style={styles.itemRow}>
            <View style={styles.itemIconCircle}>
              <Ionicons name="shield" size={16} color="#15803d" />
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              <Text style={styles.cardItemName}>Tata Rallis Tafgor 250ml</Text>
              <Text style={styles.cardItemSpecs}>Qty: 1 Bottle • Insecticide</Text>
            </View>
            <Text style={styles.cardItemPrice}>₹290</Text>
          </View>

          <View style={styles.cardActionsRow}>
            <TouchableOpacity
              style={styles.reorderBtn}
              onPress={() => handleReorder('Tata Rallis Tafgor 250ml', 290)}
              activeOpacity={0.8}
            >
              <Ionicons name="repeat" size={16} color="#ffffff" style={{ marginRight: 6 }} />
              <Text style={styles.reorderBtnText}>Reorder / पुन्हा खरेदी करा</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.reviewSellerBtn}
              onPress={() =>
                onNavigate('rate_experience', {
                  nurseryId: 'patil-krushi-seva-kendra',
                  nurseryName: 'Patil Krushi Seva Kendra',
                })
              }
              activeOpacity={0.8}
            >
              <Ionicons name="create-outline" size={15} color="#334155" style={{ marginRight: 4 }} />
              <Text style={styles.reviewSellerBtnText}>Review Seller</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Kisan Call Center Strip */}
        <View style={styles.kisanCallStrip}>
          <View style={styles.kisanCallIconCircle}>
            <Ionicons name="headset" size={20} color="#15803d" />
          </View>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.kisanCallHeading}>Kisan Call Center / शेतकरी साहाय्य</Text>
            <Text style={styles.kisanCallSub}>
              Free toll-free assistance for farmers: 1800-180-1551
            </Text>
          </View>
          <TouchableOpacity
            style={styles.callSupportBtn}
            onPress={handleCallSupport}
            activeOpacity={0.8}
          >
            <Text style={styles.callSupportBtnText}>Call</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Navigation */}
      <FarmerBottomNav activeTab="orders" onNavigate={onNavigate} />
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
  },
  headerSubtitle: {
    fontSize: 10,
    color: '#475569',
  },
  farmerPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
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
    marginRight: 4,
  },
  farmerPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  helpIconBtn: {
    padding: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  screenSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  filterBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  searchBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#0f172a',
    paddingVertical: 0,
  },
  tabNavRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
  },
  tabNavItem: {
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  tabNavItemActive: {
    borderBottomWidth: 2.5,
    borderBottomColor: '#15803d',
  },
  tabNavText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  tabNavTextActive: {
    color: '#15803d',
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  liveDeliveryBanner: {
    backgroundColor: '#dcfce7',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#86efac',
    marginBottom: 12,
  },
  liveDeliveryHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  liveDeliveryDesc: {
    fontSize: 11,
    color: '#166534',
    marginTop: 2,
    lineHeight: 15,
  },
  orderCard: {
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
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  orderIdText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
  },
  orderDateText: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  dispatchedPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#86efac',
  },
  dispatchedPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  dispatchedPillTextMr: {
    fontSize: 8,
    fontWeight: '700',
    color: '#15803d',
  },
  processingPill: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  processingPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#0284c7',
  },
  processingPillTextMr: {
    fontSize: 8,
    fontWeight: '700',
    color: '#0284c7',
  },
  deliveredPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  deliveredPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  deliveredToNote: {
    fontSize: 11,
    color: '#475569',
    marginBottom: 6,
  },
  storeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  storeName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginRight: 6,
  },
  mahaAgriBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  mahaAgriText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803d',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  itemIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  cardItemName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  cardItemSpecs: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  cardItemPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  billStrip: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  billStripLabel: {
    fontSize: 11,
    color: '#475569',
    marginRight: 4,
  },
  billStripAmount: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  billStripNote: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  paymentVerifiedText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  trackOrderBtn: {
    flex: 1,
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackOrderBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  contactSellerBtn: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#15803d',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactSellerBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803d',
  },
  viewDetailsOutlineBtn: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewDetailsText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  contactSellerOutlineBtn: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactSellerOutlineText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  pastOrdersHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 8,
  },
  pastOrdersTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  viewAllText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  reorderBtn: {
    flex: 1,
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reorderBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  reviewSellerBtn: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewSellerBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  kisanCallStrip: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 6,
    marginBottom: 10,
  },
  kisanCallIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  kisanCallHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  kisanCallSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  callSupportBtn: {
    backgroundColor: '#dcfce7',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#86efac',
  },
  callSupportBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  orderCategorySwitchRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 8,
  },
  orderCategoryPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  orderCategoryPillActive: {
    backgroundColor: '#f0fdf4',
    borderColor: '#86efac',
  },
  orderCategoryPillTextActive: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  orderCategoryPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  badgeMiniGreen: {
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginLeft: 5,
  },
  badgeMiniGreenText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
});
