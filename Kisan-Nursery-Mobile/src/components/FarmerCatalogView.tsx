import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { apiService, CropItem, NurseryItem, CatalogProductItem } from '@/services/apiService';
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
  const { addToCart } = useCart();

  // Search box starts empty by default unless explicitly passed
  const [searchQuery, setSearchQuery] = useState(initialSearch || '');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'All');

  // Filters are unselected by default so the user selects them voluntarily
  const [activeFilters, setActiveFilters] = useState({
    within10km: false,
    inStock: false,
    rating4plus: false,
  });

  // Sort option toggles: popularity -> price -> rating
  const [sortOption, setSortOption] = useState<'popularity' | 'price' | 'rating'>('popularity');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  // Live database states
  const [fertilizersList, setFertilizersList] = useState<CatalogProductItem[]>([]);
  const [seedsList, setSeedsList] = useState<CatalogProductItem[]>([]);
  const [nurseriesList, setNurseriesList] = useState<NurseryItem[]>([]);
  const [cropsList, setCropsList] = useState<CropItem[]>([]);

  // Update selectedCategory if prop changes
  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  useEffect(() => {
    if (initialSearch !== undefined) {
      setSearchQuery(initialSearch);
    }
  }, [initialSearch]);

  const fetchCatalogData = async () => {
    setIsLoading(true);
    try {
      const [fertRes, seedRes, nurseryRes, cropRes] = await Promise.all([
        apiService.getFertilizers(),
        apiService.getSeeds(),
        apiService.getNurseries(),
        apiService.getCrops(),
      ]);
      setFertilizersList(fertRes || []);
      setSeedsList(seedRes || []);
      setNurseriesList(nurseryRes || []);
      setCropsList(cropRes || []);
    } catch (e) {
      console.log('Error fetching catalog live data:', e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCatalogData();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchCatalogData();
  };

  const showToast = (name: string) => {
    setAddedToast(`✓ Added "${name}" to cart!`);
    setTimeout(() => {
      setAddedToast(null);
    }, 2500);
  };

  // Category pills: All, Seeds & Seedlings, Fertilizers, Crop Protection (Irrigation & Organic removed)
  const categoryPills = [
    { id: 'All', label: 'All (सर्व)' },
    { id: 'Seeds & Seedlings', label: '🌱 Seeds & Seedlings (बियाणे व रोपे)' },
    { id: 'Fertilizers', label: '🧪 Fertilizers (खते)' },
    { id: 'Pesticides', label: '🛡️ Crop Protection (कीटकनाशके)' },
  ];

  // Pesticides / Crop Protection catalog items
  const pesticideProducts: CatalogProductItem[] = useMemo(
    () => [
      {
        id: 'prod-tata-tafgor-250ml',
        name: 'Tata Rallis Tafgor Dimethoate 30% EC 250ml',
        category: 'Pesticides',
        tag: 'Protection',
        tagBg: '#ffe4e6',
        tagColor: '#e11d48',
        brand: 'TATA RALLIS',
        rating: '4.7 (89)',
        subMarathi: 'टाफगोर कीटकनाशक • Sucking Pests Specialist',
        price: 290,
        originalPrice: 330,
        discountLabel: '12% OFF',
        stockStatus: 'In Stock / त्वरित उपलब्ध',
        packSize: '250ml Bottle',
        shopName: 'Samarth Krushi Seva',
        shopDistance: '2.8 km',
        available_quantity: 45,
        description: 'Systemic insecticide for aphid, thrip, and mite control.',
        imageUrl:
          'https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: 'prod-bayer-confidor-100ml',
        name: 'Bayer Confidor Imidacloprid 17.8% SL 100ml',
        category: 'Pesticides',
        tag: 'Protection',
        tagBg: '#ffe4e6',
        tagColor: '#e11d48',
        brand: 'BAYER CROPSCIENCE',
        rating: '4.9 (176)',
        subMarathi: 'कॉन्फिडोर कीटकनाशक • Broad Spectrum Insecticide',
        price: 450,
        originalPrice: 510,
        discountLabel: '12% OFF',
        stockStatus: 'In Stock / त्वरित उपलब्ध',
        packSize: '100ml Bottle',
        shopName: 'Patil Krushi Kendra',
        shopDistance: '1.4 km',
        available_quantity: 60,
        description: 'Gold standard protection against sucking pests in vegetables and cash crops.',
        imageUrl:
          'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: 'prod-dhanuka-omite-500ml',
        name: 'Dhanuka Omite Propargite 57% EC 500ml',
        category: 'Pesticides',
        tag: 'Protection',
        tagBg: '#ffe4e6',
        tagColor: '#e11d48',
        brand: 'DHANUKA AGRITECH',
        rating: '4.8 (112)',
        subMarathi: 'ओमाईट कोळीनाशक • True Mite Controller',
        price: 720,
        originalPrice: 800,
        discountLabel: '10% OFF',
        stockStatus: 'In Stock / त्वरित उपलब्ध',
        packSize: '500ml Bottle',
        shopName: 'MahaAgri Sahakari Sanstha',
        shopDistance: '3.1 km',
        available_quantity: 35,
        description: 'Specialized acaricide with rapid knockdown effect on red mites.',
        imageUrl:
          'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
      },
    ],
    []
  );

  // Convert crops (nursery saplings) into unified CatalogProductItem
  const cropProducts: CatalogProductItem[] = useMemo(() => {
    return cropsList.map((c) => ({
      id: `crop-${c.id}`,
      raw_id: c.id,
      name: `${c.name} (${c.variety}) Certified Saplings`,
      category: 'Seeds & Seedlings',
      tag: 'Sapling',
      tagBg: '#dcfce7',
      tagColor: '#15803d',
      brand: c.nursery_name || 'KrushiLink Certified Hub',
      rating: `${c.nursery_rating || 4.8} (150)`,
      subMarathi: `${c.name_mr || 'रोपवाटिका'} • ${c.root_health_grade || 'Grade A'} Root Health`,
      price: Math.max(1, Math.round((c.price_per_plant || 3.5) * 50)), // 50-plant sapling tray
      originalPrice: Math.round((c.price_per_plant || 3.5) * 50 * 1.2),
      discountLabel: '20% OFF',
      stockStatus: `In Stock / ${c.available_quantity || 1000} plants`,
      packSize: `Tray of 50 Saplings`,
      shopName: c.nursery_name || 'Certified Nursery',
      shopDistance: `${c.nursery_district || 'Nashik'} • 2.5 km`,
      district: c.nursery_district,
      available_quantity: c.available_quantity || 1000,
      description: c.description || `Certified healthy root sapling variety ${c.variety}.`,
      imageUrl:
        c.image_url ||
        'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80',
    }));
  }, [cropsList]);

  // Convert verified nurseries into unified CatalogProductItem
  const nurseryProducts: CatalogProductItem[] = useMemo(() => {
    return nurseriesList.map((n) => ({
      id: `nursery-${n.id}`,
      raw_id: n.id,
      name: `${n.name} (Certified Hi-Tech Nursery)`,
      category: 'Seeds & Seedlings',
      tag: 'Nursery Hub',
      tagBg: '#fef3c7',
      tagColor: '#b45309',
      brand: n.speciality || 'Govt Verified Nursery',
      rating: `${n.rating || 4.8} (${n.review_count || 120})`,
      subMarathi: `प्रमाणित रोपवाटिका • ${n.audit_badge || 'APMC Certified'}`,
      price: 350,
      originalPrice: 420,
      discountLabel: '15% OFF',
      stockStatus: `${(n.total_saplings_available || 50000).toLocaleString()} Saplings in Stock`,
      packSize: 'Booking / Supply Slot',
      shopName: n.name,
      shopDistance: `${n.district || 'Nashik'} (${n.address || ''})`,
      district: n.district,
      available_quantity: n.total_saplings_available || 50000,
      description: `APMC & MahaAgri certified hi-tech nursery in ${n.district}. Disease-free grafting and certified nursery audit score.`,
      imageUrl:
        n.image_url ||
        'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80',
    }));
  }, [nurseriesList]);

  // Real-time pool derivation based on active category
  const activePool: CatalogProductItem[] = useMemo(() => {
    if (selectedCategory === 'Fertilizers') {
      return fertilizersList;
    }
    if (selectedCategory === 'Seeds & Seedlings') {
      return [...seedsList, ...cropProducts, ...nurseryProducts];
    }
    if (selectedCategory === 'Pesticides') {
      return pesticideProducts;
    }
    // 'All' - Everything across seeds, fertilizers, crops, nurseries, and crop protection
    return [...seedsList, ...fertilizersList, ...cropProducts, ...nurseryProducts, ...pesticideProducts];
  }, [selectedCategory, fertilizersList, seedsList, cropProducts, nurseryProducts, pesticideProducts]);

  // Real-time filtering by search, stock, rating, and distance
  const filteredProducts = useMemo(() => {
    return activePool.filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          item.name.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          item.shopName.toLowerCase().includes(q) ||
          item.subMarathi.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (activeFilters.inStock && item.available_quantity <= 0) {
        return false;
      }
      if (activeFilters.rating4plus) {
        const numericRating = parseFloat(item.rating) || 0;
        if (numericRating < 4.0) return false;
      }
      if (activeFilters.within10km) {
        const distMatch = item.shopDistance.match(/([\d.]+)\s*km/);
        if (distMatch && parseFloat(distMatch[1]) > 10) return false;
      }
      return true;
    });
  }, [activePool, searchQuery, activeFilters]);

  // Real-time dynamic sorting on every single sort button click
  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    if (sortOption === 'price') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortOption === 'rating') {
      list.sort((a, b) => {
        const rA = parseFloat(a.rating) || 0;
        const rB = parseFloat(b.rating) || 0;
        return rB - rA;
      });
    } else {
      // popularity
      list.sort((a, b) => (b.available_quantity || 100) - (a.available_quantity || 100));
    }
    return list;
  }, [filteredProducts, sortOption]);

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
              <Text style={styles.locText}>
                {user?.district || 'Nashik'}, Maharashtra • 15 km
              </Text>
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

        {/* Search Bar Input (Empty by default) */}
        <View style={styles.searchBarBox}>
          <Ionicons name="search" size={20} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search inputs, seeds, fertilizers, nurseries..."
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={{ marginRight: 8 }}>
              <Ionicons name="close-circle" size={20} color="#64748b" />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity activeOpacity={0.7}>
            <Ionicons name="mic-outline" size={20} color="#15803d" />
          </TouchableOpacity>
        </View>

        {/* Real-time Results Counter & Info */}
        <View style={styles.resultsRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="compass-outline" size={14} color="#15803d" style={{ marginRight: 4 }} />
            <Text style={styles.resultsText}>
              Showing <Text style={{ fontWeight: '800' }}>{sortedProducts.length} items</Text> near {user?.district || 'Nashik'} (15 km)
            </Text>
          </View>
          <TouchableOpacity style={styles.toggleViewBtn} activeOpacity={0.7}>
            <Ionicons name="swap-horizontal" size={14} color="#15803d" />
          </TouchableOpacity>
        </View>

        {/* Horizontal Category Pills (Irrigation & Organic Removed) */}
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

          <TouchableOpacity
            style={styles.filtersBtn}
            onPress={() => {
              // Quick reset or toggle
              setActiveFilters({ within10km: false, inStock: false, rating4plus: false });
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="options-outline" size={15} color="#ffffff" />
            <Text style={styles.filtersBtnText}>
              Filters ({Object.values(activeFilters).filter(Boolean).length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Real-time Toggleable Filter Pills (None pre-selected) */}
        <View style={styles.activeTagsRow}>
          <TouchableOpacity
            style={[styles.filterTogglePill, activeFilters.within10km && styles.filterTogglePillActive]}
            onPress={() => setActiveFilters((p) => ({ ...p, within10km: !p.within10km }))}
            activeOpacity={0.7}
          >
            <Ionicons
              name={activeFilters.within10km ? 'checkmark-circle' : 'location-outline'}
              size={13}
              color={activeFilters.within10km ? '#ffffff' : '#475569'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.filterTogglePillText, activeFilters.within10km && styles.filterTogglePillTextActive]}>
              Within 10 km
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterTogglePill, activeFilters.inStock && styles.filterTogglePillActive]}
            onPress={() => setActiveFilters((p) => ({ ...p, inStock: !p.inStock }))}
            activeOpacity={0.7}
          >
            <Ionicons
              name={activeFilters.inStock ? 'checkmark-circle' : 'cube-outline'}
              size={13}
              color={activeFilters.inStock ? '#ffffff' : '#475569'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.filterTogglePillText, activeFilters.inStock && styles.filterTogglePillTextActive]}>
              In Stock
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterTogglePill, activeFilters.rating4plus && styles.filterTogglePillActive]}
            onPress={() => setActiveFilters((p) => ({ ...p, rating4plus: !p.rating4plus }))}
            activeOpacity={0.7}
          >
            <Ionicons
              name={activeFilters.rating4plus ? 'star' : 'star-outline'}
              size={13}
              color={activeFilters.rating4plus ? '#ffffff' : '#f59e0b'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.filterTogglePillText, activeFilters.rating4plus && styles.filterTogglePillTextActive]}>
              Rating 4.0+
            </Text>
          </TouchableOpacity>
        </View>

        {/* Loading Indicator */}
        {isLoading && !isRefreshing ? (
          <View style={{ paddingVertical: 30, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#15803d" />
            <Text style={{ marginTop: 8, fontSize: 13, color: '#64748b' }}>
              Loading Mandi &amp; Database Products...
            </Text>
          </View>
        ) : null}

        {/* Real-Time Database Products List */}
        <View style={styles.productsList}>
          {sortedProducts.length === 0 && !isLoading ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={48} color="#94a3b8" />
              <Text style={styles.emptyTitle}>No matching products found</Text>
              <Text style={styles.emptySub}>
                Try searching with another keyword or selecting a different category.
              </Text>
            </View>
          ) : (
            sortedProducts.map((prod) => (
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
                      <Text style={styles.brandText} numberOfLines={1}>{prod.brand}</Text>
                      <View style={styles.ratingRow}>
                        <Ionicons name="star" size={12} color="#f59e0b" />
                        <Text style={styles.ratingText}>{prod.rating}</Text>
                      </View>
                    </View>

                    <Text style={styles.cardTitle} numberOfLines={2}>{prod.name}</Text>
                    <Text style={styles.cardSubMarathi} numberOfLines={1}>{prod.subMarathi}</Text>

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
                  <Text style={styles.shopLocationText} numberOfLines={1}>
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
            ))
          )}
        </View>

        <View style={{ height: 30 }} />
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
    padding: 6,
    marginRight: 6,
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
    fontWeight: '900',
    color: '#0f172a',
  },
  farmerPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
  },
  farmerPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#15803d',
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
  },
  locText: {
    fontSize: 11,
    color: '#64748b',
    marginLeft: 3,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#ef4444',
  },
  scrollContent: {
    paddingBottom: 80,
  },
  titleSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  mainTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#0f172a',
  },
  subTitleText: {
    fontSize: 11.5,
    color: '#64748b',
    marginTop: 2,
  },
  kisanVerifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  greenCircleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
    marginRight: 5,
  },
  kisanVerifiedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065f46',
  },
  searchBarBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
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
  resultsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  resultsText: {
    fontSize: 12,
    color: '#475569',
  },
  toggleViewBtn: {
    padding: 4,
  },
  catPillsScroll: {
    paddingLeft: 16,
    marginBottom: 10,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginRight: 8,
  },
  catPillActive: {
    backgroundColor: '#15803d',
    borderColor: '#15803d',
  },
  catPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  catPillTextActive: {
    color: '#ffffff',
  },
  sortFilterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sortDropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
  },
  sortDropdownText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  filtersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 5,
  },
  filtersBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  activeTagsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 12,
    flexWrap: 'wrap',
    gap: 6,
  },
  filterTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  filterTogglePillActive: {
    backgroundColor: '#15803d',
    borderColor: '#15803d',
  },
  filterTogglePillText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  filterTogglePillTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1e293b',
    marginTop: 10,
  },
  emptySub: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 4,
  },
  productsList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  catalogCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
  },
  cardImageCol: {
    width: 90,
    height: 90,
    borderRadius: 8,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  cardTag: {
    position: 'absolute',
    top: 5,
    left: 5,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  cardTagText: {
    fontSize: 8.5,
    fontWeight: '800',
    textTransform: 'uppercase',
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
    maxWidth: '65%',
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
    flex: 1,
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
