import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { LanguageKey } from '@/constants/translations';

interface RoleSelectionScreenProps {
  onBack: () => void;
  onSelectFarmer: () => void;
  onSelectSeller: () => void;
  onSelectNursery?: () => void;
  onGoToLogin: () => void;
}

export const RoleSelectionScreen: React.FC<RoleSelectionScreenProps> = ({
  onBack,
  onSelectFarmer,
  onSelectSeller,
  onSelectNursery,
  onGoToLogin,
}) => {
  const { language, setLanguage } = useAuth();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top App Bar */}
        <View style={styles.appBar}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color="#0f172a" />
          </TouchableOpacity>

          <View style={styles.centerBrand}>
            <View style={styles.brandIconMini}>
              <Ionicons name="leaf" size={18} color="#ffffff" />
            </View>
            <View>
              <Text style={styles.appBarTitle}>KrushiLink</Text>
              <Text style={styles.appBarSub}>शेतकरी व कृषी सेवा केंद्र</Text>
            </View>
          </View>

          {/* Language selector */}
          <View style={styles.langCapsule}>
            <TouchableOpacity
              style={[styles.langOption, language === 'mr' && styles.langOptionActive]}
              onPress={() => setLanguage('mr')}
            >
              <Text style={[styles.langText, language === 'mr' && styles.langTextActive]}>मराठी</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.langOption, language === 'en' && styles.langOptionActive]}
              onPress={() => setLanguage('en')}
            >
              <Text style={[styles.langText, language === 'en' && styles.langTextActive]}>EN</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.langOption, language === 'hi' && styles.langOptionActive]}
              onPress={() => setLanguage('hi')}
            >
              <Text style={[styles.langText, language === 'hi' && styles.langTextActive]}>हिंदी</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Step Badge */}
        <View style={styles.stepBadgeWrapper}>
          <View style={styles.stepBadge}>
            <Ionicons name="person-outline" size={14} color="#065f46" style={{ marginRight: 6 }} />
            <Text style={styles.stepBadgeText}>Account Setup / खाते निवडा</Text>
          </View>
        </View>

        {/* Headline */}
        <View style={styles.headerBlock}>
          <Text style={styles.titleText}>Choose Your Role / भूमिका निवडा</Text>
          <Text style={styles.subtitleText}>
            Select how you would like to use KrushiLink. Each role has dedicated tools built for you.
          </Text>
        </View>

        {/* ================= CARD 1: FARMER ================= */}
        <View style={styles.roleCardFarmer}>
          {/* Card Top Badges */}
          <View style={styles.cardBadgeRow}>
            <View style={styles.tagPillGreen}>
              <Text style={styles.tagPillGreenText}>For Cultivators & Growers</Text>
            </View>
            <View style={styles.mostPopularBadge}>
              <Ionicons name="star" size={12} color="#fef08a" style={{ marginRight: 4 }} />
              <Text style={styles.mostPopularText}>Most Popular</Text>
            </View>
          </View>

          {/* Farmer Illustration Banner */}
          <View style={styles.bannerImageContainer}>
            <Image
              source={require('../../assets/images/farmer_banner.png')}
              style={styles.bannerImage}
              resizeMode="cover"
            />
            <View style={styles.bannerMiniBadge}>
              <Ionicons name="leaf" size={13} color="#059669" />
            </View>
          </View>

          {/* Role Title */}
          <View style={styles.roleTitleRow}>
            <Ionicons name="car-outline" size={22} color="#059669" style={{ marginRight: 8 }} />
            <Text style={styles.roleTitle}>Farmer / शेतकरी</Text>
          </View>

          <Text style={styles.roleDescription}>
            Discover and purchase seeds, fertilizers, pesticides, tools, and other agricultural products directly at transparent rates.
          </Text>

          {/* Feature Checklist */}
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Ionicons name="shield-checkmark" size={16} color="#059669" style={{ marginRight: 8 }} />
              <Text style={styles.featureText}>
                Genuine verified agricultural inputs with batch guarantee
              </Text>
            </View>

            <View style={styles.featureItem}>
              <Ionicons name="trending-up" size={16} color="#059669" style={{ marginRight: 8 }} />
              <Text style={styles.featureText}>
                Live Mandi market prices and expert crop advisory
              </Text>
            </View>

            <View style={styles.featureItem}>
              <Ionicons name="bus-outline" size={16} color="#059669" style={{ marginRight: 8 }} />
              <Text style={styles.featureText}>
                Doorstep village delivery & digital receipts
              </Text>
            </View>
          </View>

          {/* Farmer Button */}
          <TouchableOpacity
            style={styles.roleCtaBtn}
            activeOpacity={0.85}
            onPress={onSelectFarmer}
          >
            <Text style={styles.roleCtaBtnText}>
              Continue as Farmer / शेतकरी म्हणून पुढे जा
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#ffffff" style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        </View>

        {/* ================= CARD 2: SELLER ================= */}
        <View style={styles.roleCardSeller}>
          {/* Card Top Badges */}
          <View style={styles.cardBadgeRow}>
            <View style={styles.tagPillYellow}>
              <Text style={styles.tagPillYellowText}>For Shop Owners & Dealers</Text>
            </View>
            <View style={styles.dealerTypeBadge}>
              <Ionicons name="receipt-outline" size={12} color="#92400e" style={{ marginRight: 4 }} />
              <Text style={styles.dealerTypeText}>GST / Krushi Kendra</Text>
            </View>
          </View>

          {/* Seller Illustration Banner */}
          <View style={styles.bannerImageContainer}>
            <Image
              source={require('../../assets/images/seller_banner.png')}
              style={styles.bannerImage}
              resizeMode="cover"
            />
            <View style={styles.bannerMiniBadge}>
              <Ionicons name="storefront" size={13} color="#0284c7" />
            </View>
          </View>

          {/* Role Title */}
          <View style={styles.roleTitleRow}>
            <Ionicons name="storefront-outline" size={22} color="#0284c7" style={{ marginRight: 8 }} />
            <Text style={styles.roleTitle}>Agri Retailer & Seller / कृषी केंद्र विक्रेता</Text>
          </View>

          <Text style={styles.roleDescription}>
            Register your shop, list agricultural products, manage inventory, and fulfill customer orders across your district.
          </Text>

          {/* Feature Checklist */}
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Ionicons name="cube-outline" size={16} color="#0284c7" style={{ marginRight: 8 }} />
              <Text style={styles.featureText}>
                Manage digital inventory (Seeds, Fertilizers, Pesticides, Machinery)
              </Text>
            </View>

            <View style={styles.featureItem}>
              <Ionicons name="phone-portrait-outline" size={16} color="#0284c7" style={{ marginRight: 8 }} />
              <Text style={styles.featureText}>
                Receive local orders and provide direct billing
              </Text>
            </View>

            <View style={styles.featureItem}>
              <Ionicons name="people-outline" size={16} color="#0284c7" style={{ marginRight: 8 }} />
              <Text style={styles.featureText}>
                Expand customer reach across surrounding villages
              </Text>
            </View>
          </View>

          {/* Verification Alert Box */}
          <View style={styles.verificationAlertBox}>
            <Ionicons name="warning-outline" size={18} color="#b45309" style={{ marginRight: 8, marginTop: 2 }} />
            <Text style={styles.verificationAlertText}>
              <Text style={{ fontWeight: '800' }}>Verification Required:</Text> Seller accounts require business license & document verification by KrushiLink admin before products become available for sale.
            </Text>
          </View>

          {/* Seller Button */}
          <TouchableOpacity
            style={styles.roleCtaBtn}
            activeOpacity={0.85}
            onPress={onSelectSeller}
          >
            <Text style={styles.roleCtaBtnText}>
              Continue as Seller / विक्रेता म्हणून नोंदणी करा
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#ffffff" style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        </View>

        {/* ================= CARD 3: NURSERY OWNER ================= */}
        <View style={styles.roleCardNursery}>
          {/* Card Top Badges */}
          <View style={styles.cardBadgeRow}>
            <View style={styles.tagPillGreenLight}>
              <Text style={styles.tagPillGreenLightText}>For Plant Nurseries & Polyhouses / रोपवाटिका</Text>
            </View>
            <View style={styles.nurseryTypeBadge}>
              <Ionicons name="leaf-outline" size={12} color="#047857" style={{ marginRight: 4 }} />
              <Text style={styles.nurseryTypeText}>Seedlings & Saplings</Text>
            </View>
          </View>

          {/* Nursery Illustration Banner */}
          <View style={styles.bannerImageContainer}>
            <Image
              source={require('../../assets/images/nursery_banner.png')}
              style={styles.bannerImage}
              resizeMode="cover"
            />
            <View style={styles.bannerMiniBadgeGreen}>
              <Ionicons name="leaf" size={13} color="#059669" />
            </View>
          </View>

          {/* Role Title */}
          <View style={styles.roleTitleRow}>
            <Ionicons name="leaf-outline" size={22} color="#059669" style={{ marginRight: 8 }} />
            <Text style={styles.roleTitle}>Nursery Owner / रोपवाटिका चालक</Text>
          </View>

          <Text style={styles.roleDescription}>
            Register your plant nursery, list vegetable seedlings, grafted fruit saplings, manage pre-bookings, and schedule bulk farm dispatches.
          </Text>

          {/* Feature Checklist */}
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Ionicons name="shield-checkmark" size={16} color="#059669" style={{ marginRight: 8 }} />
              <Text style={styles.featureText}>
                List disease-free seedlings & pro-trays (टोमॅटो, मिरची, कांदा, फळझाडे)
              </Text>
            </View>

            <View style={styles.featureItem}>
              <Ionicons name="calendar-outline" size={16} color="#059669" style={{ marginRight: 8 }} />
              <Text style={styles.featureText}>
                Receive advance batch bookings & manage token payments
              </Text>
            </View>

            <View style={styles.featureItem}>
              <Ionicons name="people-outline" size={16} color="#059669" style={{ marginRight: 8 }} />
              <Text style={styles.featureText}>
                Connect directly with local farmers across your taluka & district
              </Text>
            </View>
          </View>

          {/* Verification Alert Box */}
          <View style={styles.verificationAlertBox}>
            <Ionicons name="warning-outline" size={18} color="#b45309" style={{ marginRight: 8, marginTop: 2 }} />
            <Text style={styles.verificationAlertText}>
              <Text style={{ fontWeight: '800' }}>Verification Required:</Text> Nursery license / accreditation required before taking bookings.
            </Text>
          </View>

          {/* Nursery Owner Button */}
          <TouchableOpacity
            style={styles.roleCtaBtn}
            activeOpacity={0.85}
            onPress={onSelectNursery}
          >
            <Text style={styles.roleCtaBtnText}>
              Continue as Nursery Owner / रोपवाटिका चालक म्हणून पुढे जा
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#ffffff" style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        </View>

        {/* Admin Access Notice */}
        <View style={styles.adminNoticeCard}>
          <Ionicons name="lock-closed-outline" size={16} color="#475569" style={{ marginRight: 8, marginTop: 1 }} />
          <Text style={styles.adminNoticeText}>
            <Text style={{ fontWeight: '800' }}>Admin Access Notice:</Text> KrushiLink Admin Console is restricted and provisioned by invitation only. No public administrative registration.
          </Text>
        </View>

        {/* Safety Protocol */}
        <View style={styles.safetyRow}>
          <Ionicons name="shield-checkmark-outline" size={15} color="#059669" style={{ marginRight: 6 }} />
          <Text style={styles.safetyText}>
            KrushiLink Kisan Trust & Safety Protocol • 100% Verified Ecosystem
          </Text>
        </View>

        {/* Footer Login Link */}
        <View style={styles.footerLinkRow}>
          <Text style={styles.alreadyText}>Already have an account? </Text>
          <TouchableOpacity onPress={onGoToLogin} activeOpacity={0.7}>
            <Text style={styles.loginLinkText}>Login here / येथे लॉगिन करा</Text>
          </TouchableOpacity>
        </View>

        {/* Helpline */}
        <View style={styles.helplineRow}>
          <Ionicons name="call-outline" size={14} color="#065f46" style={{ marginRight: 4 }} />
          <Text style={styles.helplineText}>
            Need help? / मदत हवी आहे? <Text style={{ fontWeight: '800' }}>1800-KRUSHI</Text>
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6fbf7',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 44,
    paddingBottom: 36,
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  centerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 10,
  },
  brandIconMini: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  appBarTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#064e3b',
  },
  appBarSub: {
    fontSize: 10,
    fontWeight: '600',
    color: '#059669',
  },
  langCapsule: {
    flexDirection: 'row',
    backgroundColor: '#e6f4ea',
    borderRadius: 16,
    padding: 2,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  langOption: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  langOptionActive: {
    backgroundColor: '#065f46',
  },
  langText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  langTextActive: {
    color: '#ffffff',
  },
  stepBadgeWrapper: {
    alignItems: 'center',
    marginBottom: 8,
  },
  stepBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  stepBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065f46',
  },
  headerBlock: {
    alignItems: 'center',
    marginBottom: 18,
    paddingHorizontal: 6,
  },
  titleText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitleText: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 18,
  },
  roleCardFarmer: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 18,
    borderWidth: 2,
    borderColor: '#059669',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  roleCardNursery: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  tagPillGreenLight: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  tagPillGreenLightText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#065f46',
  },
  nurseryTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  nurseryTypeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#047857',
  },
  bannerMiniBadgeGreen: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  roleCardSeller: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tagPillGreen: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagPillGreenText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  mostPopularBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#065f46',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  mostPopularText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  tagPillYellow: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagPillYellowText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#b45309',
  },
  dealerTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  dealerTypeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  bannerImageContainer: {
    width: '100%',
    height: 100,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#e2e8f0',
    marginBottom: 12,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerMiniBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  roleTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0f172a',
  },
  roleDescription: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 12,
  },
  featuresList: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  featureText: {
    flex: 1,
    fontSize: 12,
    color: '#334155',
    lineHeight: 16,
    fontWeight: '500',
  },
  verificationAlertBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 12,
    padding: 10,
    marginBottom: 14,
  },
  verificationAlertText: {
    flex: 1,
    fontSize: 11.5,
    color: '#92400e',
    lineHeight: 16,
  },
  roleCtaBtn: {
    backgroundColor: '#065f46',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#065f46',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  roleCtaBtnText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  adminNoticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  adminNoticeText: {
    flex: 1,
    fontSize: 11.5,
    color: '#475569',
    lineHeight: 16,
  },
  safetyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  safetyText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#059669',
    textAlign: 'center',
  },
  footerLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  alreadyText: {
    fontSize: 13,
    color: '#475569',
  },
  loginLinkText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#065f46',
    textDecorationLine: 'underline',
  },
  helplineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  helplineText: {
    fontSize: 12,
    color: '#64748b',
  },
});
