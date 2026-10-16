import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { apiService, NurseryItem } from '@/services/apiService';
import { LoadingStateView, EmptyStateView } from '@/components/AppStateScreens';

interface NearbyNurseriesViewProps {
  onBack: () => void;
  onSelectNursery: (nurseryId: number | string) => void;
}

export const NearbyNurseriesView: React.FC<NearbyNurseriesViewProps> = ({
  onBack,
  onSelectNursery,
}) => {
  const [nurseries, setNurseries] = useState<NurseryItem[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const districts = ['All', 'Nashik', 'Pune', 'Solapur', 'Satara', 'Ahmednagar', 'Kolhapur'];

  const fetchNurseries = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getNurseries(
        selectedDistrict === 'All' ? undefined : selectedDistrict,
        searchQuery || undefined
      );
      setNurseries(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNurseries();
  }, [selectedDistrict, searchQuery]);

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title="Nearby Nurseries" subtitle="Govt. Audited & Certified Hubs" />

      {/* Search and Location Filter Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search nursery name, location, taluka..."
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

        {/* View Mode Toggle: List vs Map */}
        <View style={styles.toggleRow}>
          <View style={styles.districtScrollWrap}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.districtScroll}>
              {districts.map((dist) => (
                <TouchableOpacity
                  key={dist}
                  style={[styles.distPill, selectedDistrict === dist && styles.distPillActive]}
                  onPress={() => setSelectedDistrict(dist)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.distText, selectedDistrict === dist && styles.distTextActive]}>
                    {dist}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.modeSwitch}>
            <TouchableOpacity
              style={[styles.modeBtn, viewMode === 'list' && styles.modeBtnActive]}
              onPress={() => setViewMode('list')}
            >
              <Ionicons name="list" size={16} color={viewMode === 'list' ? '#107c41' : '#64748b'} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeBtn, viewMode === 'map' && styles.modeBtnActive]}
              onPress={() => setViewMode('map')}
            >
              <Ionicons name="map" size={16} color={viewMode === 'map' ? '#107c41' : '#64748b'} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Main Content Area */}
      {isLoading ? (
        <LoadingStateView message="Locating certified nurseries and stock coordinates..." />
      ) : nurseries.length === 0 ? (
        <EmptyStateView
          title="No Nurseries Found"
          message="No ICAR-audited nurseries matched your district selection. Try selecting 'All' districts."
          actionText="Show All Districts"
          onAction={() => {
            setSelectedDistrict('All');
            setSearchQuery('');
          }}
        />
      ) : viewMode === 'map' ? (
        /* Rich Map Interactive Representation */
        <View style={styles.mapContainer}>
          <View style={styles.mapHeaderBanner}>
            <Ionicons name="navigate-circle" size={18} color="#107c41" />
            <Text style={styles.mapBannerText}>
              Interactive Nursery GPS Radar ({nurseries.length} Verified Hubs)
            </Text>
          </View>

          {/* Map Grid Simulation */}
          <View style={styles.mapVisualBox}>
            <View style={styles.radarRing1} />
            <View style={styles.radarRing2} />
            <View style={styles.centerUserPin}>
              <Ionicons name="radio-button-on" size={24} color="#0284c7" />
              <Text style={styles.userPinLabel}>Your Farm</Text>
            </View>

            {nurseries.map((n, idx) => {
              const offsets = [
                { top: '20%', left: '25%' },
                { top: '35%', right: '20%' },
                { bottom: '25%', left: '30%' },
                { bottom: '30%', right: '25%' },
              ];
              const pos = offsets[idx % offsets.length] as any;
              return (
                <TouchableOpacity
                  key={n.id}
                  style={[styles.nurseryMapPin, pos]}
                  onPress={() => onSelectNursery(n.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.pinCircle}>
                    <Ionicons name="leaf" size={14} color="#ffffff" />
                  </View>
                  <View style={styles.pinBubble}>
                    <Text style={styles.pinName} numberOfLines={1}>{n.name}</Text>
                    <Text style={styles.pinRating}>★ {n.rating}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Bottom Selected List in Map View */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mapBottomScroll}>
            {nurseries.map((n) => (
              <TouchableOpacity
                key={n.id}
                style={styles.mapCardItem}
                onPress={() => onSelectNursery(n.id)}
                activeOpacity={0.85}
              >
                <View style={styles.mapCardTop}>
                  <Text style={styles.mapCardName} numberOfLines={1}>{n.name}</Text>
                  <Text style={styles.mapCardRating}>★ {n.rating}</Text>
                </View>
                <Text style={styles.mapCardDist}>📍 {n.district} • {n.total_saplings_available} Saplings</Text>
                <Text style={styles.mapCardTap}>Tap to view audit & inventory →</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      ) : (
        /* Regular List View */
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.listHeaderCount}>
            Found {nurseries.length} ICAR verified nurseries in {selectedDistrict === 'All' ? 'Maharashtra' : selectedDistrict}
          </Text>

          {nurseries.map((nursery) => (
            <TouchableOpacity
              key={nursery.id}
              style={styles.nurseryCard}
              onPress={() => onSelectNursery(nursery.id)}
              activeOpacity={0.85}
            >
              <View style={styles.cardTop}>
                <View style={styles.auditBadge}>
                  <Ionicons name="shield-checkmark" size={12} color="#15803d" />
                  <Text style={styles.auditBadgeText}>{nursery.audit_badge || 'ICAR Certified'}</Text>
                </View>
                <View style={styles.ratingWrap}>
                  <Ionicons name="star" size={12} color="#b45309" />
                  <Text style={styles.ratingVal}>{nursery.rating}</Text>
                  <Text style={styles.reviewCount}>({nursery.review_count})</Text>
                </View>
              </View>

              <Text style={styles.nurseryTitle}>{nursery.name}</Text>
              <Text style={styles.nurseryOwner}>Proprietor: {nursery.owner_name} • Lic: {nursery.license_no}</Text>
              <Text style={styles.nurseryAddress}>📍 {nursery.address}, {nursery.district}</Text>

              {/* Speciality Banner */}
              <View style={styles.specialityBox}>
                <Ionicons name="sparkles" size={12} color="#107c41" />
                <Text style={styles.specialityText} numberOfLines={1}>
                  Speciality: {nursery.speciality}
                </Text>
              </View>

              {/* Footer */}
              <View style={styles.cardFooter}>
                <View>
                  <Text style={styles.stockCount}>
                    📦 {nursery.total_saplings_available.toLocaleString()} Saplings Ready
                  </Text>
                  <Text style={styles.climateTag}>Certified Rootstock</Text>
                </View>

                <View style={styles.viewInventoryBtn}>
                  <Text style={styles.viewInventoryText}>View Catalog</Text>
                  <Ionicons name="arrow-forward" size={14} color="#ffffff" />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  searchSection: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  districtScrollWrap: {
    flex: 1,
    marginRight: 8,
  },
  districtScroll: {
    gap: 6,
  },
  distPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  distPillActive: {
    backgroundColor: '#107c41',
    borderColor: '#107c41',
  },
  distText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  distTextActive: {
    color: '#ffffff',
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    padding: 2,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  modeBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  modeBtnActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 12,
  },
  listHeaderCount: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
    marginBottom: 4,
  },
  nurseryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  auditBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  auditBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  ratingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#b45309',
  },
  reviewCount: {
    fontSize: 11,
    color: '#64748b',
  },
  nurseryTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 2,
  },
  nurseryOwner: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  nurseryAddress: {
    fontSize: 11,
    color: '#334155',
    marginTop: 2,
  },
  specialityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
    marginVertical: 10,
  },
  specialityText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#065f46',
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 10,
  },
  stockCount: {
    fontSize: 12,
    fontWeight: '800',
    color: '#059669',
  },
  climateTag: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  viewInventoryBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  viewInventoryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  mapContainer: {
    flex: 1,
    backgroundColor: '#e2e8f0',
    position: 'relative',
  },
  mapHeaderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#cbd5e1',
  },
  mapBannerText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  mapVisualBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dbeafe',
    position: 'relative',
  },
  radarRing1: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: 'rgba(2, 132, 199, 0.25)',
  },
  radarRing2: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    borderWidth: 1,
    borderColor: 'rgba(2, 132, 199, 0.15)',
  },
  centerUserPin: {
    alignItems: 'center',
  },
  userPinLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0369a1',
    marginTop: 2,
  },
  nurseryMapPin: {
    position: 'absolute',
    alignItems: 'center',
  },
  pinCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#107c41',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  pinBubble: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 2,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
  },
  pinName: {
    fontSize: 9,
    fontWeight: '800',
    color: '#0f172a',
    maxWidth: 90,
  },
  pinRating: {
    fontSize: 8,
    fontWeight: '700',
    color: '#b45309',
  },
  mapBottomScroll: {
    position: 'absolute',
    bottom: 20,
    left: 10,
    right: 10,
  },
  mapCardItem: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    marginRight: 10,
    width: 220,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  mapCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mapCardName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    flex: 1,
  },
  mapCardRating: {
    fontSize: 11,
    fontWeight: '800',
    color: '#b45309',
  },
  mapCardDist: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 4,
  },
  mapCardTap: {
    fontSize: 10,
    fontWeight: '700',
    color: '#107c41',
    marginTop: 6,
  },
});
