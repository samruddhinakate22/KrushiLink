import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { apiService, CropItem, ReviewItem } from '@/services/apiService';
import { LoadingStateView, ErrorStateView } from '@/components/AppStateScreens';

interface NurseryDetailsViewProps {
  nurseryId: number | string;
  onBack: () => void;
  onSelectCrop: (crop: CropItem) => void;
  onLeaveReview: (nurseryId: number | string, nurseryName: string) => void;
}

export const NurseryDetailsView: React.FC<NurseryDetailsViewProps> = ({
  nurseryId,
  onBack,
  onSelectCrop,
  onLeaveReview,
}) => {
  const [nursery, setNursery] = useState<any>(null);
  const [crops, setCrops] = useState<CropItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const loadNurseryData = async () => {
      setIsLoading(true);
      setError('');
      try {
        const [nData, rList] = await Promise.all([
          apiService.getNurseryDetails(nurseryId),
          apiService.getNurseryReviews(nurseryId),
        ]);
        setNursery(nData);
        setCrops(nData.crops || []);
        setReviews(rList);
      } catch (err: any) {
        setError(err.message || 'Failed to load nursery details');
      } finally {
        setIsLoading(false);
      }
    };
    loadNurseryData();
  }, [nurseryId]);

  if (isLoading) return <LoadingStateView message="Loading nursery profile & verified inventory..." />;
  if (error || !nursery) return <ErrorStateView message={error || 'Nursery not found'} onRetry={onBack} />;

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title={nursery.name} subtitle="Verified Hi-Tech Hub" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Nursery Profile Header Card */}
        <View style={styles.profileCard}>
          <View style={styles.topBadgeRow}>
            <View style={styles.auditPill}>
              <Ionicons name="shield-checkmark" size={13} color="#15803d" />
              <Text style={styles.auditPillText}>{nursery.audit_badge || 'ICAR Certified'}</Text>
            </View>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={13} color="#b45309" />
              <Text style={styles.ratingBadgeText}>
                {nursery.rating} ({nursery.review_count} reviews)
              </Text>
            </View>
          </View>

          <Text style={styles.nurseryName}>{nursery.name}</Text>
          <Text style={styles.proprietorText}>Proprietor: {nursery.owner_name} • License: {nursery.license_no}</Text>
          <Text style={styles.addressText}>📍 {nursery.address}, {nursery.district}, {nursery.state}</Text>

          <View style={styles.specialityWrap}>
            <Ionicons name="sparkles" size={14} color="#107c41" />
            <Text style={styles.specialityDesc}>{nursery.speciality}</Text>
          </View>

          {/* Contact Call & Directions Row */}
          <View style={styles.actionBtnRow}>
            <TouchableOpacity
              style={styles.callBtn}
              onPress={() => Linking.openURL(`tel:${nursery.phone}`)}
              activeOpacity={0.8}
            >
              <Ionicons name="call" size={16} color="#ffffff" />
              <Text style={styles.callBtnText}>Call Nursery ({nursery.phone})</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.reviewNavBtn}
              onPress={() => onLeaveReview(nursery.id, nursery.name)}
              activeOpacity={0.8}
            >
              <Ionicons name="star-outline" size={16} color="#107c41" />
              <Text style={styles.reviewNavBtnText}>Rate</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Nursery Available Inventory */}
        <View style={styles.sectionHeadingRow}>
          <Text style={styles.sectionHeading}>Seedlings & Saplings in Stock ({crops.length})</Text>
          <Text style={styles.sectionSub}>True-to-Type Certified Rootstocks</Text>
        </View>

        {crops.map((crop) => (
          <View key={crop.id} style={styles.cropItemCard}>
            <View style={styles.cropItemHeader}>
              <View>
                <Text style={styles.cropItemName}>{crop.name}</Text>
                <Text style={styles.cropItemVariety}>Variety: {crop.variety}</Text>
              </View>
              <View style={styles.gradeBadge}>
                <Text style={styles.gradeBadgeText}>{crop.root_health_grade}</Text>
              </View>
            </View>

            <Text style={styles.cropItemDesc} numberOfLines={2}>{crop.description}</Text>

            <View style={styles.cropItemFooter}>
              <View>
                <Text style={styles.cropPrice}>₹{crop.discount_price || crop.price_per_plant}</Text>
                <Text style={styles.cropStock}>📦 {crop.available_quantity.toLocaleString()} available</Text>
              </View>

              <TouchableOpacity
                style={styles.selectCropBtn}
                onPress={() => onSelectCrop(crop)}
                activeOpacity={0.85}
              >
                <Text style={styles.selectCropBtnText}>Book with Escrow</Text>
                <Ionicons name="arrow-forward" size={14} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Farmer Reviews Section */}
        <View style={styles.sectionHeadingRow}>
          <Text style={styles.sectionHeading}>Farmer Feedback & Ratings ({reviews.length})</Text>
          <TouchableOpacity onPress={() => onLeaveReview(nursery.id, nursery.name)}>
            <Text style={styles.writeReviewLink}>+ Write a Review</Text>
          </TouchableOpacity>
        </View>

        {reviews.length === 0 ? (
          <View style={styles.noReviewCard}>
            <Text style={styles.noReviewText}>No reviews yet. Be the first farmer to review this nursery!</Text>
          </View>
        ) : (
          reviews.map((rev) => (
            <View key={rev.id} style={styles.reviewCard}>
              <View style={styles.reviewCardTop}>
                <View>
                  <Text style={styles.reviewerName}>{rev.farmer_name}</Text>
                  <Text style={styles.reviewerLocation}>📍 {rev.farmer_district || 'Maharashtra'}</Text>
                </View>
                <View style={styles.starsRow}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Ionicons
                      key={i}
                      name={i < rev.rating ? 'star' : 'star-outline'}
                      size={13}
                      color="#f59e0b"
                    />
                  ))}
                </View>
              </View>

              {rev.crop_bought && (
                <Text style={styles.cropBoughtTag}>Purchased: {rev.crop_bought}</Text>
              )}
              <Text style={styles.commentText}>"{rev.comment}"</Text>
            </View>
          ))
        )}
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
  profileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 18,
  },
  topBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  auditPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  auditPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  ratingBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#b45309',
  },
  nurseryName: {
    fontSize: 19,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 2,
  },
  proprietorText: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  addressText: {
    fontSize: 12,
    color: '#334155',
    marginTop: 4,
  },
  specialityWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    padding: 10,
    borderRadius: 10,
    gap: 6,
    marginVertical: 12,
  },
  specialityDesc: {
    fontSize: 12,
    color: '#065f46',
    fontWeight: '600',
    flex: 1,
  },
  actionBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  callBtn: {
    flex: 1,
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  callBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
  reviewNavBtn: {
    backgroundColor: '#f0fdf4',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    gap: 4,
  },
  reviewNavBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#107c41',
  },
  sectionHeadingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 10,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionSub: {
    fontSize: 11,
    color: '#64748b',
  },
  writeReviewLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#107c41',
  },
  cropItemCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  cropItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cropItemName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  cropItemVariety: {
    fontSize: 12,
    fontWeight: '600',
    color: '#15803d',
    marginTop: 1,
  },
  gradeBadge: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  gradeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#107c41',
  },
  cropItemDesc: {
    fontSize: 11,
    color: '#64748b',
    marginVertical: 8,
    lineHeight: 16,
  },
  cropItemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 8,
  },
  cropPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: '#064e3b',
  },
  cropStock: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '600',
  },
  selectCropBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  selectCropBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  noReviewCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  noReviewText: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
  },
  reviewCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  reviewCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  reviewerName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  reviewerLocation: {
    fontSize: 10,
    color: '#64748b',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  cropBoughtTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
    marginBottom: 4,
  },
  commentText: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 17,
    fontStyle: 'italic',
  },
});
