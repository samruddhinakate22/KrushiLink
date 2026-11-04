import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Image,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { apiService, CropItem, ReviewItem } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';
import { nurseryCart } from '@/services/nurseryCartService';

interface NurseryDetailsViewProps {
  nurseryId?: number | string;
  onBack: () => void;
  onSelectCrop?: (crop: CropItem) => void;
  onLeaveReview?: (nurseryId: number | string, nurseryName: string) => void;
  onNavigate?: (screen: string, params?: any) => void;
}

export const NurseryDetailsView: React.FC<NurseryDetailsViewProps> = ({
  nurseryId = 'sahyadri-hitech-nursery',
  onBack,
  onSelectCrop,
  onLeaveReview,
  onNavigate,
}) => {
  const { language, setLanguage } = useAuth();
  const [nursery, setNursery] = useState<any>(null);
  const [crops, setCrops] = useState<CropItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'tomato' | 'chilli'>('all');
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [cartCount, setCartCount] = useState<number>(0);

  useEffect(() => {
    const unsub = nurseryCart.subscribe((items) => {
      setCartCount(items.length);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const loadNurseryData = async () => {
      setIsLoading(true);
      try {
        const idToLoad = nurseryId || 'sahyadri-hitech-nursery';
        const data = await apiService.getNurseryDetails(idToLoad);
        if (data && data.nursery) {
          setNursery(data.nursery);
          setCrops(data.crops || []);
          setReviews(data.reviews || []);
        } else {
          // Fallback if not found
          setNursery(data);
          setCrops(data.crops || []);
        }
      } catch (err: any) {
        console.warn('Error loading nursery details', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadNurseryData();
  }, [nurseryId]);

  const handleNavigate = (screen: string, params?: any) => {
    if (onNavigate) {
      onNavigate(screen, params);
    }
  };

  const nurseryName = nursery?.name_mr || 'सह्याद्री हाय-टेक ॲग्रो रोपवाटिका';
  const nurserySub = nursery?.name || 'Sahyadri Hi-Tech Agro Nursery & Seedling Center';
  const phone = nursery?.phone || '+91 98221 44800';
  const licenseNo = nursery?.license_no || 'MH-NSK-2021-0842';

  // Embedded Leaflet route map showing live route from farmer farm to nursery gate
  const miniMapHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    body, html, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #e2e8f0; }
    .leaflet-control-attribution { display: none !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var farmerLat = 20.0650, farmerLon = 73.9850;
    var nurseryLat = 20.0874, nurseryLon = 74.0112;
    var map = L.map('map', { zoomControl: false, attributionControl: false }).setView([20.0762, 73.9981], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

    var farmMarker = L.circleMarker([farmerLat, farmerLon], { color: '#0284c7', fillColor: '#38bdf8', fillOpacity: 0.9, radius: 6 }).addTo(map);
    var nurseryMarker = L.marker([nurseryLat, nurseryLon]).addTo(map);

    var route = [
      [farmerLat, farmerLon],
      [20.0720, 73.9950],
      [20.0810, 74.0040],
      [nurseryLat, nurseryLon]
    ];
    L.polyline(route, { color: '#16a34a', weight: 4, dashArray: '6, 6' }).addTo(map);
  </script>
</body>
</html>
`;

  return (
    <View style={styles.container}>
      {/* Top Header App Bar */}
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.iconBtn} onPress={onBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>

        <View style={styles.headerTitleBox}>
          <View style={styles.krushiLogoWrap}>
            <Ionicons name="leaf" size={14} color="#ffffff" />
          </View>
          <Text style={styles.headerBrandTitle}>KrushiLink</Text>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            style={styles.langPill}
            onPress={() => setLanguage(language === 'mr' ? 'en' : 'mr')}
            activeOpacity={0.7}
          >
            <Text style={styles.langPillText}>मराठी | EN</Text>
          </TouchableOpacity>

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
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Polyhouse Hero Image Slider */}
        <View style={styles.heroWrap}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae' }}
            style={styles.heroImage}
          />
          <View style={styles.heroTopTag}>
            <Ionicons name="shield-checkmark" size={12} color="#ffffff" style={{ marginRight: 4 }} />
            <Text style={styles.heroTopTagText}>आधुनिक शेडनेट युनिट • Polyhouse Zone</Text>
          </View>

          <View style={styles.heroBottomRow}>
            <View style={styles.heroTechTag}>
              <Text style={styles.heroTechTagText}>अत्याधुनिक जर्मन तंत्रज्ञानावर आधारित</Text>
            </View>
            <View style={styles.heroPhotoCount}>
              <Ionicons name="camera-outline" size={11} color="#ffffff" style={{ marginRight: 3 }} />
              <Text style={styles.heroPhotoCountText}>१/४ फोटो</Text>
            </View>
          </View>
        </View>

        {/* Nursery Identity Card */}
        <View style={styles.identityCard}>
          <View style={styles.govtCertRow}>
            <Ionicons name="shield-checkmark" size={14} color="#15803d" style={{ marginRight: 4 }} />
            <Text style={styles.govtCertText}>महा-कृषी प्रमाणित • {licenseNo}</Text>
          </View>

          <Text style={styles.nurseryTitle}>{nurseryName}</Text>
          <Text style={styles.nurserySubTitle}>{nurserySub}</Text>

          <View style={styles.ratingAndReviewsRow}>
            <View style={styles.ratingStars}>
              <Ionicons name="star" size={14} color="#f59e0b" />
              <Text style={styles.ratingValue}> ४.८</Text>
            </View>
            <Text style={styles.ratingReviews}> (५६४ शेतकरी अभिप्राय)</Text>
            <View style={styles.dotSeparator} />
            <Text style={styles.satisfactionPill}>१००% शेतकरी समाधान</Text>
          </View>

          {/* 3 Facility Badges */}
          <View style={styles.facilityPills}>
            <View style={styles.facilityPill}>
              <Text style={styles.facilityPillText}>१. भाजीपाला प्रो-ट्रे रोपे (Vegetable Plug Trays)</Text>
            </View>
            <View style={styles.facilityPill}>
              <Text style={styles.facilityPillText}>२. फळबाग कलमे (Fruit Grafts)</Text>
            </View>
            <View style={styles.facilityPill}>
              <Text style={styles.facilityPillText}>३. उच्च दर्जाचे ग्रेडिंग व हार्डनिंग (Hardened Seedlings)</Text>
            </View>
          </View>

          <View style={styles.activeStatusRow}>
            <View style={styles.greenLiveDot} />
            <Text style={styles.activeStatusText}>
              सक्रिय (Open) • सकाळी ८ ते संध्याकाळी ६ पर्यंत थेट भेट उपलब्ध
            </Text>
          </View>
        </View>

        {/* Location & Mini Map Card */}
        <View style={styles.locationSectionCard}>
          <View style={styles.locationHeaderRow}>
            <Ionicons name="location" size={18} color="#16a34a" style={{ marginRight: 6 }} />
            <Text style={styles.locationSectionTitle}>रोपवाटिका पत्ता व अंतर</Text>
          </View>
          <Text style={styles.locationAddressText}>
            Gat No. 214, Saykheda - Pimpalgaon Road, Saykheda, Taluka Niphad, Nashik - 422209
          </Text>
          <View style={styles.distanceBadgeRow}>
            <Ionicons name="navigate" size={13} color="#15803d" style={{ marginRight: 4 }} />
            <Text style={styles.distanceBadgeText}>४.२ किमी (तुमच्या शेतापासून)</Text>
          </View>

          {/* Mini Interactive Map Card */}
          <View style={styles.miniMapWrap}>
            <WebView
              originWhitelist={['*']}
              source={{ html: miniMapHtml }}
              style={styles.miniMapWebView}
              scrollEnabled={false}
            />
            <View style={styles.mapOverlayPill}>
              <View>
                <Text style={styles.mapRouteTitle}>सह्याद्री हाय-टेक रोपवाटिका</Text>
                <Text style={styles.mapRouteEta}>१० मिनिटे अंतर • ४.२ km</Text>
              </View>
              <TouchableOpacity
                style={styles.directionsBtn}
                onPress={() => Linking.openURL('https://maps.google.com/?q=20.0874,74.0112')}
                activeOpacity={0.8}
              >
                <Ionicons name="navigate-outline" size={13} color="#0f172a" style={{ marginRight: 4 }} />
                <Text style={styles.directionsBtnText}>दिशा / Get Directions</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Contact Actions Grid */}
        <View style={styles.contactActions}>
          <TouchableOpacity
            style={styles.callNurseryBtn}
            onPress={() => Linking.openURL(`tel:${phone.replace(/\s+/g, '')}`)}
            activeOpacity={0.85}
          >
            <Ionicons name="call" size={16} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={styles.callNurseryBtnText}>कॉल करा (Call Nursery) {phone}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.whatsappBtn}
            onPress={() => {
              const text = encodeURIComponent('नमस्कार, मी किसान ॲपवरून सह्याद्री रोपवाटिकेतील रोपांची चौकशी करत आहे.');
              Linking.openURL(`whatsapp://send?phone=919822144800&text=${text}`);
            }}
            activeOpacity={0.85}
          >
            <Ionicons name="logo-whatsapp" size={16} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={styles.whatsappBtnText}>व्हॉट्सॲप मेसेज (WhatsApp Farmer Support)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.visitPolyhouseBtn}
            onPress={() => Alert.alert('थेट भेट', 'आपण रोपवाटिकेत सकाळी ८ ते संध्याकाळी ६ दरम्यान भेट देऊ शकता. थेट पिकअप व रोपांची पाहणी उपलब्ध.')}
            activeOpacity={0.8}
          >
            <Ionicons name="business-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.visitPolyhouseBtnText}>थेट भेट / Visit Polyhouse (सकाळी ८ ते संध्याकाळी ६)</Text>
          </TouchableOpacity>
        </View>

        {/* Search within nursery */}
        <View style={styles.innerSearchBox}>
          <Ionicons name="search" size={18} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.innerSearchInput}
            placeholder="या रोपवाटिकेतील रोपे आणि वाण शोधा (उदा. टो...)"
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity activeOpacity={0.7}>
            <Ionicons name="filter-outline" size={18} color="#15803d" />
          </TouchableOpacity>
        </View>

        {/* Category Filter Pills */}
        <View style={styles.catPillRow}>
          <TouchableOpacity
            style={[styles.catPill, selectedCategory === 'all' && styles.catPillActive]}
            onPress={() => setSelectedCategory('all')}
          >
            <Text style={[styles.catPillText, selectedCategory === 'all' && styles.catPillTextActive]}>
              सर्व (१८)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.catPill, selectedCategory === 'tomato' && styles.catPillActive]}
            onPress={() => setSelectedCategory('tomato')}
          >
            <Text style={[styles.catPillText, selectedCategory === 'tomato' && styles.catPillTextActive]}>
              टोमॅटो (Tomato) ४
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.catPill, selectedCategory === 'chilli' && styles.catPillActive]}
            onPress={() => setSelectedCategory('chilli')}
          >
            <Text style={[styles.catPillText, selectedCategory === 'chilli' && styles.catPillTextActive]}>
              मिरची (Chilli)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Section: Available Seedlings */}
        <View style={styles.seedlingsHeaderRow}>
          <View>
            <Text style={styles.seedlingsSectionTitle}>उपलब्ध रोपे व वाण (Available Seedlings)</Text>
            <Text style={styles.seedlingsSectionSub}>प्रमाणित प्रो-ट्रे व खात्रीशीर उगवण दर्जा</Text>
          </View>
          <TouchableOpacity onPress={() => handleNavigate('farmer_nursery_catalog')} activeOpacity={0.7}>
            <Text style={styles.browseAllLink}>सर्व १८ वाण पहा &gt;</Text>
          </TouchableOpacity>
        </View>

        {/* Plant Card 1: Tomato Abhinav */}
        <View style={styles.seedlingItemCard}>
          <View style={styles.seedlingImageWrap}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1592417817098-8f3d69102353' }}
              style={styles.seedlingImage}
            />
            <View style={styles.tagReady}>
              <Text style={styles.tagReadyText}>तयार साठा (Ready)</Text>
            </View>
          </View>

          <View style={styles.seedlingContent}>
            <View style={styles.seedlingHeaderRow}>
              <Text style={styles.seedlingName}>टोमॅटो - अभिनव F1 (Abhinav Tomato)</Text>
              <Text style={styles.seedlingPrice}>₹०.९० <Text style={styles.perUnit}>/ रोप</Text></Text>
            </View>
            <Text style={styles.seedlingSub}>Seminis Seeds • २१-२५ दिवस जुनी रोपे • पांढऱ्या मुळांचे सशक्त जाळे</Text>

            <View style={styles.seedlingStockRow}>
              <Text style={styles.stockText}>📦 साठा: १५,००० रोपे</Text>
              <Text style={styles.deliveryDateText}>🚚 डिलिव्हरी सज्ज: २४ जून</Text>
            </View>

            <TouchableOpacity
              style={styles.bookSlotBtn}
              onPress={() => handleNavigate('farmer_plant_details', { cropId: 101 })}
              activeOpacity={0.85}
            >
              <Ionicons name="calendar-outline" size={14} color="#ffffff" style={{ marginRight: 6 }} />
              <Text style={styles.bookSlotBtnText}>आताच बुक करा / Book Slot</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Plant Card 2: Chilli Teja-4 */}
        <View style={styles.seedlingItemCard}>
          <View style={styles.seedlingImageWrap}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1588644525273-f37b60d78512' }}
              style={styles.seedlingImage}
            />
            <View style={styles.tagHighDemand}>
              <Text style={styles.tagHighDemandText}>मर्यादित स्लॉट</Text>
            </View>
          </View>

          <View style={styles.seedlingContent}>
            <View style={styles.seedlingHeaderRow}>
              <Text style={styles.seedlingName}>मिरची - सिंजेंटा तेजा-४ (Teja-4 Chili)</Text>
              <Text style={styles.seedlingPrice}>₹१.१० <Text style={styles.perUnit}>/ रोप</Text></Text>
            </View>
            <Text style={styles.seedlingSub}>Syngenta Seeds • चुरडा-मुरडा व बोकड्या प्रतिकारक क्षमता</Text>

            <View style={styles.seedlingStockRow}>
              <Text style={styles.stockText}>📦 साठा: २०,००० रोपे</Text>
              <Text style={styles.deliveryDateText}>🚚 आगामी स्लॉट: १८ जून</Text>
            </View>

            <TouchableOpacity
              style={styles.bookSlotBtn}
              onPress={() => handleNavigate('farmer_plant_details', { cropId: 102 })}
              activeOpacity={0.85}
            >
              <Ionicons name="calendar-outline" size={14} color="#ffffff" style={{ marginRight: 6 }} />
              <Text style={styles.bookSlotBtnText}>आताच बुक करा / Book Slot</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Plant Card 3: Kesar Mango Grafts */}
        <View style={styles.seedlingItemCard}>
          <View style={styles.seedlingImageWrap}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1546470427-0d4db154ceb7' }}
              style={styles.seedlingImage}
            />
            <View style={styles.tagCertified}>
              <Text style={styles.tagCertifiedText}>२ वर्ष वयाची कलमे</Text>
            </View>
          </View>

          <View style={styles.seedlingContent}>
            <View style={styles.seedlingHeaderRow}>
              <Text style={styles.seedlingName}>केशर आंबा कलमे (Kesar Mango Grafts)</Text>
              <Text style={styles.seedlingPrice}>₹१२० <Text style={styles.perUnit}>/ कलम</Text></Text>
            </View>
            <Text style={styles.seedlingSub}>राहुरी कृषी विद्यापीठ मानांकन • खात्रीशीर कलमी जोड</Text>

            <View style={styles.seedlingStockRow}>
              <Text style={styles.stockText}>📦 साठा: ८५० कलमे</Text>
              <Text style={styles.deliveryDateText}>🏢 थेट भेट उपलब्ध</Text>
            </View>

            <TouchableOpacity
              style={styles.detailsBtn}
              onPress={() => handleNavigate('farmer_plant_details', { cropId: 103 })}
              activeOpacity={0.85}
            >
              <Text style={styles.detailsBtnText}>तपशील पहा / Details</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Fulfillment Options Card */}
        <View style={styles.fulfillmentCard}>
          <Text style={styles.fulfillmentCardTitle}>डिलिव्हरी व पिकअप सुविधा (Fulfillment Options)</Text>
          <Text style={styles.fulfillmentCardSub}>शेतकऱ्यांना सोयीनुसार पर्याय उपलब्ध</Text>

          <View style={styles.fulfillmentOptionBox}>
            <View style={styles.fulfillmentOptionHeader}>
              <Ionicons name="storefront-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.optionTitle}>रोपवाटिका थेट पिकअप (Gate Pickup)</Text>
              <View style={styles.freeBadge}>
                <Text style={styles.freeBadgeText}>मोफत</Text>
              </View>
            </View>
            <Text style={styles.optionDesc}>
              स्वतःच्या वाहनाने थेट रोपवाटिका गेटवरून सुरक्षित ट्रे घेऊन जा. मुळांची सशक्तता तपासून सुरक्षित नेऊ शकता.
            </Text>
          </View>

          <View style={styles.fulfillmentOptionBox}>
            <View style={styles.fulfillmentOptionHeader}>
              <Ionicons name="car-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.optionTitle}>शेत बांधावर टेम्पो डिलिव्हरी (Farm Delivery)</Text>
              <View style={styles.rateBadge}>
                <Text style={styles.rateBadgeText}>₹५००-८००</Text>
              </View>
            </View>
            <Text style={styles.optionDesc}>
              नाशिक, दिंडोरी व निफाड तालुक्यांतील गावांमध्ये सुरक्षित वातानुकूलित टेम्पोने थेट शेतावर डिलिव्हरी.
            </Text>
          </View>

          <View style={styles.tokenNoticeBox}>
            <Ionicons name="information-circle-outline" size={16} color="#d97706" style={{ marginRight: 6 }} />
            <Text style={styles.tokenNoticeText}>
              फक्त २०% टोकन ॲडव्हान्स नियम: रोपे बुकिंग करताना फक्त २०% रक्कम भरावी लागते. उर्वरित ८०% रक्कम रोपे शेतात मिळाल्यावर किंवा गेटवर द्यावी.
            </Text>
          </View>
        </View>

        {/* Farmer Reviews Section */}
        <View style={styles.reviewsSection}>
          <View style={styles.reviewHeaderRow}>
            <Text style={styles.reviewsTitle}>शेतकरी अभिप्राय व अनुभव (Farmer Reviews)</Text>
            <View style={styles.ratingBadgePill}>
              <Ionicons name="star" size={12} color="#f59e0b" />
              <Text style={styles.ratingBadgePillText}> ४.८ / ५ (५६४)</Text>
            </View>
          </View>

          <View style={styles.reviewQuoteCard}>
            <View style={styles.reviewerTop}>
              <View style={styles.reviewerAvatar}>
                <Text style={styles.reviewerAvatarText}>BT</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.reviewerName}>भाऊसाहेब थोरात (पिंपळगाव बसवंत)</Text>
                <Text style={styles.reviewMeta}>टोमॅटो लागवड • १२,००० रोपे खरेदी</Text>
              </View>
              <View style={{ flexDirection: 'row' }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Ionicons key={i} name="star" size={13} color="#f59e0b" />
                ))}
              </View>
            </View>
            <Text style={styles.reviewText}>
              "सह्याद्री रोपवाटिकेतून अभिनव जातीची रोपे घेतली होती. पांढऱ्या मुळांचे सशक्त जाळे होते आणि शेतात लावल्यावर एकही रोप वाया गेले नाही. वेळेवर गेट डिलिव्हरी मिळाली!"
            </Text>
          </View>

          <TouchableOpacity
            style={styles.allReviewsBtn}
            onPress={() => onLeaveReview && onLeaveReview('sahyadri-hitech-nursery', nurseryName)}
            activeOpacity={0.7}
          >
            <Text style={styles.allReviewsBtnText}>सर्व ५६२ शेतकरी अभिप्राय पहा / View All Reviews ➔</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.stickyBottomBar}>
        <View style={styles.stickyBottomLeft}>
          <Text style={styles.stickySubText}>इतर वाण उपलब्ध</Text>
          <Text style={styles.stickyTitleText}>खात्रीशीर स्लॉट</Text>
        </View>

        <TouchableOpacity
          style={styles.quickDialBtn}
          onPress={() => Linking.openURL(`tel:${phone.replace(/\s+/g, '')}`)}
          activeOpacity={0.7}
        >
          <Ionicons name="call" size={18} color="#15803d" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.browseAllBtn}
          onPress={() => handleNavigate('farmer_nursery_catalog')}
          activeOpacity={0.85}
        >
          <Ionicons name="grid-outline" size={16} color="#ffffff" style={{ marginRight: 6 }} />
          <Text style={styles.browseAllBtnText}>सर्व रोपे पहा / Browse Plants ➔</Text>
        </TouchableOpacity>
      </View>

      {/* Farmer Bottom Navigation */}
      <FarmerBottomNav
        activeTab="categories"
        onNavigate={(screen) => {
          if (screen === 'cart' && cartCount > 0) {
            handleNavigate('farmer_nursery_cart');
          } else {
            handleNavigate(screen);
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
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 12,
  },
  krushiLogoWrap: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  headerBrandTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  langPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  scrollContent: {
    paddingBottom: 30,
  },
  heroWrap: {
    width: '100%',
    height: 190,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroTopTag: {
    position: 'absolute',
    top: 10,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  heroTopTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  heroBottomRow: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroTechTag: {
    backgroundColor: 'rgba(21, 128, 61, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  heroTechTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
  },
  heroPhotoCount: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  heroPhotoCountText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
  },
  identityCard: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  govtCertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  govtCertText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  nurseryTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  nurserySubTitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 6,
  },
  ratingAndReviewsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  ratingStars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#b45309',
  },
  ratingReviews: {
    fontSize: 12,
    color: '#64748b',
  },
  dotSeparator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#94a3b8',
    marginHorizontal: 8,
  },
  satisfactionPill: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  facilityPills: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    gap: 4,
    marginBottom: 8,
  },
  facilityPill: {
    paddingVertical: 1,
  },
  facilityPillText: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '600',
  },
  activeStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  greenLiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#16a34a',
    marginRight: 6,
  },
  activeStatusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#15803d',
  },
  locationSectionCard: {
    backgroundColor: '#ffffff',
    padding: 14,
    marginTop: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e2e8f0',
  },
  locationHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  locationAddressText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 16,
    marginBottom: 6,
  },
  distanceBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 10,
  },
  distanceBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  miniMapWrap: {
    height: 130,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  miniMapWebView: {
    width: '100%',
    height: '100%',
  },
  mapOverlayPill: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  mapRouteTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  mapRouteEta: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '600',
  },
  directionsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  directionsBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  contactActions: {
    padding: 14,
    gap: 8,
  },
  callNurseryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#15803d',
    borderRadius: 10,
    paddingVertical: 11,
  },
  callNurseryBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  whatsappBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16a34a',
    borderRadius: 10,
    paddingVertical: 11,
  },
  whatsappBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  visitPolyhouseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#86efac',
  },
  visitPolyhouseBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803d',
  },
  innerSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginHorizontal: 14,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  innerSearchInput: {
    flex: 1,
    fontSize: 12,
    color: '#0f172a',
  },
  catPillRow: {
    flexDirection: 'row',
    marginHorizontal: 14,
    marginBottom: 12,
    gap: 6,
  },
  catPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  catPillActive: {
    backgroundColor: '#15803d',
  },
  catPillText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  catPillTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  seedlingsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 14,
    marginBottom: 10,
  },
  seedlingsSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  seedlingsSectionSub: {
    fontSize: 10,
    color: '#64748b',
  },
  browseAllLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16a34a',
  },
  seedlingItemCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 14,
    marginBottom: 12,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    flexDirection: 'row',
  },
  seedlingImageWrap: {
    position: 'relative',
    marginRight: 10,
  },
  seedlingImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  tagReady: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: '#16a34a',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagReadyText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#ffffff',
  },
  tagHighDemand: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: '#d97706',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagHighDemandText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#ffffff',
  },
  tagCertified: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: '#0284c7',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagCertifiedText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#ffffff',
  },
  seedlingContent: {
    flex: 1,
  },
  seedlingHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  seedlingName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    flex: 1,
    marginRight: 6,
  },
  seedlingPrice: {
    fontSize: 14,
    fontWeight: '900',
    color: '#15803d',
  },
  perUnit: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748b',
  },
  seedlingSub: {
    fontSize: 10,
    color: '#475569',
    marginTop: 2,
    lineHeight: 14,
  },
  seedlingStockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 6,
  },
  stockText: {
    fontSize: 10,
    color: '#334155',
    fontWeight: '600',
  },
  deliveryDateText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  bookSlotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#15803d',
    borderRadius: 6,
    paddingVertical: 6,
  },
  bookSlotBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  detailsBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  detailsBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  fulfillmentCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 14,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  fulfillmentCardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  fulfillmentCardSub: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 10,
  },
  fulfillmentOptionBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  fulfillmentOptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  optionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
    flex: 1,
  },
  freeBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  freeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  rateBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  rateBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#b45309',
  },
  optionDesc: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 15,
  },
  tokenNoticeBox: {
    flexDirection: 'row',
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#fef3c7',
    alignItems: 'flex-start',
  },
  tokenNoticeText: {
    fontSize: 10,
    color: '#78350f',
    flex: 1,
    lineHeight: 14,
  },
  reviewsSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: 14,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 20,
  },
  reviewHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewsTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  ratingBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ratingBadgePillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#b45309',
  },
  reviewQuoteCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 10,
  },
  reviewerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  reviewerAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  reviewerAvatarText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  reviewerName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  reviewMeta: {
    fontSize: 10,
    color: '#64748b',
  },
  reviewText: {
    fontSize: 11,
    color: '#334155',
    lineHeight: 16,
    fontStyle: 'italic',
  },
  allReviewsBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  allReviewsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803d',
  },
  stickyBottomBar: {
    position: 'absolute',
    bottom: 56, // above bottom nav
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#cbd5e1',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  stickyBottomLeft: {
    marginRight: 10,
  },
  stickySubText: {
    fontSize: 10,
    color: '#64748b',
  },
  stickyTitleText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  quickDialBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#f0fdf4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  browseAllBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 10,
  },
  browseAllBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
});
