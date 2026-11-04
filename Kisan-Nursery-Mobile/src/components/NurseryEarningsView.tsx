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

interface NurseryEarningsViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const NurseryEarningsView: React.FC<NurseryEarningsViewProps> = ({ onNavigate }) => {
  const { language, setLanguage } = useAuth();
  const { isDark } = useTheme();

  const [timeFilter, setTimeFilter] = useState<'today' | 'week' | 'month'>('month');
  const [txFilter, setTxFilter] = useState<'all' | 'success' | 'escrow' | 'refund'>('all');

  const transactions = [
    {
      id: 'tx1',
      name: 'Bhausaheb Thorat',
      desc: 'Pickup #KL-BK-9182 • Gate Balance via UPI',
      time: 'Today, 11:45 AM',
      amount: '+₹5,840.00',
      type: 'success',
      statusTag: '✓ Settled to Bank (खात्यात जमा)',
      statusColor: '#059669',
      txRef: 'Txn: #TXN-KL-98234',
    },
    {
      id: 'tx2',
      name: 'Sanjay Shinde',
      desc: 'Advance Token (10,000 Chili Plants)',
      time: 'Today, 09:30 AM',
      amount: '+₹1,380.00',
      type: 'escrow',
      statusTag: '🔒 In Escrow (सुरक्षित राखीव)',
      statusColor: '#d97706',
      txRef: 'Txn: #TXN-KL-88188',
    },
    {
      id: 'tx3',
      name: 'Kailas More',
      desc: 'Order #KL-BK-8902 • Pest Advisory Cancel',
      time: 'Yesterday, 04:20 PM',
      amount: '-₹1,600.00',
      type: 'refund',
      statusTag: 'Refunded (परतावा दिला)',
      statusColor: '#dc2626',
      txRef: 'Txn: #TXN-KL-67002',
    },
    {
      id: 'tx4',
      name: 'Sahyadri Farmer Producer Co.',
      desc: 'Bulk Crate dispatch (40,000 Tomato)',
      time: '22 June, 03:16 PM',
      amount: '+₹34,500.00',
      type: 'success',
      statusTag: 'Settled (NEFT Ref #1189202103)',
      statusColor: '#059669',
      txRef: 'Txn: #TXN-KL-97830',
    },
  ];

  const filteredTx = transactions.filter((t) => {
    if (txFilter === 'all') return true;
    if (txFilter === 'success') return t.type === 'success';
    if (txFilter === 'escrow') return t.type === 'escrow';
    if (txFilter === 'refund') return t.type === 'refund';
    return true;
  });

  const handleWithdraw = () => {
    Alert.alert(
      'तातडीने जमा (Withdrawal)',
      '₹1,48,250.00 ही रक्कम आपल्या HDFC बँक खात्यात (**4512) २ तासांत त्वरित वर्ग केली जाईल.',
      [
        { text: 'रद्द करा', style: 'cancel' },
        {
          text: 'खात्री करा (Confirm)',
          onPress: () => {
            Alert.alert('यशस्वी', 'पैसे ट्रान्सफर प्रक्रिया सुरू झाली आहे. UTR क्रमांक लवकरच एसएमएस केला जाईल.');
          },
        },
      ]
    );
  };

  const handleDownload = (format: 'pdf' | 'csv') => {
    Alert.alert(
      'अहवाल तयार झाला',
      `GST व विक्री अहवाल ${format.toUpperCase()} फॉरमॅटमध्ये डाऊनलोड झाला आहे.`
    );
  };

  return (
    <View style={[styles.root, isDark && { backgroundColor: '#091510' }]}>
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
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="leaf" size={16} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.headerBrand}>KrushiLink</Text>
              <View style={styles.hubBadge}>
                <Text style={styles.hubBadgeText}>Nursery Hub</Text>
              </View>
            </View>
            <Text style={styles.headerSub}>अनुदान प्राप्त शेती उद्योग</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <View style={styles.langPill}>
            <Text style={styles.langActive}>मराठी</Text>
          </View>

