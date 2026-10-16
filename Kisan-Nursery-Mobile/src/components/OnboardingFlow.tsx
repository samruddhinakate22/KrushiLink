import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';

interface OnboardingFlowProps {
  onFinish: () => void;
}

const { width } = Dimensions.get('window');

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onFinish }) => {
  const { t } = useAuth();
  const [currentStep, setCurrentStep] = useState<number>(0);

  const steps = [
    {
      title: 'Find Certified Seedlings',
      subtitle: 'प्रमाणित रोपे आणि रोपवाटिका शोधा',
      desc: 'Browse hundreds of genuine, true-to-type fruit, vegetable, and cash crop seedlings from ICAR & Govt. audited nurseries in Maharashtra.',
      icon: 'leaf',
      badge: 'Step 1 of 3: Discovery',
      accentColor: '#107c41',
      bgPill: '#dcfce7',
    },
    {
      title: 'Compare Cultivar Varieties',
      subtitle: 'वाण, उत्पन्न आणि मुळांचे आरोग्य तपासा',
      desc: 'Compare yield potential, rootstock health grades (A+/A), climatic fit, and disease resistance side-by-side before investing.',
      icon: 'git-compare',
      badge: 'Step 2 of 3: Comparison Matrix',
      accentColor: '#0284c7',
      bgPill: '#e0f2fe',
    },
    {
      title: 'Escrow Booking & Live Transit',
      subtitle: 'सुरक्षित एस्क्रो बुकिंग आणि थेट वाहतूक ट्रॅकिंग',
      desc: 'Book with only 20% advance locked in Govt. Escrow. Balance paid only upon live root health verification at your farm doorstep.',
      icon: 'shield-checkmark',
      badge: 'Step 3 of 3: Escrow Security',
      accentColor: '#c25e00',
      bgPill: '#fef3e2',
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onFinish();
    }
  };

  const current = steps[currentStep];

  return (
    <View style={styles.container}>
      {/* Top Header Row with Skip */}
      <View style={styles.topBar}>
        <View style={[styles.stepBadge, { backgroundColor: current.bgPill }]}>
          <Text style={[styles.stepBadgeText, { color: current.accentColor }]}>{current.badge}</Text>
        </View>

        {currentStep < steps.length - 1 && (
          <TouchableOpacity onPress={onFinish} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Main Illustration Area */}
      <View style={styles.centerArea}>
        <View style={[styles.bigIconCircle, { borderColor: current.accentColor }]}>
          <Ionicons name={current.icon as any} size={70} color={current.accentColor} />
        </View>

        {/* Feature Pill Tag */}
        <View style={styles.featureStripe}>
          <Ionicons name="checkmark-circle" size={14} color="#107c41" />
          <Text style={styles.featureStripeText}>100% Verified Agriculture Portal</Text>
        </View>

        <Text style={styles.slideTitle}>{current.title}</Text>
        <Text style={styles.slideSubtitle}>{current.subtitle}</Text>
        <Text style={styles.slideDesc}>{current.desc}</Text>
      </View>

      {/* Bottom Controls Area */}
      <View style={styles.bottomArea}>
        {/* Pagination Dots */}
        <View style={styles.dotsRow}>
          {steps.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                currentStep === i ? [styles.dotActive, { backgroundColor: current.accentColor }] : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        {/* Next / Get Started Action Button */}
        <TouchableOpacity
          style={[styles.primaryBtn, { backgroundColor: current.accentColor }]}
          onPress={handleNext}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryBtnText}>
            {currentStep === steps.length - 1 ? 'Get Started / खाते सुरू करा' : 'Continue / पुढे जा'}
          </Text>
          <Ionicons
            name={currentStep === steps.length - 1 ? 'rocket' : 'arrow-forward'}
            size={18}
            color="#ffffff"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
    paddingTop: 50,
    paddingBottom: 36,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  stepBadgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  skipBtn: {
    padding: 8,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748b',
  },
  centerArea: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  bigIconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  featureStripe: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 16,
  },
  featureStripeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  slideTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0f172a',
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  slideSubtitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#107c41',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  slideDesc: {
    fontSize: 13,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '400',
  },
  bottomArea: {
    gap: 20,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 24,
  },
  dotInactive: {
    width: 8,
    backgroundColor: '#cbd5e1',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
});
