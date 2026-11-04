import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { NurseryBottomNav } from './NurseryBottomNav';
import { NurseryDeliveryMapModal } from './NurseryDeliveryMapModal';

interface NurseryScheduleViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const NurseryScheduleView: React.FC<NurseryScheduleViewProps> = ({ onNavigate }) => {
  const { language } = useAuth();
  const { isDark } = useTheme();

  const [selectedDay, setSelectedDay] = useState(24);
  const [scheduleMode, setScheduleMode] = useState<'daily' | 'weekly' | 'holiday'>('weekly');
  const [nurseryDeliveryActive, setNurseryDeliveryActive] = useState(true);

  // Map Modal State for Delivery Radius / Route
  const [mapVisible, setMapVisible] = useState(false);
  const [mapCoverageOnly, setMapCoverageOnly] = useState(true);

  const [activeDispatchDays, setActiveDispatchDays] = useState<{ [key: string]: boolean }>({
    Mon: true,
    Tue: true,
    Wed: true,
    Thu: true,
    Fri: true,
    Sat: true,
    Sun: false,
  });

  const [blackoutDates, setBlackoutDates] = useState([
    {
      id: 'b1',
      title: '29 June (All Day)',
      desc: 'Polyhouse Disinfection & Fumigation (निर्जंतुकीकरण) • Gate Closed',
    },
    {
      id: 'b2',
      title: '15 August 2026',
      desc: 'Independence Day (स्वातंत्र्य दिन) • National Holiday',
    },
  ]);

  const toggleDay = (day: string) => {
    setActiveDispatchDays((prev) => ({ ...prev, [day]: !prev[day] }));
  };

  const handleDeleteBlackout = (id: string) => {
    setBlackoutDates((prev) => prev.filter((b) => b.id !== id));
    Alert.alert('तारीख हटवली', 'ब्लॅकआऊट तारीख यशस्वीरीत्या काढण्यात आली.');
  };

  const handleAddBlackout = () => {
    Alert.alert('नवीन सुट्टी जोडा', 'कॅलेंडरमधून तारीख निवडा व गेट बंदचे कारण प्रविष्ट करा.');
  };

  const handleOpenRadiusMap = () => {
    setMapCoverageOnly(true);
    setMapVisible(true);
  };

  const handleOpenRouteMap = () => {
    setMapCoverageOnly(false);
    setMapVisible(true);
  };

