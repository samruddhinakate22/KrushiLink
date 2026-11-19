import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { apiService, OrderItem } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';
import { LoadingStateView, EmptyStateView } from '@/components/AppStateScreens';

interface MyOrdersViewProps {
  onBack: () => void;
  onTrackOrder: (orderId: number) => void;
  onBookNewCrop: () => void;
}

export const MyOrdersView: React.FC<MyOrdersViewProps> = ({
  onBack,
  onTrackOrder,
  onBookNewCrop,
}) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'active' | 'delivered'>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const fetchOrders = async () => {
    try {
      const data = await apiService.getUserOrders(user?.id || 1);
      setOrders(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchOrders();
  };

  const filteredOrders = orders.filter((o) => {
    if (filter === 'active') return o.status !== 'DELIVERED';
    if (filter === 'delivered') return o.status === 'DELIVERED';
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'IN_TRANSIT':
        return { bg: '#e0f2fe', text: '#0284c7', label: '🚚 In Transit' };
      case 'CONFIRMED':
        return { bg: '#dcfce7', text: '#15803d', label: '✓ Escrow Locked' };
      case 'DELIVERED':
        return { bg: '#f1f5f9', text: '#475569', label: '✓ Delivered' };
      default:
        return { bg: '#fef3e2', text: '#c25e00', label: status };
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title="My Seedling Orders" subtitle="Live Escrow Tracking & History" />

      {/* Filter Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabBtn, filter === 'all' && styles.tabBtnActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.tabText, filter === 'all' && styles.tabTextActive]}>
            All ({orders.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, filter === 'active' && styles.tabBtnActive]}
          onPress={() => setFilter('active')}
        >
          <Text style={[styles.tabText, filter === 'active' && styles.tabTextActive]}>
            Active / In Transit
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, filter === 'delivered' && styles.tabBtnActive]}
          onPress={() => setFilter('delivered')}
        >
          <Text style={[styles.tabText, filter === 'delivered' && styles.tabTextActive]}>
            Completed
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <LoadingStateView message="Fetching your seedling bookings from realtime DB..." />
      ) : filteredOrders.length === 0 ? (
        <EmptyStateView
          title="No Orders Found"
          message="You haven't placed any certified seedling bookings yet. Discover tested cultivars and book with 20% advance escrow."
          actionText="Browse Certified Seedlings"
          onAction={onBookNewCrop}
          iconName="cube-outline"
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#107c41']} />}
        >
          {filteredOrders.map((order) => {
            const st = getStatusColor(order.status);
            return (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.orderNo}>#{order.order_number || `KN-${order.id}982`}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                      <Ionicons name="time-outline" size={11} color="#059669" style={{ marginRight: 3 }} />
                      <Text style={styles.orderDate}>Placed: {order.placed_at || order.created_at || 'Recent'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 1 }}>
                      <Ionicons name="cube-outline" size={11} color="#d97706" style={{ marginRight: 3 }} />
                      <Text style={{ fontSize: 11, color: '#475569', fontWeight: '500' }}>
                        Delivery: {order.delivered_at || order.expected_delivery || 'In Transit'}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: st.bg }]}>
                    <Text style={[styles.statusText, { color: st.text }]}>{st.label}</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <Text style={styles.cropTitle}>{order.crop_name}</Text>
                <Text style={styles.varietyTitle}>Variety: {order.variety}</Text>

                <View style={styles.detailsGrid}>
                  <View style={styles.gridItem}>
                    <Text style={styles.gridLabel}>Quantity</Text>
                    <Text style={styles.gridVal}>{order.quantity} Pcs</Text>
                  </View>
                  <View style={styles.gridItem}>
                    <Text style={styles.gridLabel}>Total Amount</Text>
                    <Text style={styles.gridVal}>₹{order.total_amount?.toLocaleString()}</Text>
                  </View>
                  <View style={styles.gridItem}>
                    <Text style={styles.gridLabel}>Advance Paid</Text>
                    <Text style={[styles.gridVal, { color: '#107c41' }]}>
                      ₹{order.advance_escrow_paid?.toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.gridItem}>
                    <Text style={styles.gridLabel}>Balance Due</Text>
                    <Text style={styles.gridVal}>
                      ₹{(order.total_amount - order.advance_escrow_paid)?.toLocaleString()}
                    </Text>
                  </View>
                </View>

                {order.payment_id ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', padding: 6, borderRadius: 8, marginTop: 8, borderWidth: 1, borderColor: '#bbf7d0' }}>
                    <Ionicons name="shield-checkmark" size={13} color="#15803d" style={{ marginRight: 5 }} />
                    <Text style={{ fontSize: 11, color: '#166534', fontWeight: '600' }}>
                      {order.payment_method || 'Razorpay Escrow'} • Ref: {order.payment_id}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.cardFooter}>
                  <View style={styles.tempBadge}>
                    <Ionicons name="thermometer" size={12} color="#059669" />
                    <Text style={styles.tempText}>{order.transit_temperature || '22.4°C'}</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.trackBtn}
                    onPress={() => onTrackOrder(order.id)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.trackBtnText}>Track Order</Text>
                    <Ionicons name="chevron-forward" size={14} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tabBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  tabBtnActive: {
    backgroundColor: '#107c41',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 12,
  },
  orderCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNo: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  orderDate: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 10,
  },
  cropTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
  },
  varietyTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803d',
    marginTop: 1,
    marginBottom: 10,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 10,
    gap: 8,
    marginBottom: 12,
  },
  gridItem: {
    width: '47%',
  },
  gridLabel: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  gridVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1e293b',
    marginTop: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 10,
  },
  tempBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  tempText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065f46',
  },
  trackBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  trackBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
});
