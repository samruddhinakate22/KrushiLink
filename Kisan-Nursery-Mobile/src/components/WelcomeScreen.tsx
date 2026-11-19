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

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onAlreadyHaveAccount: () => void;
  onResumeSession?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onGetStarted,
  onAlreadyHaveAccount,
  onResumeSession,
}) => {
  const { user, language, setLanguage } = useAuth();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header Row with Logo & Language Selector */}
        <View style={styles.topHeader}>
          <View style={styles.logoGroup}>
            <View style={styles.miniLogoBox}>
              <Ionicons name="leaf" size={20} color="#ffffff" />
            </View>
            <View>
              <Text style={styles.headerBrandName}>KrushiLink</Text>
              <Text style={styles.headerBrandSub}>
                Connecting Farmers • Empowering Agriculture
              </Text>
            </View>
          </View>

          {/* Language Switcher Pill */}
          <View style={styles.langSelectorPill}>
            <TouchableOpacity
              style={[
                styles.langBtn,
                language === 'en' && styles.langBtnActive,
              ]}
              onPress={() => setLanguage('en')}
            >
              <Text
                style={[
                  styles.langBtnText,
                  language === 'en' && styles.langBtnTextActive,
                ]}
              >
                English
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.langBtn,
                language === 'mr' && styles.langBtnActive,
              ]}
              onPress={() => setLanguage('mr')}
            >
              <Text
                style={[
                  styles.langBtnText,
                  language === 'mr' && styles.langBtnTextActive,
                ]}
              >
                मराठी
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.langBtn,
                language === 'hi' && styles.langBtnActive,
              ]}
              onPress={() => setLanguage('hi')}
            >
              <Text
                style={[
                  styles.langBtnText,
                  language === 'hi' && styles.langBtnTextActive,
                ]}
              >
                हिंदी
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero Farmer Banner */}
        <View style={styles.heroBannerCard}>
          <Image
            source={require('../../assets/images/farmer_hero.png')}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.verifiedFloatingBadge}>
            <Ionicons name="shield-checkmark" size={14} color="#059669" style={{ marginRight: 5 }} />
            <Text style={styles.verifiedBadgeText}>Kisan Verified Network</Text>
          </View>
        </View>

        {/* Headline & Mission Intro */}
        <View style={styles.headingBlock}>
          <Text style={styles.mainHeadline}>Everything Agriculture, Connected.</Text>
          <Text style={styles.subHeadline}>
            Your direct gateway to genuine inputs, transparent Mandi prices, and doorstep agronomy support.
          </Text>
        </View>

        {/* 3 Core Value Cards */}
        <View style={styles.valueCardsList}>
          {/* Card 1: Discover shops */}
          <View style={styles.valueCard}>
            <View style={styles.valueIconBox}>
              <Ionicons name="storefront-outline" size={24} color="#059669" />
            </View>
            <View style={styles.valueTextBox}>
              <Text style={styles.valueTitle}>Discover trusted agricultural shops.</Text>
              <Text style={styles.valueDesc}>
                Find verified seed, pesticide & fertilizer dealers in your taluka / district.
              </Text>
            </View>
          </View>

          {/* Card 2: Compare products & prices */}
          <View style={styles.valueCard}>
            <View style={styles.valueIconBox}>
              <Ionicons name="swap-horizontal" size={24} color="#059669" />
            </View>
            <View style={styles.valueTextBox}>
              <Text style={styles.valueTitle}>Compare products and prices.</Text>
              <Text style={styles.valueDesc}>
                Transparent live Mandi rates and retailer quotations for authentic crop inputs.
              </Text>
            </View>
          </View>

          {/* Card 3: Buy essentials */}
          <View style={styles.valueCard}>
            <View style={styles.valueIconBox}>
              <Ionicons name="bag-handle-outline" size={24} color="#059669" />
            </View>
            <View style={styles.valueTextBox}>
              <Text style={styles.valueTitle}>Buy agricultural essentials conveniently.</Text>
              <Text style={styles.valueDesc}>
                Direct doorstep village delivery with certified manufacturer batch warranty.
              </Text>
            </View>
          </View>
        </View>

        {/* Active Session Card (If user was previously logged in) */}
        {user && onResumeSession ? (
          <TouchableOpacity
            style={styles.resumeCard}
            activeOpacity={0.85}
            onPress={onResumeSession}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <View style={styles.resumeAvatarCircle}>
                <Text style={styles.resumeAvatarText}>{user.name ? user.name[0].toUpperCase() : 'U'}</Text>
              </View>
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.resumeCardTitle} numberOfLines={1}>Continue as {user.name}</Text>
                <Text style={styles.resumeCardSub}>Role: {user.role?.toUpperCase()} • Tap to enter dashboard</Text>
              </View>
            </View>
            <Ionicons name="arrow-forward-circle" size={26} color="#15803d" />
          </TouchableOpacity>
        ) : null}

        {/* Primary CTA: Get Started */}
        <TouchableOpacity
          style={styles.primaryBtn}
          activeOpacity={0.85}
          onPress={onGetStarted}
        >
          <Text style={styles.primaryBtnText}>Get Started / सुरू करा</Text>
          <Ionicons name="arrow-forward" size={20} color="#ffffff" style={{ marginLeft: 8 }} />
        </TouchableOpacity>

        {/* Micro-copy helper */}
        <Text style={styles.microCopy}>
          New user? Select role to register as Farmer or Input Seller
        </Text>

        {/* Secondary Button: Already Have an Account */}
        <TouchableOpacity
          style={styles.secondaryBtn}
          activeOpacity={0.8}
          onPress={onAlreadyHaveAccount}
        >
          <Ionicons name="log-in-outline" size={20} color="#065f46" style={{ marginRight: 8 }} />
          <Text style={styles.secondaryBtnText}>I Already Have an Account</Text>
        </TouchableOpacity>

        {/* Trust Footer */}
        <View style={styles.trustFooter}>
          <Text style={styles.trustFooterText}>
            Kisan Verified Platform • Govt. Compliant Agro-Commerce
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 44,
    paddingBottom: 28,
  },
  topHeader: {
    marginBottom: 16,
  },
  logoGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  miniLogoBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  headerBrandName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#064e3b',
    letterSpacing: -0.5,
  },
  headerBrandSub: {
    fontSize: 11,
    fontWeight: '600',
    color: '#059669',
    marginTop: 1,
  },
  langSelectorPill: {
    flexDirection: 'row',
    backgroundColor: '#eef8f2',
    borderRadius: 20,
    padding: 3,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#ccebd7',
  },
  langBtn: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  langBtnActive: {
    backgroundColor: '#065f46',
  },
  langBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  langBtnTextActive: {
    color: '#ffffff',
  },
  heroBannerCard: {
    width: '100%',
    height: 200,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#e2e8f0',
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  verifiedFloatingBadge: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  verifiedBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#065f46',
  },
  headingBlock: {
    marginBottom: 18,
    alignItems: 'center',
  },
  mainHeadline: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0f172a',
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subHeadline: {
    fontSize: 13.5,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: 6,
  },
  valueCardsList: {
    marginBottom: 20,
  },
  valueCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#edf2f7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  valueIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#e6f8ee',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  valueTextBox: {
    flex: 1,
  },
  valueTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 3,
  },
  valueDesc: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 16,
  },
  resumeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f0fdf4',
    borderWidth: 1.5,
    borderColor: '#86efac',
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
    shadowColor: '#15803d',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  resumeAvatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resumeAvatarText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  resumeCardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  resumeCardSub: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '600',
    marginTop: 2,
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: '#065f46',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: '#065f46',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 8,
  },
  primaryBtnText: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  microCopy: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 12,
  },
  secondaryBtn: {
    width: '100%',
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.8,
    borderColor: '#065f46',
    marginBottom: 16,
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#065f46',
  },
  trustFooter: {
    alignItems: 'center',
    marginTop: 4,
  },
  trustFooterText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94a3b8',
    textAlign: 'center',
  },
});
