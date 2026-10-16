import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { apiService, AICropRecommendationResult } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';

interface AICropRecommendationViewProps {
  onBack: () => void;
  onSelectCropForBooking: (cropName: string, variety: string) => void;
}

export const AICropRecommendationView: React.FC<AICropRecommendationViewProps> = ({
  onBack,
  onSelectCropForBooking,
}) => {
  const { user } = useAuth();
  const [district, setDistrict] = useState<string>(user?.district || 'Nashik');
  const [soilType, setSoilType] = useState<string>('Black Cotton Soil');
  const [waterSource, setWaterSource] = useState<string>('Drip Irrigation');
  const [landSize, setLandSize] = useState<string>('');
  const [sunlight, setSunlight] = useState<string>('Full Direct Sunlight (8+ hrs)');
  const [budgetRange, setBudgetRange] = useState<string>('Moderate (₹20,000 - ₹50,000)');
  const [category, setCategory] = useState<string>('Fruits');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [results, setResults] = useState<AICropRecommendationResult[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const soilOptions = ['Black Cotton Soil', 'Red Loamy Soil', 'Sandy Loam', 'Clay Loam', 'Alluvial Soil'];
  const waterOptions = ['Drip Irrigation', 'Borewell / Well', 'Canal Water', 'Rainfed / Dryland'];
  const categoryOptions = ['Fruits', 'Vegetables', 'Floriculture', 'Commercial Cash Crops'];
  const budgetOptions = ['Budget (< ₹20k)', 'Moderate (₹20k - ₹50k)', 'Commercial (> ₹50k)'];

  const handleEvaluate = async () => {
    setErrorMessage('');
    if (!landSize.trim() || isNaN(Number(landSize)) || Number(landSize) <= 0) {
      setErrorMessage('Please enter a valid land size in acres (e.g. 2.5).');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.evaluateAICrop({
        district: district.trim(),
        soil_type: soilType,
        water_source: waterSource,
        land_size_acres: parseFloat(landSize),
        sunlight: sunlight,
        budget_range: budgetRange,
        preferred_category: category,
      });

      if (response && response.recommendations) {
        setResults(response.recommendations);
      } else {
        setErrorMessage('No recommendations returned for this combination.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'AI evaluation failed. Please check your inputs.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title="AI Crop Advisor" subtitle="ISRO & Agronomic Soil Intelligence" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerHeader}>
            <View style={styles.aiTag}>
              <Ionicons name="sparkles" size={12} color="#ffffff" />
              <Text style={styles.aiTagText}>AI Model v2.4 Active</Text>
            </View>
            <Text style={styles.bannerRegion}>📍 {district}, Maharashtra</Text>
          </View>
          <Text style={styles.bannerTitle}>Precision Agronomic Crop Matcher</Text>
          <Text style={styles.bannerDesc}>
            Fill your farm land details to generate scientifically optimal seedling recommendations with maximum profit yield.
          </Text>
        </View>

        {/* Questionnaire Form */}
        <View style={styles.formCard}>
          <Text style={styles.sectionHeading}>Farm Parameters</Text>

          {/* District Input */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>District / Region</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="location-outline" size={18} color="#64748b" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Nashik, Pune, Solapur"
                placeholderTextColor="#94a3b8"
                value={district}
                onChangeText={setDistrict}
              />
            </View>
          </View>

          {/* Land Size (Acres) */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Farm Land Size (in Acres) *</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="pie-chart-outline" size={18} color="#64748b" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.textInput}
                placeholder="e.g. 2.5"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
                value={landSize}
                onChangeText={(t) => {
                  setErrorMessage('');
                  setLandSize(t);
                }}
              />
              <Text style={styles.unitText}>Acres</Text>
            </View>
          </View>

          {/* Soil Type Selection */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Soil Type</Text>
            <View style={styles.chipRow}>
              {soilOptions.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[styles.chip, soilType === opt && styles.chipActive]}
                  onPress={() => setSoilType(opt)}
                >
                  <Text style={[styles.chipText, soilType === opt && styles.chipTextActive]}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Water Source */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Water Source & Irrigation</Text>
            <View style={styles.chipRow}>
              {waterOptions.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[styles.chip, waterSource === opt && styles.chipActive]}
                  onPress={() => setWaterSource(opt)}
                >
                  <Text style={[styles.chipText, waterSource === opt && styles.chipTextActive]}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Preferred Crop Category */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Preferred Category</Text>
            <View style={styles.chipRow}>
              {categoryOptions.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[styles.chip, category === opt && styles.chipActive]}
                  onPress={() => setCategory(opt)}
                >
                  <Text style={[styles.chipText, category === opt && styles.chipTextActive]}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Budget Range */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Estimated Investment Budget</Text>
            <View style={styles.chipRow}>
              {budgetOptions.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[styles.chip, budgetRange === opt && styles.chipActive]}
                  onPress={() => setBudgetRange(opt)}
                >
                  <Text style={[styles.chipText, budgetRange === opt && styles.chipTextActive]}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Error Message */}
          {errorMessage ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color="#dc2626" />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Evaluate Action */}
          <TouchableOpacity
            style={[styles.evalBtn, isLoading && styles.btnDisabled]}
            onPress={handleEvaluate}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            {isLoading ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <>
                <Ionicons name="sparkles" size={18} color="#ffffff" />
                <Text style={styles.evalBtnText}>Run Realtime AI Evaluation</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Results Section */}
        {results && results.length > 0 && (
          <View style={styles.resultsContainer}>
            <View style={styles.resultsHeader}>
              <Ionicons name="checkmark-done-circle" size={20} color="#107c41" />
              <Text style={styles.resultsTitle}>Recommended Cultivars ({results.length})</Text>
            </View>

            {results.map((item, idx) => (
              <View key={idx} style={styles.resultCard}>
                <View style={styles.resultTop}>
                  <View>
                    <Text style={styles.resCropName}>{item.crop}</Text>
                    <Text style={styles.resVariety}>Variety: {item.variety}</Text>
                  </View>
                  <View style={styles.scoreBadge}>
                    <Text style={styles.scoreNumber}>{item.suitability_score}%</Text>
                    <Text style={styles.scoreLabel}>Match</Text>
                  </View>
                </View>

                <Text style={styles.resReason}>{item.reason}</Text>

                <View style={styles.metricsGrid}>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Best Season</Text>
                    <Text style={styles.metricValue}>{item.best_planting_month}</Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Expected Yield</Text>
                    <Text style={styles.metricValue}>{item.expected_yield_per_acre}</Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Water Need</Text>
                    <Text style={styles.metricValue}>{item.water_req}</Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Est. Profit/Acre</Text>
                    <Text style={[styles.metricValue, { color: '#15803d' }]}>{item.est_profit_acre}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.bookSeedlingBtn}
                  onPress={() => onSelectCropForBooking(item.crop, item.variety)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.bookSeedlingBtnText}>Book This Seedling with Escrow</Text>
                  <Ionicons name="arrow-forward" size={16} color="#ffffff" />
                </TouchableOpacity>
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
    paddingTop: 12,
    paddingBottom: 40,
  },
  banner: {
    backgroundColor: '#064e3b',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
  },
  bannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  aiTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#107c41',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  aiTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
  },
  bannerRegion: {
    fontSize: 11,
    fontWeight: '700',
    color: '#a7f3d0',
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#ffffff',
  },
  bannerDesc: {
    fontSize: 12,
    color: '#d1fae5',
    marginTop: 4,
    lineHeight: 17,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#d1ead7',
    shadowColor: '#107c41',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 20,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 14,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#f8fafc',
  },
  textInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0f172a',
  },
  unitText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  chipActive: {
    backgroundColor: '#dcfce7',
    borderColor: '#107c41',
  },
  chipText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#15803d',
    fontWeight: '800',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    padding: 10,
    borderRadius: 10,
    gap: 6,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 12,
    color: '#dc2626',
    fontWeight: '600',
  },
  evalBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    marginTop: 6,
  },
  btnDisabled: {
    backgroundColor: '#94a3b8',
  },
  evalBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  resultsContainer: {
    gap: 14,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#064e3b',
  },
  resultCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    shadowColor: '#107c41',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  resultTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  resCropName: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0f172a',
  },
  resVariety: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803d',
    marginTop: 2,
  },
  scoreBadge: {
    backgroundColor: '#ecfdf5',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  scoreNumber: {
    fontSize: 15,
    fontWeight: '900',
    color: '#059669',
  },
  scoreLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#065f46',
  },
  resReason: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 17,
    marginBottom: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 10,
    gap: 10,
    marginBottom: 14,
  },
  metricItem: {
    width: '46%',
  },
  metricLabel: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1e293b',
    marginTop: 2,
  },
  bookSeedlingBtn: {
    backgroundColor: '#064e3b',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  bookSeedlingBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
});
