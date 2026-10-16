import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { apiService, CropItem } from '@/services/apiService';
import { LoadingStateView, EmptyStateView } from '@/components/AppStateScreens';

interface CompareVarietiesViewProps {
  initialCropName?: string;
  onBack: () => void;
  onSelectForBooking: (crop: CropItem) => void;
}

export const CompareVarietiesView: React.FC<CompareVarietiesViewProps> = ({
  initialCropName = 'Pomegranate',
  onBack,
  onSelectForBooking,
}) => {
  const [allCrops, setAllCrops] = useState<CropItem[]>([]);
  const [itemA, setItemA] = useState<CropItem | null>(null);
  const [itemB, setItemB] = useState<CropItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadCrops = async () => {
      setIsLoading(true);
      try {
        const list = await apiService.getCrops();
        setAllCrops(list);

        // Find varieties matching initialCropName or default top 2
        const matching = list.filter((c) =>
          c.name.toLowerCase().includes(initialCropName.toLowerCase())
        );

        if (matching.length >= 2) {
          setItemA(matching[0]);
          setItemB(matching[1]);
        } else if (list.length >= 2) {
          setItemA(list[0]);
          setItemB(list[1]);
        } else if (list.length === 1) {
          setItemA(list[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    loadCrops();
  }, [initialCropName]);

  if (isLoading) return <LoadingStateView message="Loading cultivar comparison matrix..." />;

  if (!itemA || !itemB) {
    return (
      <EmptyStateView
        title="Comparison Unavailable"
        message="Need at least 2 varieties in database to generate side-by-side comparison."
        actionText="Go Back"
        onAction={onBack}
      />
    );
  }

  const comparisonRows = [
    {
      label: 'Root Health Grade',
      valA: itemA.root_health_grade,
      valB: itemB.root_health_grade,
      badge: true,
    },
    {
      label: 'Price per Plant',
      valA: `₹${itemA.discount_price || itemA.price_per_plant}`,
      valB: `₹${itemB.discount_price || itemB.price_per_plant}`,
      highlight: true,
    },
    {
      label: 'Sapling Age',
      valA: `${itemA.age_months} Months`,
      valB: `${itemB.age_months} Months`,
    },
    {
      label: 'Soil Fit',
      valA: itemA.soil_compatibility,
      valB: itemB.soil_compatibility,
    },
    {
      label: 'Optimal Season',
      valA: itemA.season,
      valB: itemB.season,
    },
    {
      label: 'Min Order Qty',
      valA: `${itemA.min_order_qty} pcs`,
      valB: `${itemB.min_order_qty} pcs`,
    },
    {
      label: 'Nursery Hub',
      valA: `${itemA.nursery_district}`,
      valB: `${itemB.nursery_district}`,
    },
  ];

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title="Compare Cultivars" subtitle="Scientific Side-by-Side Matrix" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header with 2 compared varieties */}
        <View style={styles.topHeaders}>
          {/* Card A */}
          <View style={styles.cultivarCard}>
            <View style={styles.varietyBadgeA}>
              <Text style={styles.varietyBadgeText}>Option A</Text>
            </View>
            <Text style={styles.headerCropName}>{itemA.name}</Text>
            <Text style={styles.headerVarietyName}>{itemA.variety}</Text>
            <Text style={styles.headerNursery}>{itemA.nursery_name}</Text>

            <TouchableOpacity
              style={styles.bookOptionBtn}
              onPress={() => onSelectForBooking(itemA)}
              activeOpacity={0.85}
            >
              <Text style={styles.bookOptionText}>Select Option A</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.vsBadge}>
            <Text style={styles.vsText}>VS</Text>
          </View>

          {/* Card B */}
          <View style={styles.cultivarCard}>
            <View style={styles.varietyBadgeB}>
              <Text style={styles.varietyBadgeText}>Option B</Text>
            </View>
            <Text style={styles.headerCropName}>{itemB.name}</Text>
            <Text style={styles.headerVarietyName}>{itemB.variety}</Text>
            <Text style={styles.headerNursery}>{itemB.nursery_name}</Text>

            <TouchableOpacity
              style={[styles.bookOptionBtn, { backgroundColor: '#0284c7' }]}
              onPress={() => onSelectForBooking(itemB)}
              activeOpacity={0.85}
            >
              <Text style={styles.bookOptionText}>Select Option B</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Comparison Matrix Table */}
        <View style={styles.matrixTable}>
          <View style={styles.tableHeader}>
            <Ionicons name="stats-chart" size={14} color="#107c41" />
            <Text style={styles.tableHeaderTitle}>Agronomic Specification Matrix</Text>
          </View>

          {comparisonRows.map((row, index) => (
            <View key={index} style={[styles.matrixRow, index % 2 === 1 && styles.matrixRowAlt]}>
              <Text style={styles.rowLabel}>{row.label}</Text>
              <View style={styles.rowValues}>
                <View style={styles.valCol}>
                  <Text
                    style={[
                      styles.valText,
                      row.highlight && styles.highlightText,
                      row.badge && styles.badgeStyle,
                    ]}
                  >
                    {row.valA}
                  </Text>
                </View>
                <View style={styles.valDivider} />
                <View style={styles.valCol}>
                  <Text
                    style={[
                      styles.valText,
                      row.highlight && styles.highlightText,
                      row.badge && styles.badgeStyle,
                    ]}
                  >
                    {row.valB}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Quick Switch Cultivar Dropdown Area */}
        <View style={styles.switchSection}>
          <Text style={styles.switchTitle}>Switch Varieties from Catalog</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.switchScroll}>
            {allCrops.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={[
                  styles.switchPill,
                  (itemA.id === c.id || itemB.id === c.id) && styles.switchPillSelected,
                ]}
                onPress={() => {
                  if (itemA.id === c.id || itemB.id === c.id) return;
                  setItemB(c);
                }}
              >
                <Text style={styles.switchPillText}>
                  {c.name} ({c.variety})
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  topHeaders: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  cultivarCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  varietyBadgeA: {
    backgroundColor: '#107c41',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
  },
  varietyBadgeB: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
  },
  varietyBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#ffffff',
  },
  headerCropName: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
    textAlign: 'center',
  },
  headerVarietyName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803d',
    textAlign: 'center',
    marginTop: 2,
  },
  headerNursery: {
    fontSize: 10,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 2,
    marginBottom: 10,
  },
  bookOptionBtn: {
    backgroundColor: '#107c41',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  bookOptionText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  vsBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#064e3b',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
    zIndex: 10,
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  vsText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#ffffff',
  },
  matrixTable: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    marginBottom: 18,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    padding: 12,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#d1fae5',
  },
  tableHeaderTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#065f46',
  },
  matrixRow: {
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  matrixRowAlt: {
    backgroundColor: '#f8fafc',
  },
  rowLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
    marginBottom: 4,
  },
  rowValues: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valCol: {
    flex: 1,
  },
  valDivider: {
    width: 1,
    height: 16,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 8,
  },
  valText: {
    fontSize: 12,
    color: '#0f172a',
    fontWeight: '600',
  },
  highlightText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#064e3b',
  },
  badgeStyle: {
    color: '#107c41',
    fontWeight: '800',
  },
  switchSection: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  switchTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 10,
  },
  switchScroll: {
    gap: 8,
  },
  switchPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  switchPillSelected: {
    backgroundColor: '#dcfce7',
    borderColor: '#107c41',
  },
  switchPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
});
