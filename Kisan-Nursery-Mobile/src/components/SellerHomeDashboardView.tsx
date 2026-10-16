import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  RefreshControl,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { apiService, CropItem, OrderItem } from '@/services/apiService';

interface SellerHomeDashboardViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const SellerHomeDashboardView: React.FC<SellerHomeDashboardViewProps> = ({ onNavigate }) => {
  const { user, logout, language, setLanguage } = useAuth();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [storeCrops, setStoreCrops] = useState<CropItem[]>([]);
  const [storeOrders, setStoreOrders] = useState<OrderItem[]>([]);
  const [activeTab, setActiveTab] = useState<'inventory' | 'orders' | 'profile'>('inventory');

  const businessName = user?.business_name || 'Krushi Kendra & Nursery Store';
  const ownerName = user?.name || 'Verified Merchant';
  const licenseNo = user?.license_no || 'LIC-MH-2025-AGRI';
  const districtName = user?.district || 'Nashik';

  const loadSellerData = async () => {
    try {
      const [cropsData, ordersData] = await Promise.all([
        apiService.getCrops(undefined, undefined, districtName),
        user?.id ? apiService.getUserOrders(user.id) : Promise.resolve([]),
      ]);
      setStoreCrops(cropsData);
      setStoreOrders(ordersData);
    } catch (e) {
      console.log('Error loading seller store data:', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadSellerData();
  }, [user?.id, user?.district]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadSellerData();
  };

  const handleLanguageToggle = () => {
    const nextLang = language === 'mr' ? 'en' : language === 'en' ? 'hi' : 'mr';
    setLanguage(nextLang);
  };

  const handleCallSupport = () => {
    Linking.openURL('tel:18001801551').catch(() => {
      Alert.alert('Merchant Support', 'Call Kisan Merchant Helpline: 1800-180-1551');
    });
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout / बाहेर पडा',
      'Are you sure you want to log out of your merchant account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            logout();
            onNavigate('welcome');
          },
        },
      ]
    );
  };

  // Derive stats
  const totalStockCount = storeCrops.reduce((acc, c) => acc + (c.available_quantity || 0), 0);
  const totalOrdersCount = storeOrders.length;
  const estimatedRevenue = storeOrders.reduce((acc, o) => acc + (o.total_amount || 0), 0);

  return (
    <View style={styles.container}>
      {/* Top Header Bar */}
      <View style={styles.headerBar}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="storefront" size={20} color="#ffffff" />
          </View>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.brandName}>KrushiLink</Text>
              <View style={styles.modeBadge}>
                <Text style={styles.modeBadgeText}>Seller / विक्रेता</Text>
              </View>
            </View>
            <Text style={styles.brandTagline}>Merchant & Nursery Portal</Text>
          </View>
        </View>

        <View style={styles.headerRightRow}>
          <TouchableOpacity
            style={styles.langPill}
            onPress={handleLanguageToggle}
            activeOpacity={0.7}
          >
            <Text style={styles.langPillText}>
              {language === 'mr' ? 'मराठी' : language === 'en' ? 'EN' : 'हिंदी'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconCircleBtn}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out-outline" size={20} color="#dc2626" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={['#0284c7']}
          />
        }
      >
        {/* Business Profile Card */}
        <View style={styles.businessCard}>
          <View style={styles.businessHeaderRow}>
            <View style={styles.storeAvatar}>
              <Ionicons name="business" size={28} color="#0284c7" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.businessNameText} numberOfLines={1}>
                {businessName}
              </Text>
              <Text style={styles.ownerNameText}>
                Proprietor: {ownerName}
              </Text>
              <View style={styles.locationPillRow}>
                <Ionicons name="location" size={13} color="#059669" />
                <Text style={styles.locationText}>
                  {districtName}, Maharashtra
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.badgeRow}>
            <View style={styles.licenseBadge}>
              <Ionicons name="document-text-outline" size={13} color="#0369a1" style={{ marginRight: 4 }} />
              <Text style={styles.licenseBadgeText}>{licenseNo}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: user?.is_approved ? '#dcfce7' : '#fef3c7' }]}>
              <Ionicons
                name={user?.is_approved ? 'checkmark-circle' : 'time-outline'}
                size={13}
                color={user?.is_approved ? '#15803d' : '#b45309'}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.statusBadgeText, { color: user?.is_approved ? '#15803d' : '#b45309' }]}>
                {user?.is_approved ? 'Verified Merchant' : 'Approval In Review'}
              </Text>
            </View>
          </View>

          {/* Contact Details Bar */}
          <View style={styles.contactDetailsRow}>
            <View style={styles.contactItem}>
              <Ionicons name="call-outline" size={14} color="#64748b" />
              <Text style={styles.contactItemText}>{user?.phone || 'Phone verified'}</Text>
            </View>
            <View style={styles.contactItem}>
              <Ionicons name="mail-outline" size={14} color="#64748b" />
              <Text style={styles.contactItemText} numberOfLines={1}>{user?.email || 'Email verified'}</Text>
            </View>
          </View>
        </View>

        {/* 4 Live Store Metrics */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <View style={[styles.metricIconWrap, { backgroundColor: '#e0f2fe' }]}>
              <Ionicons name="cube-outline" size={20} color="#0284c7" />
            </View>
            <Text style={styles.metricValue}>{storeCrops.length}</Text>
            <Text style={styles.metricLabel}>Products Listed</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={[styles.metricIconWrap, { backgroundColor: '#fef3c7' }]}>
              <Ionicons name="cart-outline" size={20} color="#b45309" />
            </View>
            <Text style={styles.metricValue}>{totalOrdersCount}</Text>
            <Text style={styles.metricLabel}>Orders Placed</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={[styles.metricIconWrap, { backgroundColor: '#dcfce7' }]}>
              <Ionicons name="cash-outline" size={20} color="#15803d" />
            </View>
            <Text style={styles.metricValue}>₹{estimatedRevenue.toLocaleString('en-IN')}</Text>
            <Text style={styles.metricLabel}>Total Volume</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={[styles.metricIconWrap, { backgroundColor: '#f3e8ff' }]}>
              <Ionicons name="leaf-outline" size={20} color="#7e22ce" />
            </View>
            <Text style={styles.metricValue}>{totalStockCount > 1000 ? `${(totalStockCount / 1000).toFixed(1)}k` : totalStockCount}</Text>
            <Text style={styles.metricLabel}>Live Stock Units</Text>
          </View>
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'inventory' && styles.tabButtonActive]}
            onPress={() => setActiveTab('inventory')}
          >
            <Ionicons
              name="albums-outline"
              size={16}
              color={activeTab === 'inventory' ? '#ffffff' : '#64748b'}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.tabButtonText, activeTab === 'inventory' && styles.tabButtonTextActive]}>
              Products & Stock ({storeCrops.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'orders' && styles.tabButtonActive]}
            onPress={() => setActiveTab('orders')}
          >
            <Ionicons
              name="receipt-outline"
              size={16}
              color={activeTab === 'orders' ? '#ffffff' : '#64748b'}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.tabButtonText, activeTab === 'orders' && styles.tabButtonTextActive]}>
              Orders ({totalOrdersCount})
            </Text>
          </TouchableOpacity>
        </View>

        {/* TAB 1: Inventory List */}
        {activeTab === 'inventory' ? (
          <View style={styles.sectionWrap}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Available Nursery Stock</Text>
              <Text style={styles.sectionSubtitle}>थेट उपलब्ध रोपे व बियाणे</Text>
            </View>

            {storeCrops.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="leaf-outline" size={40} color="#cbd5e1" />
                <Text style={styles.emptyTitle}>No products listed yet</Text>
                <Text style={styles.emptySubtitle}>Your products will appear here once synchronized with database.</Text>
              </View>
            ) : (
              storeCrops.map((crop) => (
                <View key={crop.id} style={styles.cropItemCard}>
                  <Image
                    source={{ uri: crop.image_url || 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80' }}
                    style={styles.cropThumb}
                  />
                  <View style={styles.cropItemDetails}>
                    <View style={styles.cropTitleRow}>
                      <Text style={styles.cropNameText}>{crop.name}</Text>
                      <View style={styles.cropCatBadge}>
                        <Text style={styles.cropCatText}>{crop.category || 'Sapling'}</Text>
                      </View>
                    </View>
                    <Text style={styles.cropVarietyText}>Variety: {crop.variety}</Text>
                    
                    <View style={styles.cropPriceRow}>
                      <Text style={styles.cropPriceText}>₹{crop.discount_price || crop.price_per_plant} / plant</Text>
                      <Text style={styles.cropStockText}>Stock: {crop.available_quantity} units</Text>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        ) : null}

        {/* TAB 2: Orders List */}
        {activeTab === 'orders' ? (
          <View style={styles.sectionWrap}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Incoming Farmer Orders</Text>
              <Text style={styles.sectionSubtitle}>शेतकऱ्यांकडून प्राप्त ऑर्डर्स</Text>
            </View>

            {storeOrders.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="cart-outline" size={40} color="#cbd5e1" />
                <Text style={styles.emptyTitle}>No orders placed yet</Text>
                <Text style={styles.emptySubtitle}>New incoming customer orders will appear here automatically.</Text>
              </View>
            ) : (
              storeOrders.map((ord) => (
                <View key={ord.id} style={styles.orderCard}>
                  <View style={styles.orderHeaderRow}>
                    <View>
                      <Text style={styles.orderNumText}>Order #{ord.order_number}</Text>
                      <Text style={styles.orderDateText}>{ord.created_at ? new Date(ord.created_at).toLocaleDateString() : 'Recent'}</Text>
                    </View>
                    <View style={styles.orderStatusBadge}>
                      <Text style={styles.orderStatusText}>{ord.status || 'Confirmed'}</Text>
                    </View>
                  </View>

                  <View style={styles.orderDivider} />

                  <View style={styles.orderBodyRow}>
                    <View>
                      <Text style={styles.orderCropText}>{ord.crop_name} ({ord.variety})</Text>
                      <Text style={styles.orderQtyText}>Quantity: {ord.quantity} saplings</Text>
                    </View>
                    <Text style={styles.orderAmountText}>₹{ord.total_amount?.toLocaleString('en-IN')}</Text>
                  </View>

                  <View style={styles.orderAddressRow}>
                    <Ionicons name="location-outline" size={13} color="#64748b" style={{ marginRight: 4 }} />
                    <Text style={styles.orderAddressText} numberOfLines={1}>
                      {ord.delivery_address || `${districtName}, Maharashtra`}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        ) : null}

        {/* Support & Advisory Card */}
        <View style={styles.supportCard}>
          <View style={styles.supportIconWrap}>
            <Ionicons name="headset" size={24} color="#0284c7" />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.supportTitle}>Need Help with Store or GST?</Text>
            <Text style={styles.supportSub}>Connect with KrushiLink Merchant Desk</Text>
          </View>
          <TouchableOpacity style={styles.supportCallBtn} onPress={handleCallSupport} activeOpacity={0.8}>
            <Ionicons name="call" size={14} color="#ffffff" style={{ marginRight: 4 }} />
            <Text style={styles.supportCallBtnText}>Call</Text>
          </TouchableOpacity>
        </View>

        {/* Switch to Farmer View Option */}
        <TouchableOpacity
          style={styles.switchRoleBtn}
          onPress={() => onNavigate('home')}
          activeOpacity={0.8}
        >
          <Ionicons name="swap-horizontal" size={18} color="#059669" style={{ marginRight: 8 }} />
          <Text style={styles.switchRoleBtnText}>Browse Marketplace as Farmer / शेतकरी दृश्य</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#0284c7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  brandName: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 6,
  },
  modeBadge: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  modeBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#0284c7',
  },
  brandTagline: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  langPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    marginRight: 8,
  },
  langPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  iconCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fef2f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  businessCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 16,
  },
  businessHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  storeAvatar: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#bae6fd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  businessNameText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0f172a',
  },
  ownerNameText: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '500',
    marginTop: 2,
  },
  locationPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  locationText: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
    marginLeft: 3,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  licenseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f9ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e0f2fe',
  },
  licenseBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0369a1',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  contactDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f8fafc',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 6,
  },
  contactItemText: {
    fontSize: 11.5,
    color: '#64748b',
    marginLeft: 5,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  metricCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  metricIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
  },
  metricLabel: {
    fontSize: 11.5,
    color: '#64748b',
    fontWeight: '600',
    marginTop: 2,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 9,
  },
  tabButtonActive: {
    backgroundColor: '#0284c7',
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
  },
  tabButtonTextActive: {
    color: '#ffffff',
  },
  sectionWrap: {
    marginBottom: 16,
  },
  sectionTitleRow: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 4,
  },
  cropItemCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
    alignItems: 'center',
  },
  cropThumb: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
  },
  cropItemDetails: {
    flex: 1,
    marginLeft: 12,
  },
  cropTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cropNameText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  cropCatBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  cropCatText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748b',
  },
  cropVarietyText: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  cropPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  cropPriceText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#059669',
  },
  cropStockText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  orderCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  orderHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNumText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  orderDateText: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 1,
  },
  orderStatusBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  orderStatusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  orderDivider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 8,
  },
  orderBodyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderCropText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  orderQtyText: {
    fontSize: 11.5,
    color: '#64748b',
    marginTop: 2,
  },
  orderAmountText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
  },
  orderAddressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  orderAddressText: {
    fontSize: 11,
    color: '#64748b',
  },
  supportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f9ff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#bae6fd',
    marginBottom: 14,
  },
  supportIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#e0f2fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0369a1',
  },
  supportSub: {
    fontSize: 11.5,
    color: '#0284c7',
    marginTop: 1,
  },
  supportCallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0284c7',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  supportCallBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  switchRoleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 12,
    paddingVertical: 12,
  },
  switchRoleBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803d',
  },
});
