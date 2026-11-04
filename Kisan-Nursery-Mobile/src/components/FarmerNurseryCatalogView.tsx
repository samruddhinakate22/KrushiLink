import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';
import { nurseryCart, NurseryCartItem } from '@/services/nurseryCartService';
import { apiService, CropItem } from '@/services/apiService';

interface FarmerNurseryCatalogViewProps {
  onBack: () => void;
  onNavigate: (screen: string, params?: any) => void;
}

export const FarmerNurseryCatalogView: React.FC<FarmerNurseryCatalogViewProps> = ({
  onBack,
  onNavigate,
}) => {
  const { language, setLanguage } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'veg' | 'fruit'>('all');
  const [cartItems, setCartItems] = useState<NurseryCartItem[]>([]);
  const [summary, setSummary] = useState(nurseryCart.getSummary());

  useEffect(() => {
    const unsub = nurseryCart.subscribe((items) => {
      setCartItems(items);
      setSummary(nurseryCart.getSummary());
    });
    return unsub;
  }, []);

  const handleAddToCart = (crop: {
    crop_id: number;
    name: string;
    name_mr: string;
    variety: string;
    category: string;
    price_per_seedling: number;
    trays: number;
    image_url: string;
    age_info: string;
  }) => {
    nurseryCart.addItem({
      ...crop,
      nursery_id: 'sahyadri-hitech-nursery',
      nursery_name: 'सह्याद्री हाय-टेक ॲग्रो रोपवाटिका',
      tray_cavity: 104,
      seedlings_per_tray: 104,
    });
    Alert.alert(
      'बुकिंगमध्ये जोडले!',
      `${crop.name_mr} (${crop.trays} ट्रे) बुकिंग कार्टमध्ये यशस्वीरीत्या समाविष्ट केले आहे.`
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Header App Bar */}
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>

        <View style={styles.headerTitleBox}>
          <View style={styles.headerIconCircle}>
            <Ionicons name="leaf" size={14} color="#ffffff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>सह्याद्री रोपवाटिका</Text>
            <Text style={styles.headerSub}>Sahyadri Hi-Tech Agro Nursery</Text>
          </View>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            style={styles.langPill}
            onPress={() => setLanguage(language === 'mr' ? 'en' : 'mr')}
            activeOpacity={0.7}
          >
            <Text style={styles.langPillText}>A/अ मराठी</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cartIconBtn}
            onPress={() => onNavigate('farmer_nursery_cart')}
            activeOpacity={0.7}
          >
            <Ionicons name="cart" size={20} color="#15803d" />
            {summary.itemCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{summary.itemCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Verified Sub-Header Strip */}
      <View style={styles.verifiedStrip}>
        <Ionicons name="shield-checkmark" size={13} color="#15803d" style={{ marginRight: 4 }} />
        <Text style={styles.verifiedStripText}>
          महा-कृषी प्रमाणित • MH-NSK-2021-0842 • दिंडोरी रोड, नाशिक
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Search Input Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="रोपे, वाण किंवा पीक शोधा (टोमॅटो, आंबा)..."
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity activeOpacity={0.7}>
            <Ionicons name="mic" size={18} color="#16a34a" />
          </TouchableOpacity>
        </View>

        {/* Mode Information Capsule */}
        <View style={styles.modeCapsule}>
          <Text style={styles.modeCapsuleText}>
            Farmer / शेतकरी मोड  |  रोपवाटिका थेट दर (Factory Rates)  |  १००% उगवण हमी
          </Text>
        </View>

        {/* Category Tabs */}
        <View style={styles.catTabsRow}>
          <TouchableOpacity
            style={[styles.catTab, activeTab === 'all' && styles.catTabActive]}
            onPress={() => setActiveTab('all')}
          >
            <Text style={[styles.catTabText, activeTab === 'all' && styles.catTabTextActive]}>
              सर्व रोपे (४२)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.catTab, activeTab === 'veg' && styles.catTabActive]}
            onPress={() => setActiveTab('veg')}
          >
            <Text style={[styles.catTabText, activeTab === 'veg' && styles.catTabTextActive]}>
              भाजीपाला रोपे (१८)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.catTab, activeTab === 'fruit' && styles.catTabActive]}
            onPress={() => setActiveTab('fruit')}
          >
            <Text style={[styles.catTabText, activeTab === 'fruit' && styles.catTabTextActive]}>
              फळझाडे व कलमे (१२)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Filter & Sort Controls */}
        <View style={styles.filterSortRow}>
          <TouchableOpacity style={styles.filterBtn} activeOpacity={0.7}>
            <Ionicons name="options-outline" size={14} color="#334155" style={{ marginRight: 4 }} />
            <Text style={styles.filterBtnText}>फिल्टर्स २</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.sortBtn} activeOpacity={0.7}>
            <Text style={styles.sortBtnText}>क्रम: लोकप्रिय (Popular)</Text>
            <Ionicons name="chevron-down" size={14} color="#334155" style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        </View>

        {/* Region Availability Banner */}
        <View style={styles.regionStatusBanner}>
          <View style={styles.greenDot} />
          <Text style={styles.regionStatusText}>
            एकूण २४ वाण उपलब्ध (Nashik Region) • थेट बुकिंग सुरू
          </Text>
        </View>

        {/* Plant Card 1: Tomato Abhinav F1 */}
        <View style={styles.catalogCard}>
          <View style={styles.catalogCardRow}>
            <View style={styles.catalogImageWrap}>
              <Image
                source={{ uri: 'https://images.unsplash.com/photo-1592417817098-8f3d69102353' }}
                style={styles.catalogImage}
              />
              <View style={styles.badgeTopLeft}>
                <Text style={styles.badgeTopLeftText}>F1 हायब्रिड</Text>
              </View>
            </View>

            <View style={styles.catalogContent}>
              <View style={styles.catalogHeaderLine}>
                <View style={styles.statusPillGreen}>
                  <Text style={styles.statusPillGreenText}>तयार साठा (Ready)</Text>
                </View>
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={12} color="#f59e0b" />
                  <Text style={styles.ratingBadgeText}> ४.९ (४००+)</Text>
                </View>
              </View>

              <Text style={styles.plantTitle}>टोमॅटो - अभिनव F1</Text>
              <Text style={styles.plantSubtitle}>Abhinav Tomato Seedlings</Text>

              <View style={styles.priceLine}>
                <Text style={styles.mainRate}>₹०.९० <Text style={styles.unitText}>/ रोप</Text></Text>
                <Text style={styles.strikeRate}> ₹१.२०</Text>
                <Text style={styles.trayRate}> • ₹९३.६० प्रति ट्रे (१०४ कॅव्हिटी)</Text>
              </View>

              <View style={styles.specsBox}>
                <Text style={styles.specsLine}>
                  १०४ कॅव्हिटी प्रो-ट्रे • २२ दिवसा जुनी रोपे • पांढऱ्या मुळांचे सशक्त जाळे
                </Text>
                <Text style={styles.specsLine}>
                  Seminis / Bayer Seeds • मध्यम-घट्ट डाळी • १५,००० रोपे उपलब्ध
                </Text>
              </View>

              <Text style={styles.fulfillmentNote}>
                🚚 उपलब्ध: गेट पिकअप किंवा २ दिवसांत शेतापोहोच डिलिव्हरी
              </Text>

              <View style={styles.cardActionsRow}>
                <TouchableOpacity
                  style={styles.addCartBtn}
                  onPress={() =>
                    handleAddToCart({
                      crop_id: 101,
                      name: 'Tomato - Abhinav F1',
                      name_mr: 'टोमॅटो - अभिनव F1',
                      variety: 'Abhinav F1',
                      category: 'Vegetable',
                      price_per_seedling: 0.90,
                      trays: 10,
                      image_url: 'https://images.unsplash.com/photo-1592417817098-8f3d69102353',
                      age_info: '२२ दिवस जुनी रोपे (लागवडीस सज्ज)',
                    })
                  }
                  activeOpacity={0.85}
                >
                  <Ionicons name="cart-outline" size={14} color="#ffffff" style={{ marginRight: 4 }} />
                  <Text style={styles.addCartBtnText}>बुकिंग करा (Add)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.viewDetailsBtn}
                  onPress={() => onNavigate('farmer_plant_details', { cropId: 101 })}
                  activeOpacity={0.7}
                >
                  <Text style={styles.viewDetailsBtnText}>तपशील</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Plant Card 2: Chilli Syngenta Teja-4 */}
        <View style={styles.catalogCard}>
          <View style={styles.catalogCardRow}>
            <View style={styles.catalogImageWrap}>
              <Image
                source={{ uri: 'https://images.unsplash.com/photo-1588644525273-f37b60d78512' }}
                style={styles.catalogImage}
              />
              <View style={styles.badgeTopLeftAmber}>
                <Text style={styles.badgeTopLeftText}>विक्रमी वाण</Text>
              </View>
            </View>

            <View style={styles.catalogContent}>
              <View style={styles.catalogHeaderLine}>
                <View style={styles.statusPillAmber}>
                  <Text style={styles.statusPillAmberText}>मर्यादित स्लॉट (High Demand)</Text>
                </View>
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={12} color="#f59e0b" />
                  <Text style={styles.ratingBadgeText}> ४.८</Text>
                </View>
              </View>

              <Text style={styles.plantTitle}>मिरची - सिंजेंटा तेजा-४</Text>
              <Text style={styles.plantSubtitle}>Syngenta Teja-4 Chili Seedlings</Text>

              <View style={styles.priceLine}>
                <Text style={styles.mainRate}>₹१.१० <Text style={styles.unitText}>/ रोप</Text></Text>
                <Text style={styles.trayRate}> • ₹११४.४० प्रति ट्रे (१०४ कॅव्हिटी)</Text>
              </View>

              <View style={styles.specsBox}>
                <Text style={styles.specsLine}>
                  १०४ कॅव्हिटी प्रो-ट्रे • चुरडा-मुरडा व बोकड्या प्रतिकारक क्षमता
                </Text>
                <Text style={styles.specsLine}>
                  आगामी स्लॉट: १८ जून बुकिंग • २०,००० रोपे उपलब्ध
                </Text>
              </View>

              <View style={styles.cardActionsRow}>
                <TouchableOpacity
                  style={styles.slotBookBtn}
                  onPress={() =>
                    handleAddToCart({
                      crop_id: 102,
                      name: 'Chilli - Syngenta Teja-4',
                      name_mr: 'मिरची - सिंजेंटा तेजा-४',
                      variety: 'Teja-4',
                      category: 'Vegetable',
                      price_per_seedling: 1.10,
                      trays: 5,
                      image_url: 'https://images.unsplash.com/photo-1588644525273-f37b60d78512',
                      age_info: '२४ दिवस • चुरडा-मुरडा प्रतिकारक',
                    })
                  }
                  activeOpacity={0.85}
                >
                  <Ionicons name="car-outline" size={14} color="#ffffff" style={{ marginRight: 4 }} />
                  <Text style={styles.slotBookBtnText}>स्लॉट बुक करा (Book Slot)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.viewDetailsBtn}
                  onPress={() => onNavigate('farmer_plant_details', { cropId: 102 })}
                  activeOpacity={0.7}
                >
                  <Text style={styles.viewDetailsBtnText}>तपशील</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Plant Card 3: Kesar Mango Grafts */}
        <View style={styles.catalogCard}>
          <View style={styles.catalogCardRow}>
            <View style={styles.catalogImageWrap}>
              <Image
                source={{ uri: 'https://images.unsplash.com/photo-1546470427-0d4db154ceb7' }}
                style={styles.catalogImage}
              />
              <View style={styles.badgeTopLeftBlue}>
                <Text style={styles.badgeTopLeftText}>कलमी रोप</Text>
              </View>
            </View>

            <View style={styles.catalogContent}>
              <View style={styles.catalogHeaderLine}>
                <View style={styles.statusPillGreen}>
                  <Text style={styles.statusPillGreenText}>२ वर्ष वयाची कलमे</Text>
                </View>
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={12} color="#f59e0b" />
                  <Text style={styles.ratingBadgeText}> ५.० (९५)</Text>
                </View>
              </View>

              <Text style={styles.plantTitle}>केशर आंबा कलमे</Text>
              <Text style={styles.plantSubtitle}>Kesar Mango Grafts (Certified)</Text>

              <View style={styles.priceLine}>
                <Text style={styles.mainRate}>₹१२० <Text style={styles.unitText}>/ कलम (Per Graft)</Text></Text>
              </View>

              <View style={styles.specsBox}>
                <Text style={styles.specsLine}>
                  सिंदूरयुक्त चवदार बदाम + दोन थरांवर लागवड योग्य
                </Text>
                <Text style={styles.specsLine}>
                  राहुरी कृषी विद्यापीठ मानांकन • खात्रीशीर कलमी जोड • ८५० कलमे उपलब्ध
                </Text>
              </View>

              <View style={styles.cardActionsRow}>
                <TouchableOpacity
                  style={styles.addCartBtn}
                  onPress={() =>
                    handleAddToCart({
                      crop_id: 103,
                      name: 'Kesar Mango Grafts (Certified)',
                      name_mr: 'केशर आंबा कलमे',
                      variety: 'Certified Kesar',
                      category: 'Fruit',
                      price_per_seedling: 120,
                      trays: 1,
                      image_url: 'https://images.unsplash.com/photo-1546470427-0d4db154ceb7',
                      age_info: '२ वर्ष वयाची कलमे',
                    })
                  }
                  activeOpacity={0.85}
                >
                  <Ionicons name="cart-outline" size={14} color="#ffffff" style={{ marginRight: 4 }} />
                  <Text style={styles.addCartBtnText}>बुकिंग करा (Add)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.viewDetailsBtn}
                  onPress={() => onNavigate('farmer_plant_details', { cropId: 103 })}
                  activeOpacity={0.7}
                >
                  <Text style={styles.viewDetailsBtnText}>तपशील</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Plant Card 4: Marigold Seedlings */}
        <View style={styles.catalogCard}>
          <View style={styles.catalogCardRow}>
            <View style={styles.catalogImageWrap}>
              <Image
                source={{ uri: 'https://images.unsplash.com/photo-1508615039623-a25605d2b022' }}
                style={styles.catalogImage}
              />
              <View style={styles.badgeTopLeftAmber}>
                <Text style={styles.badgeTopLeftText}>फुलशेती</Text>
              </View>
            </View>

            <View style={styles.catalogContent}>
              <View style={styles.catalogHeaderLine}>
                <View style={styles.statusPillGreen}>
                  <Text style={styles.statusPillGreenText}>तयार साठा (Ready Stock)</Text>
                </View>
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={12} color="#f59e0b" />
                  <Text style={styles.ratingBadgeText}> ४.७</Text>
                </View>
              </View>

              <Text style={styles.plantTitle}>झेंडू - अष्टगंधा / कलकत्ता</Text>
              <Text style={styles.plantSubtitle}>Marigold Seedlings (Festival Batch)</Text>

              <View style={styles.priceLine}>
                <Text style={styles.mainRate}>₹०.७५ <Text style={styles.unitText}>/ रोप</Text></Text>
                <Text style={styles.trayRate}> • ₹७८.०० प्रति ट्रे (१०४ रोपे)</Text>
              </View>

              <View style={styles.specsBox}>
                <Text style={styles.specsLine}>
                  दसऱ्या व नवरात्र बाजारासाठी योग्य • मोठा आकर्षक गेंदा
                </Text>
                <Text style={styles.specsLine}>
                  २५,००० रोपे उपलब्ध • जलद वाहतूक व्यवस्था
                </Text>
              </View>

              <View style={styles.cardActionsRow}>
                <TouchableOpacity
                  style={styles.addCartBtn}
                  onPress={() =>
                    handleAddToCart({
                      crop_id: 104,
                      name: 'Marigold Seedlings (Festival Batch)',
                      name_mr: 'झेंडू - अष्टगंधा / कलकत्ता',
                      variety: 'Ashtagandha',
                      category: 'Floriculture',
                      price_per_seedling: 0.75,
                      trays: 5,
                      image_url: 'https://images.unsplash.com/photo-1508615039623-a25605d2b022',
                      age_info: 'तयार साठा',
                    })
                  }
                  activeOpacity={0.85}
                >
                  <Ionicons name="cart-outline" size={14} color="#ffffff" style={{ marginRight: 4 }} />
                  <Text style={styles.addCartBtnText}>बुकिंग करा (Add)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.viewDetailsBtn}
                  onPress={() => onNavigate('farmer_plant_details', { cropId: 104 })}
                  activeOpacity={0.7}
                >
                  <Text style={styles.viewDetailsBtnText}>तपशील</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Out of Stock Card */}
        <View style={styles.outOfStockCard}>
          <View style={styles.outOfStockHeader}>
            <Ionicons name="alert-circle-outline" size={16} color="#64748b" style={{ marginRight: 6 }} />
            <Text style={styles.outOfStockTitle}>सध्या अनुपलब्ध वाण (Out of Stock)</Text>
          </View>

          <View style={styles.outOfStockBody}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83' }}
              style={styles.outOfStockImg}
            />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.nextBatchTag}>पुढील बॅच तयार तारीख: २८ जून</Text>
              <Text style={styles.outOfStockName}>शिमला मिरची - इंद्रा F1</Text>
              <Text style={styles.outOfStockSub}>Indra Capsicum Plug Seedlings</Text>
              <Text style={styles.outOfStockRate}>₹१.२५ / रोप (अंदाजित दर)</Text>
              <TouchableOpacity
                style={styles.notifyBtn}
                onPress={() => Alert.alert('सूचना नोंदवली', 'शिमला मिरची इंद्रा F1 चा साठा उपलब्ध होताच आपल्याला SMS द्वारे कळवले जाईल.')}
                activeOpacity={0.7}
              >
                <Ionicons name="notifications-outline" size={13} color="#334155" style={{ marginRight: 4 }} />
                <Text style={styles.notifyBtnText}>साठा आल्यावर कळवा</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Policy Box */}
        <View style={styles.policyNoticeBox}>
          <Ionicons name="information-circle" size={16} color="#15803d" style={{ marginRight: 6, marginTop: 1 }} />
          <Text style={styles.policyNoticeText}>
            नोंदणी व टोकन नियम: चालू दर आणि उपलब्ध साठा सह्याद्री रोपवाटिका व्यवस्थापनाकडून प्रमाणित आहे. प्रत्यक्ष बुकिंग नोंदणी करताना केवळ २०% टोकन रक्कम भरावी लागते. उर्वरित रक्कम रोपे शेतात पोहोचल्यावर किंवा गेटवर द्यावी.
          </Text>
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.stickyBottomBar}>
        <View style={styles.bottomSummaryCol}>
          <Text style={styles.bottomSummaryText}>
            {summary.itemCount} वाण निवडले • एकूण ₹{summary.subtotal.toLocaleString()}
          </Text>
          <Text style={styles.bottomTokenText}>
            टोकन ॲडव्हान्स २०% : ₹{summary.tokenAdvance.toLocaleString()}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.proceedBookingBtn}
          onPress={() => onNavigate('farmer_nursery_cart')}
          activeOpacity={0.85}
        >
          <Text style={styles.proceedBookingBtnText}>बुकिंग पुढे ➔</Text>
        </TouchableOpacity>
      </View>

      {/* Farmer Bottom Nav */}
      <FarmerBottomNav
        activeTab="categories"
        onNavigate={(screen) => {
          if (screen === 'cart' && summary.itemCount > 0) {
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
  backBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  headerTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 12,
  },
  headerIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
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
  langPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  langPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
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
  verifiedStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#bbf7d0',
  },
  verifiedStripText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 90,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#0f172a',
  },
  modeCapsule: {
    backgroundColor: '#dcfce7',
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  modeCapsuleText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  catTabsRow: {
    flexDirection: 'row',
    marginBottom: 10,
    gap: 6,
  },
  catTab: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
  },
  catTabActive: {
    backgroundColor: '#15803d',
  },
  catTabText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  catTabTextActive: {
    color: '#ffffff',
  },
  filterSortRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  filterBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  sortBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  regionStatusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#16a34a',
    marginRight: 6,
  },
  regionStatusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  catalogCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  catalogCardRow: {
    flexDirection: 'row',
  },
  catalogImageWrap: {
    position: 'relative',
    marginRight: 10,
  },
  catalogImage: {
    width: 80,
    height: 85,
    borderRadius: 8,
  },
  badgeTopLeft: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: '#16a34a',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeTopLeftAmber: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: '#d97706',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeTopLeftBlue: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: '#0284c7',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeTopLeftText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#ffffff',
  },
  catalogContent: {
    flex: 1,
  },
  catalogHeaderLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusPillGreen: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusPillGreenText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  statusPillAmber: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusPillAmberText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#b45309',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400e',
  },
  plantTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  plantSubtitle: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 4,
  },
  priceLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  mainRate: {
    fontSize: 14,
    fontWeight: '900',
    color: '#15803d',
  },
  unitText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748b',
  },
  strikeRate: {
    fontSize: 11,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  trayRate: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '600',
  },
  specsBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 6,
    padding: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  specsLine: {
    fontSize: 10,
    color: '#334155',
    lineHeight: 14,
  },
  fulfillmentNote: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '600',
    marginBottom: 8,
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addCartBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#15803d',
    borderRadius: 6,
    paddingVertical: 7,
  },
  addCartBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  slotBookBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16a34a',
    borderRadius: 6,
    paddingVertical: 7,
  },
  slotBookBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  viewDetailsBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  viewDetailsBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  outOfStockCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  outOfStockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  outOfStockTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475569',
  },
  outOfStockBody: {
    flexDirection: 'row',
  },
  outOfStockImg: {
    width: 65,
    height: 65,
    borderRadius: 8,
    opacity: 0.6,
  },
  nextBatchTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#d97706',
  },
  outOfStockName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
  },
  outOfStockSub: {
    fontSize: 10,
    color: '#94a3b8',
  },
  outOfStockRate: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '700',
    marginTop: 2,
    marginBottom: 4,
  },
  notifyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  notifyBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  policyNoticeBox: {
    flexDirection: 'row',
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  policyNoticeText: {
    fontSize: 10,
    color: '#166534',
    lineHeight: 14,
    flex: 1,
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
  bottomSummaryCol: {
    flex: 1,
  },
  bottomSummaryText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  bottomTokenText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  proceedBookingBtn: {
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  proceedBookingBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
});

