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
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useTheme } from '@/context/ThemeContext';
import { apiService, CropItem, NurseryItem, resolveImageUrl } from '@/services/apiService';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';
import { MultiRoleSwitchModal } from '@/components/MultiRoleSwitchModal';
import { LanguageKey } from '@/constants/translations';

const { width } = Dimensions.get('window');

interface FarmerHomeDashboardViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

// Trilingual Localization Dictionary for Farmer Home Dashboard
const FARMER_I18N: Record<LanguageKey, Record<string, string>> = {
  en: {
    brandName: 'KrushiLink',
    farmerMode: 'Farmer Mode',
    greeting: 'Namaste,',
    searchPlaceholder: 'Search seeds, fertilizers, pesticides...',
    categoriesTitle: 'Categories',
    viewAll: 'View All >',
    festTitle: 'Monsoon Crop Protection Fest',
    festSub: 'Up to 25% Off on Certified Organic Fertilizers & Hybrid Seeds. Kharif Special Schemes.',
    subsidyVerified: 'Govt Subsidy Verified',
    freeDelivery: 'Free Delivery > ₹999',
    claimOffer: 'Claim Offer',
    limitedStock: 'Limited Stock',
    recommendedTitle: 'Recommended for You',
    recommendedSub: 'High-yield seeds & crop nutrition matched for your farm',
    inStock: 'In Stock',
    addToCart: 'Add to Cart',
    nearbyCenters: 'Nearby Agro Centers',
    nearbySub: 'Authorized agricultural dealers in your district',
    mapView: 'Map View',
    verifiedDealer: 'Verified Dealer',
    viewShop: 'View Shop',
    bestSellingTitle: 'Best-Selling Products',
    bestSellingSub: 'Top farmer-rated supplies this season',
    recentlyViewed: 'Recently Viewed',
    agronomistTitle: 'Need Agronomist Help?',
    agronomistSub: 'Free telephonic advisory with senior agri-scientists',
    callNow: 'Call Now',
    selectLanguage: 'Select Language / भाषा निवडा',
    close: 'Close',
  },
  mr: {
    brandName: 'कृषी लिंक',
    farmerMode: 'शेतकरी कक्ष',
    greeting: 'रामराम,',
    searchPlaceholder: 'बियाणे, खते, कीटकनाशके शोधा...',
    categoriesTitle: 'वर्गवारी',
    viewAll: 'सर्व पहा >',
    festTitle: 'मान्सून पीक संरक्षण महोत्सव',
    festSub: 'प्रमाणित सेंद्रिय खते आणि संकरित बियाणांवर २५% पर्यंत सवलत. खरीप विशेष योजना.',
    subsidyVerified: 'शासकीय अनुदान प्रमाणित',
    freeDelivery: '₹९९९ वर मोफत डिलिव्हरी',
    claimOffer: 'ऑफर पहा',
    limitedStock: 'मर्यादित साठा',
    recommendedTitle: 'तुमच्या शेतासाठी शिफारस केलेली उत्पादने',
    recommendedSub: 'तुमच्या माती व हवामानास अनुकूल प्रमाणित कृषी निविष्ठा',
    inStock: 'उपलब्ध',
    addToCart: 'खरेदी करा',
    nearbyCenters: 'जवळची अधिकृत कृषी दुकाने',
    nearbySub: 'तुमच्या परिसरातील नोंदणीकृत कृषी सेवा केंद्र',
    mapView: 'नकाशा पहा',
    verifiedDealer: 'अधिकृत विक्रेता',
    viewShop: 'दुकान पहा',
    bestSellingTitle: 'सर्वाधिक पसंतीची उत्पादने',
    bestSellingSub: 'शेतकऱ्यांनी सर्वाधिक खरेदी केलेली उत्पादने',
    recentlyViewed: 'अलीकडे पाहिलेले',
    agronomistTitle: 'कृषी सल्लागाराची मदत हवी आहे?',
    agronomistSub: 'आमच्या कृषी तज्ज्ञांशी मोफत चर्चा करा',
    callNow: 'कॉल करा',
    selectLanguage: 'भाषा निवडा (Select Language)',
    close: 'बंद करा',
  },
  hi: {
    brandName: 'कृषि लिंक',
    farmerMode: 'किसान मोड',
    greeting: 'नमस्ते,',
    searchPlaceholder: 'बीज, उर्वरक, कीटनाशक खोजें...',
    categoriesTitle: 'श्रेणियां',
    viewAll: 'सभी देखें >',
    festTitle: 'मानसून फसल सुरक्षा महोत्सव',
    festSub: 'प्रमाणित जैविक उर्वरकों और संकर बीजों पर 25% तक की छूट। खरीफ विशेष योजना।',
    subsidyVerified: 'सरकारी सब्सिडी सत्यापित',
    freeDelivery: '₹999 से अधिक पर मुफ़्त डिलीवरी',
    claimOffer: 'ऑफर देखें',
    limitedStock: 'सीमित स्टॉक',
    recommendedTitle: 'आपके खेत के लिए अनुशंसित',
    recommendedSub: 'आपकी मिट्टी और जलवायु के अनुकूल प्रमाणित कृषि उत्पाद',
    inStock: 'स्टॉक में',
    addToCart: 'कार्ट में जोड़ें',
    nearbyCenters: 'नजदीकी अधिकृत कृषि केंद्र',
    nearbySub: 'आपके जिले के पंजीकृत कृषि सेवा केंद्र',
    mapView: 'मानचित्र देखें',
    verifiedDealer: 'सत्यापित विक्रेता',
    viewShop: 'दुकान देखें',
    bestSellingTitle: 'सबसे ज्यादा बिकने वाले उत्पाद',
    bestSellingSub: 'इस मौसम के शीर्ष किसान-रेटेड उत्पाद',
    recentlyViewed: 'हाल ही में देखे गए',
    agronomistTitle: 'कृषि विशेषज्ञ की मदद चाहिए?',
    agronomistSub: 'हमारे कृषि विशेषज्ञों से मुफ़्त सलाह लें',
    callNow: 'कॉल करें',
    selectLanguage: 'भाषा चुनें (Select Language)',
    close: 'बंद करें',
  },
};

