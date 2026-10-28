import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SplashScreenViewProps {
  onFinish: () => void;
}

export const SplashScreenView: React.FC<SplashScreenViewProps> = ({ onFinish }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.92));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();

    // Smooth auto-transition into app after 1.2s without requiring manual tap
    const timer = setTimeout(() => {
      onFinish();
    }, 1200);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.innerContent, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
          {/* Top Status Bar Row */}
          <View style={styles.topStatusRow}>
            <View style={styles.networkBadge}>
              <View style={styles.greenDot} />
              <Text style={styles.networkText}>भारत अग्रीटेक नेटवर्क</Text>
            </View>

            <View style={styles.versionBadge}>
              <Text style={styles.versionText}>v2.4 Live</Text>
              <Ionicons name="cellular-outline" size={13} color="#065f46" style={{ marginLeft: 4 }} />
            </View>
          </View>

          {/* Center Brand Logo Emblem */}
          <View style={styles.logoWrapper}>
            <View style={styles.logoOuterRing}>
              <View style={styles.logoCircle}>
                <View style={styles.iconSquare}>
                  <Ionicons name="leaf" size={46} color="#ffffff" />
                </View>
                <View style={styles.miniLeafBadge}>
                  <Ionicons name="leaf-outline" size={13} color="#ffffff" />
                </View>
              </View>
            </View>

            <View style={styles.brandTitleRow}>
              <Text style={styles.brandTitle}>KrushiLink</Text>
              <Ionicons name="checkmark-circle" size={22} color="#059669" style={{ marginLeft: 6 }} />
            </View>
            <Text style={styles.brandTitleMr}>कृषी लिंक</Text>
          </View>

          {/* Capsule Banner */}
          <View style={styles.connectingBanner}>
            <Ionicons name="people-outline" size={17} color="#065f46" style={{ marginRight: 8 }} />
            <Text style={styles.connectingText}>
              Connecting Farmers. Empowering Agriculture.
            </Text>
          </View>

          {/* Featured Pillar Card: Digital Mandi */}
          <View style={styles.mandiCard}>
            <View style={styles.mandiIconBox}>
              <Ionicons name="flower-outline" size={24} color="#059669" />
            </View>
            <View style={styles.mandiTextBox}>
              <Text style={styles.mandiTitle}>Digital Mandi & Inputs</Text>
              <Text style={styles.mandiSub}>गाव ते बाजार थेट जोडणी</Text>
            </View>
            <View style={styles.networkIconBox}>
              <Ionicons name="git-network-outline" size={22} color="#059669" />
            </View>
          </View>

          {/* Section Divider Heading */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>मार्केटप्लेस घटक • MARKETPLACE PILLARS</Text>
          </View>

          {/* 2x2 Grid Pillars */}
          <View style={styles.gridContainer}>
            {/* 1. Seeds & Seedlings */}
            <View style={styles.gridCard}>
              <View style={styles.pillarIconCircle}>
                <Ionicons name="leaf-outline" size={22} color="#059669" />
              </View>
              <View style={styles.pillarTextGroup}>
                <Text style={styles.pillarTitle}>Seeds & Seedlings</Text>
                <Text style={styles.pillarSub}>बियाणे व रोपे</Text>
              </View>
            </View>

            {/* 2. Fertilizers */}
            <View style={styles.gridCard}>
              <View style={styles.pillarIconCircle}>
                <Ionicons name="flask-outline" size={22} color="#059669" />
              </View>
              <View style={styles.pillarTextGroup}>
                <Text style={styles.pillarTitle}>Fertilizers</Text>
                <Text style={styles.pillarSub}>सेंद्रिय व रासायनिक खते</Text>
              </View>
            </View>

            {/* 3. Crop Protection */}
            <View style={styles.gridCard}>
              <View style={styles.pillarIconCircle}>
                <Ionicons name="medkit-outline" size={22} color="#059669" />
              </View>
              <View style={styles.pillarTextGroup}>
                <Text style={styles.pillarTitle}>Crop Protection</Text>
                <Text style={styles.pillarSub}>कीटकनाशके</Text>
              </View>
            </View>

            {/* 4. Farm Equipment */}
            <View style={styles.gridCard}>
              <View style={styles.pillarIconCircle}>
                <Ionicons name="hardware-chip-outline" size={22} color="#059669" />
              </View>
              <View style={styles.pillarTextGroup}>
                <Text style={styles.pillarTitle}>Farm Equipment</Text>
                <Text style={styles.pillarSub}>कृषी अवजारे व यंत्रे</Text>
              </View>
            </View>
          </View>

          {/* Big Green Primary CTA Button */}
          <TouchableOpacity
            style={styles.ctaButton}
            activeOpacity={0.85}
            onPress={onFinish}
          >
            <Text style={styles.ctaButtonText}>Tap to Enter / Welcome Screen</Text>
            <Ionicons name="arrow-forward" size={20} color="#ffffff" style={{ marginLeft: 8 }} />
          </TouchableOpacity>

          {/* Bottom Footer Section */}
          <View style={styles.footerContainer}>
            <View style={styles.accentProgressBar} />
            <View style={styles.footerRow}>
              <Ionicons name="people" size={16} color="#065f46" style={{ marginRight: 6 }} />
              <Text style={styles.footerTeamText}>Growing together, digitally</Text>
            </View>
            <Text style={styles.footerTrustText}>
              विश्वसनीय • सुलभ • थेट शेतकरी बांधवांसाठी
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#effcf4',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 24,
  },
  innerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topStatusRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  networkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#059669',
    marginRight: 6,
  },
  networkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#065f46',
  },
  versionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  versionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065f46',
  },
  logoWrapper: {
    alignItems: 'center',
    marginVertical: 14,
  },
  logoOuterRing: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#bbf7d0',
    marginBottom: 12,
  },
  logoCircle: {
    width: 106,
    height: 106,
    borderRadius: 53,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  iconSquare: {
    width: 70,
    height: 70,
    borderRadius: 22,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniLeafBadge: {
    position: 'absolute',
    bottom: -2,
    right: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#166534',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#064e3b',
    letterSpacing: -0.5,
  },
  brandTitleMr: {
    fontSize: 19,
    fontWeight: '800',
    color: '#065f46',
    marginTop: 2,
  },
  connectingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f4ea',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 24,
    marginTop: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#c6e7d1',
    width: '100%',
    justifyContent: 'center',
  },
  connectingText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#164e63',
    textAlign: 'center',
  },
  mandiCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 16,
  },
  mandiIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#eafbf0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  mandiTextBox: {
    flex: 1,
  },
  mandiTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  mandiSub: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#059669',
    marginTop: 2,
  },
  networkIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0fdf4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    width: '100%',
    marginBottom: 10,
  },
  sectionHeaderText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#334155',
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  gridContainer: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  gridCard: {
    width: '48.5%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  pillarIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  pillarTextGroup: {
    flex: 1,
  },
  pillarTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#1e293b',
  },
  pillarSub: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#475569',
    marginTop: 2,
  },
  ctaButton: {
    width: '100%',
    backgroundColor: '#065f46',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: '#065f46',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
  },
  footerContainer: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 8,
  },
  accentProgressBar: {
    width: '65%',
    height: 4,
    borderRadius: 2,
    backgroundColor: '#065f46',
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  footerTeamText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  footerTrustText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
  },
});
