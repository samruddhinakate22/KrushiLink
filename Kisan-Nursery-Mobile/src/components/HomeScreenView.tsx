import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { useAuth } from '@/context/AuthContext';
import { apiService, CropItem, NurseryItem } from '@/services/apiService';

interface HomeScreenViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const HomeScreenView: React.FC<HomeScreenViewProps> = ({ onNavigate }) => {
  const { user, logout, t } = useAuth();
  const [nurseries, setNurseries] = useState<NurseryItem[]>([]);
  const [crops, setCrops] = useState<CropItem[]>([]);
  const [soilData, setSoilData] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const fetchHomeData = async () => {
    try {
      const [nList, cList, sData] = await Promise.all([
        apiService.getNurseries(user?.district || undefined),
        apiService.getCrops(undefined, searchQuery || undefined, user?.district || undefined),
        apiService.getSoilRecommendations(user?.district || 'Kolhapur'),
      ]);
      setNurseries(nList);
      setCrops(cList);
      setSoilData(sData);
    } catch (err) {
      console.error('Home data error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHomeData();
  }, [searchQuery, user?.district]);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchHomeData();
  };

  return (
    <View style={styles.container}>
      {/* Brand Header */}
      <HeaderBrand showLanguageSelector={true} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#107c41']} />}
      >
        {/* Farmer Profile Greeting Banner */}
        <View style={styles.profileHeader}>
          <TouchableOpacity style={styles.profileLeft} onPress={() => onNavigate('profile')}>
            <View style={styles.avatarCircle}>
              {user?.avatar_url ? (
                <Image source={{ uri: user.avatar_url }} style={styles.avatarImg} />
              ) : (
                <Ionicons name="person" size={22} color="#107c41" />
              )}
            </View>
            <View>
              <Text style={styles.greetingTitle}>
                {user?.name || 'Farmer Member'} 🌾
              </Text>
              <View style={styles.locationPill}>
                <Ionicons name="location" size={12} color="#15803d" />
                <Text style={styles.locationPillText}>
                  {user?.district || 'Nashik'}, Maharashtra
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.headerIconsRight}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => onNavigate('notifications')}>
              <Ionicons name="notifications-outline" size={20} color="#1e293b" />
              <View style={styles.notifBadge} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.iconBtn} onPress={() => onNavigate('saved_locations')}>
              <Ionicons name="bookmark-outline" size={20} color="#1e293b" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Live Weather & Satellite Soil Intelligence Card */}
        {soilData && (
          <View style={styles.weatherCard}>
            <View style={styles.weatherCardTop}>
              <View style={styles.satelliteLiveTag}>
                <View style={styles.greenDot} />
                <Text style={styles.satelliteText}>ISRO Bhoomi & Satellite Sync</Text>
              </View>
              <Text style={styles.weatherCondition}>{soilData.weather}</Text>
            </View>

            <Text style={styles.soilName}>{soilData.soil_type}</Text>
            <Text style={styles.soilAdvice}>
              Optimal season for root-hardened pomegranate & grafted mango rootstocks.
            </Text>

            <TouchableOpacity
              style={styles.aiAdvisorBtn}
              onPress={() => onNavigate('ai_recommendations')}
              activeOpacity={0.85}
            >
              <Ionicons name="sparkles" size={16} color="#ffffff" />
              <Text style={styles.aiAdvisorBtnText}>Try AI Crop Suitability Advisor</Text>
              <Ionicons name="arrow-forward" size={14} color="#ffffff" />
            </TouchableOpacity>
          </View>
        )}

        {/* Search Bar */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#94a3b8" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search crops, grafted varieties or nurseries..."
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#94a3b8" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Quick Action Hub */}
        <Text style={styles.sectionTitle}>Agrarian Services</Text>
        <View style={styles.quickActionGrid}>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: '#ecfdf5' }]}
            onPress={() => onNavigate('choose_crop')}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#d1fae5' }]}>
              <Ionicons name="leaf" size={22} color="#107c41" />
            </View>
            <Text style={styles.actionCardTitle}>Choose Crop</Text>
            <Text style={styles.actionCardSub}>Verified Cultivars</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: '#fef3e2' }]}
            onPress={() => onNavigate('nearby_nurseries')}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#fed7aa' }]}>
              <Ionicons name="map" size={22} color="#c25e00" />
            </View>
            <Text style={styles.actionCardTitle}>Nearby Nurseries</Text>
            <Text style={styles.actionCardSub}>Map & Distance</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: '#f0fdf4' }]}
            onPress={() => onNavigate('compare_varieties')}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#bbf7d0' }]}>
              <Ionicons name="git-compare" size={22} color="#15803d" />
            </View>
            <Text style={styles.actionCardTitle}>Compare Varieties</Text>
            <Text style={styles.actionCardSub}>Yield & Root Health</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: '#e0f2fe' }]}
            onPress={() => onNavigate('my_orders')}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#bae6fd' }]}>
              <Ionicons name="cube" size={22} color="#0284c7" />
            </View>
            <Text style={styles.actionCardTitle}>My Orders</Text>
            <Text style={styles.actionCardSub}>Live Escrow Track</Text>
          </TouchableOpacity>
        </View>

        {/* Section: Verified Hi-Tech Nurseries Carousel */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionTitle}>Verified Hi-Tech Nurseries</Text>
            <Text style={styles.sectionSub}>Govt. Audited & ICAR Certified Partners</Text>
          </View>
          <TouchableOpacity onPress={() => onNavigate('nearby_nurseries')}>
            <Text style={styles.seeAllLink}>View All ({nurseries.length})</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.nurseriesScroll}>
          {nurseries.map((nursery) => (
            <TouchableOpacity
              key={nursery.id}
              style={styles.nurseryCard}
              onPress={() => onNavigate('nursery_details', { nurseryId: nursery.id })}
              activeOpacity={0.8}
            >
              <View style={styles.nurseryCardHeader}>
                <View style={styles.nurseryBadgeRow}>
                  <Ionicons name="shield-checkmark" size={14} color="#107c41" />
                  <Text style={styles.nurseryBadgeText}>Govt. Audited</Text>
                </View>
                <Text style={styles.ratingText}>★ {nursery.rating}</Text>
              </View>

              <Text style={styles.nurseryName} numberOfLines={1}>{nursery.name}</Text>
              <Text style={styles.nurseryLocation}>📍 {nursery.district}, Maharashtra</Text>
              <Text style={styles.nurserySpeciality} numberOfLines={2}>{nursery.speciality}</Text>

              <View style={styles.nurseryFooter}>
                <Text style={styles.stockCountText}>
                  📦 {nursery.total_saplings_available.toLocaleString()} Saplings Ready
                </Text>
                <Ionicons name="chevron-forward" size={16} color="#107c41" />
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Section: Certified Saplings Catalog */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionTitle}>Season Ready Seedlings</Text>
            <Text style={styles.sectionSub}>True-to-Type Root-Hardened Stock</Text>
          </View>
          <TouchableOpacity onPress={() => onNavigate('choose_crop')}>
            <Text style={styles.seeAllLink}>All Crops</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <ActivityIndicator size="large" color="#107c41" style={{ marginVertical: 20 }} />
        ) : (
          <View style={styles.cropsGrid}>
            {crops.map((crop) => (
              <View key={crop.id} style={styles.cropCard}>
                <View style={styles.cropImageWrap}>
                  {crop.image_url ? (
                    <Image source={{ uri: crop.image_url }} style={styles.cropImg} resizeMode="cover" />
                  ) : (
                    <Ionicons name="leaf" size={40} color="#107c41" />
                  )}
                  <View style={styles.gradeTag}>
                    <Text style={styles.gradeTagText}>{crop.root_health_grade}</Text>
                  </View>
                </View>

                <View style={styles.cropBody}>
                  <Text style={styles.cropTitle}>{crop.name}</Text>
                  <Text style={styles.cropVariety}>{crop.variety}</Text>
                  <Text style={styles.nurserySupplier}>By {crop.nursery_name}</Text>

                  <View style={styles.priceContainer}>
                    <View>
                      <Text style={styles.priceVal}>
                        ₹{crop.discount_price || crop.price_per_plant}
                      </Text>
                      <Text style={styles.pricePerPlant}>Per Sapling</Text>
                    </View>
                    <Text style={styles.minOrderTag}>Min. {crop.min_order_qty} pcs</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.bookNowBtn}
                    onPress={() => onNavigate('review_booking', { crop })}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.bookNowBtnText}>Book with Escrow</Text>
                    <Ionicons name="arrow-forward" size={14} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0fdf4',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 40,
  },
  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1ead7',
    marginBottom: 14,
    shadowColor: '#107c41',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e6f7ec',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#a7f3d0',
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  greetingTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#064e3b',
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locationPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#15803d',
  },
  headerIconsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    position: 'relative',
  },
  notifBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#dc2626',
  },
  weatherCard: {
    backgroundColor: '#064e3b',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#064e3b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  weatherCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  satelliteLiveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34d399',
  },
  satelliteText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ecfdf5',
  },
  weatherCondition: {
    fontSize: 12,
    fontWeight: '600',
    color: '#a7f3d0',
  },
  soilName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
    marginTop: 4,
  },
  soilAdvice: {
    fontSize: 11,
    color: '#d1fae5',
    marginTop: 2,
    marginBottom: 12,
    lineHeight: 16,
  },
  aiAdvisorBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    gap: 8,
  },
  aiAdvisorBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.3,
  },
  sectionSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 18,
    marginBottom: 10,
  },
  seeAllLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#107c41',
  },
  quickActionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
    marginBottom: 8,
  },
  actionCard: {
    width: '48%',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
  },
  actionIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionCardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  actionCardSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  nurseriesScroll: {
    marginBottom: 6,
  },
  nurseryCard: {
    width: 230,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 14,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#d1ead7',
    elevation: 2,
  },
  nurseryCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  nurseryBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  nurseryBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#b45309',
  },
  nurseryName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  nurseryLocation: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  nurserySpeciality: {
    fontSize: 11,
    color: '#334155',
    marginVertical: 6,
    lineHeight: 15,
  },
  nurseryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 8,
    marginTop: 4,
  },
  stockCountText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  cropsGrid: {
    gap: 12,
    marginTop: 4,
  },
  cropCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#d1ead7',
    elevation: 3,
    marginBottom: 12,
  },
  cropImageWrap: {
    height: 150,
    backgroundColor: '#ecfdf5',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cropImg: {
    width: '100%',
    height: '100%',
  },
  gradeTag: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(16, 124, 65, 0.95)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  gradeTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
  },
  cropBody: {
    padding: 14,
  },
  cropTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  cropVariety: {
    fontSize: 13,
    color: '#15803d',
    fontWeight: '600',
    marginTop: 2,
  },
  nurserySupplier: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 10,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 10,
    marginBottom: 12,
  },
  priceVal: {
    fontSize: 18,
    fontWeight: '900',
    color: '#064e3b',
  },
  pricePerPlant: {
    fontSize: 10,
    color: '#64748b',
  },
  minOrderTag: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '700',
  },
  bookNowBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  bookNowBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
});
