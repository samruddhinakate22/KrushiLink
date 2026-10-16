import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { apiService, CropItem } from '@/services/apiService';
import { LoadingStateView, EmptyStateView } from '@/components/AppStateScreens';

interface ChooseVarietyViewProps {
  cropName: string;
  onBack: () => void;
  onSelectVariety: (crop: CropItem) => void;
  onCompareVarieties: (cropName: string) => void;
}

export const ChooseVarietyView: React.FC<ChooseVarietyViewProps> = ({
  cropName,
  onBack,
  onSelectVariety,
  onCompareVarieties,
}) => {
  const [varieties, setVarieties] = useState<CropItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchVarieties = async () => {
      setIsLoading(true);
      try {
        const list = await apiService.getCrops(undefined, cropName);
        setVarieties(list);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchVarieties();
  }, [cropName]);

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title={`${cropName} Varieties`} subtitle="ICAR Audited Cultivars" />

      {/* Top Action Bar */}
      <View style={styles.topBanner}>
        <View>
          <Text style={styles.bannerTitle}>Select Cultivar / वाण</Text>
          <Text style={styles.bannerSub}>Compare yield & root grades for {cropName}</Text>
        </View>
        <TouchableOpacity
          style={styles.compareBtn}
          onPress={() => onCompareVarieties(cropName)}
          activeOpacity={0.8}
        >
          <Ionicons name="git-compare" size={16} color="#ffffff" />
          <Text style={styles.compareBtnText}>Compare All</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <LoadingStateView message={`Loading available ${cropName} varieties...`} />
      ) : varieties.length === 0 ? (
        <EmptyStateView
          title="No Varieties Found"
          message={`Currently no separate registered cultivars found for ${cropName}.`}
          actionText="Back to Crop Catalog"
          onAction={onBack}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {varieties.map((item) => (
            <View key={item.id} style={styles.varietyCard}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.varietyTitle}>{item.variety}</Text>
                  <Text style={styles.cropSub}>{item.name}</Text>
                </View>
                <View style={styles.gradeBadge}>
                  <Text style={styles.gradeText}>{item.root_health_grade}</Text>
                </View>
              </View>

              <Text style={styles.descriptionText}>{item.description}</Text>

              {/* Specs Grid */}
              <View style={styles.specsGrid}>
                <View style={styles.specBox}>
                  <Text style={styles.specLabel}>Rootstock Age</Text>
                  <Text style={styles.specVal}>{item.age_months} Months</Text>
                </View>
                <View style={styles.specBox}>
                  <Text style={styles.specLabel}>Soil Fit</Text>
                  <Text style={styles.specVal}>{item.soil_compatibility}</Text>
                </View>
                <View style={styles.specBox}>
                  <Text style={styles.specLabel}>Season Fit</Text>
                  <Text style={styles.specVal}>{item.season}</Text>
                </View>
                <View style={styles.specBox}>
                  <Text style={styles.specLabel}>Nursery Hub</Text>
                  <Text style={styles.specVal}>{item.nursery_district}</Text>
                </View>
              </View>

              {/* Price & Action Row */}
              <View style={styles.bottomRow}>
                <View>
                  <Text style={styles.priceAmount}>₹{item.discount_price || item.price_per_plant}</Text>
                  <Text style={styles.priceUnit}>Per Certified Sapling (Min. {item.min_order_qty} pcs)</Text>
                </View>

                <TouchableOpacity
                  style={styles.bookBtn}
                  onPress={() => onSelectVariety(item)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.bookBtnText}>Select & Book</Text>
                  <Ionicons name="arrow-forward" size={14} color="#ffffff" />
                </TouchableOpacity>
              </View>
            </View>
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
  topBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#064e3b',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
  bannerSub: {
    fontSize: 11,
    color: '#a7f3d0',
    marginTop: 1,
  },
  compareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#107c41',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 6,
  },
  compareBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  varietyCard: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  varietyTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0f172a',
  },
  cropSub: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
    marginTop: 1,
  },
  gradeBadge: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  gradeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#107c41',
  },
  descriptionText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 17,
    marginVertical: 8,
  },
  specsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 10,
    gap: 8,
    marginBottom: 12,
  },
  specBox: {
    width: '47%',
  },
  specLabel: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  specVal: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1e293b',
    marginTop: 1,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 10,
  },
  priceAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: '#064e3b',
  },
  priceUnit: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  bookBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    gap: 6,
  },
  bookBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
});
