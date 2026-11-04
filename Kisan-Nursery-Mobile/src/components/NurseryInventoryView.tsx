import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { NurseryBottomNav } from './NurseryBottomNav';

interface InventoryItem {
  id: string;
  name: string;
  nameMr: string;
  variety: string;
  category: string;
  batchNum: string;
  location: string;
  totalStock: number;
  totalTraysNote?: string;
  reservedStock: number;
  reservedNote: string;
  freeStock: number;
  thresholdLimit: number;
  updatedAt: string;
  statusBadge: string;
  isLowStock: boolean;
  shortfallAmount?: number;
}

interface NurseryInventoryViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const NurseryInventoryView: React.FC<NurseryInventoryViewProps> = ({ onNavigate }) => {
  const { language, setLanguage } = useAuth();
  const { isDark } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Inventory Batches
  const [items, setItems] = useState<InventoryItem[]>([
    {
      id: 'TM-24-08',
      name: 'Tomato Seedlings',
      nameMr: 'टोमॅटो रोपे',
      variety: 'वाण: अभिनव F1 (Abhinav F1) • 104 Pro-Tray',
      category: 'Vegetables',
      batchNum: '#TM-24-08',
      location: 'Polyhouse #2',
      totalStock: 16000,
      totalTraysNote: 'Total trays: 154',
      reservedStock: 1500,
      reservedNote: '3 शेतकरी बुकिंग',
      freeStock: 14500,
      thresholdLimit: 1000,
      updatedAt: 'आज 11:30 AM',
      statusBadge: 'Low Free Stock',
      isLowStock: false,
    },
    {
      id: 'MG-KS-41',
      name: 'Kesar Mango',
      nameMr: 'केसर आंबा कलमे',
      variety: 'VNR प्रमाणित मदरप्लांट • 2 वर्ष वयाचे कलम',
      category: 'Fruits',
      batchNum: '#MG-KS-41',
      location: 'ओपन शेड विभाग B',
      totalStock: 1250,
      totalTraysNote: 'झाडे (Grafts)',
      reservedStock: 400,
      reservedNote: '6 शेतकरी बुकिंग',
      freeStock: 850,
      thresholdLimit: 200,
      updatedAt: 'काल, 04:30 PM',
      statusBadge: 'सुरक्षित साठा',
      isLowStock: false,
    },
    {
      id: 'CH-SG-19',
      name: 'Chili Seedlings',
      nameMr: 'मिरची रोपे',
      variety: 'वाण: सितारा गोल्ड (Sitara Gold)',
      category: 'Vegetables',
      batchNum: '#CH-SG-19',
      location: 'शेडनेट #1',
      totalStock: 850,
      totalTraysNote: 'Total trays: 8',
      reservedStock: 500,
      reservedNote: 'सुरक्षित स्टॉक',
      freeStock: 350,
      thresholdLimit: 1000,
      updatedAt: 'आज 10:14 AM',
      statusBadge: 'स्टॉक गंभीर',
      isLowStock: true,
      shortfallAmount: 150,
    },
    {
      id: 'TC-BN-88',
      name: 'G-9 Banana Tissue Culture',
      nameMr: 'जी-९ केळी',
      variety: 'Grand Naine • Second Hardened (४ आठवडे)',
      category: 'Tissue Culture',
      batchNum: '#TC-BN-88',
      location: 'ग्रीनहाऊस C',
      totalStock: 11200,
      totalTraysNote: 'प्रमाणित रोपे',
      reservedStock: 5000,
      reservedNote: 'बल्क बुकिंग लॉक',
      freeStock: 6200,
      thresholdLimit: 1500,
      updatedAt: 'काल 04:15 PM',
      statusBadge: 'उत्तम उत्पादक',
      isLowStock: false,
    },
  ]);

  // Adjust / Restock Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [activeItem, setActiveItem] = useState<InventoryItem | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<string>('500');
  const [adjustReason, setAdjustReason] = useState<string>('Polyhouse Hardening Addition');

  const handleOpenAdjust = (item: InventoryItem) => {
    setActiveItem(item);
    setAdjustAmount('500');
    setModalVisible(true);
  };

