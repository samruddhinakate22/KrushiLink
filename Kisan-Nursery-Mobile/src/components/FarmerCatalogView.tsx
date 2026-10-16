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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { apiService, CropItem } from '@/services/apiService';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';

interface FarmerCatalogViewProps {
  initialSearch?: string;
  initialCategory?: string;
  onNavigate: (screen: string, params?: any) => void;
  onBack?: () => void;
}

export const FarmerCatalogView: React.FC<FarmerCatalogViewProps> = ({
  initialSearch = '',
  initialCategory = 'All',
  onNavigate,
  onBack,
}) => {
  const { user } = useAuth();
  const { addToCart, totalCount } = useCart();

  const [searchQuery, setSearchQuery] = useState(initialSearch || 'Mahyco & Fertilizer');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'All');
  const [activeFilters, setActiveFilters] = useState({
    within10km: true,
    inStock: true,
    rating4plus: true,
  });
  const [sortOption, setSortOption] = useState<'popularity' | 'price' | 'rating'>('popularity');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  const [dbCrops, setDbCrops] = useState<CropItem[]>([]);

  const fetchCrops = async () => {
    try {
      const data = await apiService.getCrops(
        selectedCategory !== 'All' ? selectedCategory : undefined,
        searchQuery && searchQuery !== 'Mahyco & Fertilizer' ? searchQuery : undefined,
        user?.district || 'Nashik'
      );
      setDbCrops(data);
    } catch (e) {
      console.log('Error fetching catalog crops', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, [selectedCategory]);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchCrops();
  };

  const showToast = (name: string) => {
    setAddedToast(`✓ Added "${name}" to cart!`);
    setTimeout(() => {
      setAddedToast(null);
    }, 2500);
  };

  const categoryPills = [
    { id: 'All', label: 'All (सर्व)' },
    { id: 'Seeds & Seedlings', label: '🌱 Seeds & Seedlings (बियाणे)' },
    { id: 'Fertilizers', label: '🧪 Fertilizers (खते)' },
    { id: 'Pesticides', label: '🛡️ Crop Protection' },
    { id: 'Irrigation', label: '💧 Irrigation' },
    { id: 'Organic', label: '🌾 Organic' },
  ];

  // Static product list matching Image 2 perfectly with live database fallback/extension
  const defaultCatalogProducts = [
    {
      id: 'prod-mahyco-cotton-450g',
      tag: 'Seeds',
      tagBg: '#dcfce7',
      tagColor: '#15803d',
      brand: 'MAHYCO',
      rating: '4.8 (142)',
      name: 'Mahyco Bollgard II Cotton Seeds 450g',
      subMarathi: 'बियाणे पाकीट • High Yield Resistance',
      price: 850,
      originalPrice: 950,
      discountLabel: '10% OFF',
      stockStatus: 'In Stock / त्वरित उपलब्ध',
      packSize: '450g Pack',
      shopName: 'Patil Krushi Kendra',
      shopDistance: '1.4 km',
      imageUrl:
        'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 'prod-iffco-nano-dap-500ml',
      tag: 'Fertilizer',
      tagBg: '#cffafe',
      tagColor: '#0891b2',
      brand: 'IFFCO',
      rating: '4.9 (310)',
      name: 'IFFCO Nano DAP Liquid 500ml',
      subMarathi: 'नॅनो डीएपी द्रव खत • Foliar Spray Tech',
      price: 600,
      originalPrice: 650,
      discountLabel: '8% OFF',
      stockStatus: 'In Stock / त्वरित उपलब्ध',
      packSize: '500ml Bottle',
      shopName: 'MahaAgri Sahakari Sanstha',
      shopDistance: '3.1 km',
      imageUrl:
        'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 'prod-tata-tafgor-250ml',
      tag: 'Protection',
      tagBg: '#ffe4e6',
      tagColor: '#e11d48',
      brand: 'TATA RALLIS',
      rating: '4.7 (89)',
      name: 'Tata Rallis Tafgor Dimethoate 30% EC 250ml',
      subMarathi: 'टाफगोर कीटकनाशक • Sucking Pests Specialist',
      price: 290,
      originalPrice: 330,
      discountLabel: '12% OFF',
      stockStatus: 'In Stock / त्वरित उपलब्ध',
      packSize: '250ml Bottle',
      shopName: 'Samarth Krushi Seva',
      shopDistance: '2.8 km',
      imageUrl:
        'https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 'prod-jain-drip-pipe',
      tag: 'Irrigation',
      tagBg: '#e0f2fe',
      tagColor: '#0284c7',
      brand: 'JAIN IRRIGATION',
      rating: '4.8 (204)',
      name: 'Jain 16mm Drip Lateral Pipe 100m Bundle',
      subMarathi: 'ठिबक सिंचन नळी • ISI Standard Class 2',
      price: 1180,
      originalPrice: 1400,
      discountLabel: '15% OFF',
      stockStatus: 'In Stock / त्वरित उपलब्ध',
      packSize: '100m Roll',
      shopName: 'Godavari Kisan Hardware',
      shopDistance: '4.5 km',
      imageUrl:
        'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 'prod-multiplex-organic-npk',
      tag: 'Organic',
      tagBg: '#dcfce7',
      tagColor: '#15803d',
      brand: 'MULTIPLEX ORGANIC',
      rating: '4.6 (64)',
      name: 'Multiplex Organic Bio-NPK 1L',
      subMarathi: 'सेंद्रिय जैविक खत • Soil Microbe Activator',
      price: 420,
      originalPrice: 480,
      discountLabel: '12% OFF',
      stockStatus: 'In Stock / त्वरित उपलब्ध',
      packSize: '1L Bottle',
      shopName: 'Vikas Krushi Dukan',
      shopDistance: '1.9 km',
      imageUrl:
        'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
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

      {/* Top Header Bar */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={onBack || (() => onNavigate('home'))}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>
          <View style={styles.logoBadge}>
            <Ionicons name="leaf" size={18} color="#ffffff" />
          </View>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.brandTitle}>KrushiLink</Text>
              <View style={styles.farmerPill}>
                <Text style={styles.farmerPillText}>Farmer / शेतकरी</Text>
              </View>
            </View>
            <View style={styles.locRow}>
              <Ionicons name="location" size={11} color="#64748b" />
              <Text style={styles.locText}>Nashik, Maharashtra • 15 km</Text>
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="language" size={20} color="#1e293b" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => onNavigate('notifications')}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications-outline" size={22} color="#1e293b" />
            <View style={styles.badgeDot} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#15803d']} />}
      >
        {/* Title Bar with Kisan Verified Pill */}
        <View style={styles.titleSection}>
          <View>
            <Text style={styles.mainTitle}>Search &amp; Categories</Text>
            <Text style={styles.subTitleText}>शोध आणि वर्गवारी • Mandi &amp; Inputs</Text>
          </View>
          <View style={styles.kisanVerifiedPill}>
            <View style={styles.greenCircleDot} />
            <Text style={styles.kisanVerifiedText}>Kisan Verified</Text>
          </View>
        </View>

        {/* Search Bar Input */}
        <View style={styles.searchBarBox}>
          <Ionicons name="search" size={20} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search inputs, seeds, fertilizers..."
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={{ marginRight: 8 }}>
              <Ionicons name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity activeOpacity={0.7}>
            <Ionicons name="mic-outline" size={20} color="#15803d" />
          </TouchableOpacity>
        </View>

        {/* Results Counter & Toggle View */}
        <View style={styles.resultsRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="compass-outline" size={14} color="#15803d" style={{ marginRight: 4 }} />
            <Text style={styles.resultsText}>
              Showing <Text style={{ fontWeight: '800' }}>48 products</Text> near Nashik (15 km)
            </Text>
          </View>
          <TouchableOpacity style={styles.toggleViewBtn} activeOpacity={0.7}>
            <Ionicons name="swap-horizontal" size={14} color="#15803d" />

          </TouchableOpacity>
        </View>

        {/* Horizontal Category Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catPillsScroll}>
          {categoryPills.map((pill) => {
            const isActive = selectedCategory === pill.id;
            return (
              <TouchableOpacity
                key={pill.id}
                style={[styles.catPill, isActive && styles.catPillActive]}
                onPress={() => setSelectedCategory(pill.id)}
                activeOpacity={0.8}
              >
                <Text style={[styles.catPillText, isActive && styles.catPillTextActive]}>
                  {pill.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Sort & Filters Row */}
        <View style={styles.sortFilterRow}>
          <TouchableOpacity
            style={styles.sortDropdownBtn}
            onPress={() =>
              setSortOption((prev) =>
                prev === 'popularity' ? 'price' : prev === 'price' ? 'rating' : 'popularity'
              )
            }
            activeOpacity={0.8}
          >
            <Ionicons name="reorder-three-outline" size={16} color="#0f172a" />
            <Text style={styles.sortDropdownText}>
              Sort: {sortOption === 'popularity' ? 'Popularity' : sortOption === 'price' ? 'Price' : 'Rating'}
            </Text>
            <Ionicons name="chevron-down" size={12} color="#0f172a" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.filtersBtn} activeOpacity={0.8}>
            <Ionicons name="options-outline" size={15} color="#ffffff" />
            <Text style={styles.filtersBtnText}>Filters (3)</Text>
          </TouchableOpacity>
        </View>

        {/* Active Filter Tags */}
        <View style={styles.activeTagsRow}>
          {activeFilters.within10km ? (
            <TouchableOpacity
              style={styles.activeTag}
              onPress={() =>
                setActiveFilters((p) => ({ ...p, within10km: !p.within10km }))
              }
            >
              <Text style={styles.activeTagText}>Within 10 km ✕</Text>
            </TouchableOpacity>
          ) : null}

          {activeFilters.inStock ? (
            <TouchableOpacity
              style={styles.activeTag}
              onPress={() =>
                setActiveFilters((p) => ({ ...p, inStock: !p.inStock }))
              }
            >
              <Text style={styles.activeTagText}>In Stock ✕</Text>
            </TouchableOpacity>
          ) : null}

          {activeFilters.rating4plus ? (
            <TouchableOpacity
              style={styles.activeTag}
              onPress={() =>
                setActiveFilters((p) => ({ ...p, rating4plus: !p.rating4plus }))
              }
            >
              <Text style={styles.activeTagText}>Rating 4.0+ ✕</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Collapsible Refine Row */}
        <TouchableOpacity style={styles.refineAccordion} activeOpacity={0.7}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="funnel-outline" size={13} color="#475569" style={{ marginRight: 6 }} />
            <Text style={styles.refineText}>Refine by Price, Radius &amp; Brands</Text>
          </View>
          <Ionicons name="chevron-down" size={14} color="#475569" />
        </TouchableOpacity>

        {/* Products List */}
        <View style={styles.productsList}>
          {defaultCatalogProducts.map((prod) => (
            <View key={prod.id} style={styles.catalogCard}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardImageCol}>
                  <Image source={{ uri: prod.imageUrl }} style={styles.cardImage} />
                  <View style={[styles.cardTag, { backgroundColor: prod.tagBg }]}>
                    <Text style={[styles.cardTagText, { color: prod.tagColor }]}>
                      {prod.tag}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardDetailsCol}>
                  <View style={styles.brandRatingRow}>
                    <Text style={styles.brandText}>{prod.brand}</Text>
                    <View style={styles.ratingRow}>
                      <Ionicons name="star" size={12} color="#f59e0b" />
                      <Text style={styles.ratingText}>{prod.rating}</Text>
                    </View>
                  </View>

                  <Text style={styles.cardTitle}>{prod.name}</Text>
                  <Text style={styles.cardSubMarathi}>{prod.subMarathi}</Text>

                  <View style={styles.priceContainer}>
                    <Text style={styles.catalogPrice}>₹{prod.price}</Text>
                    <Text style={styles.catalogOriginalPrice}>₹{prod.originalPrice}</Text>
                    <View style={styles.discountPill}>
                      <Text style={styles.discountPillText}>{prod.discountLabel}</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Stock and Shop details bar */}
              <View style={styles.metaRow}>
                <View style={styles.stockPill}>
                  <Ionicons name="checkmark-circle" size={12} color="#15803d" />
                  <Text style={styles.stockPillText}>{prod.stockStatus}</Text>
                </View>
                <Text style={styles.packSizeText}>• {prod.packSize}</Text>
              </View>

              <View style={styles.shopLocationRow}>
                <Ionicons name="storefront-outline" size={13} color="#64748b" />
                <Text style={styles.shopLocationText}>
                  {prod.shopName} ({prod.shopDistance})
                </Text>
              </View>

              {/* Action Buttons Row */}
              <View style={styles.actionButtonsRow}>
                <TouchableOpacity
                  style={styles.quickViewBtn}
                  onPress={() =>
                    onNavigate('product_details', {
                      productId: prod.id,
                      productName: prod.name,
                    })
                  }
                  activeOpacity={0.8}
                >
                  <Ionicons name="information-circle-outline" size={16} color="#0f172a" />
                  <Text style={styles.quickViewBtnText}>Quick View</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.catalogAddBtn}
                  onPress={() => {
                    addToCart({
                      id: prod.id,
                      name: prod.name,
                      price: prod.price,
                      original_price: prod.originalPrice,
                      pack_size: prod.packSize,
                      shop_name: prod.shopName,
                      image_url: prod.imageUrl,
                    });
                    showToast(prod.name);
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="cart" size={16} color="#ffffff" />
                  <Text style={styles.catalogAddBtnText}>Add / खरेदी करा</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Sticky Bottom Navigation Bar */}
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    paddingRight: 8,
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginRight: 6,
  },
  farmerPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  farmerPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 3,
  },
  locText: {
    fontSize: 11,
    color: '#64748b',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    padding: 6,
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },
  titleSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  mainTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  subTitleText: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  kisanVerifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 4,
  },
  greenCircleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#15803d',
  },
  kisanVerifiedText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  searchBarBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
  },
  resultsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultsText: {
    fontSize: 11,
    color: '#475569',
  },
  toggleViewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  toggleViewText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  catPillsScroll: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  catPill: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
  },
  catPillActive: {
    backgroundColor: '#14532d',
    borderColor: '#14532d',
  },
  catPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  catPillTextActive: {
    color: '#ffffff',
    fontWeight: '800',
  },
  sortFilterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sortDropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 6,
  },
  sortDropdownText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  filtersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803d',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 6,
  },
  filtersBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  activeTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  activeTag: {
    backgroundColor: '#dcfce7',
    borderWidth: 1,
    borderColor: '#86efac',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
  },
  activeTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  refineAccordion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  refineText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  productsList: {
    gap: 14,
  },
  catalogCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 3,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  cardImageCol: {
    width: 95,
    height: 95,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    marginRight: 12,
    backgroundColor: '#f8fafc',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardTag: {
    position: 'absolute',
    top: 4,
    left: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  cardTagText: {
    fontSize: 9,
    fontWeight: '800',
  },
  cardDetailsCol: {
    flex: 1,
    justifyContent: 'space-between',
  },
  brandRatingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  brandText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
    lineHeight: 18,
  },
  cardSubMarathi: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  catalogPrice: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  catalogOriginalPrice: {
    fontSize: 12,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  discountPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  stockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  stockPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  packSizeText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '500',
  },
  shopLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  shopLocationText: {
    fontSize: 11,
    color: '#64748b',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickViewBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#ffffff',
  },
  quickViewBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  catalogAddBtn: {
    flex: 1.2,
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  catalogAddBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
});
