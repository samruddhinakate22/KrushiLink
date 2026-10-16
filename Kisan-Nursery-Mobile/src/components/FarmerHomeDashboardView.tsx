import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  RefreshControl,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { apiService, CropItem, NurseryItem, resolveImageUrl } from '@/services/apiService';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';

interface FarmerHomeDashboardViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const FarmerHomeDashboardView: React.FC<FarmerHomeDashboardViewProps> = ({ onNavigate }) => {
  const { user, language, setLanguage } = useAuth();
  const { addToCart, totalCount } = useCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [liveCrops, setLiveCrops] = useState<CropItem[]>([]);
  const [liveNurseries, setLiveNurseries] = useState<NurseryItem[]>([]);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  const farmerName = user?.name || 'Rahul Patil';
  const farmerInitials = farmerName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'RP';

  const loadData = async () => {
    try {
      const [cropsData, nurseriesData] = await Promise.all([
        apiService.getCrops(undefined, undefined, user?.district || 'Nashik'),
        apiService.getNurseries(user?.district || 'Nashik'),
      ]);
      setLiveCrops(cropsData);
      setLiveNurseries(nurseriesData);
    } catch (e) {
      console.log('Error loading dashboard data', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.district]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadData();
  };

  const showAddedNotification = (productName: string) => {
    setAddedToast(`✓ Added "${productName}" to cart!`);
    setTimeout(() => {
      setAddedToast(null);
    }, 2500);
  };

  const handleLanguageToggle = () => {
    const nextLang = language === 'mr' ? 'en' : language === 'en' ? 'hi' : 'mr';
    setLanguage(nextLang);
  };

  const handleCallAgronomist = () => {
    Linking.openURL('tel:1800123456').catch(() => {
      Alert.alert('Agri-Advisory Helpline', 'Calling Kisan Call Center: 1800-180-1551');
    });
  };

  const categories = [
    {
      id: 'seeds',
      name: 'Seeds & Seedlings',
      name_mr: 'बियाणे व रोपे',
      icon: 'leaf',
      color: '#15803d',
      bg: '#dcfce7',
    },
    {
      id: 'fertilizers',
      name: 'Fertilizers',
      name_mr: 'खते व पोषण',
      icon: 'flask',
      color: '#0891b2',
      bg: '#cffafe',
    },
    {
      id: 'pesticides',
      name: 'Pesticides',
      name_mr: 'कीटकनाशके',
      icon: 'shield',
      color: '#e11d48',
      bg: '#ffe4e6',
    },
    {
      id: 'tools',
      name: 'Agri Tools',
      name_mr: 'शेती अवजारे',
      icon: 'construct',
      color: '#475569',
      bg: '#f1f5f9',
    },
    {
      id: 'irrigation',
      name: 'Irrigation',
      name_mr: 'सिंचन साधने',
      icon: 'water',
      color: '#0284c7',
      bg: '#e0f2fe',
    },
    {
      id: 'organic',
      name: 'Organic',
      name_mr: 'सेंद्रिय उत्पादने',
      icon: 'refresh-circle',
      color: '#16a34a',
      bg: '#dcfce7',
    },
  ];

  return (
    <View style={styles.container}>
      {/* Real-time Added Toast Notification */}
      {addedToast ? (
        <View style={styles.toastCard}>
          <Ionicons name="checkmark-circle" size={18} color="#ffffff" style={{ marginRight: 6 }} />
          <Text style={styles.toastText}>{addedToast}</Text>
        </View>
      ) : null}

      {/* Top Brand Bar */}
      <View style={styles.headerBar}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="leaf" size={20} color="#ffffff" />
          </View>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.brandName}>KrushiLink</Text>
              <View style={styles.modeBadge}>
                <Text style={styles.modeBadgeText}>कृषिलिंक</Text>
              </View>
            </View>
            <View style={styles.subModeRow}>
              <Ionicons name="checkmark-circle" size={11} color="#15803d" />
              <Text style={styles.subModeText}>Farmer Mode / शेतकरी</Text>
            </View>
          </View>
        </View>

        <View style={styles.headerActions}>
          {/* Notifications */}
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => onNavigate('notifications')}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications-outline" size={22} color="#1e293b" />
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>3</Text>
            </View>
          </TouchableOpacity>