  const handleConfirmAdjust = (type: 'add' | 'reduce') => {
    if (!activeItem) return;
    const num = parseInt(adjustAmount, 10);
    if (isNaN(num) || num <= 0) {
      Alert.alert('अवैध संख्या', 'कृपया योग्य संख्या प्रविष्ट करा.');
      return;
    }

    if (type === 'reduce' && activeItem.freeStock < num) {
      Alert.alert(
        'Negative Stock Prevention Rule',
        `शिल्लक फक्त ${activeItem.freeStock} रोपे आहेत. त्यापेक्षा जास्त कमी करता येणार नाही.`
      );
      return;
    }

    setItems((prev) =>
      prev.map((i) => {
        if (i.id === activeItem.id) {
          const delta = type === 'add' ? num : -num;
          const newFree = i.freeStock + delta;
          const newTotal = i.totalStock + delta;
          return {
            ...i,
            freeStock: newFree,
            totalStock: newTotal,
            isLowStock: newFree < i.thresholdLimit,
          };
        }
        return i;
      })
    );

    setModalVisible(false);
    Alert.alert(
      'साठा यशस्वीरीत्या अद्ययावत',
      `${activeItem.nameMr} चा साठा ${type === 'add' ? '+' : '-'}${num} ने अद्ययावत झाला आहे.`
    );
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nameMr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.batchNum.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCat =
      selectedCat === 'All' ||
      (selectedCat === 'Vegetables' && item.category === 'Vegetables') ||
      (selectedCat === 'Fruits' && item.category === 'Fruits');

    const matchesAlert = !showLowStockOnly || item.isLowStock;

    return matchesSearch && matchesCat && matchesAlert;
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
              <Text style={styles.headerTitle}>साठा व्यवस्थापन</Text>
              <View style={styles.liveBadge}>
                <Text style={styles.liveBadgeText}>Live</Text>
              </View>
            </View>
            <Text style={styles.headerSubtitle}>
              📍 सह्याद्री हाय-टेक ॲग्रो (सायखेडा) • 🟢 Synced now
            </Text>
          </View>
        </View>

        {/* Header Right Tools */}
        <View style={styles.headerRight}>
          <View style={styles.langPill}>
            <TouchableOpacity onPress={() => setLanguage('mr')}>
              <Text style={[styles.langText, language === 'mr' && styles.langActive]}>मराठी</Text>
            </TouchableOpacity>
            <Text style={styles.langDivider}>|</Text>
            <TouchableOpacity onPress={() => setLanguage('en')}>
              <Text style={[styles.langText, language === 'en' && styles.langActive]}>EN</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.historyBtn}
            activeOpacity={0.7}
            onPress={() => Alert.alert('ऑडिट लॉग', 'सर्व साठा हालचालींचे लेजर उपलब्ध आहे.')}
          >
            <Ionicons name="time-outline" size={20} color="#0f172a" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 4 Metric Summary Cards (2x2 Grid) */}
        <View style={styles.statsGrid}>
          {/* Metric 1 */}
          <View style={styles.statCard}>
            <View style={styles.statIconBoxGreen}>
              <Ionicons name="business" size={16} color="#059669" />
            </View>
            <Text style={styles.statLabel}>एकूण साठा (Polyhouse)</Text>
            <Text style={styles.statValue}>68,500</Text>
            <Text style={styles.statFoot}>Total in 4 polyhouses</Text>
          </View>

          {/* Metric 2 */}
          <View style={styles.statCard}>
            <View style={styles.statIconBoxEmerald}>
              <Ionicons name="bag-check" size={16} color="#10b981" />
            </View>
            <Text style={styles.statLabel}>थेट विक्री शिल्लक</Text>
            <Text style={[styles.statValue, { color: '#059669' }]}>51,200</Text>
            <Text style={styles.statFoot}>Free for spot purchase</Text>
          </View>

          {/* Metric 3 */}
          <View style={styles.statCard}>
            <View style={styles.statIconBoxOrange}>
              <Ionicons name="shield-checkmark" size={16} color="#ea580c" />
            </View>
            <Text style={styles.statLabel}>शेतकरी राखीव</Text>
            <Text style={[styles.statValue, { color: '#c2410c' }]}>17,300 <Text style={{ fontSize: 11 }}>रोपे</Text></Text>
            <Text style={styles.statFoot}>24 शेतकरी ॲडव्हान्स बुकिंग</Text>
          </View>

          {/* Metric 4 */}
          <View style={styles.statCard}>
            <View style={styles.statIconBoxRed}>
              <Ionicons name="alert-circle" size={16} color="#dc2626" />
            </View>
            <Text style={styles.statLabel}>कमी साठा अलर्ट</Text>
            <Text style={[styles.statValue, { color: '#dc2626' }]}>03 <Text style={{ fontSize: 11 }}>वाण (Varieties)</Text></Text>
            <Text style={styles.statFoot}>Threshold breached</Text>
          </View>
        </View>

        {/* Stock Protection Active Shield Banner */}
        <View style={styles.stockProtectionBanner}>
          <Ionicons name="shield-checkmark" size={20} color="#065f46" style={{ marginRight: 8, marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.stockProtectionTitle}>स्टॉक संरक्षण सक्रिय (Stock Protection Active)</Text>
            <Text style={styles.stockProtectionDesc}>
              17,300 रोपे आगामी शेतकरी डिलिव्हरीसाठी लॉक आहेत. शिल्लक कोटा ओव्हर-सेलिंग रोखण्यासाठी स्वयंचलित नियंत्रित आहे.
            </Text>
          </View>
        </View>

        {/* Search Bar with Barcode Scanner Icon */}
        <View style={styles.searchBarBox}>
          <Ionicons name="search-outline" size={18} color="#64748b" style={{ marginRight: 6 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="शोधा: रोपे, वाण किंवा बॅच (e.g. Abhinav, Kesar, #TM)..."
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => Alert.alert('Barcode Scanner', 'कॅमेरा वापरून ट्रे / बॅच बारकोड स्कॅन करा.')}
          >
            <Ionicons name="qr-code-outline" size={20} color="#059669" />
          </TouchableOpacity>
        </View>

        {/* Category Filters & Alert Switch */}
        <View style={styles.filterRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
            {[
              { key: 'All', label: 'सर्व (All - 42)' },
              { key: 'Vegetables', label: 'भाजीपाला (Vegetables)' },
              { key: 'Fruits', label: 'फळझाडे (Fruits)' },
            ].map((f) => (
              <TouchableOpacity
                key={f.key}
                style={[styles.filterChip, selectedCat === f.key && styles.filterChipActive]}
                onPress={() => setSelectedCat(f.key)}
              >
                <Text style={[styles.filterChipText, selectedCat === f.key && styles.filterChipTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Low Stock Alert Toggle Strip */}
        <View style={styles.quickOptionsRow}>
          <TouchableOpacity
            style={styles.alertCheckRow}
            activeOpacity={0.8}
            onPress={() => setShowLowStockOnly(!showLowStockOnly)}
          >
            <Ionicons
              name={showLowStockOnly ? 'checkbox' : 'square-outline'}
              size={18}
              color={showLowStockOnly ? '#dc2626' : '#94a3b8'}
              style={{ marginRight: 6 }}
            />
            <Text style={styles.alertCheckText}>कमी साठा फक्त दाखवा (3 Alerts)</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.sortBtn} activeOpacity={0.7}>
            <Text style={styles.sortBtnText}>अल्पवधी साठा (कमी ते जास्त) ⇅</Text>
          </TouchableOpacity>
        </View>

        {/* Urgent Low-Stock Alert Banner */}
        <View style={styles.urgentAlertBox}>
          <View style={styles.urgentIconBox}>
            <Ionicons name="notifications" size={18} color="#ffffff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.urgentAlertTitle}>तातडीचा अलर्ट: मिरची व टोमॅटो साठा संपत आला आहे!</Text>
            <Text style={styles.urgentAlertDesc}>
              Tomato Plug Trays (Abhinav) & Chili (Sitara Gold) have &lt; 500 available.
            </Text>

            <View style={styles.urgentBtnsRow}>
              <TouchableOpacity
                style={styles.quickRestockBtn}
                activeOpacity={0.8}
                onPress={() => onNavigate('nursery_add_plant')}
              >
                <Ionicons name="add-circle" size={14} color="#ffffff" style={{ marginRight: 4 }} />
                <Text style={styles.quickRestockText}>+ त्वरित नवीन बॅच जोडा (Quick Restock)</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.updateThresholdBtn} activeOpacity={0.8}>
                <Text style={styles.updateThresholdText}>📦 मर्यादा बदला</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Inventory Batch Cards */}
        <View style={{ gap: 12 }}>
          {filteredItems.map((item) => (
            <View
              key={item.id}
              style={[styles.itemCard, item.isLowStock && styles.itemCardAlert]}
            >
              {/* Alert Ribbon if Severe */}
              {item.isLowStock && (
                <View style={styles.lowStockRibbon}>
                  <Ionicons name="warning" size={13} color="#ffffff" style={{ marginRight: 4 }} />
                  <Text style={styles.lowStockRibbonText}>स्टॉक गंभीर (Low Stock Alert)</Text>
                </View>
              )}

              {/* Top Row: Name, Variety, Status */}
              <View style={styles.itemTopRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                  <View style={styles.itemIconCircle}>
                    <Ionicons
                      name={
                        item.category === 'Fruits'
                          ? 'nutrition'
                          : item.category === 'Tissue Culture'
                          ? 'flask'
                          : 'leaf'
                      }
                      size={18}
                      color="#059669"
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 8 }}>
                    <Text style={styles.itemName}>
                      {item.nameMr} ({item.name})
                    </Text>
                    <Text style={styles.itemVariety}>{item.variety}</Text>
                    <Text style={styles.itemBatchLoc}>
                      बॅच: {item.batchNum} • {item.location}
                    </Text>
                  </View>
                </View>

                <View style={styles.statusPillBox}>
                  <View
                    style={[
                      styles.statusPill,
                      item.isLowStock
                        ? { backgroundColor: '#fee2e2' }
                        : { backgroundColor: '#dcfce7' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        item.isLowStock ? { color: '#dc2626' } : { color: '#065f46' },
                      ]}
                    >
                      {item.statusBadge}
                    </Text>
                  </View>
                </View>
              </View>

              {/* 3-Column Stats Matrix */}
              <View style={styles.statsMatrix}>
                <View style={styles.matrixCol}>
                  <Text style={styles.matrixLabel}>एकूण साठा</Text>
                  <Text style={styles.matrixVal}>{item.totalStock.toLocaleString()}</Text>
                  <Text style={styles.matrixSub}>{item.totalTraysNote || 'रोपे'}</Text>
                </View>

                <View style={styles.matrixColBordered}>
                  <Text style={styles.matrixLabel}>🔒 राखीव</Text>
                  <Text style={[styles.matrixVal, { color: '#c2410c' }]}>
                    {item.reservedStock.toLocaleString()}
                  </Text>
                  <Text style={styles.matrixSub}>{item.reservedNote}</Text>
                </View>

                <View style={styles.matrixCol}>
                  <Text style={styles.matrixLabel}>विक्री शिल्लक</Text>
                  <Text
                    style={[
                      styles.matrixVal,
                      item.isLowStock ? { color: '#dc2626' } : { color: '#059669' },
                    ]}
                  >
                    {item.freeStock.toLocaleString()}
                  </Text>
                  <Text style={styles.matrixSub}>
                    {item.isLowStock ? 'फक्त ' + item.freeStock + ' शिल्लक!' : 'थेट ऑर्डर शक्य'}
                  </Text>
                </View>
              </View>

              {/* Progress & Threshold Bar */}
              <View style={styles.thresholdRow}>
                <Text style={styles.thresholdInfo}>
                  {item.isLowStock
                    ? `⏰ शिल्लक मर्यादा: ${item.thresholdLimit} (${item.shortfallAmount || 150} रोपांची तूट/अलर्ट)`
                    : `अलर्ट मर्यादा (Threshold): ${item.thresholdLimit.toLocaleString()}`}
                </Text>
                <Text style={styles.updatedAtText}>{item.updatedAt}</Text>
              </View>

              <View style={styles.barBg}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${Math.min(
                        100,
                        Math.max(5, (item.freeStock / item.totalStock) * 100)
                      )}%`,
                      backgroundColor: item.isLowStock ? '#ef4444' : '#10b981',
                    },
                  ]}
                />
              </View>

              {/* Actions Row */}
              <View style={styles.itemActionsRow}>
                <TouchableOpacity
                  style={styles.adjustBtn}
                  activeOpacity={0.8}
                  onPress={() => handleOpenAdjust(item)}
                >
                  <Ionicons name="cube-outline" size={15} color="#334155" style={{ marginRight: 4 }} />
                  <Text style={styles.adjustBtnText}>साठा बदला (Adjust)</Text>
                </TouchableOpacity>

                {item.isLowStock ? (
                  <TouchableOpacity
                    style={styles.urgentRestockBtn}
                    activeOpacity={0.8}
                    onPress={() => handleOpenAdjust(item)}
                  >
                    <Ionicons name="flash" size={15} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text style={styles.urgentRestockBtnText}>तातडीने रीस्टॉक करा</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.restockBatchBtn}
                    activeOpacity={0.8}
                    onPress={() => handleOpenAdjust(item)}
                  >
                    <Ionicons name="add-circle" size={15} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text style={styles.restockBatchBtnText}>+ नवीन बॅच (+Restock)</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Recent Audit Log Section */}
        <View style={styles.auditLogCard}>
          <View style={styles.auditHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="receipt-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.auditTitle}>साठा हालचाल इतिहास (Recent Audit Log)</Text>
            </View>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.viewAllAuditText}>सर्व पहा &gt;</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.auditSub}>Real-time ledger updates</Text>

          {/* Audit Entry 1 */}
          <View style={styles.auditItem}>
            <View style={styles.auditMinusBox}>
              <Ionicons name="remove" size={14} color="#dc2626" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.auditItemTitle}>-500 Tomato Seedlings (Abhinav)</Text>
              <Text style={styles.auditItemDesc}>Offline pickup by Farmer Vishnu More (Bill #0842)</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.auditTime}>आज, 10:30 AM</Text>
              <Text style={styles.auditTag}>Gate Sale</Text>
            </View>
          </View>

          {/* Audit Entry 2 */}
          <View style={styles.auditItem}>
            <View style={styles.auditPlusBox}>
              <Ionicons name="add" size={14} color="#059669" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.auditItemTitle}>+5,000 Grand Naine Banana (TC)</Text>
              <Text style={styles.auditItemDesc}>Batch #TC-88 hardened from polyhouse C</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.auditTime}>काल, 04:15 PM</Text>
              <Text style={styles.auditTag}>New Sowing</Text>
            </View>
          </View>

          {/* Audit Entry 3 */}
          <View style={[styles.auditItem, { borderBottomWidth: 0 }]}>
            <View style={styles.auditMinusBox}>
              <Ionicons name="remove" size={14} color="#d97706" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.auditItemTitle}>-120 Kesar Mango Grafts</Text>
              <Text style={styles.auditItemDesc}>Mortality inspection deduction (Culling)</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.auditTime}>22 जून</Text>
              <Text style={styles.auditTag}>Mortality loss</Text>
            </View>
          </View>
        </View>

        {/* Bottom Booking Sync Note */}
        <View style={styles.syncNoticeBox}>
          <Ionicons name="information-circle-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
          <Text style={styles.syncNoticeText}>
            नोंद: शेतकरी रोपे घेण्यासाठी येताना बुकिंग आयडी (Booking ID) स्कॅन करून साठा आपोआप अपडेट होईल.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Adjust / Restock Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>साठा अद्ययावत (Inventory Update)</Text>
                <Text style={styles.modalSub}>{activeItem?.nameMr} ({activeItem?.batchNum})</Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalStatsRow}>
              <View>
                <Text style={styles.mStatsLabel}>सध्याचा थेट साठा:</Text>
                <Text style={styles.mStatsVal}>{activeItem?.freeStock.toLocaleString()} रोपे</Text>
              </View>
              <View>
                <Text style={styles.mStatsLabel}>राखीव साठा:</Text>
                <Text style={[styles.mStatsVal, { color: '#c2410c' }]}>
                  {activeItem?.reservedStock.toLocaleString()} रोपे
                </Text>
              </View>
            </View>

            <Text style={styles.mInputLabel}>बदल संख्या (संख्या प्रविष्ट करा):</Text>
            <TextInput
              style={styles.mInput}
              keyboardType="numeric"
              value={adjustAmount}
              onChangeText={setAdjustAmount}
            />

            <Text style={styles.mInputLabel}>कारणांची नोंद (Reason for ledger):</Text>
            <TextInput
              style={styles.mInput}
              value={adjustReason}
              onChangeText={setAdjustReason}
            />

            <View style={styles.mActionsRow}>
              <TouchableOpacity
                style={styles.mReduceBtn}
                activeOpacity={0.8}
                onPress={() => handleConfirmAdjust('reduce')}
              >
                <Ionicons name="remove-circle" size={16} color="#dc2626" style={{ marginRight: 4 }} />
                <Text style={styles.mReduceText}>कमी करा (Sale / Cull)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.mAddBtn}
                activeOpacity={0.8}
                onPress={() => handleConfirmAdjust('add')}
              >
                <Ionicons name="add-circle" size={16} color="#ffffff" style={{ marginRight: 4 }} />
                <Text style={styles.mAddText}>वाढवा (+Restock)</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  liveBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
  },
  liveBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
  },
  headerSubtitle: {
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
    marginHorizontal: 4,
    color: '#cbd5e1',
    fontSize: 10,
  },
  historyBtn: {
    padding: 6,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statIconBoxGreen: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#ecfdf5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statIconBoxEmerald: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statIconBoxOrange: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#ffedd5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statIconBoxRed: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#fee2e2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statLabel: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    marginVertical: 2,
  },
  statFoot: {
    fontSize: 9,
    color: '#94a3b8',
  },
  stockProtectionBanner: {
    flexDirection: 'row',
    backgroundColor: '#e6f7ef',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    marginBottom: 12,
  },
  stockProtectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#065f46',
  },
  stockProtectionDesc: {
    fontSize: 11,
    color: '#047857',
    marginTop: 2,
    lineHeight: 15,
  },
  searchBarBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#0f172a',
  },
  filterRow: {
    marginBottom: 10,
  },
  filterChip: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#064e3b',
    borderColor: '#064e3b',
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  filterChipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  quickOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  alertCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertCheckText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#dc2626',
  },
  sortBtn: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  sortBtnText: {
    fontSize: 10,
    color: '#334155',
    fontWeight: '600',
  },
  urgentAlertBox: {
    flexDirection: 'row',
    backgroundColor: '#fff1f2',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#fecdd3',
    marginBottom: 14,
  },
  urgentIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e11d48',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  urgentAlertTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#9f1239',
  },
  urgentAlertDesc: {
    fontSize: 11,
    color: '#be123c',
    marginTop: 2,
    marginBottom: 8,
  },
  urgentBtnsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickRestockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  quickRestockText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
  },
  updateThresholdBtn: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
  },
  updateThresholdText: {
    fontSize: 10,
    color: '#334155',
    fontWeight: '600',
  },
  itemCard: {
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
  itemCardAlert: {
    borderColor: '#fca5a5',
    backgroundColor: '#fffbfa',
  },
  lowStockRibbon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dc2626',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 8,
  },
  lowStockRibbonText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  itemIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ecfdf5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  itemVariety: {
    fontSize: 11,
    color: '#065f46',
    fontWeight: '600',
  },
  itemBatchLoc: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  statusPillBox: {
    alignItems: 'flex-end',
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  statsMatrix: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    paddingVertical: 8,
    marginBottom: 8,
  },
  matrixCol: {
    flex: 1,
    alignItems: 'center',
  },
  matrixColBordered: {
    flex: 1,
    alignItems: 'center',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#e2e8f0',
  },
  matrixLabel: {
    fontSize: 10,
    color: '#64748b',
  },
  matrixVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginVertical: 2,
  },
  matrixSub: {
    fontSize: 9,
    color: '#94a3b8',
  },
  thresholdRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  thresholdInfo: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  updatedAtText: {
    fontSize: 9,
    color: '#94a3b8',
  },
  barBg: {
    height: 4,
    backgroundColor: '#e2e8f0',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 10,
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
  },
  itemActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  adjustBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    paddingVertical: 8,
    borderRadius: 6,
  },
  adjustBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  restockBatchBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 8,
    borderRadius: 6,
  },
  restockBatchBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  urgentRestockBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc2626',
    paddingVertical: 8,
    borderRadius: 6,
  },
  urgentRestockBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  auditLogCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 10,
  },
  auditHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  auditTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  viewAllAuditText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '700',
  },
  auditSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
    marginBottom: 10,
  },
  auditItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  auditMinusBox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fee2e2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  auditPlusBox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  auditItemTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  auditItemDesc: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  auditTime: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  auditTag: {
    fontSize: 9,
    color: '#94a3b8',
  },
  syncNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f7ef',
    borderRadius: 8,
    padding: 10,
    marginTop: 14,
  },
  syncNoticeText: {
    fontSize: 11,
    color: '#065f46',
    flex: 1,
    lineHeight: 15,
  },
  // Modal styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 8,
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  modalSub: {
    fontSize: 11,
    color: '#065f46',
    fontWeight: '600',
  },
  modalStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  mStatsLabel: {
    fontSize: 11,
    color: '#64748b',
  },
  mStatsVal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  mInputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  mInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    paddingHorizontal: 10,
    height: 38,
    fontSize: 13,
    color: '#0f172a',
    marginBottom: 10,
  },
  mActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  mReduceBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    paddingVertical: 10,
    borderRadius: 6,
  },
  mReduceText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#dc2626',
  },
  mAddBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 10,
    borderRadius: 6,
  },
  mAddText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
});

