import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';

interface BookingConfirmedViewProps {
  order: any;
  onTrackOrder: (orderId: number) => void;
  onGoHome: () => void;
}

export const BookingConfirmedView: React.FC<BookingConfirmedViewProps> = ({
  order,
  onTrackOrder,
  onGoHome,
}) => {
  return (
    <View style={styles.container}>
      <HeaderBrand title="Booking Confirmed" subtitle="Escrow Locked & Nursery Notified" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Success Icon Circle */}
        <View style={styles.successIconCircle}>
          <Ionicons name="checkmark-circle" size={80} color="#107c41" />
        </View>

        <Text style={styles.title}>Booking Confirmed! 🌾</Text>
        <Text style={styles.subtitle}>
          Your certified seedling batch has been secured with 20% advance locked in Govt. Escrow.
        </Text>

        {/* Order Receipt Card */}
        <View style={styles.receiptCard}>
          <View style={styles.receiptHeader}>
            <View>
              <Text style={styles.orderNoLabel}>ORDER IDENTIFIER</Text>
              <Text style={styles.orderNoVal}>{order.order_number || `KN-${order.id}982`}</Text>
            </View>
            <View style={styles.confirmedPill}>
              <Text style={styles.confirmedPillText}>Escrow Active</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Seedling Cultivar:</Text>
            <Text style={styles.infoVal}>{order.crop_name} ({order.variety})</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Quantity Booked:</Text>
            <Text style={styles.infoVal}>{order.quantity} Saplings</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Advance Paid (20%):</Text>
            <Text style={[styles.infoVal, { color: '#107c41' }]}>
              ₹{order.advance_escrow_paid?.toLocaleString()}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Balance on Farm Delivery:</Text>
            <Text style={styles.infoVal}>
              ₹{(order.total_amount - order.advance_escrow_paid)?.toLocaleString()}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Delivery Destination:</Text>
            <Text style={styles.infoVal}>{order.delivery_district}, Maharashtra</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tracking Reference:</Text>
            <Text style={styles.trackingNumber}>{order.tracking_number || 'TRK-983210'}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Booking Placed (नोंदणी वेळ):</Text>
            <Text style={[styles.infoVal, { fontWeight: '700' }]}>{order.placed_at || order.created_at || 'Just now'}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Payment Gateway:</Text>
            <Text style={[styles.infoVal, { color: '#0284c7', fontWeight: '700' }]}>
              {order.payment_method || 'Razorpay Escrow'}
            </Text>
          </View>

          {order.payment_id ? (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Payment Transaction ID:</Text>
              <Text style={[styles.infoVal, { fontFamily: 'monospace', fontSize: 11 }]}>
                {order.payment_id}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Nursery Preparation Notice */}
        <View style={styles.noticeCard}>
          <Ionicons name="information-circle-outline" size={20} color="#0284c7" />
          <Text style={styles.noticeText}>
            The nursery is preparing root-hardening and aerated transit crates for dispatch. You will receive SMS & WhatsApp updates.
          </Text>
        </View>

        {/* Action Buttons */}
        <TouchableOpacity
          style={styles.trackBtn}
          onPress={() => onTrackOrder(order.id)}
          activeOpacity={0.85}
        >
          <Ionicons name="navigate" size={18} color="#ffffff" />
          <Text style={styles.trackBtnText}>Track Order & Live Temperature</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.homeBtn} onPress={onGoHome} activeOpacity={0.8}>
          <Text style={styles.homeBtnText}>Return to Dashboard</Text>
        </TouchableOpacity>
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
    padding: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  successIconCircle: {
    marginVertical: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#064e3b',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: '#475569',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
    maxWidth: 320,
    lineHeight: 18,
  },
  receiptCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 16,
  },
  receiptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNoLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748b',
    letterSpacing: 0.5,
  },
  orderNoVal: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 2,
  },
  confirmedPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  confirmedPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  divider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  infoLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  infoVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1e293b',
  },
  trackingNumber: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0284c7',
  },
  noticeCard: {
    flexDirection: 'row',
    backgroundColor: '#f0f9ff',
    borderRadius: 14,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#bae6fd',
    marginBottom: 20,
    width: '100%',
  },
  noticeText: {
    fontSize: 11,
    color: '#0369a1',
    flex: 1,
    lineHeight: 16,
  },
  trackBtn: {
    width: '100%',
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    shadowColor: '#107c41',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 10,
  },
  trackBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  homeBtn: {
    width: '100%',
    paddingVertical: 12,
    alignItems: 'center',
  },
  homeBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
});
