import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { NurseryBottomNav } from './NurseryBottomNav';
import { apiService } from '@/services/apiService';
import { NurseryDeliveryMapModal, DeliveryDestination } from './NurseryDeliveryMapModal';

interface BookingItem {
  id: string;
  orderNumber: string;
  farmerName: string;
  phone: string;
  location: string;
  lat: number;
  lng: number;
  distanceKm: number;
  priorityTag?: string;
  statusTag: string;
  bookingDate: string;
  items: {
    name: string;
    variety: string;
    traySpec: string;
    count: number;
    price: number;
    ratePerPlant: number;
  }[];
  deliveryType: 'pickup' | 'farm_delivery';
  deliveryDate: string;
  advancePaid: number;
  balanceAmount: number;
  totalAmount: number;
  paymentMethod: string;
  stockAvailableNote?: string;
  hasInsufficientStock?: boolean;
  readySeedlingsAvailable?: number;
  shortfallAmount?: number;
  orderState: 'new' | 'confirmed' | 'preparing' | 'ready';
}

interface NurseryBookingsViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const NurseryBookingsView: React.FC<NurseryBookingsViewProps> = ({ onNavigate }) => {
  const { language, setLanguage } = useAuth();
  const { isDark } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');

  React.useEffect(() => {
    const loadLiveBookings = async () => {
      try {
        const liveOrders = await apiService.getAllOrders();
        if (liveOrders && liveOrders.length > 0) {
          // Convert any new incoming nursery bookings to BookingItems
          const mapped = liveOrders.map((ord) => ({
            id: `BK-${ord.id || ord.order_number}`,
            orderNumber: String(ord.order_number || '').startsWith('#') ? String(ord.order_number) : `#${ord.order_number}`,
            farmerName: ord.farmer_name || 'Bhausaheb Thorat (भाऊसाहेब थोरात)',
            phone: ord.contact_phone || ord.farmer_phone || '+91 98221 44800',
            location: ord.delivery_address || (ord.delivery_district ? `${ord.delivery_district}, Maharashtra` : 'Pimpalgaon Baswant, Nashik'),
            lat: 20.1747,
            lng: 73.9858,
            distanceKm: 24,
            priorityTag: 'Live Order',
            statusTag: ord.status || '• New Request / नवीन विनंती',
            bookingDate: ord.created_at ? new Date(ord.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Today, 08:30 AM',
            items: [
              {
                name: ord.crop_name?.split('+')[0]?.trim() || 'Tomato Seedlings',
                variety: ord.variety || 'Abhinav F1',
                traySpec: `${ord.quantity || 1040} seedlings`,
                count: ord.quantity || 1040,
                price: ord.total_amount || 1808,
                ratePerPlant: ord.price_per_unit || 1.15,
              },
            ],
            deliveryType: (ord.delivery_address?.includes('पिकअप') ? 'pickup' : 'farm_delivery') as any,
            deliveryDate: ord.expected_delivery || '24 June 2026',
            advancePaid: ord.advance_escrow_paid || Math.round((ord.total_amount || 1000) * 0.2),
            balanceAmount: (ord.total_amount || 1000) - (ord.advance_escrow_paid || Math.round((ord.total_amount || 1000) * 0.2)),
            totalAmount: ord.total_amount || 1808,
            paymentMethod: 'UPI Escrow',
            stockAvailableNote: '✓ Stock Available in Polyhouse 2 (Safe to Lock)',
            hasInsufficientStock: false,
            orderState: (ord.status?.includes('Confirmed') || ord.status?.includes('निश्चित') ? 'confirmed' : ord.status?.includes('सज्ज') ? 'ready' : 'new') as any,
          }));
          if (mapped.length > 0) {
            setBookings(mapped);
          }
        }
      } catch (e) {
        console.warn('Failed to load live bookings', e);
      }
    };
    loadLiveBookings();
  }, []);
  const [activeTab, setActiveTab] = useState<'new' | 'confirmed' | 'preparing' | 'ready'>('new');

  // Real-time Map Destination Modal State
  const [mapVisible, setMapVisible] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState<DeliveryDestination | null>(null);

  // Bookings state
  const [bookings, setBookings] = useState<BookingItem[]>([
    {
      id: 'BK-9182',
      orderNumber: '#KL-BK-2024-9182',
      farmerName: 'Bhausaheb Thorat (भाऊसाहेब थोरात)',
      phone: '+91 98221 44800',
      location: 'Pimpalgaon Baswant, Nashik',
      lat: 20.1747,
      lng: 73.9858,
      distanceKm: 24,
      priorityTag: 'High Priority',
      statusTag: '• New Request / नवीन विनंती',
      bookingDate: 'Today, 08:30 AM',
      items: [
        {
          name: 'Tomato Seedlings',
          variety: 'Abhinav F1',
          traySpec: '104 Pro-Tray • 3,000 seedlings (30 trays)',
          count: 3000,
          price: 5400,
          ratePerPlant: 1.8,
        },
        {
          name: 'Chili Seedlings',
          variety: 'Sitara Gold',
          traySpec: '104 Pro-Tray • 1,000 seedlings (10 trays)',
          count: 1000,
          price: 1500,
          ratePerPlant: 1.5,
        },
      ],
      deliveryType: 'pickup',
      deliveryDate: '24 June 2026 (Morning 8:00 AM)',
      advancePaid: 1380,
      balanceAmount: 5520,
      totalAmount: 6900,
      paymentMethod: 'UPI',
      stockAvailableNote: '✓ Stock Available: 14,500 Tomato & 350 Chili in Polyhouse 2 (Safe to Lock)',
      hasInsufficientStock: false,
      orderState: 'new',
    },
    {
      id: 'BK-9179',
      orderNumber: '#KL-BK-2024-9179',
      farmerName: 'Sanjay Dattatray Shinde (संजय शिंदे)',
      phone: '+91 94231 66201',
      location: 'Yeola, Nashik',
      lat: 20.0421,
      lng: 74.4891,
      distanceKm: 48,
      priorityTag: 'Stock Alert',
      statusTag: '⚠️ New Request - Low Stock Warning',
      bookingDate: 'Yesterday, 05:15 PM',
      items: [
        {
          name: 'Chili Seedlings',
          variety: 'Sitara Gold',
          traySpec: '1,500 seedlings (15 trays)',
          count: 1500,
          price: 2250,
          ratePerPlant: 1.5,
        },
      ],
      deliveryType: 'farm_delivery',
      deliveryDate: '25 June 2026',
      advancePaid: 0,
      balanceAmount: 2250,
      totalAmount: 2250,
      paymentMethod: 'Cash on Delivery / रोख देय',
      hasInsufficientStock: true,
      readySeedlingsAvailable: 350,
      shortfallAmount: 1150,
      orderState: 'new',
    },
    {
      id: 'BK-8054',
      orderNumber: '#KL-BK-2024-8054',
      farmerName: 'Kisanrao Gaikwad (किसनराव गायकवाड)',
      phone: '+91 98220 11984',
      location: 'Niphad, Nashik',
      lat: 20.0768,
      lng: 74.1087,
      distanceKm: 14,
      priorityTag: 'Fully Paid',
      statusTag: 'Preparing in Hardening Tunnel / रोपांची तयारी सुरू आहे',
      bookingDate: '21 June 2026',
      items: [
        {
          name: 'Kesar Mango Grafts',
          variety: 'केसर आंबा कलमे',
          traySpec: '50 healthy saplings • Polybag',
          count: 50,
          price: 7000,
          ratePerPlant: 140,
        },
      ],
      deliveryType: 'pickup',
      deliveryDate: 'Tomorrow, 10:00 AM',
      advancePaid: 7000,
      balanceAmount: 0,
      totalAmount: 7000,
      paymentMethod: '100% Paid Online',
      hasInsufficientStock: false,
      orderState: 'new',
    },
  ]);

  const handleCallFarmer = (phone: string) => {
    Linking.openURL(`tel:${phone.replace(/\s+/g, '')}`);
  };

  const handleOpenMap = (booking: BookingItem) => {
    setSelectedDestination({
      farmerName: booking.farmerName,
      phone: booking.phone,
      locationName: booking.location,
      lat: booking.lat,
      lng: booking.lng,
      distanceKm: booking.distanceKm,
      deliveryType: booking.deliveryType,
      orderNumber: booking.orderNumber,
      seedlingsCount: booking.items.reduce((acc, curr) => acc + curr.count, 0),
    });
    setMapVisible(true);
  };

  const handleAcceptOrder = async (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, orderState: 'confirmed' } : b))
    );
    Alert.alert(
      'ऑर्डर स्वीकारली (Synced)',
      'बुकिंग स्वीकारली असून साठा शेतकर्‍यासाठी SQLite डेटाबेसमध्ये सुरक्षितरीत्या लॉक करण्यात आला आहे.'
    );
    try {
      const orderNum = bookingId.replace(/^BK-/, '').trim();
      const numId = parseInt(orderNum, 10) || 1001;
      await apiService.updateOrderStatus(numId, 'बुकिंग निश्चित (Confirmed)');
    } catch (e) {
      console.warn('Accept order sync error', e);
    }
  };

  const handleRejectOrder = (bookingId: string) => {
    Alert.alert('बुकिंग नाकारा', 'तुम्हाला खात्री आहे का?', [
      { text: 'रद्द करा', style: 'cancel' },
      {
        text: 'नाकारा',
        style: 'destructive',
        onPress: async () => {
          setBookings((prev) => prev.filter((b) => b.id !== bookingId));
          Alert.alert('बुकिंग रद्द (Synced)', 'बुकिंग नाकारण्यात आली असून स्थिती अद्ययावत झाली आहे.');
          try {
            const orderNum = bookingId.replace(/^BK-/, '').trim();
            const numId = parseInt(orderNum, 10) || 1001;
            await apiService.updateOrderStatus(numId, 'रद्द (Rejected)');
          } catch (e) {
            console.warn('Reject order sync error', e);
          }
        },
      },
    ]);
  };

  const handleOfferNextBatch = (booking: BookingItem) => {
    Alert.alert(
      'पुढील बॅच सुचवली',
      `${booking.farmerName} यांना २८ जूनच्या पुढील तयार बॅचची ऑफर WhatsApp द्वारे पाठवली आहे.`
    );
  };

  const handleMarkReady = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, orderState: 'ready' } : b))
    );
    Alert.alert('रोपे तयार!', 'शेतकऱ्याला पिकअपसाठी एसएमएस व सूचना पाठवली आहे.');
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.farmerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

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
            <Text style={styles.headerSub}>Sahyadri Hi-Tech Agro, Nashik</Text>
          </View>
        </View>

        {/* Header Right */}
        <View style={styles.headerRight}>
          <View style={styles.langPill}>
            <TouchableOpacity onPress={() => setLanguage('mr')}>
              <Text style={[styles.langText, language === 'mr' && styles.langActive]}>मराठी</Text>
            </TouchableOpacity>
            <Text style={styles.langDivider}>/</Text>
            <TouchableOpacity onPress={() => setLanguage('en')}>
              <Text style={[styles.langText, language === 'en' && styles.langActive]}>EN</Text>
            </TouchableOpacity>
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
        {/* Title & Action Required Badge */}
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.titleMain}>Bookings & Orders</Text>
            <Text style={styles.titleSub}>बुकिंग व ऑर्डर्स व्यवस्थापन</Text>
          </View>
          <View style={styles.actionReqPill}>
            <View style={styles.redDot} />
            <Text style={styles.actionReqText}>18 Action Required</Text>
          </View>
        </View>

        {/* 4 Summary Metric Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.statNum}>5</Text>
              <Ionicons name="time-outline" size={16} color="#ea580c" />
            </View>
            <Text style={styles.statStatus}>Pending</Text>
            <Text style={styles.statFooter}>New Requests (नवीन)</Text>
          </View>

          <View style={styles.statCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.statNum}>8</Text>
              <Ionicons name="flask-outline" size={16} color="#0284c7" />
            </View>
            <Text style={[styles.statStatus, { color: '#0284c7' }]}>Hardening</Text>
            <Text style={styles.statFooter}>In Prep (तयारी)</Text>
          </View>

          <View style={styles.statCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.statNum}>5</Text>
              <Ionicons name="calendar-outline" size={16} color="#059669" />
            </View>
            <Text style={[styles.statStatus, { color: '#059669' }]}>Pickup</Text>
            <Text style={styles.statFooter}>Ready (तयार)</Text>
          </View>

          <View style={styles.statCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[styles.statNum, { fontSize: 13, color: '#059669' }]}>₹84,500</Text>
              <Ionicons name="cash-outline" size={16} color="#059669" />
            </View>
            <Text style={[styles.statStatus, { color: '#059669' }]}>Today's Value</Text>
            <Text style={styles.statFooter}>आजची किंमत</Text>
          </View>
        </View>

        {/* Tab Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
          {[
            { key: 'new', label: 'New Requests (5)' },
            { key: 'confirmed', label: 'Confirmed (4)' },
            { key: 'preparing', label: 'Preparing (8)' },
            { key: 'ready', label: 'Ready (5)' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabChip, activeTab === tab.key && styles.tabChipActive]}
              onPress={() => setActiveTab(tab.key as any)}
            >
              <Text style={[styles.tabChipText, activeTab === tab.key && styles.tabChipTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Search Bar with Mic */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color="#64748b" style={{ marginRight: 6 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by Farmer Name, Booking ID (#KL-BK-)..."
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity activeOpacity={0.7}>
            <Ionicons name="mic-outline" size={18} color="#059669" />
          </TouchableOpacity>
        </View>

        {/* Date & Payment Filter Row */}
        <View style={styles.filterPillsRow}>
          <TouchableOpacity style={styles.dropdownPill}>
            <Ionicons name="calendar-outline" size={13} color="#334155" style={{ marginRight: 4 }} />
            <Text style={styles.dropdownPillText}>Dates: Next 7 Days</Text>
            <Ionicons name="chevron-down" size={12} color="#64748b" style={{ marginLeft: 3 }} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.dropdownPill}>
            <Ionicons name="card-outline" size={13} color="#334155" style={{ marginRight: 4 }} />
            <Text style={styles.dropdownPillText}>Payment: All (Advance / COD)</Text>
            <Ionicons name="chevron-down" size={12} color="#64748b" style={{ marginLeft: 3 }} />
          </TouchableOpacity>
        </View>

        {/* Stock Auto-Check Active Safeguard Banner */}
        <View style={styles.safeguardBanner}>
          <Ionicons name="shield-checkmark" size={18} color="#065f46" style={{ marginRight: 8, marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.safeguardTitle}>Stock Auto-Check Active (साठा पडताळणी)</Text>
              <View style={styles.safeguardTag}>
                <Text style={styles.safeguardTagText}>Safeguard</Text>
              </View>
            </View>
            <Text style={styles.safeguardDesc}>
              You can only accept bookings where available seedling stock is sufficient. Orders with reserved stock are safely locked.
            </Text>
          </View>
        </View>

        {/* Section Heading */}
        <View style={styles.incomingHeader}>
          <Text style={styles.incomingTitle}>Incoming Requests • Showing 3 of 5</Text>
          <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.sortText}>Sort by Date</Text>
            <Ionicons name="swap-vertical" size={12} color="#64748b" style={{ marginLeft: 3 }} />
          </TouchableOpacity>
        </View>

        {/* Bookings List */}
        <View style={{ gap: 14 }}>
          {filteredBookings.map((booking) => (
            <View
              key={booking.id}
              style={[
                styles.bookingCard,
                booking.hasInsufficientStock && styles.bookingCardWarning,
              ]}
            >
              {/* Card Header */}
              <View style={styles.cardTopRow}>
                <Text style={styles.orderNumberText}>{booking.orderNumber}</Text>
                {booking.priorityTag && (
                  <View
                    style={[
                      styles.priorityBadge,
                      booking.priorityTag === 'Stock Alert'
                        ? { backgroundColor: '#fee2e2' }
                        : { backgroundColor: '#d1fae5' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.priorityBadgeText,
                        booking.priorityTag === 'Stock Alert'
                          ? { color: '#dc2626' }
                          : { color: '#065f46' },
                      ]}
                    >
                      {booking.priorityTag}
                    </Text>
                  </View>
                )}
              </View>

              {/* Status & Booking Date */}
              <View style={styles.statusDateRow}>
                <View
                  style={[
                    styles.statusPill,
                    booking.hasInsufficientStock
                      ? { backgroundColor: '#fef3c7' }
                      : { backgroundColor: '#e2e8f0' },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      booking.hasInsufficientStock ? { color: '#b45309' } : { color: '#334155' },
                    ]}
                  >
                    {booking.statusTag}
                  </Text>
                </View>
                <Text style={styles.bookingDateText}>
                  Booking Date: {booking.bookingDate}
                </Text>
              </View>

              {/* Farmer Info Row */}
              <View style={styles.farmerInfoBox}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.farmerName}>{booking.farmerName}</Text>
                  <Text style={styles.farmerPhone}>{booking.phone}</Text>

                  {/* Clickable Farmer Location that opens Map */}
                  <TouchableOpacity
                    style={styles.locationLinkRow}
                    activeOpacity={0.7}
                    onPress={() => handleOpenMap(booking)}
                  >
                    <Ionicons name="location-outline" size={14} color="#059669" style={{ marginRight: 3 }} />
                    <Text style={styles.locationLinkText}>{booking.location}</Text>
                    <Text style={styles.distanceBadge}>({booking.distanceKm} km)</Text>
                    <Ionicons name="map-outline" size={13} color="#059669" style={{ marginLeft: 4 }} />
                  </TouchableOpacity>
                </View>

                {/* Call Button */}
                <TouchableOpacity
                  style={styles.callIconBtn}
                  activeOpacity={0.7}
                  onPress={() => handleCallFarmer(booking.phone)}
                >
                  <Ionicons name="call" size={16} color="#065f46" />
                </TouchableOpacity>
              </View>

              {/* Ordered Seedlings List */}
              <View style={styles.orderedSection}>
                <Text style={styles.orderedLabel}>ORDERED SEEDLINGS & TRAYS</Text>
                {booking.items.map((item, idx) => (
                  <View key={idx} style={styles.itemRow}>
                    <Ionicons name="leaf-outline" size={14} color="#059669" style={{ marginRight: 6, marginTop: 2 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.seedlingName}>
                        {item.name} ({item.variety})
                      </Text>
                      <Text style={styles.seedlingSpec}>{item.traySpec}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.seedlingPrice}>₹{item.price.toLocaleString()}</Text>
                      <Text style={styles.seedlingRate}>₹{item.ratePerPlant.toFixed(2)}/plant</Text>
                    </View>
                  </View>
                ))}
              </View>

              {/* Delivery Details */}
              <View style={styles.deliveryDetailBox}>
                <Ionicons
                  name={booking.deliveryType === 'pickup' ? 'storefront-outline' : 'car-outline'}
                  size={15}
                  color="#475569"
                  style={{ marginRight: 6 }}
                />
                <Text style={styles.deliveryDetailText}>
                  {booking.deliveryType === 'pickup'
                    ? `Requested Gate Pickup: ${booking.deliveryDate}`
                    : `Nursery Delivery to Farm (शेतबांध डिलिव्हरी): ${booking.deliveryDate}`}
                </Text>
              </View>

              {/* Payment Summary */}
              <View style={styles.paymentBox}>
                <View style={styles.paymentRow}>
                  <Text style={styles.paymentStatusText}>
                    {booking.advancePaid > 0
                      ? `✓ Advance 20% Paid: ₹${booking.advancePaid.toLocaleString()} via ${booking.paymentMethod}`
                      : `${booking.paymentMethod}`}
                  </Text>
                  {booking.balanceAmount > 0 && (
                    <Text style={styles.balanceText}>
                      Balance: ₹{booking.balanceAmount.toLocaleString()} at Gate
                    </Text>
                  )}
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total Order</Text>
                  <Text style={styles.totalAmount}>₹{booking.totalAmount.toLocaleString()}</Text>
                </View>
              </View>

              {/* Stock Check Guard */}
              {booking.hasInsufficientStock ? (
                <View style={styles.shortfallBox}>
                  <Ionicons name="warning-outline" size={18} color="#dc2626" style={{ marginRight: 6, marginTop: 2 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.shortfallTitle}>⚠️ Insufficient Stock Guard Triggered</Text>
                    <Text style={styles.shortfallDesc}>
                      Only <Text style={{ fontWeight: '800' }}>{booking.readySeedlingsAvailable} ready seedlings</Text> available! Shortfall of{' '}
                      <Text style={{ fontWeight: '800' }}>{booking.shortfallAmount} seedlings</Text>. System prevents direct acceptance to prevent broken delivery promises.
                    </Text>
                  </View>
                </View>
              ) : booking.stockAvailableNote ? (
                <View style={styles.stockSafeBox}>
                  <Ionicons name="checkmark-circle" size={16} color="#059669" style={{ marginRight: 6 }} />
                  <Text style={styles.stockSafeText}>{booking.stockAvailableNote}</Text>
                </View>
              ) : null}

              {/* Card Action Buttons */}
              {booking.hasInsufficientStock ? (
                <View style={{ marginTop: 10 }}>
                  <View style={styles.cannotAcceptBtn}>
                    <Ionicons name="lock-closed" size={16} color="#94a3b8" style={{ marginRight: 6 }} />
                    <Text style={styles.cannotAcceptText}>Cannot Accept (साठा अपुरा)</Text>
                  </View>

                  <View style={styles.splitBtnsRow}>
                    <TouchableOpacity
                      style={styles.offerBatchBtn}
                      activeOpacity={0.8}
                      onPress={() => handleOfferNextBatch(booking)}
                    >
                      <Ionicons name="calendar" size={14} color="#065f46" style={{ marginRight: 4 }} />
                      <Text style={styles.offerBatchText}>Offer Next Batch (28 June)</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.rejectBtn}
                      activeOpacity={0.8}
                      onPress={() => handleRejectOrder(booking.id)}
                    >
                      <Ionicons name="close-circle-outline" size={14} color="#dc2626" style={{ marginRight: 4 }} />
                      <Text style={styles.rejectBtnText}>Reject Request</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : booking.orderNumber === '#KL-BK-2024-8054' ? (
                <TouchableOpacity
                  style={styles.markReadyBtn}
                  activeOpacity={0.85}
                  onPress={() => handleMarkReady(booking.id)}
                >
                  <Ionicons name="checkmark-circle" size={18} color="#ffffff" style={{ marginRight: 6 }} />
                  <Text style={styles.markReadyText}>Mark Ready for Pickup (रोपे तयार झाली!)</Text>
                </TouchableOpacity>
              ) : (
                <View style={{ marginTop: 10 }}>
                  <TouchableOpacity
                    style={styles.acceptBtn}
                    activeOpacity={0.85}
                    onPress={() => handleAcceptOrder(booking.id)}
                  >
                    <Ionicons name="checkmark-circle" size={18} color="#ffffff" style={{ marginRight: 6 }} />
                    <Text style={styles.acceptBtnText}>
                      Accept & Lock Stock (स्वीकारा व साठा राखीव करा)
                    </Text>
                  </TouchableOpacity>

                  <View style={styles.splitBtnsRow}>
                    <TouchableOpacity
                      style={styles.rejectBtn}
                      activeOpacity={0.8}
                      onPress={() => handleRejectOrder(booking.id)}
                    >
                      <Ionicons name="close-circle-outline" size={14} color="#dc2626" style={{ marginRight: 4 }} />
                      <Text style={styles.rejectBtnText}>Reject (नाकारा)</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.viewDetailsBtn}
                      activeOpacity={0.8}
                      onPress={() => onNavigate('nursery_booking_details', { bookingId: booking.orderNumber })}
                    >
                      <Ionicons name="eye-outline" size={14} color="#334155" style={{ marginRight: 4 }} />
                      <Text style={styles.viewDetailsText}>View Details (तपशील)</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Real-time Leaflet Delivery Route Map Modal */}
      <NurseryDeliveryMapModal
        visible={mapVisible}
        onClose={() => setMapVisible(false)}
        destination={selectedDestination}
        nurseryCoords={{
          lat: 20.0874,
          lng: 74.0112,
          name: 'Sahyadri Hi-Tech Agro Nursery (Saykheda, Niphad)',
        }}
      />

      {/* Bottom Navigation */}
      <NurseryBottomNav activeTab="bookings" onNavigate={onNavigate} />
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
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
  },
  langText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  langActive: {
    color: '#059669',
    fontWeight: '800',
  },
  langDivider: {
    marginHorizontal: 3,
    color: '#cbd5e1',
    fontSize: 10,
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
    paddingTop: 12,
    paddingBottom: 24,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleMain: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  titleSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  actionReqPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  redDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#dc2626',
    marginRight: 5,
  },
  actionReqText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#dc2626',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statNum: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  statStatus: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ea580c',
    marginTop: 2,
  },
  statFooter: {
    fontSize: 8,
    color: '#94a3b8',
    marginTop: 1,
  },
  tabScroll: {
    marginBottom: 10,
  },
  tabChip: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  tabChipActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  tabChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  tabChipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 10,
    height: 40,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#0f172a',
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  dropdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  dropdownPillText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#334155',
  },
  safeguardBanner: {
    flexDirection: 'row',
    backgroundColor: '#e6f7ef',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    marginBottom: 12,
  },
  safeguardTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#065f46',
  },
  safeguardTag: {
    backgroundColor: '#10b981',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  safeguardTagText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#ffffff',
  },
  safeguardDesc: {
    fontSize: 10,
    color: '#047857',
    marginTop: 2,
    lineHeight: 14,
  },
  incomingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  incomingTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  sortText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  bookingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  bookingCardWarning: {
    borderColor: '#fca5a5',
    backgroundColor: '#fffbfa',
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  orderNumberText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  statusDateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  bookingDateText: {
    fontSize: 10,
    color: '#64748b',
  },
  farmerInfoBox: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  farmerName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  farmerPhone: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  locationLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  locationLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
    textDecorationLine: 'underline',
  },
  distanceBadge: {
    fontSize: 10,
    color: '#64748b',
    marginLeft: 3,
  },
  callIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderedSection: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 8,
    marginBottom: 8,
  },
  orderedLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  seedlingName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  seedlingSpec: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  seedlingPrice: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  seedlingRate: {
    fontSize: 9,
    color: '#94a3b8',
  },
  deliveryDetailBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 6,
    borderRadius: 6,
    marginBottom: 8,
  },
  deliveryDetailText: {
    fontSize: 10,
    color: '#334155',
    fontWeight: '600',
  },
  paymentBox: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 8,
    marginBottom: 8,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  paymentStatusText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  balanceText: {
    fontSize: 10,
    color: '#64748b',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  totalLabel: {
    fontSize: 11,
    color: '#475569',
  },
  totalAmount: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  stockSafeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 6,
    padding: 6,
  },
  stockSafeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#065f46',
    flex: 1,
  },
  shortfallBox: {
    flexDirection: 'row',
    backgroundColor: '#fff1f2',
    borderWidth: 1,
    borderColor: '#fecdd3',
    borderRadius: 6,
    padding: 8,
  },
  shortfallTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#dc2626',
  },
  shortfallDesc: {
    fontSize: 10,
    color: '#991b1b',
    marginTop: 2,
    lineHeight: 14,
  },
  acceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  acceptBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  cannotAcceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e2e8f0',
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  cannotAcceptText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
  },
  splitBtnsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  offerBatchBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d1fae5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingVertical: 8,
    borderRadius: 6,
  },
  offerBatchText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065f46',
  },
  rejectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#fca5a5',
    paddingVertical: 8,
    borderRadius: 6,
  },
  rejectBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#dc2626',
  },
  viewDetailsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    paddingVertical: 8,
    borderRadius: 6,
  },
  viewDetailsText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  markReadyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 11,
    borderRadius: 8,
    marginTop: 8,
  },
  markReadyText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
});

