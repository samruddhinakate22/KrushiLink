import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { apiService } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';

interface RateExperienceViewProps {
  nurseryId: number | string;
  nurseryName?: string;
  onBack: () => void;
  onReviewSubmitted: () => void;
}

export const RateExperienceView: React.FC<RateExperienceViewProps> = ({
  nurseryId,
  nurseryName = 'Kisan Verified Nursery',
  onBack,
  onReviewSubmitted,
}) => {
  const { user } = useAuth();
  const [rating, setRating] = useState<number>(5);
  const [cropBought, setCropBought] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleSubmit = async () => {
    setErrorMessage('');
    if (!comment.trim()) {
      setErrorMessage('Please share a few words about sapling root health and service.');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiService.submitReview({
        nursery_id: nurseryId,
        farmer_name: user?.name || 'Verified Farmer',
        farmer_district: user?.district || 'Nashik',
        rating,
        comment: comment.trim(),
        crop_bought: cropBought.trim() || undefined,
      });

      Alert.alert(
        'Review Submitted',
        'Thank you! Your verified farmer review helps fellow growers choose high-quality rootstock.'
      );
      onReviewSubmitted();
    } catch (e: any) {
      setErrorMessage(e.message || 'Failed to submit review. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title="Review & Rating" subtitle={nurseryName} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Nursery Header Card */}
        <View style={styles.headerCard}>
          <Ionicons name="shield-checkmark" size={28} color="#107c41" />
          <Text style={styles.headerTitle}>{nurseryName}</Text>
          <Text style={styles.headerSub}>Govt. ICAR Audited Nursery Partner</Text>
        </View>

        {/* Star Rating Selector */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Rate Sapling Quality & Root Health</Text>
          <Text style={styles.sectionSub}>Tap stars to rate your experience</Text>

          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => setRating(star)} activeOpacity={0.7}>
                <Ionicons
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={36}
                  color="#f59e0b"
                />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.ratingText}>
            {rating === 5
              ? '⭐⭐⭐⭐⭐ Outstanding / उत्कृष्ट'
              : rating === 4
              ? '⭐⭐⭐⭐ Very Good / उत्तम'
              : rating === 3
              ? '⭐⭐⭐ Good / चांगला'
              : '⭐⭐ Needs Improvement'}
          </Text>
        </View>

        {/* Crop Purchased Input */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Cultivar Variety Bought (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Pomegranate Bhagwa, Kesar Mango"
            placeholderTextColor="#94a3b8"
            value={cropBought}
            onChangeText={setCropBought}
          />
        </View>

        {/* Comment Input */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Farmer Experience & Feedback *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe root vitality, graft junction healing, packing crates, or transit temperature experience..."
            placeholderTextColor="#94a3b8"
            multiline
            numberOfLines={4}
            value={comment}
            onChangeText={(t) => {
              setErrorMessage('');
              setComment(t);
            }}
          />
        </View>

        {errorMessage ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color="#dc2626" />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Submit Review Button */}
        <TouchableOpacity
          style={[styles.submitBtn, isSubmitting && styles.btnDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
          activeOpacity={0.85}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <>
              <Text style={styles.submitBtnText}>Post Verified Review in Realtime</Text>
              <Ionicons name="checkmark-circle" size={18} color="#ffffff" />
            </>
          )}
        </TouchableOpacity>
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
    gap: 14,
  },
  headerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 6,
  },
  headerSub: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '600',
    marginTop: 2,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 10,
  },
  starRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 10,
  },
  ratingText: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: '#064e3b',
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0f172a',
    backgroundColor: '#ffffff',
    marginTop: 8,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    padding: 10,
    borderRadius: 10,
    gap: 6,
  },
  errorText: {
    fontSize: 12,
    color: '#dc2626',
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    shadowColor: '#107c41',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  btnDisabled: {
    backgroundColor: '#94a3b8',
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
});