          {/* Cart */}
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

          {/* Language Switcher */}
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={handleLanguageToggle}
            activeOpacity={0.7}
          >
            <Text style={styles.langSwitchText}>
              {language === 'mr' ? 'मराठी' : language === 'en' ? 'EN' : 'हिन्दी'}
            </Text>
            <Ionicons name="language" size={16} color="#1e293b" style={{ marginLeft: 2 }} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#15803d']} />}
      >
        {/* Farmer Greeting Banner Card */}
        <View style={styles.greetingCard}>
          <View style={styles.greetingLeft}>
            <TouchableOpacity
              style={styles.avatarCircle}
              onPress={() => onNavigate('profile')}
              activeOpacity={0.8}
            >
              {user?.avatar_url ? (
                <Image
                  source={{ uri: resolveImageUrl(user.avatar_url) }}
                  style={{ width: 44, height: 44, borderRadius: 22 }}
                />
              ) : (
                <Text style={styles.avatarInitials}>{farmerInitials}</Text>
              )}
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.greetingTitle}>Namaste,</Text>
              <Text style={styles.farmerNameText}>{farmerName}!</Text>

            </View>
          </View>

          <TouchableOpacity
            style={styles.locationPill}
            onPress={() => onNavigate('saved_locations')}
            activeOpacity={0.8}
          >
            <Ionicons name="location-outline" size={13} color="#15803d" />
            <Text style={styles.locationText} numberOfLines={1}>
              {user?.district || 'Nashik'} 422303
            </Text>
            <Ionicons name="chevron-down" size={12} color="#15803d" />
          </TouchableOpacity>
        </View>

        {/* Global Search Bar */}
        <View style={styles.searchBarWrapper}>
          <View style={styles.searchInputBox}>
            <Ionicons name="search" size={18} color="#64748b" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search seeds, fertilizers, pesticides..."
              placeholderTextColor="#94a3b8"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={() => onNavigate('catalog', { search: searchQuery })}
              returnKeyType="search"
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={{ marginRight: 6 }}>
                <Ionicons name="close-circle" size={18} color="#94a3b8" />
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              onPress={() => onNavigate('catalog', { search: searchQuery || 'Mahyco' })}
              activeOpacity={0.7}
            >
              <Ionicons name="mic-outline" size={20} color="#15803d" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.filterBtn}
            onPress={() => onNavigate('catalog')}
            activeOpacity={0.7}
          >
            <Ionicons name="options-outline" size={20} color="#1e293b" />
          </TouchableOpacity>
        </View>

        {/* Categories Section */}
        <View style={styles.sectionHeaderRow}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <Text style={styles.sectionSubtitleMarathi}>वर्गवारी</Text>
          </View>
          <TouchableOpacity onPress={() => onNavigate('catalog')} activeOpacity={0.7}>
            <Text style={styles.viewAllLink}>View All &gt;</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.categoriesGrid}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={styles.categoryCard}
              onPress={() => onNavigate('catalog', { category: cat.name })}
              activeOpacity={0.75}
            >
              <View style={[styles.catIconCircle, { backgroundColor: cat.bg }]}>
                <Ionicons name={cat.icon as any} size={22} color={cat.color} />
              </View>
              <Text style={styles.catName} numberOfLines={1}>
                {cat.name}
              </Text>
              <Text style={styles.catNameMr} numberOfLines={1}>
                {cat.name_mr}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Featured Hero Banner: Monsoon Crop Protection Fest */}
        <View style={styles.heroFestBanner}>
          <View style={styles.heroFestBadgesRow}>
            <View style={styles.heroWhitePill}>
              <Ionicons name="shield-checkmark" size={12} color="#15803d" />
              <Text style={styles.heroWhitePillText}>Govt Subsidy Verified</Text>
            </View>
            <View style={styles.heroWhitePill}>
              <Text style={styles.heroWhitePillText}>Free Delivery &gt; ₹999</Text>
            </View>
          </View>

          <Text style={styles.heroFestTitle}>Monsoon Crop Protection Fest</Text>
          <Text style={styles.heroFestSubtitle}>
            Up to 25% Off on Certified Organic Fertilizers & Hybrid Seeds. खरीप विशेष सवलत योजना.
          </Text>

          <View style={styles.heroFestActionRow}>
            <TouchableOpacity
              style={styles.claimOfferBtn}
              onPress={() => onNavigate('catalog', { category: 'Fertilizers' })}
              activeOpacity={0.85}
            >
              <Text style={styles.claimOfferBtnText}>Claim Offer / ऑफर पहा</Text>
              <Ionicons name="arrow-forward" size={14} color="#15803d" />
            </TouchableOpacity>

            <View style={styles.limitedStockRow}>
              <Ionicons name="time-outline" size={14} color="#ffffff" />
              <Text style={styles.limitedStockText}>Limited Stock</Text>
            </View>
          </View>
        </View>

        {/* Section: Recommended for You */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionTitle}>Recommended for You</Text>
            <Text style={styles.sectionSubtitleMarathi}>तुमच्या शेतासाठी शिफारस केलेली उत्पादने</Text>
          </View>
          <TouchableOpacity onPress={() => onNavigate('catalog')} activeOpacity={0.7}>
            <Text style={styles.viewAllLink}>See All &gt;</Text>
          </TouchableOpacity>
        </View>

        {/* Product Card 1: Mahyco Cotton Seeds */}
        <View style={styles.productCard}>
          <TouchableOpacity
            style={styles.productCardTop}
            onPress={() =>
              onNavigate('product_details', {
                productId: 'prod-mahyco-cotton-450g',
                productName: 'Mahyco Bollgard II Cotton Seeds 450g',
              })
            }
            activeOpacity={0.8}
          >
            <View style={styles.productImgContainer}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80',
                }}
                style={styles.productImg}
              />
              <View style={styles.discountBadge}>
                <Text style={styles.discountBadgeText}>10% OFF</Text>
              </View>
            </View>

            <View style={styles.productInfoCol}>
              <View style={styles.stockRatingRow}>
                <View style={styles.inStockBadge}>
                  <Text style={styles.inStockBadgeText}>In Stock / उपलब्ध</Text>
                </View>
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={12} color="#f59e0b" />
                  <Text style={styles.ratingBadgeText}>4.8 (124)</Text>
                </View>
              </View>

              <Text style={styles.productCardTitle} numberOfLines={2}>
                Mahyco Hybrid Cotton Seeds (MRC 7351 BG-II)
              </Text>

              <View style={styles.sellerRow}>
                <Ionicons name="business-outline" size={13} color="#64748b" />
                <Text style={styles.sellerText} numberOfLines={1}>
                  Patil Krushi Seva Kendra
                </Text>
              </View>

              <View style={styles.priceRow}>
                <Text style={styles.currentPrice}>₹850</Text>
                <Text style={styles.originalPrice}>₹950</Text>
                <Text style={styles.packUnit}>/ 450g</Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.addToCartBtn}
            onPress={() => {
              addToCart({
                id: 'prod-mahyco-cotton-450g',
                name: 'Mahyco Bollgard II Cotton Seeds 450g',
                price: 850,
                original_price: 950,
                pack_size: '450g Pack (Standard Acre Dose)',
                shop_name: 'Patil Krushi Seva Kendra',
                image_url:
                  'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80',
              });
              showAddedNotification('Mahyco Cotton Seeds');
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="cart" size={16} color="#ffffff" />
            <Text style={styles.addToCartBtnText}>Add to Cart / खरेदी करा</Text>
          </TouchableOpacity>
        </View>

        {/* Product Card 2: IFFCO Nano Urea */}
        <View style={styles.productCard}>
          <TouchableOpacity
            style={styles.productCardTop}
            onPress={() =>
              onNavigate('product_details', {
                productId: 'prod-iffco-nano-urea-500ml',
                productName: 'IFFCO Nano Urea (Liquid) 500ml',
              })
            }
            activeOpacity={0.8}
          >
            <View style={styles.productImgContainer}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb2252a?auto=format&fit=crop&w=600&q=80',
                }}
                style={styles.productImg}
              />
              <View style={[styles.discountBadge, { backgroundColor: '#0284c7' }]}>
                <Text style={styles.discountBadgeText}>IFFCO</Text>
              </View>
            </View>

            <View style={styles.productInfoCol}>
              <View style={styles.stockRatingRow}>
                <View style={styles.inStockBadge}>
                  <Text style={styles.inStockBadgeText}>In Stock / उपलब्ध</Text>
                </View>
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={12} color="#f59e0b" />
                  <Text style={styles.ratingBadgeText}>4.9 (340)</Text>
                </View>
              </View>

              <Text style={styles.productCardTitle} numberOfLines={2}>
                IFFCO Nano Urea (Liquid 500ml)
              </Text>

              <View style={styles.sellerRow}>
                <Ionicons name="business-outline" size={13} color="#64748b" />
                <Text style={styles.sellerText} numberOfLines={1}>
                  Sahyadri Agro Center
                </Text>
              </View>

              <View style={styles.priceRow}>
                <Text style={styles.currentPrice}>₹225</Text>
                <Text style={styles.packUnit}>/ Bottle (Equivalent to 1 Bag)</Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.addToCartBtn}
            onPress={() => {
              addToCart({
                id: 'prod-iffco-nano-urea-500ml',
                name: 'IFFCO Nano Urea (Liquid) 500ml',
                price: 225,
                original_price: 240,
                pack_size: '500ml Bottle (Equivalent to 1 Bag)',
                shop_name: 'Sahyadri Agro Center',
                image_url:
                  'https://images.unsplash.com/photo-1592417817098-8f3d6eb2252a?auto=format&fit=crop&w=600&q=80',
              });
              showAddedNotification('IFFCO Nano Urea');
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="cart" size={16} color="#ffffff" />
            <Text style={styles.addToCartBtnText}>Add to Cart / खरेदी करा</Text>
          </TouchableOpacity>
        </View>

        {/* Section: Nearby Agro Centers */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionTitle}>Nearby Agro Centers</Text>
            <Text style={styles.sectionSubtitleMarathi}>तुमच्या परिसरातील अधिकृत कृषी दुकाने</Text>
          </View>
          <TouchableOpacity onPress={() => onNavigate('nearby_nurseries')} activeOpacity={0.7}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.viewAllLink}>Map View </Text>
              <Ionicons name="map-outline" size={13} color="#15803d" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Shop 1: Patil Krushi Seva Kendra */}
        <TouchableOpacity
          style={styles.shopCard}
          onPress={() => onNavigate('shop_details', { shopId: 'patil-krushi-seva-kendra' })}
          activeOpacity={0.8}
        >
          <View style={styles.shopIconSquare}>
            <Ionicons name="storefront" size={24} color="#15803d" />
          </View>
          <View style={styles.shopInfoCol}>
            <Text style={styles.shopName} numberOfLines={1}>
              Patil Krushi Seva Kendra
            </Text>
            <View style={styles.shopBadgesRow}>
              <View style={styles.verifiedDealerPill}>
                <Ionicons name="shield-checkmark" size={10} color="#15803d" />
                <Text style={styles.verifiedDealerText}>Verified Dealer</Text>
              </View>
              <Text style={styles.shopRating}>★ 4.8</Text>
            </View>
            <Text style={styles.shopAddress} numberOfLines={1}>
              APMC Market, Niphad • 1.4 km away
            </Text>
          </View>
          <TouchableOpacity
            style={styles.viewShopBtn}
            onPress={() => onNavigate('shop_details', { shopId: 'patil-krushi-seva-kendra' })}
          >
            <Text style={styles.viewShopBtnText}>View Shop</Text>
          </TouchableOpacity>
        </TouchableOpacity>

        {/* Shop 2: Kisan Suvidha Fertilizers */}
        <TouchableOpacity
          style={styles.shopCard}
          onPress={() => onNavigate('shop_details', { shopId: 'kisan-suvidha-fertilizers' })}
          activeOpacity={0.8}
        >
          <View style={styles.shopIconSquare}>
            <Ionicons name="storefront" size={24} color="#15803d" />
          </View>
          <View style={styles.shopInfoCol}>
            <Text style={styles.shopName} numberOfLines={1}>
              Kisan Suvidha Fertilizers
            </Text>
            <View style={styles.shopBadgesRow}>
              <View style={styles.verifiedDealerPill}>
                <Ionicons name="shield-checkmark" size={10} color="#15803d" />
                <Text style={styles.verifiedDealerText}>Verified Dealer</Text>
              </View>
              <Text style={styles.shopRating}>★ 4.6</Text>
            </View>
            <Text style={styles.shopAddress} numberOfLines={1}>
              Station Road, Niphad • 2.8 km away
            </Text>
          </View>
          <TouchableOpacity
            style={styles.viewShopBtn}
            onPress={() => onNavigate('shop_details', { shopId: 'kisan-suvidha-fertilizers' })}
          >
            <Text style={styles.viewShopBtnText}>View Shop</Text>
          </TouchableOpacity>
        </TouchableOpacity>

        {/* Section: Best-Selling Products */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionTitle}>Best-Selling Products</Text>
            <Text style={styles.sectionSubtitleMarathi}>सर्वाधिक पसंतीची उत्पादने</Text>
          </View>
          <TouchableOpacity onPress={() => onNavigate('catalog')} activeOpacity={0.7}>
            <Text style={styles.viewAllLink}>More &gt;</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bestSellingGrid}>
          {/* Item 1: Dhanuka EM-1 */}
          <View style={styles.bestItemCard}>
            <TouchableOpacity
              onPress={() =>
                onNavigate('product_details', {
                  productId: 'prod-dhanuka-em1',
                  productName: 'Dhanuka EM-1 Bio-fertilizer (1L)',
                })
              }
              activeOpacity={0.8}
            >
              <View style={styles.bestItemImgWrap}>
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=600&q=80',
                  }}
                  style={styles.bestItemImg}
                />
                <View style={styles.itemTagPill}>
                  <Text style={styles.itemTagPillText}>1L Pack</Text>
                </View>
              </View>
              <Text style={styles.bestItemTitle} numberOfLines={2}>
                Dhanuka EM-1 Bio-fertilizer (1L)
              </Text>
              <Text style={styles.bestItemSeller}>Gramin Agro World</Text>
              <View style={styles.bestItemPriceRow}>
                <Text style={styles.bestItemPrice}>₹480</Text>
                <Text style={styles.bestItemStock}>In Stock</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.bestItemAddBtn}
              onPress={() => {
                addToCart({
                  id: 'prod-dhanuka-em1',
                  name: 'Dhanuka EM-1 Bio-fertilizer (1L)',
                  price: 480,
                  original_price: 520,
                  pack_size: '1L Pack',
                  shop_name: 'Gramin Agro World',
                  image_url:
                    'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=600&q=80',
                });
                showAddedNotification('Dhanuka EM-1');
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color="#ffffff" />
              <Text style={styles.bestItemAddBtnText}>Add</Text>
            </TouchableOpacity>
          </View>

          {/* Item 2: Tata Rallis Tafgor */}
          <View style={styles.bestItemCard}>
            <TouchableOpacity
              onPress={() =>
                onNavigate('product_details', {
                  productId: 'prod-tata-tafgor',
                  productName: 'Tata Rallis Tafgor Insecticide (250ml)',
                })
              }
              activeOpacity={0.8}
            >
              <View style={styles.bestItemImgWrap}>
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=600&q=80',
                  }}
                  style={styles.bestItemImg}
                />
                <View style={styles.itemTagPill}>
                  <Text style={styles.itemTagPillText}>250ml</Text>
                </View>
              </View>
              <Text style={styles.bestItemTitle} numberOfLines={2}>
                Tata Rallis Tafgor Insecticide (250ml)
              </Text>
              <Text style={styles.bestItemSeller}>Patil Krushi Seva</Text>
              <View style={styles.bestItemPriceRow}>
                <Text style={styles.bestItemPrice}>₹320</Text>
                <Text style={styles.bestItemStock}>In Stock</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.bestItemAddBtn}
              onPress={() => {
                addToCart({
                  id: 'prod-tata-tafgor',
                  name: 'Tata Rallis Tafgor Insecticide (250ml)',
                  price: 320,
                  original_price: 350,
                  pack_size: '250ml Bottle',
                  shop_name: 'Patil Krushi Seva',
                  image_url:
                    'https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=600&q=80',
                });
                showAddedNotification('Tata Rallis Tafgor');
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color="#ffffff" />
              <Text style={styles.bestItemAddBtnText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Section: Recently Viewed */}
        <View style={styles.sectionHeaderRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="time-outline" size={16} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>Recently Viewed</Text>
          </View>
          <Text style={styles.sectionSubtitleMarathi}>अलीकडे पाहिलेले</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.recentScroll}>
          <TouchableOpacity
            style={styles.recentPill}
            onPress={() =>
              onNavigate('product_details', {
                productId: 'prod-jain-drip-16mm',
                productName: 'Jain Drip Lateral 16mm',
              })
            }
            activeOpacity={0.8}
          >
            <View style={styles.recentIconSquare}>
              <Ionicons name="water" size={18} color="#0284c7" />
            </View>
            <View>
              <Text style={styles.recentTitle}>Jain Drip Lateral 16mm</Text>
              <Text style={styles.recentPrice}>₹1,450 / Bundle</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.recentPill}
            onPress={() => onNavigate('catalog', { search: 'Bayer' })}
            activeOpacity={0.8}
          >
            <View style={[styles.recentIconSquare, { backgroundColor: '#dcfce7' }]}>
              <Ionicons name="shield-checkmark" size={18} color="#15803d" />
            </View>
            <View>
              <Text style={styles.recentTitle}>Bayer Crop Science</Text>
              <Text style={styles.recentPrice}>₹340 / Pack</Text>
            </View>
          </TouchableOpacity>
        </ScrollView>

        {/* Need Agronomist Help Card */}
        <View style={styles.agronomistCard}>
          <View style={styles.agronomistIconCircle}>
            <Ionicons name="headset" size={26} color="#15803d" />
          </View>
          <View style={styles.agronomistInfo}>
            <Text style={styles.agronomistTitle}>Need Agronomist Help?</Text>
            <Text style={styles.agronomistSubtitle}>आमच्या कृषी सल्लागाराशी मोफत बोला</Text>
          </View>
          <TouchableOpacity
            style={styles.callNowBtn}
            onPress={handleCallAgronomist}
            activeOpacity={0.8}
          >
            <Ionicons name="call" size={15} color="#ffffff" style={{ marginRight: 4 }} />
            <Text style={styles.callNowBtnText}>Call Now</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Sticky Bottom Navigation Bar */}
      <FarmerBottomNav activeTab="home" onNavigate={onNavigate} />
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 10,
  },
  toastText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  headerBar: {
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
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  brandName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0f172a',
    marginRight: 6,
  },
  modeBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  modeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  subModeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
  },
  subModeText: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '600',
    marginLeft: 3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    position: 'relative',
    padding: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#ef4444',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ffffff',
  },
  notifBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  cartBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#15803d',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ffffff',
  },
  cartBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  langSwitchText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },
  greetingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  greetingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarInitials: {
    fontSize: 16,
    fontWeight: '800',
    color: '#15803d',
  },
  greetingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  farmerNameText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  greetingSub: {
    fontSize: 11,
    color: '#16a34a',
    marginTop: 2,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 16,
  },
  locationText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#15803d',
    marginHorizontal: 4,
    maxWidth: 90,
  },
  searchBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  searchInputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
  },
  filterBtn: {
    width: 44,
    height: 44,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionSubtitleMarathi: {
    fontSize: 11,
    color: '#64748b',
    marginLeft: 6,
  },
  viewAllLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803d',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  categoryCard: {
    width: '31%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 2,
  },
  catIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  catName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  catNameMr: {
    fontSize: 10,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 2,
  },
  heroFestBanner: {
    backgroundColor: '#14532d',
    borderRadius: 14,
    padding: 16,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  heroFestBadgesRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  heroWhitePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 4,
  },
  heroWhitePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  heroFestTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#ffffff',
    lineHeight: 24,
    marginBottom: 6,
  },
  heroFestSubtitle: {
    fontSize: 12,
    color: '#dcfce7',
    lineHeight: 18,
    marginBottom: 14,
  },
  heroFestActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  claimOfferBtn: {
    backgroundColor: '#ffffff',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  claimOfferBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  limitedStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  limitedStockText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ffffff',
  },
  productCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  productCardTop: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  productImgContainer: {
    width: 90,
    height: 90,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    marginRight: 12,
    backgroundColor: '#f1f5f9',
  },
  productImg: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: '#15803d',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  productInfoCol: {
    flex: 1,
    justifyContent: 'space-between',
  },
  stockRatingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  inStockBadge: {
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  inStockBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  productCardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    lineHeight: 18,
    marginBottom: 2,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  sellerText: {
    fontSize: 11,
    color: '#64748b',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  currentPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 6,
  },
  originalPrice: {
    fontSize: 12,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
    marginRight: 4,
  },
  packUnit: {
    fontSize: 10,
    color: '#64748b',
  },
  addToCartBtn: {
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  addToCartBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  shopCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  shopIconSquare: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  shopInfoCol: {
    flex: 1,
  },
  shopName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  shopBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: 3,
  },
  verifiedDealerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  verifiedDealerText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  shopRating: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  shopAddress: {
    fontSize: 11,
    color: '#64748b',
  },
  viewShopBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  viewShopBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803d',
    textDecorationLine: 'underline',
  },
  bestSellingGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  bestItemCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  bestItemImgWrap: {
    width: '100%',
    height: 110,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#f1f5f9',
    marginBottom: 8,
  },
  bestItemImg: {
    width: '100%',
    height: '100%',
  },
  itemTagPill: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  itemTagPillText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
  },
  bestItemTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
    height: 32,
    marginBottom: 2,
  },
  bestItemSeller: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 4,
  },
  bestItemPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  bestItemPrice: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
  },
  bestItemStock: {
    fontSize: 9,
    color: '#15803d',
    fontWeight: '700',
  },
  bestItemAddBtn: {
    backgroundColor: '#15803d',
    borderRadius: 6,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  bestItemAddBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  recentScroll: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  recentPill: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginRight: 10,
    gap: 8,
  },
  recentIconSquare: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#e0f2fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  recentPrice: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  agronomistCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 10,
  },
  agronomistIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  agronomistInfo: {
    flex: 1,
  },
  agronomistTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  agronomistSubtitle: {
    fontSize: 10,
    color: '#15803d',
    marginTop: 2,
  },
  callNowBtn: {
    backgroundColor: '#166534',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  callNowBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
});
