import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';
import { nurseryCart } from '@/services/nurseryCartService';

interface FarmerPlantDetailsViewProps {
  cropId?: number;
  onBack: () => void;
  onNavigate: (screen: string, params?: any) => void;
}

export const FarmerPlantDetailsView: React.FC<FarmerPlantDetailsViewProps> = ({
  cropId = 101,
  onBack,
  onNavigate,
}) => {
  const { language } = useAuth();
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [unitMode, setUnitMode] = useState<'tray' | 'seedling'>('tray');
  const [trays, setTrays] = useState(10);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const unsub = nurseryCart.subscribe((items) => {
      setCartCount(items.length);
    });
    return unsub;
  }, []);

  const pricePerSeedling = 0.90;
  const seedlingsPerTray = 104;
  const pricePerTray = Number((pricePerSeedling * seedlingsPerTray).toFixed(2)); // 93.60
  const totalSeedlings = trays * seedlingsPerTray; // 1040
  const totalLinePrice = Number((trays * pricePerTray).toFixed(2)); // 936.00
  const tokenAdvance = Number((totalLinePrice * 0.2).toFixed(2)); // 187.20

  const photos = [
    'https://images.unsplash.com/photo-1592417817098-8f3d69102353',
    'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae',
    'https://images.unsplash.com/photo-1588644525273-f37b60d78512',
    'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d',
  ];

  const handleAdd = () => {
    nurseryCart.addItem({
      crop_id: 101,
      nursery_id: 'sahyadri-hitech-nursery',
      nursery_name: 'सह्याद्री हाय-टेक ॲग्रो रोपवाटिका',
      name: 'Tomato - Abhinav F1',
      name_mr: 'टोमॅटो - अभिनव F1',
      sub_name: 'Abhinav Hybrid Tomato (Seminis / Bayer Seeds) • प्रो-ट्रे',
      variety: 'Abhinav F1',
      category: 'Vegetable',
      tray_cavity: 104,
      seedlings_per_tray: 104,
      trays: trays,
      price_per_seedling: pricePerSeedling,
      price_per_tray: pricePerTray,
      image_url: photos[0],
      age_info: '२२ दिवस जुनी रोपे (लागवडीस सज्ज)',
    });
    onNavigate('farmer_nursery_cart');
  };

  return (
    <View style={styles.container}>
      {/* Top Header App Bar */}
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.iconBtn} onPress={onBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>

        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>रोपाचा तपशील</Text>
          <Text style={styles.headerSub}>Plant Details</Text>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="share-social-outline" size={20} color="#334155" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => setIsBookmarked(!isBookmarked)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isBookmarked ? 'heart' : 'heart-outline'}
              size={20}
              color={isBookmarked ? '#dc2626' : '#334155'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cartIconBtn}
            onPress={() => onNavigate('farmer_nursery_cart')}
            activeOpacity={0.7}
          >
            <Ionicons name="cart" size={20} color="#15803d" />
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Main Photo Card with Badges */}
        <View style={styles.photoWrap}>
          <Image source={{ uri: photos[selectedPhotoIndex] }} style={styles.mainPhoto} />

          <View style={styles.photoTopRow}>
            <View style={styles.tagReady}>
              <Text style={styles.tagReadyText}>तयार साठा / Ready Stock</Text>
            </View>
            <View style={styles.tagGovt}>
              <Ionicons name="shield-checkmark" size={11} color="#ffffff" style={{ marginRight: 3 }} />
              <Text style={styles.tagGovtText}>महा-कृषी प्रमाणित वाण</Text>
            </View>
          </View>

          <View style={styles.photoBottomRow}>
            <View style={styles.tagRoot}>
              <Text style={styles.tagRootText}>पांढऱ्या मुळांचे सशक्त जाळे (Root Plugs)</Text>
            </View>
            <View style={styles.tagCavity}>
              <Text style={styles.tagCavityText}>104 Cavity Tray</Text>
            </View>
            <View style={styles.photoCounter}>
              <Text style={styles.photoCounterText}>{selectedPhotoIndex + 1}/4 फोटो</Text>
            </View>
          </View>
        </View>

        {/* Thumbnail Selector */}
        <View style={styles.thumbRow}>
          {photos.map((uri, idx) => (
            <TouchableOpacity
              key={idx}
              style={[styles.thumbBox, selectedPhotoIndex === idx && styles.thumbBoxActive]}
              onPress={() => setSelectedPhotoIndex(idx)}
              activeOpacity={0.8}
            >
              <Image source={{ uri }} style={styles.thumbImage} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Plant Category & Title */}
        <View style={styles.infoCard}>
          <View style={styles.pillRow}>
            <View style={styles.catBadge}>
              <Text style={styles.catBadgeText}>भाजीपाला प्रो-ट्रे रोपे (Plug Seedlings)</Text>
            </View>
            <View style={styles.subsidyBadge}>
              <Text style={styles.subsidyBadgeText}>अनुदान पात्र: ५०%</Text>
            </View>
          </View>

          <Text style={styles.plantTitle}>टोमॅटो - अभिनव F1</Text>
          <Text style={styles.plantEnglishSub}>Abhinav Hybrid Tomato Seedlings</Text>
          <Text style={styles.companySub}>कंपनी: Seminis / Bayer Seeds • ५००+ शेतकरी पसंती</Text>

          <TouchableOpacity style={styles.ratingRow} activeOpacity={0.7}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="star" size={14} color="#f59e0b" />
              <Text style={styles.ratingScore}> ४.९</Text>
              <Text style={styles.ratingCount}> (४५२ शेतकरी अभिप्राय - Verified Reviews)</Text>
            </View>
            <Ionicons name="chevron-forward" size={14} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Base Price Card */}
        <View style={styles.priceCard}>
          <Text style={styles.priceCardHeading}>दर पत्रक / BASE PRICE</Text>
          <View style={styles.mainPriceRow}>
            <Text style={styles.bigPrice}>₹०.९० <Text style={styles.bigPriceUnit}>/ प्रति रोप (Per Seedling)</Text></Text>
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>२५% सवलत</Text>
            </View>
          </View>
          <View style={styles.trayPriceRow}>
            <Ionicons name="cube-outline" size={14} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.trayPriceText}>
              ₹९३.६० प्रति प्रो-ट्रे (१०४ कॅव्हिटीज - 104 Seedlings per tray) [प्रमाणित ट्रे]
            </Text>
          </View>

          <View style={styles.tokenNoticeCard}>
            <Ionicons name="shield-checkmark" size={15} color="#15803d" style={{ marginRight: 6, marginTop: 1 }} />
            <Text style={styles.tokenNoticeCardText}>
              फक्त २०% टोकन रक्कम भरा: बुकिंगसाठी ₹१८.७२ प्रति ट्रे द्या. उर्वरित ८०% रक्कम प्रत्यक्ष रोपांच्या डिलिव्हरी/पिकअपच्या वेळी भरा.
            </Text>
          </View>
        </View>

        {/* Inventory & Schedule */}
        <View style={styles.scheduleCard}>
          <View style={styles.scheduleHeadingRow}>
            <Text style={styles.scheduleHeading}>उपलब्ध साठा व लागवड वेळापत्रक</Text>
            <View style={styles.inStockBadge}>
              <Text style={styles.inStockBadgeText}>● साठा उपलब्ध ✓</Text>
            </View>
          </View>

          <View style={styles.stockTwoCol}>
            <View style={styles.stockColItem}>
              <Text style={styles.stockLabel}>एकूण उपलब्ध साठा</Text>
              <Text style={styles.stockValue}>३५,००० रोपे</Text>
              <Text style={styles.stockSub}>(सुमारे ३३६ ट्रे उपलब्ध)</Text>
            </View>
            <View style={styles.stockColItem}>
              <Text style={styles.stockLabel}>किमान ऑर्डर मर्यादा</Text>
              <Text style={styles.stockValue}>५ ट्रे</Text>
              <Text style={styles.stockSub}>(५२० रोपे किमान नोंदणी)</Text>
            </View>
          </View>

          <View style={styles.readyBadgeRow}>
            <Ionicons name="leaf" size={13} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.readyBadgeText}>
              लागवडीस सज्ज (Ready for Bed): २१ ते २५ दिवसांचे जुने रोपे • परिपक्व शेडनेटमध्ये तयार केलेले (Hardened in shade-net)
            </Text>
          </View>

          <View style={styles.nextBatchRow}>
            <Ionicons name="calendar-outline" size={13} color="#b45309" style={{ marginRight: 6 }} />
            <Text style={styles.nextBatchText}>
              पुढील आगामी बॅच उपलब्ध: १५ जून बुकिंग (२०,००० रोपे)
            </Text>
          </View>
        </View>

        {/* Order Quantity Selector */}
        <View style={styles.quantityCard}>
          <Text style={styles.quantityHeading}>ऑर्डर प्रमाण निवडा (Select Quantity)</Text>

          <View style={styles.unitToggleRow}>
            <TouchableOpacity
              style={[styles.unitTab, unitMode === 'tray' && styles.unitTabActive]}
              onPress={() => setUnitMode('tray')}
            >
              <Text style={[styles.unitTabText, unitMode === 'tray' && styles.unitTabTextActive]}>
                प्रो-ट्रे (Trays - 104)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.unitTab, unitMode === 'seedling' && styles.unitTabActive]}
              onPress={() => setUnitMode('seedling')}
            >
              <Text style={[styles.unitTabText, unitMode === 'seedling' && styles.unitTabTextActive]}>
                एकूण रोपे (Total Seedlings)
              </Text>
            </TouchableOpacity>
          </View>

          {/* Stepper */}
          <View style={styles.stepperContainer}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setTrays(Math.max(5, trays - 1))}
              activeOpacity={0.7}
            >
              <Ionicons name="remove" size={20} color="#0f172a" />
            </TouchableOpacity>

            <View style={styles.stepDisplay}>
              <Text style={styles.stepValue}>{trays} ट्रे (Trays)</Text>
              <Text style={styles.stepSubValue}>= {totalSeedlings.toLocaleString()} रोपे (Seedlings)</Text>
            </View>

            <TouchableOpacity
              style={styles.stepBtnGreen}
              onPress={() => setTrays(trays + 1)}
              activeOpacity={0.7}
            >
              <Ionicons name="add" size={20} color="#ffffff" />
            </TouchableOpacity>
          </View>

          {/* Quick Increment Pills */}
          <View style={styles.quickPillsRow}>
            <TouchableOpacity style={styles.quickPill} onPress={() => setTrays(trays + 2)}>
              <Text style={styles.quickPillText}>+२ ट्रे (२०८ रोपे)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickPill} onPress={() => setTrays(trays + 5)}>
              <Text style={styles.quickPillText}>+५ ट्रे (५२० रोपे)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickPill} onPress={() => setTrays(trays + 10)}>
              <Text style={styles.quickPillText}>+१० ट्रे</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickPill} onPress={() => setTrays(38)}>
              <Text style={styles.quickPillText}>+२० ट्रे (एक एकर)</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.calculatorNote}>
            <Ionicons name="checkmark-circle" size={14} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.calculatorNoteText}>
              समजुती: {trays} ट्रे ({totalSeedlings.toLocaleString()} रोपे) ही संख्या {(trays * 2000).toLocaleString()} स्क्वेअर फूट क्षेत्रासाठी पुरेशी आहे.
            </Text>
          </View>

          <Text style={styles.bulkNotice}>
            टीप: जर आपली लागवड मोठ्या क्षेत्रावर असेल (१०,०००+), आपण थेट रोपवाटिका चालकाशी संपर्क साधून विशेष सवलत व वाहतूक व्यवस्था ठरवू शकता.
          </Text>
        </View>

        {/* Growing Guidance & Agronomics */}
        <View style={styles.agronomyCard}>
          <Text style={styles.agronomyHeading}>पीक माहिती व लागवड मार्गदर्शक</Text>
          <Text style={styles.agronomySub}>Growing Guidance & Agronomic Specifications</Text>

          <View style={styles.agroItem}>
            <Ionicons name="sunny-outline" size={16} color="#d97706" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.agroItemTitle}>हंगाम व हवामान (Season & Climate)</Text>
              <Text style={styles.agroItemText}>
                खरीप, रब्बी व उन्हाळी तिन्ही ऋतूंमध्ये अनुकूल • तापमानास सहनशील (१०°C - ३८°C)
              </Text>
            </View>
          </View>

          <View style={styles.agroItem}>
            <Ionicons name="timer-outline" size={16} color="#15803d" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.agroItemTitle}>उत्पादक व तोडणी (Harvesting Window)</Text>
              <Text style={styles.agroItemText}>
                लागवडीनंतर ६० ते ६५ दिवसांत पहिली तोडणी सुरू • फळांचे सरासरी वजन ९०-१०० ग्रॅम • विषाणू (ToLCV) प्रतिकारक वाण
              </Text>
            </View>
          </View>

          <View style={styles.agroItem}>
            <Ionicons name="resize-outline" size={16} color="#0284c7" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.agroItemTitle}>लागवड अंतर (Spacing Recommendation)</Text>
              <Text style={styles.agroItemText}>
                ओळीतील अंतर ४ फूट आणि रोपांमधील अंतर १.५ फूट (४ x १.५ फूट) सिंचन ड्रीपवर योग्य.
              </Text>
            </View>
          </View>

          <View style={styles.agroItem}>
            <Ionicons name="shield-checkmark-outline" size={16} color="#15803d" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.agroItemTitle}>मुळांची तपासणी (Root Health QA)</Text>
              <Text style={styles.agroItemText}>
                निर्जंतुक कोकोपीट मीडियामध्ये तयार, पांढऱ्या मुळांचे सशक्त जाळे, निमॅटोड व बुरशीमुक्त वाढ.
              </Text>
            </View>
          </View>
        </View>

        {/* Nursery Identity Box */}
        <View style={styles.nurseryBox}>
          <Text style={styles.nurseryBoxTitle}>सह्याद्री हाय-टेक ॲग्रो रोपवाटिका</Text>
          <Text style={styles.nurseryBoxLicense}>शासकीय परवाना: MH-NSK-2021-0842</Text>
          <Text style={styles.nurseryBoxAddress}>
            दिंडोरी रोड, म्हसरूळ लिंक, नाशिक (४.२ किमी अंतर)
          </Text>

          <View style={styles.nurseryBtnRow}>
            <TouchableOpacity
              style={styles.nurseryCallBtn}
              onPress={() => Linking.openURL('tel:9822144800')}
              activeOpacity={0.8}
            >
              <Ionicons name="call" size={14} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.nurseryCallText}>कॉल करा (Call)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.nurseryChatBtn}
              onPress={() => Linking.openURL('whatsapp://send?phone=919822144800')}
              activeOpacity={0.8}
            >
              <Ionicons name="logo-whatsapp" size={14} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.nurseryChatText}>व्हॉट्सॲप चौकशी</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Delivery / Pickup Options */}
        <View style={styles.deliveryCard}>
          <Text style={styles.deliveryHeading}>डिलिव्हरी व पिकअप पर्याय</Text>

          <TouchableOpacity
            style={[styles.optionRow, fulfillment === 'pickup' && styles.optionRowActive]}
            onPress={() => setFulfillment('pickup')}
            activeOpacity={0.8}
          >
            <Ionicons
              name={fulfillment === 'pickup' ? 'radio-button-on' : 'radio-button-off'}
              size={18}
              color={fulfillment === 'pickup' ? '#15803d' : '#94a3b8'}
              style={{ marginRight: 10 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.optionMainText}>रोपवाटिका थेट पिकअप (Self Gate Pickup)</Text>
              <Text style={styles.optionSubText}>
                १० जून पासून पिकअप उपलब्ध. स्वतः वाहनाने येऊन मुळांची तपासणी करून घेऊन जा.
              </Text>
            </View>
            <View style={styles.freePill}>
              <Text style={styles.freePillText}>मोफत</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.optionRow, fulfillment === 'delivery' && styles.optionRowActive]}
            onPress={() => setFulfillment('delivery')}
            activeOpacity={0.8}
          >
            <Ionicons
              name={fulfillment === 'delivery' ? 'radio-button-on' : 'radio-button-off'}
              size={18}
              color={fulfillment === 'delivery' ? '#15803d' : '#94a3b8'}
              style={{ marginRight: 10 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.optionMainText}>शेत बांधावर टेम्पो डिलिव्हरी (Farm Delivery)</Text>
              <Text style={styles.optionSubText}>
                नाशिक, दिंडोरी, निफाड व कळवण तालुक्यांत थेट शेतात सुरक्षित पोहोच वाहन व्यवस्था.
              </Text>
            </View>
            <View style={styles.ratePill}>
              <Text style={styles.ratePillText}>किमान ५,००० रोपे | ₹५००</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.trayDepositNote}>
            <Ionicons name="refresh-circle" size={16} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.trayDepositNoteText}>
              ट्रे अनामत रक्कम: ₹२० प्रति ट्रे डिपॉझिट (रोपांची पुनर्लागवड झाल्यावर ट्रे रिकामे परत केल्यावर ही अनामत रक्कम थेट बँक खात्यावर किंवा रोख परत मिळते).
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.stickyBottomBar}>
        <View style={styles.bottomPriceCol}>
          <Text style={styles.bottomPriceText}>
            ₹{totalLinePrice.toLocaleString()} ({trays} ट्रे / {totalSeedlings.toLocaleString()} रोपे)
          </Text>
          <Text style={styles.bottomAdvanceText}>
            टोकन ॲडव्हान्स फक्त (२०%): ₹{tokenAdvance.toLocaleString()}
          </Text>
        </View>

        <TouchableOpacity style={styles.addToBookingBtn} onPress={handleAdd} activeOpacity={0.85}>
          <Text style={styles.addToBookingBtnText}>बुकिंगमध्ये जोडा ➔</Text>
        </TouchableOpacity>
      </View>

      {/* Farmer Bottom Nav */}
      <FarmerBottomNav
        activeTab="categories"
        onNavigate={(screen) => {
          if (screen === 'cart') {
            onNavigate('farmer_nursery_cart');
          } else {
            onNavigate(screen);
          }
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6fbf7',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  iconBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  headerTitleBox: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerSub: {
    fontSize: 10,
    color: '#64748b',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cartIconBtn: {
    position: 'relative',
    padding: 6,
    backgroundColor: '#dcfce7',
    borderRadius: 8,
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#dc2626',
    borderRadius: 9,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  scrollContent: {
    paddingBottom: 90,
  },
  photoWrap: {
    width: '100%',
    height: 210,
    position: 'relative',
  },
  mainPhoto: {
    width: '100%',
    height: '100%',
  },
  photoTopRow: {
    position: 'absolute',
    top: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tagReady: {
    backgroundColor: '#16a34a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagReadyText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
  },
  tagGovt: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(21, 128, 61, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagGovtText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
  },
  photoBottomRow: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tagRoot: {
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagRootText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '600',
  },
  tagCavity: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagCavityText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  photoCounter: {
    marginLeft: 'auto',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  photoCounterText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
  },
  thumbRow: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#ffffff',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  thumbBox: {
    width: 60,
    height: 48,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  thumbBoxActive: {
    borderColor: '#15803d',
    borderWidth: 2,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  infoCard: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  catBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  catBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  subsidyBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  subsidyBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#b45309',
  },
  plantTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  plantEnglishSub: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 1,
  },
  companySub: {
    fontSize: 11,
    color: '#334155',
    marginTop: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  ratingScore: {
    fontSize: 13,
    fontWeight: '800',
    color: '#b45309',
  },
  ratingCount: {
    fontSize: 11,
    color: '#64748b',
  },
  priceCard: {
    backgroundColor: '#ffffff',
    margin: 14,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  priceCardHeading: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
    marginBottom: 4,
  },
  mainPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  bigPrice: {
    fontSize: 20,
    fontWeight: '900',
    color: '#15803d',
  },
  bigPriceUnit: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  discountBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  discountBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#b91c1c',
  },
  trayPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  trayPriceText: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '600',
    flex: 1,
  },
  tokenNoticeCard: {
    flexDirection: 'row',
    backgroundColor: '#f0fdf4',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  tokenNoticeCardText: {
    fontSize: 11,
    color: '#166534',
    lineHeight: 15,
    flex: 1,
  },
  scheduleCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 14,
    marginBottom: 14,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  scheduleHeadingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  scheduleHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  inStockBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  inStockBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  stockTwoCol: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  stockColItem: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  stockLabel: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  stockValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 2,
  },
  stockSub: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '600',
  },
  readyBadgeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 6,
    marginBottom: 6,
  },
  readyBadgeText: {
    fontSize: 11,
    color: '#166534',
    flex: 1,
    lineHeight: 15,
  },
  nextBatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    padding: 8,
    borderRadius: 6,
  },
  nextBatchText: {
    fontSize: 11,
    color: '#92400e',
    fontWeight: '600',
  },
  quantityCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 14,
    marginBottom: 14,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  quantityHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 10,
  },
  unitToggleRow: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    padding: 2,
    marginBottom: 12,
  },
  unitTab: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: 6,
  },
  unitTabActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  unitTabText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  unitTabTextActive: {
    color: '#0f172a',
    fontWeight: '800',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  stepBtnGreen: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDisplay: {
    alignItems: 'center',
  },
  stepValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  stepSubValue: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '700',
  },
  quickPillsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  quickPill: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  quickPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  calculatorNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  calculatorNoteText: {
    fontSize: 11,
    color: '#15803d',
    flex: 1,
  },
  bulkNotice: {
    fontSize: 10,
    color: '#64748b',
    lineHeight: 14,
  },
  agronomyCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 14,
    marginBottom: 14,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  agronomyHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  agronomySub: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 10,
  },
  agroItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  agroItemTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  agroItemText: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 15,
  },
  nurseryBox: {
    backgroundColor: '#ffffff',
    marginHorizontal: 14,
    marginBottom: 14,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  nurseryBoxTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  nurseryBoxLicense: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '700',
    marginTop: 2,
  },
  nurseryBoxAddress: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 10,
  },
  nurseryBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  nurseryCallBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdf4',
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  nurseryCallText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  nurseryChatBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdf4',
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  nurseryChatText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  deliveryCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 14,
    marginBottom: 14,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  deliveryHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  optionRowActive: {
    borderColor: '#86efac',
    backgroundColor: '#f0fdf4',
  },
  optionMainText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  optionSubText: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
    lineHeight: 14,
  },
  freePill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  freePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  ratePill: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  ratePillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#b45309',
  },
  trayDepositNote: {
    flexDirection: 'row',
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 6,
    alignItems: 'flex-start',
  },
  trayDepositNoteText: {
    fontSize: 10,
    color: '#166534',
    flex: 1,
    lineHeight: 14,
  },
  stickyBottomBar: {
    position: 'absolute',
    bottom: 56,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#cbd5e1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  bottomPriceCol: {
    flex: 1,
  },
  bottomPriceText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  bottomAdvanceText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  addToBookingBtn: {
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  addToBookingBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
});