  const handleSaveSchedule = () => {
    Alert.alert('शेड्युल जतन झाले', 'उपलब्धता व स्लॉट वेळापत्रक रिअल-टाइममध्ये सेव्ह झाले आहे.');
    onNavigate('nursery_dashboard');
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
            <View style={styles.sellerHubBadge}>
              <Text style={styles.sellerHubText}>• Seller Hub / विक्रेता केंद्र</Text>
            </View>
            <Text style={styles.headerTitle}>Availability & Booking Schedule</Text>
            <Text style={styles.headerSub}>उपलब्धता व स्लॉट व्यवस्थापन</Text>
            <Text style={styles.headerLocation}>
              📍 Sahyadri Hi-Tech Agro, Nashik • <Text style={{ fontWeight: '700' }}>Gate #2 (Main)</Text>
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.refreshBtn}
          activeOpacity={0.7}
          onPress={() => Alert.alert('रिफ्रेश', 'स्लॉट क्षमता रिफ्रेश झाली.')}
        >
          <Ionicons name="sync-outline" size={20} color="#059669" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Overbooking Protection Active Banner */}
        <View style={styles.protectionBanner}>
          <Ionicons name="shield-checkmark" size={18} color="#065f46" style={{ marginRight: 8 }} />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.protectionTitle}>Overbooking Protection Active</Text>
              <View style={styles.secureBadge}>
                <Text style={styles.secureBadgeText}>Secure</Text>
              </View>
            </View>
            <Text style={styles.protectionDesc}>
              ओव्हरबुकिंग प्रतिबंधक सक्रिय • Enforcing max 4 vehicles/slot
            </Text>
          </View>
        </View>

        {/* View Mode Selector Tabs */}
        <View style={styles.modeTabsRow}>
          <TouchableOpacity
            style={[styles.modeTab, scheduleMode === 'daily' && styles.modeTabActive]}
            onPress={() => setScheduleMode('daily')}
          >
            <Text style={[styles.modeTabText, scheduleMode === 'daily' && styles.modeTabTextActive]}>
              Daily (दैनिक)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeTab, scheduleMode === 'weekly' && styles.modeTabActive]}
            onPress={() => setScheduleMode('weekly')}
          >
            <Text style={[styles.modeTabText, scheduleMode === 'weekly' && styles.modeTabTextActive]}>
              Weekly (साप्ताहिक)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeTab, scheduleMode === 'holiday' && styles.modeTabActive]}
            onPress={() => setScheduleMode('holiday')}
          >
            <Ionicons name="time-outline" size={12} color="#dc2626" style={{ marginRight: 3 }} />
            <Text style={[styles.modeTabText, { color: '#dc2626' }]}>Block Holiday</Text>
          </TouchableOpacity>
        </View>

        {/* Calendar Week Strip */}
        <View style={styles.calendarCard}>
          <View style={styles.calendarHeaderRow}>
            <Text style={styles.monthTitle}>June 2026 (आषाढ महिना)</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity>
                <Ionicons name="chevron-back" size={18} color="#64748b" />
              </TouchableOpacity>
              <TouchableOpacity>
                <Ionicons name="chevron-forward" size={18} color="#64748b" />
              </TouchableOpacity>
            </View>
          </View>

          {/* 5-Day Strip */}
          <View style={styles.daysStrip}>
            {[
              { day: 'MON / सो', date: 24, status: '4/4 Booked', level: 'full' },
              { day: 'TUE / मं', date: 25, status: '3/4', level: 'almost' },
              { day: 'WED / बु', date: 26, status: '2/4', level: 'normal' },
              { day: 'THU / गु', date: 27, status: '1/4', level: 'normal' },
              { day: 'FRI / शु', date: 28, status: '3/4', level: 'almost' },
            ].map((item) => {
              const isSelected = selectedDay === item.date;
              return (
                <TouchableOpacity
                  key={item.date}
                  style={[styles.dayCard, isSelected && styles.dayCardSelected]}
                  onPress={() => setSelectedDay(item.date)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.dayName, isSelected && styles.dayNameSelected]}>
                    {item.day}
                  </Text>
                  <Text style={[styles.dayDate, isSelected && styles.dayDateSelected]}>
                    {item.date}
                  </Text>
                  <Text style={[styles.dayStatus, isSelected && styles.dayStatusSelected]}>
                    {item.status}
                  </Text>
                  <View
                    style={[
                      styles.statusDot,
                      item.level === 'full'
                        ? { backgroundColor: '#ef4444' }
                        : item.level === 'almost'
                        ? { backgroundColor: '#f59e0b' }
                        : { backgroundColor: '#10b981' },
                    ]}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Legend */}
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#10b981' }]} />
              <Text style={styles.legendText}>Normal (सामान्य)</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#f59e0b' }]} />
              <Text style={styles.legendText}>Almost Full (जवळपास पूर्ण)</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
              <Text style={styles.legendText}>Full / Blocked (बंद)</Text>
            </View>
          </View>
        </View>

        {/* Gate Logistics & Heat Protection */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="shield-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Gate Logistics & Heat Protection</Text>
            </View>
            <View style={styles.gatePill}>
              <Text style={styles.gatePillText}>Gate 2 Protocol</Text>
            </View>
          </View>

          <Text style={styles.dispatchDaysLabel}>Active Dispatch Days (सुरु असलेले दिवस):</Text>
          <View style={styles.dispatchDaysRow}>
            {Object.keys(activeDispatchDays).map((day) => {
              const active = activeDispatchDays[day];
              return (
                <TouchableOpacity
                  key={day}
                  style={[styles.dispatchChip, active && styles.dispatchChipActive]}
                  onPress={() => toggleDay(day)}
                >
                  <Text style={[styles.dispatchText, active && styles.dispatchTextActive]}>
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Morning & Evening Window Cards */}
          <View style={styles.windowsRow}>
            <View style={styles.windowCard}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={styles.windowName}>Morning Window</Text>
                <Ionicons name="sunny-outline" size={16} color="#059669" />
              </View>
              <Text style={styles.windowHours}>07:00 AM – 12:00 PM</Text>
              <Text style={styles.windowNote}>Optimal cool hours for seedlings</Text>
            </View>

            <View style={styles.windowCard}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={styles.windowName}>Evening Window</Text>
                <Ionicons name="partly-sunny-outline" size={16} color="#d97706" />
              </View>
              <Text style={styles.windowHours}>03:00 PM – 07:00 PM</Text>
              <Text style={styles.windowNote}>After midday extreme heat pass</Text>
            </View>
          </View>

          {/* Gate Handling Cap */}
          <View style={styles.handlingCapBox}>
            <View style={{ flex: 1 }}>
              <Text style={styles.handlingCapTitle}>Gate Handling Cap Per Slot</Text>
              <Text style={styles.handlingCapSub}>Max vehicles & tray capacity per gate queue</Text>
            </View>
            <View style={styles.capCountBox}>
              <Text style={styles.capCountNum}>4</Text>
              <Text style={styles.capCountUnit}>Vehicles (~2,000 Trays)</Text>
            </View>
          </View>
        </View>

        {/* Pickup Slots: Monday, 24 June */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>Pickup Slots: Monday, 24 June</Text>
            <View style={styles.liveGateBadge}>
              <Text style={styles.liveGateText}>Gate 02 Live</Text>
            </View>
          </View>
          <Text style={styles.subtextCount}>सोमवार २४ जून • ८/१० बुकिंग स्लॉट भरले</Text>

          {/* Slot 1: 07:00 - 09:00 AM (Full) */}
          <View style={[styles.slotCard, styles.slotCardFull]}>
            <View style={styles.slotTopRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.slotTime}>07:00 AM - 09:00 AM</Text>
                <View style={styles.earlyPill}>
                  <Text style={styles.earlyPillText}>Early Morning</Text>
                </View>
              </View>
              <View style={styles.fullBadge}>
                <Text style={styles.fullBadgeText}>Full (भरले) 4/4</Text>
              </View>
            </View>
            <Text style={styles.slotDesc}>3 Pickups confirmed • 1 Nursery delivery dispatch</Text>

            <View style={styles.capacityProgressBg}>
              <View style={[styles.capacityProgressFill, { width: '100%', backgroundColor: '#ef4444' }]} />
            </View>

            <View style={styles.slotFootRow}>
              <Text style={styles.capacityText}>Capacity 100% • 1,050 Trays Booked</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.linkText}>View Farmers (4)</Text>
                </TouchableOpacity>
                <Text style={{ color: '#cbd5e1' }}>|</Text>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.linkText}>Edit Cap</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Slot 2: 09:00 - 11:30 AM (Prime Slot, Bhausaheb Thorat) */}
          <View style={[styles.slotCard, styles.slotCardPrime]}>
            <View style={styles.slotTopRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.slotTime}>09:00 AM - 11:30 AM</Text>
                <View style={styles.primePill}>
                  <Text style={styles.primePillText}>Prime Slot</Text>
                </View>
              </View>
              <View style={styles.almostBadge}>
                <Text style={styles.almostBadgeText}>1 Available (3/4 booked)</Text>
              </View>
            </View>
            <Text style={styles.slotDesc}>High demand slot for Niphad & Yeola belt growers</Text>

            {/* Farmer Item in Slot */}
            <View style={styles.slotFarmerItem}>
              <View style={styles.farmerMiniIcon}>
                <Ionicons name="person" size={13} color="#059669" />
              </View>
              <View style={{ flex: 1, marginLeft: 6 }}>
                <Text style={styles.farmerSlotName}>Bhausaheb Thorat (#KL-BK-9182)</Text>
                <Text style={styles.farmerSlotDesc}>Bolero Pickup • 40 Trays (Tomato Abhinav)</Text>
              </View>
              <View style={styles.tokenPill}>
                <Text style={styles.tokenPillText}>Token: ₹400</Text>
              </View>
            </View>

            <View style={styles.capacityProgressBg}>
              <View style={[styles.capacityProgressFill, { width: '75%', backgroundColor: '#f59e0b' }]} />
            </View>

            <View style={styles.slotFootRow}>
              <Text style={styles.capacityText}>Gate Slot Limit: 4 Vehicles</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.linkText}>View Booked (3)</Text>
                </TouchableOpacity>
                <Text style={{ color: '#cbd5e1' }}>|</Text>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={[styles.linkText, { color: '#dc2626' }]}>Close Slot (स्लॉट बंद करा)</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Slot 3: 03:30 - 05:30 PM (Evening Prep) */}
          <View style={styles.slotCard}>
            <View style={styles.slotTopRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.slotTime}>03:30 PM - 05:30 PM</Text>
                <View style={styles.eveningPill}>
                  <Text style={styles.eveningPillText}>Evening Prep</Text>
                </View>
              </View>
              <View style={styles.availBadge}>
                <Text style={styles.availBadgeText}>3 Available (1/4 Booked)</Text>
              </View>
            </View>
            <Text style={styles.slotDesc}>Post-heat cool dispatch interval</Text>

            <View style={styles.capacityProgressBg}>
              <View style={[styles.capacityProgressFill, { width: '25%', backgroundColor: '#10b981' }]} />
            </View>

            <View style={styles.slotFootRow}>
              <Text style={styles.capacityText}>1 Farmer Scheduled (Kailas Shinde)</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.linkText}>Manage Slot</Text>
                </TouchableOpacity>
                <Text style={{ color: '#cbd5e1' }}>|</Text>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.linkText}>Pause Slot</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Slot 4: 05:30 - 07:00 PM */}
          <View style={styles.slotCard}>
            <View style={styles.slotTopRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.slotTime}>05:30 PM - 07:00 PM</Text>
                <View style={styles.sunsetPill}>
                  <Text style={styles.sunsetPillText}>Sunset Dispatch</Text>
                </View>
              </View>
              <View style={styles.availBadge}>
                <Text style={styles.availBadgeText}>Open (0/4 Booked)</Text>
              </View>
            </View>
            <Text style={styles.slotDesc}>Ready for next-morning planting batches</Text>

            <View style={styles.slotFootRow}>
              <Text style={styles.capacityText}>4 slots available for booking</Text>
              <TouchableOpacity activeOpacity={0.7}>
                <Text style={styles.linkText}>Set Custom Cap</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Nursery Delivery Dispatch Card */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="car" size={18} color="#059669" style={{ marginRight: 6 }} />
              <View>
                <Text style={styles.sectionTitle}>Nursery Delivery Dispatch</Text>
                <Text style={styles.sectionSubtitle}>रोपवाटिका वाहतूक व वाहन व्यवस्थापन</Text>
              </View>
            </View>
            <Switch
              value={nurseryDeliveryActive}
              onValueChange={setNurseryDeliveryActive}
              trackColor={{ false: '#cbd5e1', true: '#10b981' }}
              thumbColor={nurseryDeliveryActive ? '#047857' : '#94a3b8'}
            />
          </View>

          {/* Radius & Trips Boxes */}
          <View style={styles.deliveryDetailsGrid}>
            {/* Clickable 50 km Radius Card that opens Map */}
            <TouchableOpacity
              style={styles.radiusBox}
              activeOpacity={0.8}
              onPress={handleOpenRadiusMap}
            >
              <Text style={styles.radiusLabel}>Delivery Radius (कमाल अंतर)</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.radiusValue}>50 km</Text>
                <Ionicons name="map-outline" size={14} color="#059669" style={{ marginLeft: 6 }} />
              </View>
              <Text style={styles.radiusFoot}>Nashik, Sinnar, Dindori (नकाशा)</Text>
            </TouchableOpacity>

            <View style={styles.tripsBox}>
              <Text style={styles.radiusLabel}>Max Vehicle Trips / Day</Text>
              <Text style={styles.radiusValue}>2 Trips / Day</Text>
              <Text style={styles.radiusFoot}>Eicher 14ft Nursery Van</Text>
            </View>
          </View>

          {/* Next Available Delivery Route (Clickable to Map) */}
          <View style={styles.routeBox}>
            <Ionicons name="calendar-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.routeTitle}>Next Available Delivery Route:</Text>
              <Text style={styles.routeDesc}>Wednesday, 26 June (Yeola & Niphad route)</Text>
            </View>
            <TouchableOpacity
              style={styles.modifyRouteBtn}
              activeOpacity={0.7}
              onPress={handleOpenRouteMap}
            >
              <Text style={styles.modifyRouteText}>Modify Route</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Blackout Dates & Gate Closures */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="calendar-clear-outline" size={16} color="#dc2626" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Blackout Dates & Gate Closures</Text>
            </View>
            <TouchableOpacity onPress={handleAddBlackout}>
              <Text style={styles.addDateLink}>+ Add Date</Text>
            </TouchableOpacity>
          </View>

          {blackoutDates.map((item) => (
            <View key={item.id} style={styles.blackoutItem}>
              <Ionicons name="alert-circle-outline" size={16} color="#dc2626" style={{ marginRight: 8, marginTop: 2 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.blackoutTitle}>{item.title}</Text>
                <Text style={styles.blackoutDesc}>{item.desc}</Text>
              </View>
              <TouchableOpacity onPress={() => handleDeleteBlackout(item.id)}>
                <Ionicons name="trash-outline" size={16} color="#94a3b8" />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Kharif Transplant Peak Warning */}
        <View style={styles.kharifAlertBox}>
          <Ionicons name="warning-outline" size={18} color="#d97706" style={{ marginRight: 8, marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.kharifAlertTitle}>Kharif Transplant Peak (खरीप लागवड हंगाम)</Text>
            <Text style={styles.kharifAlertDesc}>
              Heavy nursery gate traffic expected. A mandatory 20-minute slot grace period is actively enforced. Please advise farmers to arrive with vehicle loading tarpaulins.
            </Text>
          </View>
        </View>

        {/* Bottom Save Action Row */}
        <View style={styles.bottomBarRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="cloud-done-outline" size={14} color="#059669" style={{ marginRight: 4 }} />
            <Text style={styles.autoSyncText}>Auto-sync enabled</Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity
              style={styles.resetBtn}
              activeOpacity={0.8}
              onPress={() => Alert.alert('पूर्ववत', 'वेळापत्रक मूळ स्थितीत आणले.')}
            >
              <Text style={styles.resetBtnText}>Reset / पूर्ववत करा</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveScheduleBtn}
              activeOpacity={0.85}
              onPress={handleSaveSchedule}
            >
              <Ionicons name="save-outline" size={15} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.saveScheduleBtnText}>Save Schedule (जतन करा)</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Realtime Map Modal for Radius / Delivery Route */}
      <NurseryDeliveryMapModal
        visible={mapVisible}
        onClose={() => setMapVisible(false)}
        destination={
          mapCoverageOnly
            ? null
            : {
                farmerName: 'Sanjay Shinde (Yeola Route)',
                phone: '+91 94231 66201',
                locationName: 'Yeola & Niphad Delivery Route',
                lat: 20.0421,
                lng: 74.4891,
                distanceKm: 48,
                deliveryType: 'farm_delivery',
              }
        }
        showCoverageRadiusOnly={mapCoverageOnly}
        nurseryCoords={{
          lat: 20.0874,
          lng: 74.0112,
          name: 'Sahyadri Hi-Tech Agro Nursery (Saykheda, Niphad)',
        }}
      />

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
  topHeader: {
    backgroundColor: '#ffffff',
    paddingTop: 44,
    paddingBottom: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeft: {
    flexDirection: 'row',
    flex: 1,
  },
  backBtn: {
    padding: 6,
    marginRight: 6,
  },
  sellerHubBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 3,
    alignSelf: 'flex-start',
    marginBottom: 2,
  },
  sellerHubText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#92400e',
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerSub: {
    fontSize: 11,
    color: '#64748b',
  },
  headerLocation: {
    fontSize: 10,
    color: '#475569',
    marginTop: 2,
  },
  refreshBtn: {
    padding: 6,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 24,
  },
  protectionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f7ef',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    marginBottom: 10,
  },
  protectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#065f46',
  },
  secureBadge: {
    backgroundColor: '#10b981',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  secureBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#ffffff',
  },
  protectionDesc: {
    fontSize: 10,
    color: '#047857',
    marginTop: 1,
  },
  modeTabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 7,
    borderRadius: 6,
  },
  modeTabActive: {
    backgroundColor: '#064e3b',
    borderColor: '#064e3b',
  },
  modeTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  modeTabTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  calendarCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  calendarHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  monthTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  daysStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  dayCardSelected: {
    backgroundColor: '#064e3b',
    borderColor: '#064e3b',
  },
  dayName: {
    fontSize: 9,
    color: '#64748b',
    fontWeight: '600',
  },
  dayNameSelected: {
    color: '#a7f3d0',
  },
  dayDate: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginVertical: 2,
  },
  dayDateSelected: {
    color: '#ffffff',
  },
  dayStatus: {
    fontSize: 8,
    color: '#64748b',
  },
  dayStatusSelected: {
    color: '#ffffff',
    fontWeight: '700',
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 4,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  legendText: {
    fontSize: 9,
    color: '#64748b',
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionSubtitle: {
    fontSize: 10,
    color: '#64748b',
  },
  gatePill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  gatePillText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
  },
  dispatchDaysLabel: {
    fontSize: 11,
    color: '#475569',
    marginTop: 6,
    marginBottom: 6,
  },
  dispatchDaysRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  dispatchChip: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  dispatchChipActive: {
    backgroundColor: '#059669',
  },
  dispatchText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  dispatchTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  windowsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  windowCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  windowName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  windowHours: {
    fontSize: 11,
    fontWeight: '800',
    color: '#059669',
    marginTop: 2,
  },
  windowNote: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 2,
  },
  handlingCapBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
  },
  handlingCapTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  handlingCapSub: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 1,
  },
  capCountBox: {
    alignItems: 'flex-end',
  },
  capCountNum: {
    fontSize: 18,
    fontWeight: '800',
    color: '#059669',
  },
  capCountUnit: {
    fontSize: 8,
    color: '#64748b',
  },
  liveGateBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  liveGateText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
  },
  subtextCount: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 10,
  },
  slotCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  slotCardFull: {
    borderColor: '#fca5a5',
    backgroundColor: '#fffbfa',
  },
  slotCardPrime: {
    borderColor: '#fcd34d',
    backgroundColor: '#fffdfa',
  },
  slotTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  slotTime: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  earlyPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  earlyPillText: {
    fontSize: 8,
    color: '#64748b',
    fontWeight: '600',
  },
  primePill: {
    backgroundColor: '#ffedd5',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  primePillText: {
    fontSize: 8,
    color: '#9a3412',
    fontWeight: '700',
  },
  eveningPill: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  eveningPillText: {
    fontSize: 8,
    color: '#0284c7',
    fontWeight: '700',
  },
  sunsetPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  sunsetPillText: {
    fontSize: 8,
    color: '#64748b',
    fontWeight: '600',
  },
  fullBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  fullBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#dc2626',
  },
  almostBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  almostBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#b45309',
  },
  availBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  availBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#065f46',
  },
  slotDesc: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 3,
  },
  slotFarmerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 6,
    padding: 6,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  farmerMiniIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  farmerSlotName: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0f172a',
  },
  farmerSlotDesc: {
    fontSize: 9,
    color: '#64748b',
  },
  tokenPill: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tokenPillText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#047857',
  },
  capacityProgressBg: {
    height: 3,
    backgroundColor: '#e2e8f0',
    borderRadius: 1.5,
    overflow: 'hidden',
    marginVertical: 6,
  },
  capacityProgressFill: {
    height: '100%',
    borderRadius: 1.5,
  },
  slotFootRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  capacityText: {
    fontSize: 9,
    color: '#64748b',
  },
  linkText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#059669',
  },
  deliveryDetailsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    marginBottom: 8,
  },
  radiusBox: {
    flex: 1,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    padding: 8,
  },
  tripsBox: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 8,
  },
  radiusLabel: {
    fontSize: 9,
    color: '#64748b',
  },
  radiusValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#047857',
    marginVertical: 1,
  },
  radiusFoot: {
    fontSize: 9,
    color: '#059669',
  },
  routeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
  },
  routeTitle: {
    fontSize: 10,
    color: '#64748b',
  },
  routeDesc: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0f172a',
  },
  modifyRouteBtn: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  modifyRouteText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#334155',
  },
  addDateLink: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  blackoutItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f8fafc',
    borderRadius: 6,
    padding: 8,
    marginTop: 6,
  },
  blackoutTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  blackoutDesc: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  kharifAlertBox: {
    flexDirection: 'row',
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#fef08a',
    marginBottom: 12,
  },
  kharifAlertTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#92400e',
  },
  kharifAlertDesc: {
    fontSize: 10,
    color: '#78350f',
    marginTop: 2,
    lineHeight: 14,
  },
  bottomBarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
  },
  autoSyncText: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '600',
  },
  resetBtn: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 6,
  },
  resetBtnText: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '600',
  },
  saveScheduleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 6,
  },
  saveScheduleBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
});