export const FarmerHomeDashboardView: React.FC<FarmerHomeDashboardViewProps> = ({ onNavigate }) => {
  const { user, language, setLanguage } = useAuth();
  const { addToCart, totalCount } = useCart();
  const { isDark, colors, toggleTheme } = useTheme();

  const [currentLang, setCurrentLang] = useState<LanguageKey>(language || 'en');
  const [langModalVisible, setLangModalVisible] = useState(false);
  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [liveCrops, setLiveCrops] = useState<CropItem[]>([]);
  const [liveNurseries, setLiveNurseries] = useState<NurseryItem[]>([]);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  useEffect(() => {
    if (language && (language === 'en' || language === 'mr' || language === 'hi')) {
      setCurrentLang(language);
    }
  }, [language]);

  const t = (key: string): string => {
    return FARMER_I18N[currentLang]?.[key] || FARMER_I18N['en']?.[key] || key;
  };

  const handleSelectLanguage = (lang: LanguageKey) => {
    setCurrentLang(lang);
    if (setLanguage) setLanguage(lang);
    setLangModalVisible(false);
  };

  const farmerName = user?.name || (currentLang === 'mr' ? 'राहुल पाटील' : currentLang === 'hi' ? 'राहुल पाटिल' : 'Rahul Patil');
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
      setLiveCrops(cropsData || []);
      setLiveNurseries(nurseriesData || []);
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

  const handleCallAgronomist = () => {
    Linking.openURL('tel:1800123456').catch(() => {
      Alert.alert('Agri-Advisory Helpline', 'Calling Kisan Call Center: 1800-180-1551');
    });
  };

  const categories = [
    {
      id: 'seeds',
      name_en: 'Seeds & Seedlings',
      name_mr: 'बियाणे व रोपे',
      name_hi: 'बीज और पौधे',
      icon: 'leaf',
      color: '#15803d',
      bg: '#dcfce7',
    },
    {
      id: 'fertilizers',
      name_en: 'Fertilizers',
      name_mr: 'खते व पोषण',
      name_hi: 'उर्वरक और पोषण',
      icon: 'flask',
      color: '#0891b2',
      bg: '#cffafe',
    },
    {
      id: 'pesticides',
      name_en: 'Pesticides',
      name_mr: 'कीटकनाशके',
      name_hi: 'कीटनाशक',
      icon: 'shield',
      color: '#e11d48',
      bg: '#ffe4e6',
    },
  ];

  return (
    <View style={[styles.container, isDark && { backgroundColor: colors.background }]}>
      {/* Toast Notification */}
      {addedToast ? (
        <View style={styles.toastCard}>
          <Ionicons name="checkmark-circle" size={18} color="#ffffff" style={{ marginRight: 6 }} />
          <Text style={styles.toastText}>{addedToast}</Text>
        </View>
      ) : null}

      {/* Top Header Bar */}
      <View style={[styles.headerBar, isDark && { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="leaf" size={20} color="#ffffff" />
          </View>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[styles.brandName, isDark && { color: colors.text }]}>{t('brandName')}</Text>
              <View style={styles.modeBadge}>
                <Text style={styles.modeBadgeText}>कृषिलिंक</Text>
              </View>
            </View>
            <View style={styles.subModeRow}>
              <Ionicons name="checkmark-circle" size={11} color="#15803d" />
              <Text style={styles.subModeText}>{t('farmerMode')}</Text>
            </View>
          </View>
        </View>

        <View style={styles.headerActions}>
          {/* Theme Switcher Button */}
          <TouchableOpacity
            style={[
              styles.langSwitchBtn,
              {
                backgroundColor: isDark ? '#1e293b' : '#f1f5f9',
                borderColor: isDark ? '#334155' : '#cbd5e1',
                paddingHorizontal: 8,
              },
            ]}
            onPress={toggleTheme}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isDark ? 'sunny' : 'moon'}
              size={13}
              color={isDark ? '#f59e0b' : '#64748b'}
              style={{ marginRight: 3 }}
            />
            <Text
              style={[
                styles.langSwitchText,
                { color: isDark ? '#f8fafc' : '#334155', fontWeight: '800', fontSize: 10 },
              ]}
            >
              {isDark ? 'LIGHT' : 'DARK'}
            </Text>
          </TouchableOpacity>

          {/* Notifications */}
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => onNavigate('notifications')}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications-outline" size={22} color={isDark ? colors.text : '#1e293b'} />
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
            <Ionicons name="cart-outline" size={22} color={isDark ? colors.text : '#1e293b'} />
            {totalCount > 0 ? (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{totalCount}</Text>
              </View>
            ) : null}
          </TouchableOpacity>

          {/* Multi-Role Quick Switcher */}
          <TouchableOpacity
            style={styles.roleSwitchBtn}
            onPress={() => setRoleModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="apps" size={15} color="#15803d" style={{ marginRight: 3 }} />
            <Text style={styles.roleSwitchText}>
              {currentLang === 'mr' ? 'भूमिका' : currentLang === 'hi' ? 'रोल' : 'Role'}
            </Text>
          </TouchableOpacity>

          {/* Language Switcher Button (A/अ) */}
          <TouchableOpacity
            style={styles.langSwitchBtn}
            onPress={() => setLangModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="language" size={15} color="#15803d" style={{ marginRight: 3 }} />
            <Text style={styles.langSwitchText}>{currentLang.toUpperCase()}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Scroll Content */}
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
              <Text style={styles.greetingTitle}>{t('greeting')}</Text>
              <Text style={styles.farmerNameText} numberOfLines={1}>
                {farmerName}!
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.locationPill}
            onPress={() => onNavigate('saved_locations')}
            activeOpacity={0.8}
          >
            <Ionicons name="location-outline" size={13} color="#15803d" />
            <Text style={styles.locationText} numberOfLines={1}>
              {user?.district || 'Nashik'}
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
              placeholder={t('searchPlaceholder')}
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
              onPress={() => onNavigate('catalog', { search: searchQuery })}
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

        {/* Categories Section (Responsive 3x2 Grid - Zero Overlap) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>{t('categoriesTitle')}</Text>
          <TouchableOpacity onPress={() => onNavigate('catalog')} activeOpacity={0.7}>
            <Text style={styles.viewAllLink}>{t('viewAll')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.categoriesGrid}>
          {categories.map((cat) => {
            const catName =
              currentLang === 'mr' ? cat.name_mr : currentLang === 'hi' ? cat.name_hi : cat.name_en;

            return (
              <TouchableOpacity
                key={cat.id}
                style={styles.categoryCard}
                onPress={() => {
                  if (cat.id === 'seeds') {
                    onNavigate('catalog', { category: 'Seeds & Seedlings' });
                  } else {
                    onNavigate('catalog', { category: cat.name_en });
                  }
                }}
                activeOpacity={0.75}
              >
                <View style={[styles.catIconCircle, { backgroundColor: cat.bg }]}>
                  <Ionicons name={cat.icon as any} size={22} color={cat.color} />
                </View>
                <Text style={styles.catName} numberOfLines={2}>
                  {catName}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Featured Hero Banner: Monsoon Crop Protection Fest */}
        <View style={styles.heroFestBanner}>
          <View style={styles.heroFestBadgesRow}>
            <View style={styles.heroWhitePill}>
              <Ionicons name="shield-checkmark" size={12} color="#15803d" />
              <Text style={styles.heroWhitePillText}>{t('subsidyVerified')}</Text>
            </View>
            <View style={styles.heroWhitePill}>
              <Text style={styles.heroWhitePillText}>{t('freeDelivery')}</Text>
            </View>
          </View>

          <Text style={styles.heroFestTitle}>{t('festTitle')}</Text>
          <Text style={styles.heroFestSubtitle}>{t('festSub')}</Text>

          <View style={styles.heroFestActionRow}>
            <TouchableOpacity
              style={styles.claimOfferBtn}
              onPress={() => onNavigate('catalog', { category: 'Fertilizers' })}
              activeOpacity={0.85}
            >
              <Text style={styles.claimOfferBtnText}>{t('claimOffer')}</Text>
              <Ionicons name="arrow-forward" size={14} color="#15803d" />
            </TouchableOpacity>

            <View style={styles.limitedStockRow}>
              <Ionicons name="time-outline" size={14} color="#ffffff" />
              <Text style={styles.limitedStockText}>{t('limitedStock')}</Text>
            </View>
          </View>
        </View>

        {/* Section: Recommended for You */}
        <View style={styles.sectionHeaderRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={styles.sectionTitle}>{t('recommendedTitle')}</Text>
            <Text style={styles.sectionSubtitle}>{t('recommendedSub')}</Text>
          </View>
          <TouchableOpacity onPress={() => onNavigate('catalog')} activeOpacity={0.7}>
            <Text style={styles.viewAllLink}>{t('viewAll')}</Text>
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
                  <Text style={styles.inStockBadgeText}>{t('inStock')}</Text>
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
            <Text style={styles.addToCartBtnText}>{t('addToCart')}</Text>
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
                  uri: 'https://images.unsplash.com/photo-1592417817098-8f3d6ef2252a?auto=format&fit=crop&w=600&q=80',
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
                  <Text style={styles.inStockBadgeText}>{t('inStock')}</Text>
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
                <Text style={styles.packUnit}>/ Bottle (1 Bag Equiv.)</Text>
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
                  'https://images.unsplash.com/photo-1592417817098-8f3d6ef2252a?auto=format&fit=crop&w=600&q=80',
              });
              showAddedNotification('IFFCO Nano Urea');
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="cart" size={16} color="#ffffff" />
            <Text style={styles.addToCartBtnText}>{t('addToCart')}</Text>
          </TouchableOpacity>
        </View>

        {/* Nursery Pre-Booking Special Banner */}
        <TouchableOpacity
          style={styles.nurseryPromoCard}
          onPress={() => onNavigate('nearby_nurseries')}
          activeOpacity={0.88}
        >
          <View style={{ flex: 1, paddingRight: 10 }}>
            <View style={styles.nurseryPromoPill}>
              <Ionicons name="leaf" size={11} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={styles.nurseryPromoPillText}>🌾 खरीप हंगाम विशेष २०२५ • रोपवाटिका</Text>
            </View>
            <Text style={styles.nurseryPromoTitle}>प्रमाणित रोपवाटिका बुकिंग सुरू!</Text>
            <Text style={styles.nurseryPromoSub}>
              खात्रीशीर अंकुरण, निरोगी मुळांचे बॉल्स • थेट बांधावर पिकअप व डिलिव्हरी
            </Text>
            <View style={styles.nurseryPromoBtn}>
              <Text style={styles.nurseryPromoBtnText}>रोपवाटिका शोधा व स्लॉट बुक करा ➔</Text>
            </View>
          </View>
          <View style={styles.nurseryPromoIconBox}>
            <Ionicons name="storefront" size={28} color="#15803d" />
          </View>
        </TouchableOpacity>

        {/* AI Crop Disease Detection Banner */}
        <TouchableOpacity
          style={styles.aiDoctorCard}
          onPress={() => onNavigate('crop_disease_detection')}
          activeOpacity={0.88}
        >
          <View style={{ flex: 1, paddingRight: 10 }}>
            <View style={styles.aiDoctorPill}>
              <Ionicons name="flask" size={11} color="#ea580c" style={{ marginRight: 4 }} />
              <Text style={styles.aiDoctorPillText}>🔬 AI Crop Vision Diagnostic • 94%+ अचूकता</Text>
            </View>
            <Text style={styles.aiDoctorTitle}>Crop Disease Detection / पीक रोग निदान</Text>
            <Text style={styles.aiDoctorSub}>
              पानाचा फोटो काढा, AI द्वारे त्वरित रोग ओळखा आणि CIB/RC प्रमाणित उपचार मिळवा.
            </Text>
            <View style={styles.aiDoctorBtn}>
              <Text style={styles.aiDoctorBtnText}>फोटो अपलोड करा व रोग तपासा ➔</Text>
            </View>
          </View>
          <View style={styles.aiDoctorIconBox}>
            <Ionicons name="camera" size={28} color="#ea580c" />
          </View>
        </TouchableOpacity>

        {/* Section: Live Certified Nurseries Carousel */}
        {liveNurseries.length > 0 && (
          <View style={{ marginTop: 16 }}>
            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.sectionTitle}>प्रमाणित रोपवाटिका / Live Nurseries</Text>
                <Text style={styles.sectionSubtitle}>थेट डेटाबेस मधून शासकीय प्रमाणित रोपवाटिका</Text>
              </View>
              <TouchableOpacity onPress={() => onNavigate('nearby_nurseries')} activeOpacity={0.7}>
                <Text style={styles.viewAllLink}>{t('viewAll')}</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, paddingHorizontal: 16 }}>
              {liveNurseries.map((nur) => (
                <TouchableOpacity
                  key={nur.id}
                  style={{
                    width: 220,
                    backgroundColor: '#ffffff',
                    borderRadius: 14,
                    padding: 12,
                    marginRight: 12,
                    borderWidth: 1,
                    borderColor: '#e2e8f0',
                  }}
                  onPress={() => onNavigate('nursery_details', { nurseryId: nur.id })}
                  activeOpacity={0.8}
                >
                  <Image
                    source={{ uri: resolveImageUrl(nur.image_url) || 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80' }}
                    style={{ width: '100%', height: 110, borderRadius: 10, backgroundColor: '#f1f5f9' }}
                    resizeMode="cover"
                  />
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#0f172a', marginTop: 8 }} numberOfLines={1}>
                    {nur.name_mr || nur.name}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
                    <Ionicons name="star" size={12} color="#f59e0b" />
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#334155', marginLeft: 3 }}>
                      {nur.rating || 4.8}
                    </Text>
                    <Text style={{ fontSize: 10, color: '#64748b', marginLeft: 4 }}>
                      ({nur.review_count || 120})
                    </Text>
                    <View style={{ marginLeft: 'auto', backgroundColor: '#dcfce7', paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4 }}>
                      <Text style={{ fontSize: 9, fontWeight: '800', color: '#166534' }}>
                        {nur.is_verified ? '✓ प्रमाणित' : 'सक्रिय'}
                      </Text>
                    </View>
                  </View>
                  <Text style={{ fontSize: 10, color: '#64748b', marginTop: 4 }} numberOfLines={1}>
                    {nur.district || 'नाशिक'} • {nur.speciality || 'रोपे व कलमे'}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Section: Nearby Agro Centers */}
        <View style={styles.sectionHeaderRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={styles.sectionTitle}>{t('nearbyCenters')}</Text>
            <Text style={styles.sectionSubtitle}>{t('nearbySub')}</Text>
          </View>
          <TouchableOpacity onPress={() => onNavigate('nearby_nurseries')} activeOpacity={0.7}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.viewAllLink}>{t('mapView')} </Text>
              <Ionicons name="map-outline" size={13} color="#15803d" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Dynamic Shops & Nurseries List from Database */}
        {liveNurseries.length > 0 ? (
          liveNurseries.slice(0, 3).map((shop) => (
            <TouchableOpacity
              key={shop.id}
              style={styles.shopCard}
              onPress={() => onNavigate('nursery_details', { nurseryId: shop.id })}
              activeOpacity={0.8}
            >
              <View style={styles.shopIconSquare}>
                <Ionicons name="storefront" size={24} color="#15803d" />
              </View>
              <View style={styles.shopInfoCol}>
                <Text style={styles.shopName} numberOfLines={1}>
                  {shop.name_mr || shop.name}
                </Text>
                <View style={styles.shopBadgesRow}>
                  <View style={styles.verifiedDealerPill}>
                    <Ionicons name="shield-checkmark" size={10} color="#15803d" />
                    <Text style={styles.verifiedDealerText}>{shop.is_verified ? t('verifiedDealer') : 'नोंदणीकृत रोपवाटिका'}</Text>
                  </View>
                  <Text style={styles.shopRating}>★ {shop.rating || 4.8}</Text>
                </View>
                <Text style={styles.shopAddress} numberOfLines={1}>
                  {shop.address || `${shop.district || 'नाशिक'}, महाराष्ट्र`}
                </Text>
              </View>
              <View style={styles.viewShopBtn}>
                <Text style={styles.viewShopBtnText}>{t('viewShop')}</Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <TouchableOpacity
            style={styles.shopCard}
            onPress={() => onNavigate('nearby_nurseries')}
            activeOpacity={0.8}
          >
            <View style={styles.shopIconSquare}>
              <Ionicons name="storefront" size={24} color="#15803d" />
            </View>
            <View style={styles.shopInfoCol}>
              <Text style={styles.shopName} numberOfLines={1}>
                {t('nearbyCenters')}
              </Text>
              <Text style={styles.shopAddress} numberOfLines={1}>
                तुमच्या परिसरातील कृषी केंद्रे व रोपवाटिका पाहण्यासाठी टॅप करा
              </Text>
            </View>
            <View style={styles.viewShopBtn}>
              <Text style={styles.viewShopBtnText}>{t('viewShop')}</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Section: Best-Selling Products (2-Col Responsive Grid) */}
        <View style={styles.sectionHeaderRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={styles.sectionTitle}>{t('bestSellingTitle')}</Text>
            <Text style={styles.sectionSubtitle}>{t('bestSellingSub')}</Text>
          </View>
          <TouchableOpacity onPress={() => onNavigate('catalog')} activeOpacity={0.7}>
            <Text style={styles.viewAllLink}>{t('viewAll')}</Text>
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
              <Text style={styles.bestItemSeller} numberOfLines={1}>Gramin Agro World</Text>
              <View style={styles.bestItemPriceRow}>
                <Text style={styles.bestItemPrice}>₹480</Text>
                <Text style={styles.bestItemStock}>{t('inStock')}</Text>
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
              <Text style={styles.bestItemAddBtnText}>{t('addToCart')}</Text>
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
                Tata Rallis Tafgor Insecticide
              </Text>
              <Text style={styles.bestItemSeller} numberOfLines={1}>Patil Krushi Seva</Text>
              <View style={styles.bestItemPriceRow}>
                <Text style={styles.bestItemPrice}>₹320</Text>
                <Text style={styles.bestItemStock}>{t('inStock')}</Text>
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
              <Text style={styles.bestItemAddBtnText}>{t('addToCart')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Need Agronomist Help Card */}
        <View style={styles.agronomistCard}>
          <View style={styles.agronomistIconCircle}>
            <Ionicons name="headset" size={24} color="#15803d" />
          </View>
          <View style={styles.agronomistInfo}>
            <Text style={styles.agronomistTitle}>{t('agronomistTitle')}</Text>
            <Text style={styles.agronomistSubtitle}>{t('agronomistSub')}</Text>
          </View>
          <TouchableOpacity
            style={styles.callNowBtn}
            onPress={handleCallAgronomist}
            activeOpacity={0.8}
          >
            <Ionicons name="call" size={14} color="#ffffff" style={{ marginRight: 4 }} />
            <Text style={styles.callNowBtnText}>{t('callNow')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Language Selector Modal */}
      <Modal
        visible={langModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setLangModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setLangModalVisible(false)}
        >
          <View style={styles.langModalBox}>
            <View style={styles.langModalHeader}>
              <Ionicons name="globe-outline" size={20} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.langModalTitle}>{t('selectLanguage')}</Text>
            </View>

            <TouchableOpacity
              style={[styles.langOptionItem, currentLang === 'en' && styles.langOptionItemActive]}
              onPress={() => handleSelectLanguage('en')}
            >
              <Text style={[styles.langOptionText, currentLang === 'en' && styles.langOptionTextActive]}>
                English (English)
              </Text>
              {currentLang === 'en' && <Ionicons name="checkmark-circle" size={18} color="#15803d" />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.langOptionItem, currentLang === 'mr' && styles.langOptionItemActive]}
              onPress={() => handleSelectLanguage('mr')}
            >
              <Text style={[styles.langOptionText, currentLang === 'mr' && styles.langOptionTextActive]}>
                मराठी (Marathi)
              </Text>
              {currentLang === 'mr' && <Ionicons name="checkmark-circle" size={18} color="#15803d" />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.langOptionItem, currentLang === 'hi' && styles.langOptionItemActive]}
              onPress={() => handleSelectLanguage('hi')}
            >
              <Text style={[styles.langOptionText, currentLang === 'hi' && styles.langOptionTextActive]}>
                हिंदी (Hindi)
              </Text>
              {currentLang === 'hi' && <Ionicons name="checkmark-circle" size={18} color="#15803d" />}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeLangModalBtn}
              onPress={() => setLangModalVisible(false)}
            >
              <Text style={styles.closeLangModalBtnText}>{t('close')}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Multi-Role Switcher Modal */}
      <MultiRoleSwitchModal
        visible={roleModalVisible}
        currentRole="farmer"
        onClose={() => setRoleModalVisible(false)}
        onNavigateScreen={onNavigate}
        onSelectRole={(role) => {
          setRoleModalVisible(false);
          if (role === 'farmer') onNavigate('home');
          else if (role === 'nursery') onNavigate('nursery_dashboard');
          else if (role === 'seller') onNavigate('seller_dashboard');
          else if (role === 'admin') onNavigate('admin_dashboard');
        }}
      />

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
    top: 50,
    left: 16,
    right: 16,
    backgroundColor: '#15803d',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 999,
    elevation: 8,
  },
  toastText: {
    color: '#ffffff',
    fontSize: 12.5,
    fontWeight: '700',
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBadge: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  brandName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 6,
  },
  modeBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  modeBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#15803d',
  },
  subModeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
  },
  subModeText: {
    fontSize: 9.5,
    color: '#15803d',
    fontWeight: '600',
    marginLeft: 3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
    fontSize: 8.5,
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
    fontSize: 8.5,
    fontWeight: '800',
  },
  roleSwitchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    marginRight: 6,
  },
  roleSwitchText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#065f46',
  },
  langSwitchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  langSwitchText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 90, // Leave room for persistent bottom navigation
  },
  greetingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  greetingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatarInitials: {
    fontSize: 15,
    fontWeight: '800',
    color: '#15803d',
  },
  greetingTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  farmerNameText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    maxWidth: 120,
  },
  locationText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#15803d',
    marginHorizontal: 3,
    flexShrink: 1,
  },
  searchBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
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
    paddingHorizontal: 10,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
    color: '#0f172a',
  },
  filterBtn: {
    width: 42,
    height: 42,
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
    marginTop: 6,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionSubtitle: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  viewAllLink: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#15803d',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  categoryCard: {
    width: '31.5%',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 8,
    elevation: 1,
  },
  catIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  catName: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  heroFestBanner: {
    backgroundColor: '#14532d',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  heroFestBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  heroWhitePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  heroWhitePillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#15803d',
  },
  heroFestTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffffff',
    lineHeight: 22,
    marginBottom: 4,
  },
  heroFestSubtitle: {
    fontSize: 11,
    color: '#dcfce7',
    lineHeight: 16,
    marginBottom: 10,
  },
  heroFestActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  claimOfferBtn: {
    backgroundColor: '#ffffff',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  claimOfferBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#15803d',
  },
  limitedStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  limitedStockText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#ffffff',
  },
  productCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  productCardTop: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  productImgContainer: {
    width: 80,
    height: 80,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    marginRight: 10,
    backgroundColor: '#f1f5f9',
  },
  productImg: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 3,
    left: 3,
    backgroundColor: '#15803d',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  discountBadgeText: {
    color: '#ffffff',
    fontSize: 8.5,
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
    marginBottom: 2,
  },
  inStockBadge: {
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  inStockBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#15803d',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#475569',
  },
  productCardTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
    lineHeight: 17,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  sellerText: {
    fontSize: 10.5,
    color: '#64748b',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  currentPrice: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
    marginRight: 6,
  },
  originalPrice: {
    fontSize: 11,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
    marginRight: 4,
  },
  packUnit: {
    fontSize: 9.5,
    color: '#64748b',
  },
  addToCartBtn: {
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  addToCartBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  shopCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  shopIconSquare: {
    width: 40,
    height: 40,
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
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  shopBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: 2,
  },
  verifiedDealerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  verifiedDealerText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#15803d',
  },
  shopRating: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#475569',
  },
  shopAddress: {
    fontSize: 10.5,
    color: '#64748b',
  },
  viewShopBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  viewShopBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  bestSellingGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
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
    height: 100,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#f1f5f9',
    marginBottom: 6,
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
    fontSize: 8.5,
    fontWeight: '700',
  },
  bestItemTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0f172a',
    minHeight: 32,
    marginBottom: 2,
  },
  bestItemSeller: {
    fontSize: 9.5,
    color: '#64748b',
    marginBottom: 4,
  },
  bestItemPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  bestItemPrice: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  bestItemStock: {
    fontSize: 8.5,
    color: '#15803d',
    fontWeight: '700',
  },
  bestItemAddBtn: {
    backgroundColor: '#15803d',
    borderRadius: 6,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  bestItemAddBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  agronomistCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 10,
  },
  agronomistIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  agronomistInfo: {
    flex: 1,
  },
  agronomistTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  agronomistSubtitle: {
    fontSize: 9.5,
    color: '#15803d',
    marginTop: 2,
  },
  callNowBtn: {
    backgroundColor: '#166534',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  callNowBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },

  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  langModalBox: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    elevation: 5,
  },
  langModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  langModalTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  langOptionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 6,
    backgroundColor: '#f8fafc',
  },
  langOptionItemActive: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#86efac',
  },
  langOptionText: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '600',
  },
  langOptionTextActive: {
    color: '#15803d',
    fontWeight: '800',
  },
  closeLangModalBtn: {
    marginTop: 10,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
  },
  closeLangModalBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  nurseryPromoCard: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1.5,
    borderColor: '#86efac',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  nurseryPromoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  nurseryPromoPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  nurseryPromoTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 4,
  },
  nurseryPromoSub: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 16,
    marginBottom: 8,
  },
  nurseryPromoBtn: {
    backgroundColor: '#15803d',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  nurseryPromoBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  nurseryPromoIconBox: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  aiDoctorCard: {
    flexDirection: 'row',
    backgroundColor: '#fff7ed',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#ffedd5',
    alignItems: 'center',
    shadowColor: '#ea580c',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  aiDoctorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffedd5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  aiDoctorPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ea580c',
  },
  aiDoctorTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#7c2d12',
    marginBottom: 4,
  },
  aiDoctorSub: {
    fontSize: 11,
    color: '#9a3412',
    lineHeight: 16,
    marginBottom: 8,
  },
  aiDoctorBtn: {
    backgroundColor: '#ea580c',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  aiDoctorBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  aiDoctorIconBox: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#fed7aa',
  },
});
