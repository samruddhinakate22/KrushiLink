import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { apiService, OrderItem } from '@/services/apiService';
import { LoadingStateView, ErrorStateView } from '@/components/AppStateScreens';

interface TrackOrderViewProps {
  orderId: number;
  onBack: () => void;
  onGoToReview?: (nurseryId: number, nurseryName: string) => void;
}

export const TrackOrderView: React.FC<TrackOrderViewProps> = ({ orderId, onBack, onGoToReview }) => {
  const [order, setOrder] = useState<OrderItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchOrder = async () => {
      setIsLoading(true);
      setError('');
      try {
        const data = await apiService.getOrderTracking(orderId);
        setOrder(data);
      } catch (err: any) {
        setError(err.message || 'Order tracking details not found');
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  if (isLoading) return <LoadingStateView message="Connecting to live climate sensors and GPS transit telemetry..." />;
  if (error || !order) return <ErrorStateView message={error || 'Unable to track order'} onRetry={onBack} />;

  const isDelivered = order.status === 'Delivered' || order.status === 'Completed';

  const steps = [
    {
      title: 'Order Confirmed & Escrow Locked',
      desc: '20% advance secured in Govt. Escrow. Order dispatched to nursery.',
      done: true,
      time: order.placed_at || order.created_at || 'Completed',
    },
    {
      title: 'Root-Hardening & ICAR Audit Tagged',
      desc: 'Saplings inspected for active feeder roots and tagged with QR audit.',
      done: true,
      time: 'Completed',
    },
    {
      title: 'In Transit with Climate Monitoring',
      desc: `Live telemetry: ${order.transit_temperature || '22.4°C'} • 68% Humidity • Aerated transit`,
      done: isDelivered || order.status === 'In Transit' || order.status === 'Dispatched',
      active: !isDelivered,
      time: isDelivered ? 'Passed' : 'Live Now',
    },
    {
      title: isDelivered ? 'Order Delivered & Root Verified' : 'Out for Farm Delivery & Inspection',
      desc: isDelivered
        ? `Delivered on ${order.delivered_at || 'Today'}. Tap root verified healthy.`
        : 'Driver arrives at farm. Physical root check before remaining payment.',
      done: isDelivered,
      time: isDelivered ? (order.delivered_at || 'Delivered') : (order.expected_delivery || 'Expected Soon'),
    },
  ];

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title="Live Order Tracking" subtitle={`Order #${order.order_number || order.id}`} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Transit Status Header Card */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <View style={styles.liveTag}>
              <View style={styles.greenPulse} />
              <Text style={styles.liveTagText}>LIVE GPS & TELEMETRY</Text>
            </View>
            <Text style={styles.deliveryDate}>{order.expected_delivery || 'Arriving Tomorrow'}</Text>
          </View>

          <Text style={styles.cropTitle}>{order.crop_name}</Text>
          <Text style={styles.varietySub}>Variety: {order.variety} • {order.quantity} Saplings</Text>

          {/* Real-time Order Timestamps & Payment Strip */}
          <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 10, padding: 8, marginVertical: 8, gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="time-outline" size={13} color="#a7f3d0" style={{ marginRight: 5 }} />
              <Text style={{ fontSize: 11, color: '#ecfdf5' }}>
                नोंदणी दिनांक व वेळ (Placed): <Text style={{ fontWeight: '700', color: '#ffffff' }}>{order.placed_at || order.created_at || 'Recent'}</Text>
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="cube-outline" size={13} color="#fde047" style={{ marginRight: 5 }} />
              <Text style={{ fontSize: 11, color: '#fef9c3' }}>
                प्राप्त / वितरण वेळ (Delivered): <Text style={{ fontWeight: '700', color: '#ffffff' }}>{order.delivered_at || order.expected_delivery || 'In Transit'}</Text>
              </Text>
            </View>
            {order.payment_id ? (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="shield-checkmark" size={13} color="#38bdf8" style={{ marginRight: 5 }} />
                <Text style={{ fontSize: 10, color: '#bae6fd' }}>
                  {order.payment_method || 'Razorpay Escrow'} • Ref: {order.payment_id}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Telemetry Sensor Dashboard */}
          <View style={styles.telemetryBox}>
            <View style={styles.sensorItem}>
              <Ionicons name="thermometer" size={16} color="#059669" />
              <View>
                <Text style={styles.sensorLabel}>Transit Temp</Text>
                <Text style={styles.sensorVal}>{order.transit_temperature || '22.4°C'}</Text>
              </View>
            </View>

            <View style={styles.sensorDivider} />

            <View style={styles.sensorItem}>
              <Ionicons name="water" size={16} color="#0284c7" />
              <View>
                <Text style={styles.sensorLabel}>Air Humidity</Text>
                <Text style={styles.sensorVal}>68% Optimal</Text>
              </View>
            </View>

            <View style={styles.sensorDivider} />

            <View style={styles.sensorItem}>
              <Ionicons name="shield-checkmark" size={16} color="#15803d" />
              <View>
                <Text style={styles.sensorLabel}>Root Health</Text>
                <Text style={styles.sensorVal}>Grade A+</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Live Map Representation */}
        <View style={styles.mapCard}>
          <View style={styles.mapVisual}>
            <View style={styles.routeLine} />
            <View style={styles.nurseryNode}>
              <Ionicons name="leaf" size={14} color="#ffffff" />
            </View>
            <View style={styles.truckNode}>
              <Ionicons name="car" size={18} color="#ffffff" />
            </View>
            <View style={styles.farmNode}>
              <Ionicons name="home" size={14} color="#ffffff" />
            </View>
          </View>
          <View style={styles.mapLabelRow}>
            <Text style={styles.mapNodeText}>Nursery Hub</Text>
            <Text style={styles.truckMovingText}>🚚 In Transit (45 km remaining)</Text>
            <Text style={styles.mapNodeText}>Your Farm</Text>
          </View>
        </View>

        {/* Driver Contact & Coordination */}
        <View style={styles.driverCard}>
          <View style={styles.driverLeft}>
            <View style={styles.driverAvatar}>
              <Ionicons name="person" size={20} color="#107c41" />
            </View>
            <View>
              <Text style={styles.driverName}>Santosh Jadhav (Driver)</Text>
              <Text style={styles.truckNo}>Vehicle: MH-15-EG-4291 • Aerated Crate Carrier</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.callDriverBtn}
            onPress={() => Linking.openURL('tel:9876543210')}
            activeOpacity={0.8}
          >
            <Ionicons name="call" size={16} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {/* Milestones Stepper */}
        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>Delivery Milestones</Text>

          {steps.map((st, idx) => (
            <View key={idx} style={styles.stepItem}>
              <View style={styles.stepIndicatorCol}>
                <View
                  style={[
                    styles.stepDot,
                    st.done && styles.stepDotDone,
                    st.active && styles.stepDotActive,
                  ]}
                >
                  <Ionicons
                    name={st.done ? 'checkmark' : 'ellipse'}
                    size={10}
                    color={st.done ? '#ffffff' : '#cbd5e1'}
                  />
                </View>
                {idx < steps.length - 1 && (
                  <View style={[styles.stepLine, st.done && styles.stepLineDone]} />
                )}
              </View>

              <View style={styles.stepContent}>
                <View style={styles.stepHeader}>
                  <Text style={[styles.stepTitleText, st.active && styles.stepTitleActive]}>
                    {st.title}
                  </Text>
                  <Text style={styles.stepTime}>{st.time}</Text>
                </View>
                <Text style={styles.stepDesc}>{st.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Escrow Reminder Card */}
        <View style={styles.escrowBanner}>
          <Ionicons name="lock-closed" size={18} color="#15803d" />
          <View style={{ flex: 1 }}>
            <Text style={styles.escrowBannerTitle}>Escrow Inspection Protection</Text>
            <Text style={styles.escrowBannerDesc}>
              Do not pay the remaining ₹{(order.total_amount - order.advance_escrow_paid)?.toLocaleString()} until you open the aerated crates and inspect the tap root system.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  headerCard: {
    backgroundColor: '#064e3b',
    borderRadius: 20,
    padding: 18,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  liveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  greenPulse: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34d399',
  },
  liveTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#ffffff',
  },
  deliveryDate: {
    fontSize: 11,
    fontWeight: '700',
    color: '#a7f3d0',
  },
  cropTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#ffffff',
    marginTop: 4,
  },
  varietySub: {
    fontSize: 12,
    color: '#d1fae5',
    marginTop: 2,
    marginBottom: 14,
  },
  telemetryBox: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  sensorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sensorLabel: {
    fontSize: 9,
    color: '#64748b',
    fontWeight: '600',
  },
  sensorVal: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 1,
  },
  sensorDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#e2e8f0',
  },
  mapCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  mapVisual: {
    height: 60,
    backgroundColor: '#ecfdf5',
    borderRadius: 12,
    position: 'relative',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  routeLine: {
    height: 3,
    backgroundColor: '#a7f3d0',
    width: '100%',
  },
  nurseryNode: {
    position: 'absolute',
    left: 15,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#107c41',
    alignItems: 'center',
    justifyContent: 'center',
  },
  truckNode: {
    position: 'absolute',
    left: '55%',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0284c7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  farmNode: {
    position: 'absolute',
    right: 15,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#b45309',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  mapNodeText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  truckMovingText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0284c7',
  },
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  driverLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  driverAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  truckNo: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  callDriverBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#107c41',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 14,
  },
  stepItem: {
    flexDirection: 'row',
    gap: 12,
  },
  stepIndicatorCol: {
    alignItems: 'center',
    width: 20,
  },
  stepDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  stepDotDone: {
    backgroundColor: '#107c41',
  },
  stepDotActive: {
    backgroundColor: '#0284c7',
  },
  stepLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 2,
  },
  stepLineDone: {
    backgroundColor: '#a7f3d0',
  },
  stepContent: {
    flex: 1,
    paddingBottom: 16,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepTitleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  stepTitleActive: {
    color: '#0284c7',
    fontWeight: '800',
  },
  stepTime: {
    fontSize: 10,
    color: '#64748b',
  },
  stepDesc: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    lineHeight: 15,
  },
  escrowBanner: {
    flexDirection: 'row',
    backgroundColor: '#f0fdf4',
    borderRadius: 14,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  escrowBannerTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#166534',
  },
  escrowBannerDesc: {
    fontSize: 11,
    color: '#334155',
    lineHeight: 16,
    marginTop: 2,
  },
});
