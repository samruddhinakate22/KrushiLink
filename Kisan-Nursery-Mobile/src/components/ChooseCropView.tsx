import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { apiService, CropItem } from '@/services/apiService';
import { LoadingStateView, EmptyStateView } from '@/components/AppStateScreens';

interface ChooseCropViewProps {
  onBack: () => void;
  onSelectCrop: (crop: CropItem) => void;
}

export const ChooseCropView: React.FC<ChooseCropViewProps> = ({ onBack, onSelectCrop }) => {
  const [crops, setCrops] = useState<CropItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const categories = ['All', 'Fruit', 'Vegetable', 'Cash Crops', 'Floriculture'];

  const fetchCrops = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getCrops(
        selectedCategory === 'All' ? undefined : selectedCategory,
        searchQuery || undefined
      );
      setCrops(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, [selectedCategory, searchQuery]);

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title="Select Crop" subtitle="Certified & True-to-Type Stock" />

      {/* Search Input Bar */}
      <View style={styles.searchBarWrap}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search crop name, cultivar variety..."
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
      </View>

      {/* Category Horizontal Filter Pills */}
      <View style={styles.categoriesWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.catPill, selectedCategory === cat && styles.catPillActive]}
              onPress={() => setSelectedCategory(cat)}
              activeOpacity={0.8}
            >
              <Text style={[styles.catText, selectedCategory === cat && styles.catTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Main List */}
      {isLoading ? (
        <LoadingStateView message="Loading verified crop cultivars from database..." />
      ) : crops.length === 0 ? (
        <EmptyStateView
          title="No Crops Found"
          message="No certified seedlings match your search query. Try searching for Pomegranate, Mango, or Guava."
          actionText="Reset Search"
          onAction={() => {
            setSearchQuery('');
            setSelectedCategory('All');
          }}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.countText}>Showing {crops.length} certified seedling varieties</Text>

          {crops.map((crop) => (
            <TouchableOpacity
              key={crop.id}
              style={styles.cropCard}
              onPress={() => onSelectCrop(crop)}
              activeOpacity={0.85}
            >
              <View style={styles.cardImageContainer}>
                {crop.image_url ? (
                  <Image source={{ uri: crop.image_url }} style={styles.cropImage} resizeMode="cover" />
                ) : (
                  <Ionicons name="leaf" size={40} color="#107c41" />
                )}
                <View style={styles.certBadge}>
                  <Ionicons name="shield-checkmark" size={12} color="#ffffff" />
                  <Text style={styles.certBadgeText}>ICAR Certified</Text>
                </View>
              </View>

              <View style={styles.cardBody}>
                <View style={styles.titleRow}>
                  <Text style={styles.cropName}>{crop.name}</Text>
                  <Text style={styles.priceTag}>₹{crop.discount_price || crop.price_per_plant}</Text>
                </View>

                <Text style={styles.varietyName}>Cultivar: {crop.variety}</Text>
                <Text style={styles.nurseryName}>📍 {crop.nursery_name} ({crop.nursery_district})</Text>

                {/* Specs Badges */}
                <View style={styles.specsRow}>
                  <View style={styles.specPill}>
                    <Text style={styles.specText}>Root Grade: {crop.root_health_grade}</Text>
                  </View>
                  <View style={styles.specPill}>
                    <Text style={styles.specText}>Age: {crop.age_months} Months</Text>
                  </View>
                  <View style={styles.specPill}>
                    <Text style={styles.specText}>Min: {crop.min_order_qty} pcs</Text>
                  </View>
                </View>

                {/* Action CTA */}
                <View style={styles.cardActionRow}>
                  <Text style={styles.stockAvailable}>
                    📦 {crop.available_quantity.toLocaleString()} in stock
                  </Text>
                  <View style={styles.selectBtn}>
                    <Text style={styles.selectBtnText}>Select Variety</Text>
                    <Ionicons name="arrow-forward" size={14} color="#ffffff" />
                  </View>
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
  searchBarWrap: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
    backgroundColor: '#ffffff',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
  },
  categoriesWrap: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingVertical: 10,
  },
  catScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  catPillActive: {
    backgroundColor: '#107c41',
    borderColor: '#107c41',
  },
  catText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  catTextActive: {
    color: '#ffffff',
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 12,
  },
  countText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
    marginBottom: 4,
  },
  cropCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardImageContainer: {
    height: 140,
    backgroundColor: '#ecfdf5',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cropImage: {
    width: '100%',
    height: '100%',
  },
  certBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 124, 65, 0.95)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  certBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
  },
  cardBody: {
    padding: 14,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cropName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
  },
  priceTag: {
    fontSize: 16,
    fontWeight: '900',
    color: '#107c41',
  },
  varietyName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803d',
    marginTop: 2,
  },
  nurseryName: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 8,
  },
  specsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  specPill: {
    backgroundColor: '#f8fafc',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  specText: {
    fontSize: 10,
    color: '#334155',
    fontWeight: '600',
  },
  cardActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 10,
  },
  stockAvailable: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  selectBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  selectBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
});
