import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '@/context/CartContext';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';

interface FarmerShopDetailsViewProps {
  shopId?: string;
  onNavigate: (screen: string, params?: any) => void;
  onBack: () => void;
}

export const FarmerShopDetailsView: React.FC<FarmerShopDetailsViewProps> = ({
  shopId = 'patil-krushi-seva-kendra',
  onNavigate,
  onBack,
}) => {
  const { addToCart, totalCount } = useCart();

  const [searchInShop, setSearchInShop] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [addedToast, setAddedToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setAddedToast(msg);
    setTimeout(() => {
      setAddedToast(null);
    }, 2500);
  };

  const handleCall = () => {
    Linking.openURL('tel:9822012345').catch(() => {
      Alert.alert('Call Seller', 'Dialing Patil Krushi Seva Kendra: +91 98220 12345');
    });
  };

  const handleMessage = () => {
    Linking.openURL('sms:9822012345?body=Hello Patil Krushi Seva, I need agricultural inputs inquiry.').catch(() => {
      Alert.alert('Message Seller', 'SMS sent to +91 98220 12345');
    });
  };

  const handleDirections = () => {
    Linking.openURL('https://maps.google.com/?q=20.0886,74.1082').catch(() => {
      Alert.alert('Directions', 'Opening maps to APMC Market Yard, Niphad (1.4 km)');
    });
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: 'Patil Krushi Seva Kendra - MahaAgri Verified Agri Retailer in Niphad, Nashik on KrushiLink!',
      });
    } catch {}
  };

  const shopFilters = [
    { id: 'All', label: 'All (42 Items)' },
    { id: 'Seeds', label: 'Seeds (12)' },
    { id: 'Fertilizers', label: 'Fertilizers (18)' },
    { id: 'Pesticides', label: 'Pesticides (8)' },
  ];

  const inStockProducts = [
    {
      id: 'prod-mahyco-cotton-450g',
      tag: 'CERTIFIED HYBRID',
      pack: '450g Pack',
      name: 'Mahyco Bollgard II Cotton Seeds 450g',
      sub: '16 packets left in stock',
      price: 850,
      mrp: 950,
      image:
        'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 'prod-iffco-nano-dap-500ml',
      tag: 'GOVT SUBSIDIZED',
      pack: '500ml Bottle',
      name: 'IFFCO Nano DAP Liquid 500ml',
      sub: '45 bottles left in stock',
      price: 600,
      mrp: 650,
      equivalent: 'Equivalent 50kg DAP',
      image:
        'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 'prod-tata-tafgor-250ml',
      tag: 'CROP PROTECTION',
      pack: '250ml Can',
      name: 'Tata Rallis Tafgor Insecticide 250ml',
      sub: '22 bottles left in stock',
      price: 290,
      mrp: 330,
      equivalent: 'Dimethoate 30% EC',
      image:
        'https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 'prod-jain-drip-pipe',
      tag: 'MICRO-IRRIGATION',
      pack: '100m Bundle',
      name: 'Jain 16mm Drip Lateral Pipe 100m',
      sub: '18 bundles in store',
      price: 1180,
      mrp: 1400,
      equivalent: 'Class-II ISI Certified',
      image:
        'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=600&q=80',
    },
  ];

  return (
    <View style={styles.container}>
      {/* Toast Notification */}
      {addedToast ? (
        <View style={styles.toastCard}>
          <Ionicons name="checkmark-circle" size={18} color="#ffffff" style={{ marginRight: 6 }} />
          <Text style={styles.toastText}>{addedToast}</Text>
        </View>
      ) : null}

      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>
          <View style={styles.logoBadge}>
            <Ionicons name="leaf" size={16} color="#ffffff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>KrushiLink</Text>
            <Text style={styles.headerSubtitle}>Shop Details / कृषी केंद्र तपशील</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={handleShare} activeOpacity={0.7}>
            <Ionicons name="share-social-outline" size={20} color="#1e293b" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => onNavigate('cart')}
            activeOpacity={0.7}
          >
            <Ionicons name="cart-outline" size={22} color="#1e293b" />
            {totalCount > 0 ? (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{totalCount}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Storefront Hero Photo Banner */}
        <View style={styles.heroCoverCard}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=800&q=80',
            }}
            style={styles.heroCoverImage}
          />

          <View style={styles.coverBadgesTop}>
            <View style={styles.openNowPill}>
              <View style={styles.greenPulse} />
              <Text style={styles.openNowText}>Open Now • Closes 8:00 PM</Text>
            </View>
          </View>

          <View style={styles.coverBadgesBottom}>
            <View style={styles.bottomPill}>
              <Ionicons name="shield-checkmark" size={12} color="#15803d" />
              <Text style={styles.bottomPillText}>MahaAgri Verified Dealer</Text>
            </View>
            <View style={styles.bottomPill}>
              <Text style={styles.bottomPillText}>APMC Registered</Text>
            </View>
            <View style={styles.bottomPill}>
              <Ionicons name="location" size={12} color="#15803d" />
              <Text style={styles.bottomPillText}>1.4 km From your farm</Text>
            </View>
          </View>
        </View>

        {/* Shop Info Card */}
        <View style={styles.shopInfoCard}>
          <View style={styles.shopTitleRow}>
            <View style={styles.shopIconBox}>
              <Ionicons name="storefront" size={26} color="#15803d" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.shopMainName}>Patil Krushi Seva Kendra</Text>
              <View style={styles.localCategoryPill}>
                <Text style={styles.localCategoryText}>स्थानिक कृषी सेवा केंद्र</Text>
              </View>
            </View>
          </View>

          <View style={styles.ownerRow}>
            <Ionicons name="person-outline" size={14} color="#64748b" />
            <Text style={styles.ownerText}>
              <Text style={{ fontWeight: '700' }}>Owner:</Text> Dattatray Patil (Authorized Agri Input Dealer)
            </Text>
          </View>

          <View style={styles.ownerRow}>
            <Ionicons name="location-outline" size={14} color="#64748b" />
            <Text style={styles.ownerText}>
              Shop No. 14, APMC Market Yard, Niphad, Nashik - 422303
            </Text>
          </View>

          {/* Rating Block */}
          <View style={styles.ratingHighlightRow}>
            <View style={styles.ratingBox}>
              <Text style={styles.ratingVal}>4.8 ★</Text>
              <Text style={styles.ratingOutOf}>/ 5.0</Text>
            </View>
            <Text style={styles.verifiedReviewsCount}>312 verified farmer reviews</Text>
          </View>

          <View style={styles.topRatedPill}>
            <Ionicons name="ribbon" size={13} color="#b45309" />
            <Text style={styles.topRatedText}>Top Rated in Niphad Tehsil</Text>
          </View>

          <View style={styles.hoursRow}>
            <Ionicons name="time-outline" size={14} color="#64748b" />
            <Text style={styles.hoursText}>
              <Text style={{ fontWeight: '700' }}>Hours:</Text> Mon-Sat 8:00 AM - 8:00 PM | Sun 9:00 AM - 1:00 PM
            </Text>
          </View>

          <View style={styles.hoursRow}>
            <Ionicons name="newspaper-outline" size={14} color="#64748b" />
            <Text style={styles.hoursText}>
              <Text style={{ fontWeight: '700' }}>Licenses:</Text> MH-NSK-SEED-2021-0094 | FB-M...
            </Text>
          </View>

          {/* Contact Action Buttons */}
          <View style={styles.contactRow}>
            <TouchableOpacity style={styles.callSellerBtn} onPress={handleCall} activeOpacity={0.85}>
              <Ionicons name="call" size={18} color="#ffffff" style={{ marginRight: 6 }} />
              <Text style={styles.callSellerText}>Call Seller / संपर्क</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.chatSellerBtn} onPress={handleMessage} activeOpacity={0.8}>
              <Ionicons name="chatbubble-ellipses-outline" size={20} color="#15803d" />
            </TouchableOpacity>
          </View>

          {/* Directions Button */}
          <TouchableOpacity style={styles.directionsBtn} onPress={handleDirections} activeOpacity={0.85}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="navigate-circle-outline" size={20} color="#15803d" />
              <Text style={styles.directionsBtnText}>Get Directions / रस्ता दाखवा</Text>
            </View>
            <View style={styles.distMinPill}>
              <Text style={styles.distMinText}>1.4 km • 6 min</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* 4-Grid Highlights */}
        <View style={styles.highlightsGrid}>
          <View style={styles.highlightTile}>
            <Ionicons name="card-outline" size={20} color="#15803d" />
            <Text style={styles.highlightTitle}>Fertilizer Subsidies</Text>
            <Text style={styles.highlightSub}>DBT &amp; PoS Machine</Text>
          </View>

          <View style={styles.highlightTile}>
            <Ionicons name="car-outline" size={20} color="#15803d" />
            <Text style={styles.highlightTitle}>Free Farm Delivery</Text>
            <Text style={styles.highlightSub}>Within 10 km radius</Text>
          </View>

          <View style={styles.highlightTile}>
            <Ionicons name="flask-outline" size={20} color="#15803d" />
            <Text style={styles.highlightTitle}>Soil Test Drop-off</Text>
            <Text style={styles.highlightSub}>Authorized Center</Text>
          </View>

          <View style={styles.highlightTile}>
            <Ionicons name="shield-checkmark-outline" size={20} color="#15803d" />
            <Text style={styles.highlightTitle}>ICAR Certified Stock</Text>
            <Text style={styles.highlightSub}>100% Genuine Guarantee</Text>
          </View>
        </View>

        {/* Search in Shop Box */}
        <View style={styles.searchShopBox}>
          <Ionicons name="search" size={18} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchShopInput}
            placeholder="Search in this shop (seeds, spray...)"
            placeholderTextColor="#94a3b8"
            value={searchInShop}
            onChangeText={setSearchInShop}
          />
          {searchInShop ? (
            <TouchableOpacity onPress={() => setSearchInShop('')}>
              <Ionicons name="close-circle" size={18} color="#94a3b8" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
          {shopFilters.map((flt) => {
            const isActive = selectedFilter === flt.id;
            return (
              <TouchableOpacity
                key={flt.id}
                style={[styles.filterPill, isActive && styles.filterPillActive]}
                onPress={() => setSelectedFilter(flt.id)}
                activeOpacity={0.8}
              >
                <Text style={[styles.filterPillText, isActive && styles.filterPillTextActive]}>
                  {flt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Section: In-Stock Products */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionTitle}>In-Stock Products</Text>
            <Text style={styles.sectionSubtitleMarathi}>दुकानदार उपलब्ध साठा</Text>
          </View>
          <Text style={styles.showingCountText}>Showing 4 of 42 Items</Text>
        </View>

        {/* Products in shop */}
        <View style={styles.shopProductsList}>
          {inStockProducts.map((prod) => (
            <View key={prod.id} style={styles.shopProdCard}>
              <TouchableOpacity
                style={styles.shopProdImageWrap}
                onPress={() =>
                  onNavigate('product_details', {
                    productId: prod.id,
                    productName: prod.name,
                  })
                }
                activeOpacity={0.8}
              >
                <Image source={{ uri: prod.image }} style={styles.shopProdImage} />
                <View style={styles.inStockBadgeCorner}>
                  <Text style={styles.inStockBadgeCornerText}>✓ In Stock / त्वरित उपलब्ध</Text>
                </View>
              </TouchableOpacity>

              <View style={styles.shopProdMetaRow}>
                <Text style={styles.shopProdTag}>{prod.tag}</Text>
                <Text style={styles.shopProdPack}>{prod.pack}</Text>
              </View>

              <TouchableOpacity
                onPress={() =>
                  onNavigate('product_details', {
                    productId: prod.id,
                    productName: prod.name,
                  })
                }
              >
                <Text style={styles.shopProdName}>{prod.name}</Text>
              </TouchableOpacity>
              <Text style={styles.shopProdSub}>{prod.sub}</Text>

              {prod.equivalent ? (
                <Text style={styles.equivalentText}>{prod.equivalent}</Text>
              ) : null}

              <View style={styles.shopProdFooterRow}>
                <View>
                  <Text style={styles.mrpSmall}>Round MRP ₹{prod.mrp}</Text>
                  <Text style={styles.shopProdPrice}>
                    ₹{prod.price} <Text style={styles.perUnitText}>/ unit</Text>
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.addBtnSmall}
                  onPress={() => {
                    addToCart({
                      id: prod.id,
                      name: prod.name,
                      price: prod.price,
                      original_price: prod.mrp,
                      pack_size: prod.pack,
                      shop_name: 'Patil Krushi Seva Kendra',
                      image_url: prod.image,
                    });
                    showToast(`✓ Added "${prod.name}" to cart!`);
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="cart" size={14} color="#ffffff" style={{ marginRight: 4 }} />
                  <Text style={styles.addBtnSmallText}>Add / जोडा</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Section: Farmer Community Reviews */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionTitle}>Farmer Community Reviews</Text>
            <Text style={styles.sectionSubtitleMarathi}>शेतकऱ्यांचे अनुभव</Text>
          </View>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.readAllReviewsText}>Read all 310 reviews &gt;</Text>
          </TouchableOpacity>
        </View>

        {/* Review 1: Santosh Patil */}
        <View style={styles.reviewCard}>
          <View style={styles.reviewHeader}>
            <View style={styles.reviewAvatar}>
              <Text style={styles.reviewAvatarText}>SP</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.reviewerName}>Santosh Patil</Text>
              <Text style={styles.reviewerFarmerType}>Niphad Grower • Onion &amp; Cotton Farmer</Text>
            </View>
            <Text style={styles.starsText}>★★★★★</Text>
          </View>
          <Text style={styles.reviewComment}>
            "Trusted shop for authentic BG-II seeds with official bill. Received genuine batch code that verified on the government portal. Very prompt advice on sprayer nozzles."
          </Text>
          <View style={styles.verifiedPurchaseRow}>
            <Ionicons name="checkmark-circle" size={12} color="#15803d" />
            <Text style={styles.verifiedPurchaseText}>
              Verified Seed Purchase (Niphad Q4 #1174)
            </Text>
          </View>
        </View>

        {/* Review 2: Suresh Khandve */}
        <View style={styles.reviewCard}>
          <View style={styles.reviewHeader}>
            <View style={[styles.reviewAvatar, { backgroundColor: '#fef3c7' }]}>
              <Text style={[styles.reviewAvatarText, { color: '#b45309' }]}>SK</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.reviewerName}>Suresh Khandve</Text>
              <Text style={styles.reviewerFarmerType}>Pimpalgaon • Grape Vineyard Farmer</Text>
            </View>
            <Text style={styles.starsText}>★★★★★</Text>
          </View>
          <Text style={styles.reviewComment}>
            "Nano DAP delivered directly to our orchard via their tractor delivery service. The POS fertilizer DBT was processed in under 2 minutes without hassle."
          </Text>
          <View style={styles.verifiedPurchaseRow}>
            <Ionicons name="checkmark-circle" size={12} color="#15803d" />
            <Text style={styles.verifiedPurchaseText}>Verified Fertilizer Purchase</Text>
          </View>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Bottom Nav */}
      <FarmerBottomNav activeTab="categories" onNavigate={onNavigate} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  toastCard: {
    position: 'absolute',
    top: 55,
    left: 20,
    right: 20,
    backgroundColor: '#15803d',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 999,
    elevation: 10,
  },
  toastText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backBtn: {
    paddingRight: 8,
  },
  logoBadge: {
    width: 28,
    height: 28,
    borderRadius: 6,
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
  headerSubtitle: {
    fontSize: 10,
    color: '#64748b',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBtn: {
    position: 'relative',
    padding: 4,
  },
  cartBadge: {
    position: 'absolute',
    top: -2,
    right: -4,
    backgroundColor: '#ef4444',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },
  heroCoverCard: {
    width: '100%',
    height: 180,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 12,
    backgroundColor: '#0f172a',
  },
  heroCoverImage: {
    width: '100%',
    height: '100%',
    opacity: 0.88,
  },
  coverBadgesTop: {
    position: 'absolute',
    top: 10,
    left: 10,
  },
  openNowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  greenPulse: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#22c55e',
  },
  openNowText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
  },
  coverBadgesBottom: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  bottomPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  bottomPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0f172a',
  },
  shopInfoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  shopTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  shopIconBox: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shopMainName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
  },
  localCategoryPill: {
    backgroundColor: '#dcfce7',
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 2,
  },
  localCategoryText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 5,
  },
  ownerText: {
    fontSize: 11,
    color: '#475569',
    flex: 1,
  },
  ratingHighlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    marginBottom: 6,
  },
  ratingBox: {
    backgroundColor: '#15803d',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  ratingVal: {
    fontSize: 12,
    fontWeight: '900',
    color: '#ffffff',
  },
  ratingOutOf: {
    fontSize: 9,
    color: '#ffffff',
  },
  verifiedReviewsCount: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  topRatedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
    marginBottom: 8,
  },
  topRatedText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400e',
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  hoursText: {
    fontSize: 11,
    color: '#64748b',
    flex: 1,
  },
  contactRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
    marginBottom: 10,
  },
  callSellerBtn: {
    flex: 1,
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callSellerText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  chatSellerBtn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    backgroundColor: '#f0fdf4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  directionsBtn: {
    borderWidth: 1,
    borderColor: '#bbf7d0',
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    paddingVertical: 9,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  directionsBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  distMinPill: {
    backgroundColor: '#bbf7d0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  distMinText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  highlightsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  highlightTile: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 4,
  },
  highlightTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  highlightSub: {
    fontSize: 10,
    color: '#64748b',
  },
  searchShopBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 40,
    marginBottom: 10,
  },
  searchShopInput: {
    flex: 1,
    fontSize: 12,
    color: '#0f172a',
  },
  filtersScroll: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  filterPill: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  filterPillActive: {
    backgroundColor: '#15803d',
    borderColor: '#15803d',
  },
  filterPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  filterPillTextActive: {
    color: '#ffffff',
    fontWeight: '800',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
  },
  sectionSubtitleMarathi: {
    fontSize: 10,
    color: '#64748b',
  },
  showingCountText: {
    fontSize: 11,
    color: '#64748b',
  },
  readAllReviewsText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  shopProductsList: {
    gap: 12,
    marginBottom: 16,
  },
  shopProdCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  shopProdImageWrap: {
    width: '100%',
    height: 140,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#f1f5f9',
    marginBottom: 8,
  },
  shopProdImage: {
    width: '100%',
    height: '100%',
  },
  inStockBadgeCorner: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  inStockBadgeCornerText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  shopProdMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  shopProdTag: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  shopProdPack: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  shopProdName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  shopProdSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  equivalentText: {
    fontSize: 10,
    color: '#0284c7',
    fontWeight: '600',
    marginTop: 2,
  },
  shopProdFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 8,
  },
  mrpSmall: {
    fontSize: 9,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  shopProdPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
  },
  perUnitText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '400',
  },
  addBtnSmall: {
    backgroundColor: '#15803d',
    borderRadius: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addBtnSmallText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  reviewCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  reviewAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewAvatarText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  reviewerName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  reviewerFarmerType: {
    fontSize: 10,
    color: '#64748b',
  },
  starsText: {
    color: '#f59e0b',
    fontSize: 12,
  },
  reviewComment: {
    fontSize: 11,
    color: '#334155',
    lineHeight: 16,
    marginBottom: 8,
  },
  verifiedPurchaseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedPurchaseText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#15803d',
  },
});
