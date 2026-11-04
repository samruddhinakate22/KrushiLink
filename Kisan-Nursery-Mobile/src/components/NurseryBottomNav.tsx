import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export type NurseryTab = 'home' | 'plants' | 'bookings' | 'earnings' | 'profile';

interface NurseryBottomNavProps {
  activeTab: NurseryTab;
  onNavigate: (screen: string, params?: any) => void;
  bookingBadgeCount?: number;
}

export const NurseryBottomNav: React.FC<NurseryBottomNavProps> = ({
  activeTab,
  onNavigate,
  bookingBadgeCount = 18,
}) => {
  const { language } = useAuth();
  const { isDark, colors } = useTheme();

  const labels = {
    home: language === 'mr' ? 'घर' : language === 'hi' ? 'होम' : 'Home',
    plants: language === 'mr' ? 'रोपे' : language === 'hi' ? 'पौधे' : 'Plants',
    bookings: language === 'mr' ? 'बुकिंग' : language === 'hi' ? 'बुकिंग' : 'Bookings',
    earnings: language === 'mr' ? 'कमाई' : language === 'hi' ? 'कमाई' : 'Earnings',
    profile: language === 'mr' ? 'प्रोफाइल' : language === 'hi' ? 'प्रोफ़ाइल' : 'Profile',
  };

  const activeColor = '#059669';
  const inactiveColor = isDark ? '#94a3b8' : '#64748b';
  const activeBg = isDark ? '#064e3b' : '#dcfce7';

  return (
    <View
      style={[
        styles.container,
        isDark && { backgroundColor: colors.surface, borderTopColor: colors.border },
      ]}
    >
      {/* Home Tab */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onNavigate('nursery_dashboard')}
        activeOpacity={0.7}
      >
        <View style={[styles.iconWrapper, activeTab === 'home' && { backgroundColor: activeBg }]}>
          <Ionicons
            name={activeTab === 'home' ? 'home' : 'home-outline'}
            size={22}
            color={activeTab === 'home' ? activeColor : inactiveColor}
          />
        </View>
        <Text
          style={[
            styles.tabLabel,
            { color: inactiveColor },
            activeTab === 'home' && styles.tabLabelActive,
          ]}
        >
          {labels.home}
        </Text>
      </TouchableOpacity>

      {/* Plants Tab */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onNavigate('nursery_plants')}
        activeOpacity={0.7}
      >
        <View style={[styles.iconWrapper, activeTab === 'plants' && { backgroundColor: activeBg }]}>
          <Ionicons
            name={activeTab === 'plants' ? 'leaf' : 'leaf-outline'}
            size={21}
            color={activeTab === 'plants' ? activeColor : inactiveColor}
          />
        </View>
        <Text
          style={[
            styles.tabLabel,
            { color: inactiveColor },
            activeTab === 'plants' && styles.tabLabelActive,
          ]}
        >
          {labels.plants}
        </Text>
      </TouchableOpacity>

      {/* Bookings Tab with Badge */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onNavigate('nursery_bookings')}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.iconWrapper,
            activeTab === 'bookings' && { backgroundColor: activeBg },
          ]}
        >
          <Ionicons
            name={activeTab === 'bookings' ? 'calendar' : 'calendar-outline'}
            size={21}
            color={activeTab === 'bookings' ? activeColor : inactiveColor}
          />
          {bookingBadgeCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {bookingBadgeCount > 99 ? '99+' : bookingBadgeCount}
              </Text>
            </View>
          )}
        </View>
        <Text
          style={[
            styles.tabLabel,
            { color: inactiveColor },
            activeTab === 'bookings' && styles.tabLabelActive,
          ]}
        >
          {labels.bookings}
        </Text>
      </TouchableOpacity>

      {/* Earnings Tab */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onNavigate('nursery_earnings')}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.iconWrapper,
            activeTab === 'earnings' && { backgroundColor: activeBg },
          ]}
        >
          <Ionicons
            name={activeTab === 'earnings' ? 'cash' : 'cash-outline'}
            size={22}
            color={activeTab === 'earnings' ? activeColor : inactiveColor}
          />
        </View>
        <Text
          style={[
            styles.tabLabel,
            { color: inactiveColor },
            activeTab === 'earnings' && styles.tabLabelActive,
          ]}
        >
          {labels.earnings}
        </Text>
      </TouchableOpacity>

      {/* Profile / Settings Tab */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onNavigate('nursery_settings')}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.iconWrapper,
            activeTab === 'profile' && { backgroundColor: activeBg },
          ]}
        >
          <Ionicons
            name={activeTab === 'profile' ? 'person' : 'person-outline'}
            size={21}
            color={activeTab === 'profile' ? activeColor : inactiveColor}
          />
        </View>
        <Text
          style={[
            styles.tabLabel,
            { color: inactiveColor },
            activeTab === 'profile' && styles.tabLabelActive,
          ]}
        >
          {labels.profile}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 64,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 4,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  iconWrapper: {
    position: 'relative',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#059669',
    fontWeight: '800',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: 2,
    backgroundColor: '#ea580c',
    borderRadius: 9,
    minWidth: 17,
    height: 17,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 9.5,
    fontWeight: '800',
  },
});