          <TouchableOpacity
            style={styles.bellBtn}
            activeOpacity={0.7}
            onPress={() => onNavigate('nursery_notifications')}
          >
            <Ionicons name="notifications-outline" size={21} color="#0f172a" />
            <View style={styles.bellBadge} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Bank Account Verification Strip */}
        <View style={styles.bankStrip}>
          <Ionicons name="business-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
          <Text style={styles.bankText}>HDFC Bank A/C **4512</Text>
          <View style={styles.syncDot} />
          <Text style={styles.bankSubText}>Verified Ledger • Live Settlement Sync</Text>
        </View>

        {/* Time Period Filter Tabs */}
        <View style={styles.timeTabsRow}>
          <TouchableOpacity
            style={[styles.timeTab, timeFilter === 'today' && styles.timeTabActive]}
            onPress={() => setTimeFilter('today')}
          >
            <Text style={[styles.timeTabText, timeFilter === 'today' && styles.timeTabTextActive]}>
              Today (आज)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.timeTab, timeFilter === 'week' && styles.timeTabActive]}
            onPress={() => setTimeFilter('week')}
          >
            <Text style={[styles.timeTabText, timeFilter === 'week' && styles.timeTabTextActive]}>
              This Week (या आठवड्यात)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.timeTab, timeFilter === 'month' && styles.timeTabActive]}
            onPress={() => setTimeFilter('month')}
          >
            <Text style={[styles.timeTabText, timeFilter === 'month' && styles.timeTabTextActive]}>
              This Month (या महिन्यात)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Hero Net Payout Card (Green Card) */}
        <View style={styles.heroPayoutCard}>
          <View style={styles.heroTopRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="wallet-outline" size={16} color="#a7f3d0" style={{ marginRight: 6 }} />
              <Text style={styles.heroTitle}>Net Payout Available (निव्वळ जमा रक्कम)</Text>
            </View>
            <View style={styles.monthBadge}>
              <Text style={styles.monthBadgeText}>June 2026</Text>
            </View>
          </View>

          <Text style={styles.heroAmount}>₹1,48,250.00</Text>

          <View style={styles.payoutScheduleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nextPayoutLabel}>Next Scheduled Payout / पुढील जमा:</Text>
              <Text style={styles.nextPayoutDate}>25 June 2026 (Auto-transfer)</Text>
            </View>

            <TouchableOpacity
              style={styles.withdrawNowBtn}
              activeOpacity={0.85}
              onPress={handleWithdraw}
            >
              <Ionicons name="arrow-up-circle-outline" size={16} color="#065f46" style={{ marginRight: 4 }} />
              <Text style={styles.withdrawNowText}>Withdraw Now / त्वरित जमा करा</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.escrowNoticeRow}>
            <Ionicons name="shield-checkmark" size={12} color="#a7f3d0" style={{ marginRight: 4 }} />
            <Text style={styles.escrowNoticeText}>
              KrushiLink Direct Settlement • RBI Escrow Guaranteed
            </Text>
          </View>
        </View>

        {/* 4 Summary Stats Grid */}
        <View style={styles.statsGrid}>
          {/* Card 1 */}
          <View style={styles.statCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.statTitle}>Today's Gross Sales</Text>
              <Ionicons name="trending-up" size={14} color="#059669" />
            </View>
            <Text style={styles.statMainVal}>₹24,800.00</Text>
            <Text style={styles.statSubText}>+14% vs y'day • 18 Pickups</Text>
          </View>

          {/* Card 2 */}
          <View style={styles.statCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.statTitle}>Weekly Sales</Text>
              <Ionicons name="calendar-outline" size={14} color="#059669" />
            </View>
            <Text style={styles.statMainVal}>₹1,62,400.00</Text>
            <Text style={[styles.statSubText, { color: '#047857' }]}>🌿 Kharif surge on peak</Text>
          </View>

          {/* Card 3 */}
          <View style={styles.statCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.statTitle}>Completed Bookings</Text>
              <Ionicons name="checkmark-done" size={14} color="#059669" />
            </View>
            <Text style={styles.statMainVal}>42 Orders</Text>
            <Text style={styles.statSubText}>~1,85,000 seedlings</Text>
          </View>

          {/* Card 4 */}
          <View style={styles.statCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.statTitle}>In Escrow Lock</Text>
              <Ionicons name="lock-closed" size={14} color="#ea580c" />
            </View>
            <Text style={[styles.statMainVal, { color: '#c2410c' }]}>₹18,450.00</Text>
            <Text style={styles.statSubText}>Awaiting gate OTP</Text>
          </View>
        </View>

        {/* Sales & Volume Trend Chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeaderRow}>
            <View>
              <Text style={styles.chartTitle}>Sales & Volume Trend</Text>
              <Text style={styles.chartSubtitle}>विक्रीचा आलेख • Weekly Kharif Surge</Text>
            </View>
            <View style={styles.chartUnitBadge}>
              <Text style={styles.chartUnitText}>• ₹ In Thousands</Text>
            </View>
          </View>

          {/* Visual Bars */}
          <View style={styles.chartBarsContainer}>
            {[
              { day: 'सोम', val: '22k', h: 45, bg: '#cbd5e1' },
              { day: 'मंग', val: '30k', h: 60, bg: '#cbd5e1' },
              { day: 'बुध', val: '52k', h: 90, bg: '#059669', peak: true },
              { day: 'गुरु', val: '38k', h: 70, bg: '#10b981' },
              { day: 'शुक्र', val: '44k', h: 80, bg: '#047857' },
              { day: 'शनि', val: '40k', h: 75, bg: '#065f46' },
              { day: 'रवि', val: '28k', h: 55, bg: '#94a3b8' },
            ].map((b, i) => (
              <View key={i} style={styles.chartBarCol}>
                {b.peak && (
                  <View style={styles.peakPill}>
                    <Text style={styles.peakText}>Peak</Text>
                  </View>
                )}
                <View style={[styles.chartBarFill, { height: b.h, backgroundColor: b.bg }]} />
                <Text style={styles.chartDayText}>{b.day}</Text>
              </View>
            ))}
          </View>

          <View style={styles.chartFootRow}>
            <Text style={styles.chartFootTotal}>Total Dispatched: 38,400 Trays</Text>
            <Text style={styles.chartFootNet}>Weekly Net: ₹1,62,400</Text>
          </View>
        </View>

        {/* Settlement Ledger (हिशोब) */}
        <View style={styles.ledgerCard}>
          <View style={styles.ledgerHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="calculator-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.ledgerTitle}>Settlement Ledger (हिशोब)</Text>
            </View>
            <View style={styles.expPill}>
              <Text style={styles.expPillText}>EXP-2024-2N</Text>
            </View>
          </View>

          <View style={styles.ledgerRow}>
            <Text style={styles.ledgerLabel}>Gross Booking Value (एकूण बुकिंग मूल्य)</Text>
            <Text style={styles.ledgerVal}>₹1,68,900.00</Text>
          </View>

          <View style={styles.ledgerRow}>
            <Text style={styles.ledgerLabel}>Platform Technology Fee (1.5%)</Text>
            <Text style={[styles.ledgerVal, { color: '#dc2626' }]}>-₹2,533.50</Text>
          </View>

          <View style={styles.ledgerRow}>
            <Text style={styles.ledgerLabel}>Crate Tray Deposit (Refundable)</Text>
            <Text style={[styles.ledgerVal, { color: '#059669' }]}>+₹5,400.00</Text>
          </View>

          <View style={styles.ledgerRow}>
            <Text style={styles.ledgerLabel}>Refunds & Cancellations (२ रद्द ऑर्डर्स)</Text>
            <Text style={[styles.ledgerVal, { color: '#dc2626' }]}>-₹8,200.00</Text>
          </View>

          <View style={styles.ledgerRow}>
            <Text style={styles.ledgerLabel}>TDS @ 1% / TDS Compliance (194-O)</Text>
            <Text style={[styles.ledgerVal, { color: '#dc2626' }]}>-₹1,689.00</Text>
          </View>

          <View style={styles.ledgerDivider} />

          <View style={styles.netRealizedRow}>
            <View>
              <Text style={styles.netRealizedTitle}>Net Realized Earnings</Text>
              <Text style={styles.netRealizedSub}>एकूण जमा रक्कम (Direct Bank Credit)</Text>
            </View>
            <Text style={styles.netRealizedAmount}>₹1,61,477.50</Text>
          </View>
        </View>

        {/* Top-Selling Seedlings */}
        <View style={styles.topSellingCard}>
          <View style={styles.topSellingHeader}>
            <Text style={styles.topSellingTitle}>Top-Selling Seedlings</Text>
            <TouchableOpacity onPress={() => onNavigate('nursery_plants')}>
              <Text style={styles.viewCatalogLink}>View Catalog &gt;</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.topSellingSubtitle}>सर्वाधिक खपाची रोपे व नफा</Text>

          {[
            {
              rank: '#1',
              name: 'Tomato - Abhinav F1',
              qty: '84,000 seedlings (92% fiber)',
              rate: 'Avg Rate: ₹1.8 / plant',
              total: '₹1,51,200',
              tag: 'High Margin',
              icon: 'leaf',
            },
            {
              rank: '#2',
              name: 'Chili - Sitara Gold',
              qty: '38,000 seedlings',
              rate: 'Avg Rate: ₹1.5 / plant',
              total: '₹57,000',
              tag: '104 cavity',
              icon: 'flame',
            },
            {
              rank: '#3',
              name: 'Kesar Mango Grafts',
              qty: '280 grafts',
              rate: 'Avg Rate: ₹140 / graft',
              total: '₹39,200',
              tag: 'Certified 2-Yr',
              icon: 'nutrition',
            },
            {
              rank: '#4',
              name: 'G-9 Banana Tissue Culture',
              qty: '4,500 plants',
              rate: 'Avg Rate: ₹18 / primary harden',
              total: '₹19,500',
              tag: 'Harden Ready',
              icon: 'flask',
            },
          ].map((item, idx) => (
            <View key={idx} style={styles.topSellingItem}>
              <View style={styles.rankBadge}>
                <Text style={styles.rankBadgeText}>{item.rank}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.tsName}>{item.name}</Text>
                <Text style={styles.tsQty}>{item.qty}</Text>
                <Text style={styles.tsRate}>{item.rate}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.tsTotal}>{item.total}</Text>
                <View style={styles.tsTag}>
                  <Text style={styles.tsTagText}>{item.tag}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Recent Transactions */}
        <View style={styles.txCard}>
          <View style={styles.txHeaderRow}>
            <View>
              <Text style={styles.txTitle}>Recent Transactions</Text>
              <Text style={styles.txSubtitle}>थेट शेतकरी व्यवहार व पावती</Text>
            </View>
            <View style={styles.liveStreamBadge}>
              <Text style={styles.liveStreamText}>Live Stream</Text>
            </View>
          </View>

          {/* Filter Pills */}
          <View style={styles.txFilterRow}>
            {[
              { key: 'all', label: 'All' },
              { key: 'success', label: 'Successful' },
              { key: 'escrow', label: 'Escrow Held' },
              { key: 'refund', label: 'Refunded' },
            ].map((f) => (
              <TouchableOpacity
                key={f.key}
                style={[styles.txChip, txFilter === f.key && styles.txChipActive]}
                onPress={() => setTxFilter(f.key as any)}
              >
                <Text style={[styles.txChipText, txFilter === f.key && styles.txChipTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Transaction Items */}
          {filteredTx.map((tx) => (
            <View key={tx.id} style={styles.txItem}>
              <View
                style={[
                  styles.txIconBox,
                  tx.type === 'success'
                    ? { backgroundColor: '#dcfce7' }
                    : tx.type === 'escrow'
                    ? { backgroundColor: '#fef3c7' }
                    : { backgroundColor: '#fee2e2' },
                ]}
              >
                <Ionicons
                  name={
                    tx.type === 'success'
                      ? 'checkmark'
                      : tx.type === 'escrow'
                      ? 'time'
                      : 'arrow-undo'
                  }
                  size={14}
                  color={tx.statusColor}
                />
              </View>

              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.txFarmerName}>{tx.name}</Text>
                <Text style={styles.txDesc}>{tx.desc}</Text>
                <Text style={styles.txRefText}>{tx.txRef}</Text>
              </View>

              <View style={{ alignItems: 'flex-end' }}>
                <Text
                  style={[
                    styles.txAmount,
                    tx.type === 'refund' ? { color: '#dc2626' } : { color: '#059669' },
                  ]}
                >
                  {tx.amount}
                </Text>
                <Text style={styles.txTime}>{tx.time}</Text>
                <View
                  style={[
                    styles.txStatusPill,
                    { borderColor: tx.statusColor, backgroundColor: '#f8fafc' },
                  ]}
                >
                  <Text style={[styles.txStatusText, { color: tx.statusColor }]}>
                    {tx.statusTag}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Download Reports Card */}
        <View style={styles.downloadCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Ionicons name="document-text-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
            <View>
              <Text style={styles.downloadTitle}>Download GST & Sales Report</Text>
              <Text style={styles.downloadSub}>अहवाल डाउनलोड करा - कर व जमा हिशोब</Text>
            </View>
          </View>

          <View style={styles.downloadBtnsRow}>
            <TouchableOpacity
              style={styles.dlBtnWhite}
              activeOpacity={0.8}
              onPress={() => handleDownload('pdf')}
            >
              <Ionicons name="download-outline" size={15} color="#0f172a" style={{ marginRight: 4 }} />
              <Text style={styles.dlBtnWhiteText}>Download PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dlBtnGreen}
              activeOpacity={0.8}
              onPress={() => handleDownload('csv')}
            >
              <Ionicons name="grid-outline" size={15} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.dlBtnGreenText}>Excel (CSV)</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.complianceFoot}>
            GST & TCS Section 194-O compliant format
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Bottom Navigation */}
      <NurseryBottomNav activeTab="earnings" onNavigate={onNavigate} />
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
  headerBrand: {
    fontSize: 16,
    fontWeight: '800',
    color: '#065f46',
  },
  hubBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
  },
  hubBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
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
  langPill: {
    backgroundColor: '#f1f5f9',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  langActive: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '800',
  },
  bellBtn: {
    padding: 6,
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 24,
  },
  bankStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  bankText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  syncDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#10b981',
    marginHorizontal: 6,
  },
  bankSubText: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '600',
  },
  timeTabsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  timeTab: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
  },
  timeTabActive: {
    backgroundColor: '#064e3b',
    borderColor: '#064e3b',
  },
  timeTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  timeTabTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  heroPayoutCard: {
    backgroundColor: '#064e3b',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#d1fae5',
  },
  monthBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  monthBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#ffffff',
  },
  heroAmount: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
    marginVertical: 8,
  },
  payoutScheduleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  nextPayoutLabel: {
    fontSize: 9,
    color: '#a7f3d0',
  },
  nextPayoutDate: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  withdrawNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  withdrawNowText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065f46',
  },
  escrowNoticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  escrowNoticeText: {
    fontSize: 9,
    color: '#a7f3d0',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  statCard: {
    width: '48.5%',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statTitle: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  statMainVal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginVertical: 2,
  },
  statSubText: {
    fontSize: 9,
    color: '#94a3b8',
  },
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  chartHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  chartTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  chartSubtitle: {
    fontSize: 10,
    color: '#64748b',
  },
  chartUnitBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  chartUnitText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
  },
  chartBarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 110,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  chartBarCol: {
    alignItems: 'center',
    width: 32,
  },
  peakPill: {
    backgroundColor: '#10b981',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    marginBottom: 3,
  },
  peakText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#ffffff',
  },
  chartBarFill: {
    width: 20,
    borderRadius: 4,
  },
  chartDayText: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 4,
  },
  chartFootRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  chartFootTotal: {
    fontSize: 10,
    color: '#475569',
  },
  chartFootNet: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },
  ledgerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  ledgerHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  ledgerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  expPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  expPillText: {
    fontSize: 9,
    color: '#64748b',
    fontWeight: '700',
  },
  ledgerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  ledgerLabel: {
    fontSize: 11,
    color: '#475569',
  },
  ledgerVal: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  ledgerDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 6,
  },
  netRealizedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingTop: 4,
  },
  netRealizedTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  netRealizedSub: {
    fontSize: 9,
    color: '#64748b',
  },
  netRealizedAmount: {
    fontSize: 18,
    fontWeight: '800',
    color: '#059669',
  },
  topSellingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  topSellingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topSellingTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  viewCatalogLink: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '700',
  },
  topSellingSubtitle: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 8,
  },
  topSellingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  rankBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065f46',
  },
  tsName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  tsQty: {
    fontSize: 10,
    color: '#64748b',
  },
  tsRate: {
    fontSize: 9,
    color: '#94a3b8',
  },
  tsTotal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  tsTag: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginTop: 2,
  },
  tsTagText: {
    fontSize: 8,
    color: '#475569',
    fontWeight: '600',
  },
  txCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  txHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  txTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  txSubtitle: {
    fontSize: 10,
    color: '#64748b',
  },
  liveStreamBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  liveStreamText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
  },
  txFilterRow: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 8,
  },
  txChip: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  txChipActive: {
    backgroundColor: '#059669',
  },
  txChipText: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '600',
  },
  txChipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  txIconBox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txFarmerName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  txDesc: {
    fontSize: 10,
    color: '#64748b',
  },
  txRefText: {
    fontSize: 9,
    color: '#94a3b8',
    marginTop: 1,
  },
  txAmount: {
    fontSize: 12,
    fontWeight: '800',
  },
  txTime: {
    fontSize: 9,
    color: '#94a3b8',
  },
  txStatusPill: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    marginTop: 2,
  },
  txStatusText: {
    fontSize: 8,
    fontWeight: '700',
  },
  downloadCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  downloadTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  downloadSub: {
    fontSize: 10,
    color: '#64748b',
  },
  downloadBtnsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  dlBtnWhite: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 9,
    borderRadius: 6,
  },
  dlBtnWhiteText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  dlBtnGreen: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 9,
    borderRadius: 6,
  },
  dlBtnGreenText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  complianceFoot: {
    fontSize: 9,
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 6,
  },
});

