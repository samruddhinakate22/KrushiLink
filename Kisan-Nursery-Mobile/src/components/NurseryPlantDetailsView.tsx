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
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { NurseryBottomNav } from './NurseryBottomNav';

interface NurseryPlantDetailsViewProps {
  plantItem?: any;
  onNavigate: (screen: string, params?: any) => void;
}

export const NurseryPlantDetailsView: React.FC<NurseryPlantDetailsViewProps> = ({
  plantItem,
  onNavigate,
}) => {
  const { language } = useAuth();
  const { isDark } = useTheme();

  // State from passed plantItem or defaults matching the design
  const [isActive, setIsActive] = useState(plantItem ? plantItem.isActive : true);
  const [plantPrice, setPlantPrice] = useState(
    plantItem?.pricePerUnit ? String(plantItem.pricePerUnit) : '1.80'
  );
  const [inlinePriceInput, setInlinePriceInput] = useState(plantPrice);
  const [isEditingPrice, setIsEditingPrice] = useState(false);

  const [availableStock, setAvailableStock] = useState(
    plantItem?.availableStock ? plantItem.availableStock : 14500
  );

  const [pauseReason, setPauseReason] = useState(
    'Sold Out Locally at Nursery (स्थानिक विक्री पूर्ण)'
  );
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  const galleryPhotos = [
    'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=600&q=80',
  ];

  const handleSavePrice = () => {
    const val = parseFloat(inlinePriceInput);
    if (isNaN(val) || val <= 0) {
      Alert.alert('अवैध किंमत', 'कृपया योग्य किंमत प्रविष्ट करा.');
      return;
    }
    setPlantPrice(inlinePriceInput);
    setIsEditingPrice(false);
    Alert.alert('दर अद्ययावत', `नवीन दर ₹${inlinePriceInput}/रोप थेट लागू झाला आहे.`);
  };

  const handleAdjustStock = (amt: number) => {
    setAvailableStock((prev: number) => Math.max(0, prev + amt));
    Alert.alert('साठा अद्ययावत', `साठा +${amt} ने वाढवला गेला. नवीन साठा: ${(availableStock + amt).toLocaleString()} रोपे.`);
  };

  const handleApplyPause = () => {
    setIsActive(false);
    Alert.alert(
      'विक्री तात्पुरती थांबवली',
      `कारण: ${pauseReason}\nहे रोप शेतकरी सर्च रिझल्ट्समधून तात्पुरते लपवले गेले आहे.`
    );
  };

  const handleDeleteListing = () => {
    Alert.alert(
      'नोंद हटवा',
      'तुम्हाला खात्री आहे का की ही रोप नोंद कॅटलॉगमधून कायमची हटवायची आहे?',
      [
        { text: 'रद्द करा', style: 'cancel' },
        {
          text: 'होय, हटवा',
          style: 'destructive',
          onPress: () => {
            Alert.alert('हटवले', 'रोप नोंद कॅटलॉगमधून हटवली गेली आहे.');
            onNavigate('nursery_plants');
          },
        },
      ]
    );
  };

  const handleSaveChanges = () => {
    Alert.alert('बदल जतन झाले', 'सर्व बदल रिअल-टाइममध्ये सुरक्षित सेव्ह झाले आहेत.');
    onNavigate('nursery_plants');
  };

  return (
    <View style={[styles.root, isDark && { backgroundColor: '#091510' }]}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => onNavigate('nursery_plants')}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>

          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="leaf" size={16} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.headerTitle}>Plant Details & Edit</Text>
            </View>
            <Text style={styles.headerSubtitle}>रोपांचे तपशील व संपादन</Text>
          </View>
        </View>

        {/* Active Toggle Switch */}
        <View style={styles.headerRight}>
          <View style={[styles.activePill, !isActive && styles.inactivePill]}>
            <Text style={[styles.activePillText, !isActive && { color: '#64748b' }]}>
              {isActive ? 'विक्री सुरू (ACTIVE)' : 'स्थगित (PAUSED)'}
            </Text>
          </View>
          <Switch
            value={isActive}
            onValueChange={setIsActive}
            trackColor={{ false: '#cbd5e1', true: '#10b981' }}
            thumbColor={isActive ? '#047857' : '#94a3b8'}
            style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
          />
        </View>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Sync Status Banner */}
        <View style={styles.syncBanner}>
          <Ionicons name="flash-outline" size={14} color="#059669" style={{ marginRight: 6 }} />
          <Text style={styles.syncText}>
            ⚡ Last synced with nursery catalog 10 mins ago • Listing ID: #KL-PD-0042
          </Text>
        </View>

        {/* Hero Image & Gallery Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroImgBox}>
            <Image
              source={{ uri: galleryPhotos[selectedPhotoIndex] }}
              style={styles.heroImg}
              resizeMode="cover"
            />
            {/* Top Badges */}
            <View style={styles.heroTopBadges}>
              <View style={styles.govtBatchBadge}>
                <Ionicons name="shield-checkmark" size={12} color="#ffffff" style={{ marginRight: 4 }} />
                <Text style={styles.govtBatchText}>Govt. Certified Batch #TM-2024-08</Text>
              </View>
              <View style={styles.transplantBadge}>
                <Text style={styles.transplantText}>🌿 Ready for Field Transplant</Text>
              </View>
            </View>

            {/* Change Photos Floating Button */}
            <TouchableOpacity
              style={styles.changePhotosBtn}
              activeOpacity={0.8}
              onPress={() => Alert.alert('Photos', 'कॅमेरा किंवा गॅलरीमधून नवीन फोटो जोडा.')}
            >
              <Ionicons name="camera" size={14} color="#0f172a" style={{ marginRight: 4 }} />
              <Text style={styles.changePhotosText}>Change / Add Photos</Text>
            </TouchableOpacity>

            {/* Pagination Dots */}
            <View style={styles.dotsRow}>
              {galleryPhotos.map((_, i) => (
                <View
                  key={i}
                  style={[styles.dot, selectedPhotoIndex === i && styles.dotActive]}
                />
              ))}
            </View>
          </View>

          {/* Photo Thumbnails Selector */}
          <View style={styles.thumbStrip}>
            {galleryPhotos.map((img, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.thumbItem, selectedPhotoIndex === idx && styles.thumbItemActive]}
                onPress={() => setSelectedPhotoIndex(idx)}
              >
                <Image source={{ uri: img }} style={styles.thumbImg} />
                <Text style={styles.thumbTag}>
                  {idx === 0 ? 'Primary' : idx === 1 ? 'Root Vigor' : 'Batch View'}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.addThumbBox}
              activeOpacity={0.7}
              onPress={() => Alert.alert('Add Photo', 'नवीन फोटो निवडा.')}
            >
              <Ionicons name="add" size={20} color="#059669" />
              <Text style={styles.addThumbText}>+ Upload</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Title, Variety & Description Card */}
        <View style={styles.detailsCard}>
          <View style={styles.skuRow}>
            <View style={styles.catBadge}>
              <Text style={styles.catBadgeText}>भाजीपाला रोपे • VEGETABLE SEEDLINGS</Text>
            </View>
            <Text style={styles.skuText}>SKU: NSK-TM-2024-104</Text>
          </View>

          <Text style={styles.mainPlantTitle}>
            Tomato Seedlings (हायब्रिड टॉमेटो रोपे) - Abhinav F1
          </Text>
          <Text style={styles.subVarietyText}>
            Variety: Syngenta Abhinav (Semi-determinate, Virus tolerant)
          </Text>

          <View style={styles.verifiedBadgeRow}>
            <Ionicons name="shield-checkmark" size={15} color="#059669" style={{ marginRight: 4 }} />
            <Text style={styles.verifiedBadgeText}>Verified Nursery Batch</Text>
          </View>

          {/* Description & Agronomy Advisory */}
          <View style={styles.advisoryBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
              <Ionicons name="document-text-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.advisoryTitle}>Description & Agronomy Advisory (शेती सल्ला)</Text>
            </View>
            <Text style={styles.advisoryContent}>
              Hardened 21-25 day old seedlings raised in sterile cocopeat under climate-controlled
              shade-net. Treated with Trichoderma and Pseudomonas bio-fungicide for high field
              survival rate and rapid root establishment.
            </Text>
          </View>

          {/* Action Row of 3 Buttons */}
          <View style={styles.editActionsGrid}>
            <TouchableOpacity style={styles.miniActionBtn} activeOpacity={0.7}>
              <Ionicons name="pencil-outline" size={14} color="#065f46" style={{ marginRight: 4 }} />
              <Text style={styles.miniActionText}>Edit All Details</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.miniActionBtn}
              activeOpacity={0.7}
              onPress={() => setIsEditingPrice(true)}
            >
              <Ionicons name="cash-outline" size={14} color="#065f46" style={{ marginRight: 4 }} />
              <Text style={styles.miniActionText}>Update Price</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.miniActionBtn} activeOpacity={0.7}>
              <Ionicons name="clipboard-outline" size={14} color="#065f46" style={{ marginRight: 4 }} />
              <Text style={styles.miniActionText}>Update Advisory</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Pricing Configuration Card */}
        <View style={styles.detailsCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardSectionTitle}>PRICING CONFIGURATION (किंमत संरचना)</Text>
            <View style={styles.tierPill}>
              <Text style={styles.tierPillText}>Wholesale Mandi Tier</Text>
            </View>
          </View>

          <View style={styles.priceDisplayRow}>
            <Text style={styles.bigPriceText}>₹{plantPrice}</Text>
            <Text style={styles.bigPriceUnit}> / per seedling (ट्रे: ₹{(parseFloat(plantPrice) * 104).toFixed(2)} / 104)</Text>
          </View>
          <Text style={styles.trayEquivText}>
            ₹{(parseFloat(plantPrice) * 104).toFixed(2)} per 104-cavity pro-tray
          </Text>

          {/* Quick Inline Price Edit */}
          <View style={styles.inlineEditBox}>
            <Text style={styles.inlineEditLabel}>Quick Inline Price Edit (त्वरित दर बदला):</Text>
            <View style={styles.inlineEditRow}>
              <View style={styles.inlineInputWrapper}>
                <Text style={styles.currencyPrefix}>₹</Text>
                <TextInput
                  style={styles.inlinePriceInput}
                  keyboardType="numeric"
                  value={inlinePriceInput}
                  onChangeText={setInlinePriceInput}
                />
              </View>

              <TouchableOpacity
                style={styles.inlineSaveBtn}
                activeOpacity={0.8}
                onPress={handleSavePrice}
              >
                <Text style={styles.inlineSaveBtnText}>Save</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.inlineCancelBtn}
                activeOpacity={0.8}
                onPress={() => setInlinePriceInput(plantPrice)}
              >
                <Text style={styles.inlineCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.minOrderFooter}>
            Minimum Order Quantity: 1,040 Seedlings (10 trays) [किमान १० ट्रे]
          </Text>
        </View>

        {/* Inventory & Availability Card */}
        <View style={styles.detailsCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardSectionTitle}>INVENTORY & AVAILABILITY (शिल्लक साठा)</Text>
            <View style={styles.inStockPill}>
              <Text style={styles.inStockPillText}>• IN STOCK (उपलब्ध)</Text>
            </View>
          </View>

          <View style={styles.stockNumRow}>
            <Text style={styles.bigStockNum}>{availableStock.toLocaleString()}</Text>
            <Text style={styles.stockSubLabel}> seedlings ready (१३,००० फ्री / १,५०० बुक)</Text>
          </View>
          <Text style={styles.thresholdText}>Low threshold: 1,000 seedlings • 93% capacity ready</Text>

          {/* Adjust Ready Stock Chips */}
          <Text style={styles.adjustStockTitle}>Adjust Ready Stock (साठा वाढवा / कमी करा):</Text>
          <View style={styles.stockChipRow}>
            {[100, 500, 1000].map((amt) => (
              <TouchableOpacity
                key={amt}
                style={styles.adjustChip}
                onPress={() => handleAdjustStock(amt)}
              >
                <Text style={styles.adjustChipText}>+ {amt.toLocaleString()}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.adjustChip, styles.adjustChipCustom]}
              onPress={() => handleAdjustStock(2500)}
            >
              <Text style={styles.adjustChipCustomText}>Custom</Text>
            </TouchableOpacity>
          </View>

          {/* Next Batch Ready Banner */}
          <View style={styles.nextBatchCard}>
            <Ionicons name="calendar-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.nextBatchText}>
              Next Batch: 28 June 2026 • 8,000 saplings in hardening phase (सध्या ग्रीनहाऊस)
            </Text>
          </View>
        </View>

        {/* Seasonality & Agronomy Profile Card */}
        <View style={styles.detailsCard}>
          <Text style={styles.cardSectionTitle}>SEASONALITY & AGRONOMY PROFILE (हंगाम व शेती गुणधर्म)</Text>

          <Text style={styles.profileLabel}>SEASONAL WINDOWS</Text>
          <View style={styles.windowTagsRow}>
            <View style={styles.windowTagGreen}>
              <Text style={styles.windowTagGreenText}>Kharif (खरीप)</Text>
            </View>
            <View style={styles.windowTagGreen}>
              <Text style={styles.windowTagGreenText}>Rabi (रब्बी)</Text>
            </View>
            <View style={styles.windowTagGray}>
              <Text style={styles.windowTagGrayText}>Early Summer</Text>
            </View>
          </View>

          <Text style={[styles.profileLabel, { marginTop: 10 }]}>DISEASE & FIELD RESILIENCE</Text>
          <View style={styles.windowTagsRow}>
            <View style={styles.resilienceTag}>
              <Text style={styles.resilienceTagText}>Bacterial Wilt Resistant</Text>
            </View>
            <View style={styles.resilienceTag}>
              <Text style={styles.resilienceTagText}>TyLCV Tolerant</Text>
            </View>
            <View style={styles.resilienceTag}>
              <Text style={styles.resilienceTagText}>Shade-Net Hardened</Text>
            </View>
          </View>

          <Text style={[styles.profileLabel, { marginTop: 10 }]}>RECOMMENDED SOILS</Text>
          <Text style={styles.profileDesc}>
            Black cotton soil (काळी-कसदार जमीन), medium-heavy loamy with good drainage (सुपीक निचरा होणारी जमीन), pH (6.0-7.2).
          </Text>
        </View>

        {/* Interactive Preview: How Farmers See This */}
        <View style={styles.detailsCard}>
          <View style={styles.cardHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="phone-portrait-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.cardSectionTitle}>Preview: How Farmers See This (शेतकरी कसे पाहतील)</Text>
            </View>
            <View style={styles.clientMockupBadge}>
              <Text style={styles.clientMockupText}>Live Client Mockup</Text>
            </View>
          </View>

          {/* Embedded Mockup Card */}
          <View style={styles.mockupPhoneFrame}>
            <View style={styles.mockupHeaderPill}>
              <Ionicons name="ribbon" size={12} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.mockupHeaderPillText}>प्रमाणित गुणवत्ता (Assured Quality)</Text>
            </View>

            <Image
              source={{ uri: galleryPhotos[0] }}
              style={styles.mockupImg}
              resizeMode="cover"
            />

            <View style={styles.mockupBody}>
              <View style={styles.mockupNurseryRow}>
                <Text style={styles.mockupNurseryName}>Sahyadri Hi-Tech Agro Nursery • Nashik</Text>
                <View style={styles.mockupVerifiedTag}>
                  <Text style={styles.mockupVerifiedTagText}>✓ Verified</Text>
                </View>
              </View>

              <Text style={styles.mockupTitle}>Tomato Seedlings (हायब्रिड टॉमेटो रोपे) - Abhinav</Text>
              <Text style={styles.mockupSpec}>१०४ ट्रे प्रति संच • २२ दिवस वय वाढलेले रोप</Text>

              <View style={styles.mockupPriceRow}>
                <Text style={styles.mockupPrice}>₹1.80 <Text style={{ fontSize: 11, color: '#64748b' }}>/ रोप (Seedling)</Text></Text>
                <Text style={styles.mockupMinOrder}>किमान १० ट्रे (1,040)</Text>
              </View>

              <View style={styles.mockupBtnsRow}>
                <TouchableOpacity style={styles.mockupReserveBtn} activeOpacity={0.8}>
                  <Text style={styles.mockupReserveText}>Book Upcoming Batch</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.mockupAddBtn} activeOpacity={0.8}>
                  <Text style={styles.mockupAddText}>Add / जोडा</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Administrative Controls */}
        <View style={styles.detailsCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <Ionicons name="settings-outline" size={18} color="#0f172a" style={{ marginRight: 6 }} />
            <Text style={styles.cardSectionTitle}>Administrative Controls (प्रशासकीय नियंत्रण)</Text>
          </View>

          {/* Pause Listing Box */}
          <View style={styles.pauseBox}>
            <Text style={styles.pauseTitle}>Pause Listing (विक्री तात्पुरती थांबवा)</Text>
            <Text style={styles.pauseSub}>
              Temporarily hide this seedling from search results while preserving past booking logs.
            </Text>

            <Text style={styles.pauseReasonLabel}>Pause Reason (कारण निवडा):</Text>
            <View style={styles.reasonSelector}>
              <Text style={styles.reasonText}>{pauseReason}</Text>
              <Ionicons name="chevron-down" size={16} color="#64748b" />
            </View>

            <TouchableOpacity
              style={styles.applyPauseBtn}
              activeOpacity={0.8}
              onPress={handleApplyPause}
            >
              <Text style={styles.applyPauseText}>Apply Pause (विक्री स्थगित करा)</Text>
            </TouchableOpacity>
          </View>

          {/* Delete Listing Box */}
          <View style={styles.deleteBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <Ionicons name="trash-outline" size={16} color="#dc2626" style={{ marginRight: 6 }} />
              <Text style={styles.deleteTitle}>Delete Listing (ही नोंद हटवा)</Text>
            </View>
            <Text style={styles.deleteSub}>
              Permanently remove this plant from KrushiLink marketplace and inventory synchronization.
            </Text>

            <TouchableOpacity
              style={styles.deleteBtn}
              activeOpacity={0.8}
              onPress={handleDeleteListing}
            >
              <Text style={styles.deleteBtnText}>Delete Listing (हटवा)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bottom Save Action Bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.previewStoreBtn}
            activeOpacity={0.8}
            onPress={() => Alert.alert('Preview', 'शेतकरी व्ह्यू लोड होत आहे.')}
          >
            <Text style={styles.previewStoreText}>Preview Farmer Store</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.saveChangesBtn}
            activeOpacity={0.85}
            onPress={handleSaveChanges}
          >
            <Ionicons name="checkmark-circle" size={18} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={styles.saveChangesText}>Save Changes (बदल जतन करा)</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    padding: 6,
    marginRight: 6,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#64748b',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  activePill: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  inactivePill: {
    backgroundColor: '#f1f5f9',
  },
  activePillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 24,
  },
  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f7ef',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
  },
  syncText: {
    fontSize: 11,
    color: '#047857',
    fontWeight: '600',
  },
  heroCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  heroImgBox: {
    width: '100%',
    height: 180,
    position: 'relative',
    backgroundColor: '#e2e8f0',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  heroTopBadges: {
    position: 'absolute',
    top: 8,
    left: 8,
    gap: 4,
  },
  govtBatchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#064e3b',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  govtBatchText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
  },
  transplantBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  transplantText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065f46',
  },
  changePhotosBtn: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 2,
  },
  changePhotosText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 8,
    left: 12,
    flexDirection: 'row',
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dotActive: {
    backgroundColor: '#ffffff',
    width: 14,
  },
  thumbStrip: {
    flexDirection: 'row',
    padding: 10,
    gap: 8,
  },
  thumbItem: {
    width: 68,
    height: 68,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  thumbItemActive: {
    borderColor: '#059669',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  thumbTag: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    color: '#ffffff',
    fontSize: 8,
    textAlign: 'center',
    paddingVertical: 1,
  },
  addThumbBox: {
    width: 68,
    height: 68,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#a7f3d0',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdf4',
  },
  addThumbText: {
    fontSize: 9,
    color: '#059669',
    fontWeight: '700',
    marginTop: 2,
  },
  detailsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  skuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  catBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  catBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065f46',
  },
  skuText: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '600',
  },
  mainPlantTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 2,
  },
  subVarietyText: {
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
  },
  verifiedBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  verifiedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  advisoryBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#059669',
  },
  advisoryTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  advisoryContent: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 16,
  },
  editActionsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  miniActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingVertical: 7,
    borderRadius: 6,
  },
  miniActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065f46',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardSectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: 0.3,
  },
  tierPill: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tierPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
  },
  priceDisplayRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  bigPriceText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  bigPriceUnit: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  trayEquivText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
    marginTop: 2,
  },
  inlineEditBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },
  inlineEditLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  inlineEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inlineInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    paddingHorizontal: 8,
    height: 38,
  },
  currencyPrefix: {
    fontSize: 14,
    fontWeight: '700',
    color: '#059669',
    marginRight: 4,
  },
  inlinePriceInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  inlineSaveBtn: {
    backgroundColor: '#059669',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 6,
  },
  inlineSaveBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  inlineCancelBtn: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 6,
  },
  inlineCancelBtnText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },
  minOrderFooter: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 10,
  },
  inStockPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  inStockPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065f46',
  },
  stockNumRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  bigStockNum: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  stockSubLabel: {
    fontSize: 12,
    color: '#475569',
  },
  thresholdText: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  adjustStockTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginTop: 10,
    marginBottom: 6,
  },
  stockChipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  adjustChip: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 7,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  adjustChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  adjustChipCustom: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  adjustChipCustomText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  nextBatchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 6,
    marginTop: 10,
  },
  nextBatchText: {
    fontSize: 11,
    color: '#065f46',
    flex: 1,
  },
  profileLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
    letterSpacing: 0.3,
    marginBottom: 4,
  },
  windowTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  windowTagGreen: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  windowTagGreenText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065f46',
  },
  windowTagGray: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  windowTagGrayText: {
    fontSize: 11,
    color: '#64748b',
  },
  resilienceTag: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  resilienceTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065f46',
  },
  profileDesc: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 16,
  },
  clientMockupBadge: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  clientMockupText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#0284c7',
  },
  mockupPhoneFrame: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    overflow: 'hidden',
    marginTop: 6,
  },
  mockupHeaderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 4,
  },
  mockupHeaderPillText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  mockupImg: {
    width: '100%',
    height: 110,
  },
  mockupBody: {
    padding: 10,
  },
  mockupNurseryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mockupNurseryName: {
    fontSize: 10,
    color: '#64748b',
  },
  mockupVerifiedTag: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  mockupVerifiedTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#065f46',
  },
  mockupTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 3,
  },
  mockupSpec: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  mockupPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  mockupPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: '#059669',
  },
  mockupMinOrder: {
    fontSize: 10,
    color: '#64748b',
  },
  mockupBtnsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  mockupReserveBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
  },
  mockupReserveText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  mockupAddBtn: {
    flex: 1,
    backgroundColor: '#059669',
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
  },
  mockupAddText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
  },
  pauseBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  pauseTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  pauseSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 8,
  },
  pauseReasonLabel: {
    fontSize: 11,
    color: '#334155',
    marginBottom: 4,
  },
  reasonSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
  },
  reasonText: {
    fontSize: 11,
    color: '#0f172a',
  },
  applyPauseBtn: {
    backgroundColor: '#e2e8f0',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  applyPauseText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  deleteBox: {
    backgroundColor: '#fff5f5',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  deleteTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#dc2626',
  },
  deleteSub: {
    fontSize: 11,
    color: '#7f1d1d',
    marginBottom: 8,
  },
  deleteBtn: {
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  deleteBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#dc2626',
  },
  bottomBar: {
    flexDirection: 'row',
    gap: 10,
  },
  previewStoreBtn: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewStoreText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  saveChangesBtn: {
    flex: 1.5,
    flexDirection: 'row',
    backgroundColor: '#059669',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },
  saveChangesText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
});
