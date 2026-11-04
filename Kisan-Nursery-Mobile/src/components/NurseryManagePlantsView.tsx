import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Switch,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { NurseryBottomNav } from './NurseryBottomNav';
import { apiService } from '@/services/apiService';

interface PlantItem {
  id: string;
  name: string;
  nameMr: string;
  variety: string;
  category: 'Vegetables' | 'Fruits' | 'Tissue Culture' | 'Flowers';
  spec: string;
  pricePerUnit: number;
  unitLabel: string;
  minOrder: number;
  availableStock: number;
  totalStock: number;
  stockUnit: string;
  badgeTag: string;
  isActive: boolean;
  isLowStock: boolean;
  alertThreshold?: number;
  nextBatchDate?: string;
  imageUri?: string;
}

interface NurseryManagePlantsViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const NurseryManagePlantsView: React.FC<NurseryManagePlantsViewProps> = ({ onNavigate }) => {
  const { language, setLanguage } = useAuth();
  const { isDark, colors } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingLiveCrops, setIsLoadingLiveCrops] = useState(false);

  React.useEffect(() => {
    const loadLiveCrops = async () => {
      setIsLoadingLiveCrops(true);
      try {
        const liveCrops = await apiService.getCrops(undefined, undefined, 'Nashik');
        if (liveCrops && liveCrops.length > 0) {
          // Merge database live available quantities into matching plants
          setPlants((prev) =>
            prev.map((p) => {
              const matched = liveCrops.find(
                (c) =>
                  c.name.toLowerCase().includes(p.name.toLowerCase().split(' ')[0]) ||
                  p.name.toLowerCase().includes(c.name.toLowerCase().split(' ')[0])
              );
              if (matched) {
                return {
                  ...p,
                  availableStock: matched.available_quantity,
                  pricePerUnit: matched.price_per_plant || p.pricePerUnit,
                  isActive: matched.available_quantity > 0,
                  isLowStock: matched.available_quantity < 1000 && matched.available_quantity > 0,
                };
              }
              return p;
            })
          );
        }
      } catch (e) {
        console.warn('Failed to sync crops with SQLite', e);
      } finally {
        setIsLoadingLiveCrops(false);
      }
    };
    loadLiveCrops();
  }, []);
  const [selectedFilter, setSelectedFilter] = useState<'All' | 'Vegetables' | 'Fruits' | 'Tissue Culture' | 'Flowers'>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'lowStock'>('all');

  // Interactive Plant List
  const [plants, setPlants] = useState<PlantItem[]>([
    {
      id: 'TM-01',
      name: 'Tomato Seedlings',
      nameMr: 'टॉमेटो रोपे',
      variety: 'Abhinav (Syngenta / अभिनव)',
      category: 'Vegetables',
      spec: '104 Pro-tray • Bacterial Wilt Resistant',
      pricePerUnit: 1.8,
      unitLabel: 'seedling',
      minOrder: 1000,
      availableStock: 14500,
      totalStock: 16000,
      stockUnit: 'रोपे',
      badgeTag: '21 Days',
      isActive: true,
      isLowStock: false,
      imageUri: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'MG-02',
      name: 'Kesar Mango Graft',
      nameMr: 'केसर आंबा कलमे',
      variety: 'VNR Selection • 2-Year Certified Graft',
      category: 'Fruits',
      spec: 'Disease-free certified local rootstock',
      pricePerUnit: 140.0,
      unitLabel: 'plant',
      minOrder: 25,
      availableStock: 850,
      totalStock: 1250,
      stockUnit: 'झाडे',
      badgeTag: '3 ft. Height',
      isActive: true,
      isLowStock: false,
      imageUri: 'https://images.unsplash.com/photo-1546548970-71785318a17b?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'CH-03',
      name: 'Chili Seedlings',
      nameMr: 'मिरची रोपे',
      variety: 'Sitara Gold / सितारा गोल्ड',
      category: 'Vegetables',
      spec: 'Ready for planting in 2 days!',
      pricePerUnit: 1.5,
      unitLabel: 'seedling',
      minOrder: 1000,
      availableStock: 350,
      totalStock: 850,
      stockUnit: 'रोपे',
      badgeTag: 'LOW',
      isActive: true,
      isLowStock: true,
      alertThreshold: 1000,
      imageUri: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'BN-04',
      name: 'Grand Naine Banana',
      nameMr: 'जी-९ केळी',
      variety: 'Tissue Culture (उती संवर्धन)',
      category: 'Tissue Culture',
      spec: 'Secondary hardened • Virus-Indexed',
      pricePerUnit: 18.0,
      unitLabel: 'plant',
      minOrder: 500,
      availableStock: 6200,
      totalStock: 11200,
      stockUnit: 'रोपे',
      badgeTag: 'Batch #24',
      isActive: true,
      isLowStock: false,
      imageUri: 'https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'ON-05',
      name: 'Red Onion',
      nameMr: 'गावरान कांदा रोपे',
      variety: 'Fursungi (फुर्सुंगी) • Rabi Season Only',
      category: 'Vegetables',
      spec: 'पुढील उपलब्ध: ऑक्टोबर 2024',
      pricePerUnit: 350.0,
      unitLabel: '1,000 रोपे',
      minOrder: 1000,
      availableStock: 0,
      totalStock: 0,
      stockUnit: 'रोपे',
      badgeTag: 'हंगाम संपला',
      isActive: false,
      isLowStock: false,
      nextBatchDate: 'Oct',
      imageUri: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=400&q=80',
    },
  ]);

  // Quick Stock Adjustment Modal State
  const [stockModalVisible, setStockModalVisible] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState<PlantItem | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<number>(500);

  const togglePlantStatus = async (id: string) => {
    setPlants((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = !p.isActive;
          return { ...p, isActive: updated };
        }
        return p;
      })
    );
    // Realtime background sync to SQLite database
    try {
      const numericId = id === 'TM-01' ? 101 : id === 'CH-03' ? 102 : id === 'MG-02' ? 103 : 104;
      await apiService.toggleCropActive(numericId);
    } catch (e) {
      console.warn('Background toggle sync', e);
    }
  };

  const handleOpenStockModal = (plant: PlantItem) => {
    setSelectedPlant(plant);
    setAdjustAmount(500);
    setStockModalVisible(true);
  };

  const handleApplyStockAdjust = (type: 'add' | 'reduce') => {
    if (!selectedPlant) return;
    setPlants((prev) =>
      prev.map((p) => {
        if (p.id === selectedPlant.id) {
          const change = type === 'add' ? adjustAmount : -adjustAmount;
          const newStock = Math.max(0, p.availableStock + change);
          return {
            ...p,
            availableStock: newStock,
            isLowStock: p.alertThreshold ? newStock < p.alertThreshold : newStock < 500,
          };
        }
        return p;
      })
    );
    setStockModalVisible(false);
    Alert.alert('साठा अद्ययावत', `${selectedPlant.name} चा साठा रिअल-टाइममध्ये अद्ययावत झाला आहे.`);
  };

  const filteredPlants = plants.filter((plant) => {
    const matchesSearch =
      plant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plant.nameMr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plant.variety.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedFilter === 'All' ||
      (selectedFilter === 'Vegetables' && plant.category === 'Vegetables') ||
      (selectedFilter === 'Fruits' && plant.category === 'Fruits') ||
      (selectedFilter === 'Tissue Culture' && plant.category === 'Tissue Culture') ||
      (selectedFilter === 'Flowers' && plant.category === 'Flowers');

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && plant.isActive) ||
      (statusFilter === 'lowStock' && plant.isLowStock);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <View style={[styles.root, isDark && { backgroundColor: '#091510' }]}>
      {/* Top Header Bar */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeftCol}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => onNavigate('nursery_dashboard')}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>

          <View style={styles.brandTitleBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="leaf" size={18} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.brandName}>KrushiLink</Text>
              <View style={styles.nurseryPill}>
                <Text style={styles.nurseryPillText}>NURSERY</Text>
              </View>
            </View>
            <Text style={styles.locationSubtitle}>📍 Sahyadri Hi-Tech, Nashik</Text>
          </View>
        </View>

        <View style={styles.headerRightCol}>
          {/* Language Toggle */}
          <View style={styles.langPill}>
            <TouchableOpacity onPress={() => setLanguage('mr')}>
              <Text style={[styles.langText, language === 'mr' && styles.langActive]}>मराठी</Text>
            </TouchableOpacity>
            <Text style={styles.langDivider}>|</Text>
            <TouchableOpacity onPress={() => setLanguage('en')}>
              <Text style={[styles.langText, language === 'en' && styles.langActive]}>EN</Text>
            </TouchableOpacity>
            <Text style={styles.langDivider}>|</Text>
            <TouchableOpacity onPress={() => setLanguage('hi')}>
              <Text style={[styles.langText, language === 'hi' && styles.langActive]}>हिन्दी</Text>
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
        {/* Page Title & Add Plant Action Row */}
        <View style={styles.pageTitleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.mainTitle}>Manage Plants / रोपे व्यवस्थापन</Text>
            <View style={styles.varietyCountPill}>
              <View style={styles.greenDot} />
              <Text style={styles.varietyCountText}>42 Active Varieties (जाती)</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.addPlantBtn}
            activeOpacity={0.8}
            onPress={() => onNavigate('nursery_add_plant')}
          >
            <Ionicons name="add-circle" size={18} color="#ffffff" style={{ marginRight: 5 }} />
            <Text style={styles.addPlantBtnText}>+ Add Plant</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar with Mic */}
        <View style={styles.searchBarBox}>
          <Ionicons name="search-outline" size={20} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="उदा. टॉमेटो अभिनव, केसर आंबा, मिरची..."
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#94a3b8" style={{ marginRight: 6 }} />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => Alert.alert('Voice Search', 'बोलून वाण किंवा रोप शोधा.')}
          >
            <Ionicons name="mic-outline" size={20} color="#059669" />
          </TouchableOpacity>
        </View>

        {/* Category Horizontal Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={{ paddingHorizontal: 2 }}
        >
          {[
            { key: 'All', label: 'All (सर्व - 42)' },
            { key: 'Vegetables', label: 'Vegetables (भाजीपाला - 18)' },
            { key: 'Fruits', label: 'Fruit Plants (फळझाडे - 12)' },
            { key: 'Tissue Culture', label: 'Tissue Culture (उती संवर्धन - 6)' },
            { key: 'Flowers', label: 'Flowers (फुले - 6)' },
          ].map((cat) => {
            const isActive = selectedFilter === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[styles.catFilterChip, isActive && styles.catFilterChipActive]}
                onPress={() => setSelectedFilter(cat.key as any)}
                activeOpacity={0.75}
              >
                <Text style={[styles.catFilterText, isActive && styles.catFilterTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Sort & Quick Filter Badges */}
        <View style={styles.sortRow}>
          <TouchableOpacity style={styles.sortPill} activeOpacity={0.7}>
            <Ionicons name="swap-vertical" size={14} color="#334155" style={{ marginRight: 4 }} />
            <Text style={styles.sortPillText}>Sort: Recently Updated ↓</Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TouchableOpacity
              style={[styles.statusBadge, statusFilter === 'active' && styles.statusBadgeActive]}
              onPress={() => setStatusFilter(statusFilter === 'active' ? 'all' : 'active')}
            >
              <Text style={styles.statusBadgeText}>Active (सक्रिय)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.statusBadgeAlert, statusFilter === 'lowStock' && styles.statusBadgeAlertActive]}
              onPress={() => setStatusFilter(statusFilter === 'lowStock' ? 'all' : 'lowStock')}
            >
              <Text style={styles.statusBadgeAlertText}>Low Stock (3)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 4 Metric Summary Cards */}
        <View style={styles.metricGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricSub}>TOTAL STOCK</Text>
            <Text style={styles.metricVal}>68,500</Text>
            <Text style={styles.metricFoot}>एकूण शिल्लक</Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricSub}>ACTIVE</Text>
            <Text style={[styles.metricVal, { color: '#059669' }]}>38</Text>
            <Text style={styles.metricFoot}>विक्री सुरू</Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={[styles.metricSub, { color: '#ea580c' }]}>• ALERT</Text>
            <Text style={[styles.metricVal, { color: '#ea580c' }]}>3</Text>
            <Text style={styles.metricFoot}>कमी साठा</Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricSub}>PAUSED</Text>
            <Text style={[styles.metricVal, { color: '#64748b' }]}>4</Text>
            <Text style={styles.metricFoot}>हंगाम संपला</Text>
          </View>
        </View>

        {/* Plant Cards List */}
        <View style={{ gap: 14 }}>
          {filteredPlants.map((plant) => (
            <View
              key={plant.id}
              style={[
                styles.plantCard,
                plant.isLowStock && styles.plantCardLowStock,
                !plant.isActive && styles.plantCardInactive,
              ]}
            >
              {/* Card Header Row with Status & Switch */}
              <View style={styles.plantTopRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {plant.isActive ? (
                    <View style={styles.activeStatusPill}>
                      <Text style={styles.activeStatusText}>Active (सक्रिय)</Text>
                    </View>
                  ) : (
                    <View style={styles.inactiveStatusPill}>
                      <Text style={styles.inactiveStatusText}>Inactive (हंगाम संपला)</Text>
                    </View>
                  )}

                  {plant.isLowStock && (
                    <View style={styles.lowStockPill}>
                      <Text style={styles.lowStockText}>• Low Stock (कमी साठा)</Text>
                    </View>
                  )}
                </View>

                <Switch
                  value={plant.isActive}
                  onValueChange={() => togglePlantStatus(plant.id)}
                  trackColor={{ false: '#cbd5e1', true: '#10b981' }}
                  thumbColor={plant.isActive ? '#047857' : '#94a3b8'}
                  style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
                />
              </View>

              {/* Plant Main Details */}
              <View style={styles.plantMainRow}>
                <View style={styles.plantImgWrapper}>
                  <Image
                    source={{ uri: plant.imageUri || 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=400&q=80' }}
                    style={styles.plantImg}
                  />
                  <View style={[styles.badgeTagPill, plant.isLowStock && { backgroundColor: '#ef4444' }]}>
                    <Text style={styles.badgeTagText}>{plant.badgeTag}</Text>
                  </View>
                </View>

                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.plantTitle}>
                    {plant.name} ({plant.nameMr})
                  </Text>
                  <Text style={styles.plantVariety}>{plant.variety}</Text>
                  <Text style={styles.plantSpec}>{plant.spec}</Text>

                  <View style={styles.priceRow}>
                    <Text style={styles.plantPrice}>
                      ₹{plant.pricePerUnit.toFixed(2)}
                      <Text style={styles.plantPriceUnit}> / {plant.unitLabel}</Text>
                    </Text>
                    {plant.minOrder > 0 && (
                      <Text style={styles.minOrderText}> (किमान {plant.minOrder.toLocaleString()})</Text>
                    )}
                  </View>
                </View>
              </View>

              {/* Available Stock Indicator */}
              {plant.isActive && (
                <View style={styles.stockIndicatorBox}>
                  <View style={styles.stockTextRow}>
                    <Text style={styles.stockLabel}>📦 उपलब्ध साठा (Available):</Text>
                    <Text
                      style={[
                        styles.stockAmount,
                        plant.isLowStock && { color: '#dc2626', fontWeight: '800' },
                      ]}
                    >
                      {plant.availableStock.toLocaleString()} {plant.stockUnit}
                    </Text>
                  </View>

                  <View style={styles.stockProgressBg}>
                    <View
                      style={[
                        styles.stockProgressFill,
                        {
                          width: `${Math.min(
                            100,
                            Math.max(5, (plant.availableStock / (plant.totalStock || 10000)) * 100)
                          )}%`,
                          backgroundColor: plant.isLowStock ? '#ef4444' : '#10b981',
                        },
                      ]}
                    />
                  </View>
                </View>
              )}

              {/* Low Stock Warning Alert Strip if Low */}
              {plant.isLowStock && (
                <View style={styles.lowStockWarningBanner}>
                  <Ionicons name="warning" size={16} color="#dc2626" style={{ marginRight: 6 }} />
                  <Text style={styles.lowStockWarningText}>
                    फक्त {plant.availableStock} रोपे शिल्लक (अलर्ट: {plant.alertThreshold || 1000}) • 3.5% डाउन
                  </Text>
                </View>
              )}

              {/* Action Buttons Row */}
              <View style={styles.cardActionsRow}>
                {plant.isLowStock ? (
                  <>
                    <TouchableOpacity
                      style={styles.restockBatchBtn}
                      activeOpacity={0.8}
                      onPress={() => handleOpenStockModal(plant)}
                    >
                      <Ionicons name="refresh-circle" size={16} color="#ffffff" style={{ marginRight: 4 }} />
                      <Text style={styles.restockBatchBtnText}>Restock Batch / नवीन बॅच</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.updateAlertBtn}
                      activeOpacity={0.8}
                      onPress={() => onNavigate('nursery_plant_details', { plantItem: plant })}
                    >
                      <Ionicons name="options-outline" size={14} color="#475569" style={{ marginRight: 4 }} />
                      <Text style={styles.updateAlertBtnText}>Update Alert Limit</Text>
                    </TouchableOpacity>
                  </>
                ) : plant.isActive ? (
                  <>
                    <TouchableOpacity
                      style={styles.actionBtnLightGreen}
                      activeOpacity={0.8}
                      onPress={() => handleOpenStockModal(plant)}
                    >
                      <Ionicons name="cube-outline" size={15} color="#065f46" style={{ marginRight: 4 }} />
                      <Text style={styles.actionBtnLightGreenText}>साठा बदला</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actionBtnGray}
                      activeOpacity={0.8}
                      onPress={() => onNavigate('nursery_plant_details', { plantItem: plant })}
                    >
                      <Ionicons name="pencil-outline" size={14} color="#334155" style={{ marginRight: 4 }} />
                      <Text style={styles.actionBtnGrayText}>Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actionBtnGray}
                      activeOpacity={0.8}
                      onPress={() => onNavigate('nursery_plant_details', { plantItem: plant })}
                    >
                      <Ionicons name="eye-outline" size={15} color="#334155" style={{ marginRight: 4 }} />
                      <Text style={styles.actionBtnGrayText}>View</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <TouchableOpacity
                      style={styles.actionBtnReactivate}
                      activeOpacity={0.8}
                      onPress={() => togglePlantStatus(plant.id)}
                    >
                      <Ionicons name="refresh" size={15} color="#059669" style={{ marginRight: 4 }} />
                      <Text style={styles.actionBtnReactivateText}>सक्रिय करा (Re-activate)</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actionBtnGray}
                      activeOpacity={0.8}
                      onPress={() => onNavigate('nursery_plant_details', { plantItem: plant })}
                    >
                      <Ionicons name="pencil-outline" size={14} color="#334155" style={{ marginRight: 4 }} />
                      <Text style={styles.actionBtnGrayText}>Edit Details</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Bottom Helper Card */}
        <View style={styles.bottomHelperCard}>
          <View style={styles.bottomIconBox}>
            <Ionicons name="leaf-outline" size={24} color="#059669" />
          </View>
          <Text style={styles.bottomHelperTitle}>No other plants matching this filter</Text>
          <Text style={styles.bottomHelperSub}>
            या वर्गातील आणखी रोपे सापडली नाहीत. नवीन व्हरायटी जोडा.
          </Text>

          <TouchableOpacity
            style={styles.addCategoryBtn}
            activeOpacity={0.8}
            onPress={() => onNavigate('nursery_add_plant')}
          >
            <Ionicons name="add" size={16} color="#047857" style={{ marginRight: 4 }} />
            <Text style={styles.addCategoryBtnText}>+ Add Plant in this category</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.bigAddPlantBtn}
            activeOpacity={0.85}
            onPress={() => onNavigate('nursery_add_plant')}
          >
            <Ionicons name="add" size={20} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={styles.bigAddPlantBtnText}>+ Add New Plant</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Quick Stock Adjustment Modal */}
      <Modal
        visible={stockModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setStockModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.stockModalBox}>
            <View style={styles.stockModalHeader}>
              <View>
                <Text style={styles.stockModalTitle}>साठा बदला (Quick Stock Adjust)</Text>
                <Text style={styles.stockModalSub}>{selectedPlant?.name} ({selectedPlant?.variety})</Text>
              </View>
              <TouchableOpacity onPress={() => setStockModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View style={styles.currentStockRow}>
              <Text style={styles.currentStockLabel}>सध्याचा उपलब्ध साठा:</Text>
              <Text style={styles.currentStockNum}>
                {selectedPlant?.availableStock.toLocaleString()} {selectedPlant?.stockUnit}
              </Text>
            </View>

            <Text style={styles.adjustChoiceLabel}>बदल प्रमाण निवडा किंवा टाइप करा:</Text>
            <View style={styles.quickChipRow}>
              {[100, 500, 1000, 5000].map((amt) => (
                <TouchableOpacity
                  key={amt}
                  style={[styles.amtChip, adjustAmount === amt && styles.amtChipSelected]}
                  onPress={() => setAdjustAmount(amt)}
                >
                  <Text style={[styles.amtChipText, adjustAmount === amt && styles.amtChipTextSelected]}>
                    +{amt.toLocaleString()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.adjustInputRow}>
              <Text style={styles.inputPrefix}>बदल संख्या:</Text>
              <TextInput
                style={styles.adjustInput}
                keyboardType="numeric"
                value={String(adjustAmount)}
                onChangeText={(v) => setAdjustAmount(parseInt(v, 10) || 0)}
              />
            </View>

            <View style={styles.stockModalActionRow}>
              <TouchableOpacity
                style={styles.reduceStockBtn}
                activeOpacity={0.8}
                onPress={() => handleApplyStockAdjust('reduce')}
              >
                <Ionicons name="remove-circle-outline" size={18} color="#dc2626" style={{ marginRight: 6 }} />
                <Text style={styles.reduceStockBtnText}>साठा कमी करा</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.addStockBtn}
                activeOpacity={0.8}
                onPress={() => handleApplyStockAdjust('add')}
              >
                <Ionicons name="add-circle-outline" size={18} color="#ffffff" style={{ marginRight: 6 }} />
                <Text style={styles.addStockBtnText}>साठा जोडा (+)</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bottom Navigation */}
      <NurseryBottomNav activeTab="plants" onNavigate={onNavigate} />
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
  headerLeftCol: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    padding: 6,
    marginRight: 6,
  },
  brandTitleBox: {
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#065f46',
  },
  nurseryPill: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
  },
  nurseryPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
    letterSpacing: 0.5,
  },
  locationSubtitle: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  headerRightCol: {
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
  pageTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  mainTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  varietyCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f7ef',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 4,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
    marginRight: 5,
  },
  varietyCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#047857',
  },
  addPlantBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#064e3b',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },
  addPlantBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  searchBarBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
  },
  filterScroll: {
    marginBottom: 10,
  },
  catFilterChip: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
  },
  catFilterChipActive: {
    backgroundColor: '#064e3b',
    borderColor: '#064e3b',
  },
  catFilterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  catFilterTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  sortRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  sortPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  statusBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#86efac',
  },
  statusBadgeActive: {
    backgroundColor: '#059669',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065f46',
  },
  statusBadgeAlert: {
    backgroundColor: '#ffedd5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#fdba74',
  },
  statusBadgeAlertActive: {
    backgroundColor: '#ea580c',
  },
  statusBadgeAlertText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9a3412',
  },
  metricGrid: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    justifyContent: 'space-between',
  },
  metricCard: {
    flex: 1,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#f1f5f9',
  },
  metricSub: {
    fontSize: 9,
    fontWeight: '700',
    color: '#64748b',
    letterSpacing: 0.3,
  },
  metricVal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginVertical: 2,
  },
  metricFoot: {
    fontSize: 9,
    color: '#94a3b8',
    fontWeight: '500',
  },
  plantCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 1,
  },
  plantCardLowStock: {
    borderColor: '#fca5a5',
    backgroundColor: '#fffbfa',
  },
  plantCardInactive: {
    opacity: 0.85,
    backgroundColor: '#f8fafc',
  },
  plantTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  activeStatusPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activeStatusText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065f46',
  },
  inactiveStatusPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  inactiveStatusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748b',
  },
  lowStockPill: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 6,
  },
  lowStockText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#b45309',
  },
  plantMainRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  plantImgWrapper: {
    width: 76,
    height: 76,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#e2e8f0',
  },
  plantImg: {
    width: '100%',
    height: '100%',
  },
  badgeTagPill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingVertical: 2,
    alignItems: 'center',
  },
  badgeTagText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
  },
  plantTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  plantVariety: {
    fontSize: 12,
    fontWeight: '600',
    color: '#065f46',
    marginTop: 2,
  },
  plantSpec: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 4,
  },
  plantPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  plantPriceUnit: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748b',
  },
  minOrderText: {
    fontSize: 10,
    color: '#94a3b8',
  },
  stockIndicatorBox: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  stockTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  stockLabel: {
    fontSize: 11,
    color: '#475569',
  },
  stockAmount: {
    fontSize: 12,
    fontWeight: '700',
    color: '#047857',
  },
  stockProgressBg: {
    height: 4,
    backgroundColor: '#e2e8f0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  stockProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
  lowStockWarningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 8,
  },
  lowStockWarningText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#dc2626',
    flex: 1,
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  actionBtnLightGreen: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d1fae5',
    paddingVertical: 8,
    borderRadius: 6,
  },
  actionBtnLightGreenText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065f46',
  },
  actionBtnGray: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
  },
  actionBtnGrayText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  restockBatchBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#047857',
    paddingVertical: 8,
    borderRadius: 6,
  },
  restockBatchBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  updateAlertBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    paddingVertical: 8,
    borderRadius: 6,
  },
  updateAlertBtnText: {
    color: '#334155',
    fontSize: 11,
    fontWeight: '600',
  },
  actionBtnReactivate: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingVertical: 8,
    borderRadius: 6,
  },
  actionBtnReactivateText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },
  bottomHelperCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderStyle: 'dashed',
    padding: 16,
    alignItems: 'center',
    marginTop: 14,
  },
  bottomIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ecfdf5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  bottomHelperTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  bottomHelperSub: {
    fontSize: 11,
    color: '#64748b',
    textAlign: 'center',
    marginVertical: 4,
  },
  addCategoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f7ef',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 8,
  },
  addCategoryBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#047857',
  },
  bigAddPlantBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#064e3b',
    paddingVertical: 12,
    borderRadius: 8,
    width: '100%',
    marginTop: 14,
  },
  bigAddPlantBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  stockModalBox: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
  },
  stockModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 10,
    marginBottom: 12,
  },
  stockModalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  stockModalSub: {
    fontSize: 12,
    color: '#065f46',
    fontWeight: '600',
    marginTop: 2,
  },
  currentStockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  currentStockLabel: {
    fontSize: 12,
    color: '#475569',
  },
  currentStockNum: {
    fontSize: 14,
    fontWeight: '800',
    color: '#059669',
  },
  adjustChoiceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  quickChipRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  amtChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  amtChipSelected: {
    backgroundColor: '#d1fae5',
    borderColor: '#059669',
  },
  amtChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  amtChipTextSelected: {
    color: '#065f46',
  },
  adjustInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 16,
  },
  inputPrefix: {
    fontSize: 12,
    color: '#64748b',
    marginRight: 8,
  },
  adjustInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  stockModalActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  reduceStockBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    paddingVertical: 10,
    borderRadius: 8,
  },
  reduceStockBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#dc2626',
  },
  addStockBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 10,
    borderRadius: 8,
  },
  addStockBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
});

