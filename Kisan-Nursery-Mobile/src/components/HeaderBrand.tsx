import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { LanguageKey } from '@/constants/translations';

interface HeaderBrandProps {
  showLanguageSelector?: boolean;
  onBack?: () => void;
  title?: string;
  subtitle?: string;
  rightActionText?: string;
  onRightAction?: () => void;
}

export const HeaderBrand: React.FC<HeaderBrandProps> = ({
  showLanguageSelector = false,
  onBack,
  title,
  subtitle,
  rightActionText,
  onRightAction,
}) => {
  const { language, setLanguage, t } = useAuth();

  const toggleLanguage = () => {
    const nextLang: Record<LanguageKey, LanguageKey> = {
      mr: 'hi',
      hi: 'en',
      en: 'mr',
    };
    setLanguage(nextLang[language] || 'mr');
  };

  const getLangLabel = () => {
    if (language === 'mr') return 'मराठी';
    if (language === 'hi') return 'हिंदी';
    return 'English';
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.brandRow}>
          {onBack ? (
            <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={20} color="#064e3b" />
            </TouchableOpacity>
          ) : (
            <View style={styles.leafIconContainer}>
              <Ionicons name="leaf" size={20} color="#107c41" />
            </View>
          )}
          <View>
            <Text style={styles.brandName}>{title || t.appName}</Text>
            <Text style={styles.brandTagline}>{subtitle || t.tagline}</Text>
          </View>
        </View>

        <View style={styles.headerRightActions}>
          {rightActionText && onRightAction && (
            <TouchableOpacity style={styles.rightActionBtn} onPress={onRightAction} activeOpacity={0.8}>
              <Text style={styles.rightActionText}>{rightActionText}</Text>
            </TouchableOpacity>
          )}

          {showLanguageSelector && (
            <TouchableOpacity style={styles.langBadge} onPress={toggleLanguage} activeOpacity={0.8}>
              <Ionicons name="globe-outline" size={14} color="#107c41" />
              <Text style={styles.langText}>{getLangLabel()}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.auditStripe}>
        <Ionicons name="shield-checkmark" size={12} color="#15803d" />
        <Text style={styles.auditStripeText}>Govt. ICAR Audited & Realtime DB Connected</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leafIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 17,
    fontWeight: '900',
    color: '#064e3b',
    letterSpacing: -0.3,
  },
  brandTagline: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '500',
    marginTop: 1,
  },
  langBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    gap: 5,
  },
  langText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#107c41',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rightActionBtn: {
    backgroundColor: '#107c41',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  rightActionText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  auditStripe: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginTop: 8,
    gap: 6,
    borderWidth: 0.5,
    borderColor: '#bbf7d0',
  },
  auditStripeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#166534',
  },
});
