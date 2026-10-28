import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export type FarmerTab = 'home' | 'categories' | 'cart' | 'orders' | 'profile';

interface FarmerBottomNavProps {
  activeTab: FarmerTab;
  onNavigate: (screen: string, params?: any) => void;
}

export const FarmerBottomNav: React.FC<FarmerBottomNavProps> = ({ activeTab, onNavigate }) => {
  const { totalCount } = useCart();
  const { language } = useAuth();
  const { isDark, colors } = useTheme();

  const labels = {
    home: language === 'mr' ? 'मुख्य' : language === 'hi' ? 'होम' : 'Home',
    categories: language === 'mr' ? 'वर्गवारी' : language === 'hi' ? 'श्रेणियां' : 'Categories',
    cart: language === 'mr' ? 'कार्ट' : language === 'hi' ? 'कार्ट' : 'Cart',
    orders: language === 'mr' ? 'ऑर्डर्स' : language === 'hi' ? 'ऑर्डर्स' : 'Orders',
    profile: language === 'mr' ? 'प्रोफाइल' : language === 'hi' ? 'प्रोफ़ाइल' : 'Profile',
  };

  const activeColor = '#15803d';
  const inactiveColor = isDark ? '#94a3b8' : '#64748b';
  const activeBg = isDark ? '#14532d' : '#bbf7d0';

  return (
    <View style={[styles.container, isDark && { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      {/* Home Tab */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onNavigate('home')}
        activeOpacity={0.7}
      >
        <View style={[styles.iconWrapper, activeTab === 'home' && { backgroundColor: activeBg }]}>
          <Ionicons
            name={activeTab === 'home' ? 'home' : 'home-outline'}
            size={22}
            color={activeTab === 'home' ? activeColor : inactiveColor}
          />
        </View>
        <Text style={[styles.tabLabel, { color: inactiveColor }, activeTab === 'home' && styles.tabLabelActive]}>
          {labels.home}
        </Text>
      </TouchableOpacity>

      {/* Categories Tab */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onNavigate('catalog')}
        activeOpacity={0.7}
      >
        <View style={[styles.iconWrapper, activeTab === 'categories' && { backgroundColor: activeBg }]}>
          <Ionicons
            name={activeTab === 'categories' ? 'grid' : 'grid-outline'}
            size={21}
            color={activeTab === 'categories' ? activeColor : inactiveColor}
          />
        </View>
        <Text style={[styles.tabLabel, { color: inactiveColor }, activeTab === 'categories' && styles.tabLabelActive]}>
          {labels.categories}
        </Text>
      </TouchableOpacity>

      {/* Cart Tab with Live Dynamic Badge */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onNavigate('cart')}
        activeOpacity={0.7}
      >
        <View style={[styles.iconWrapper, activeTab === 'cart' && { backgroundColor: activeBg }]}>
          <Ionicons
            name={activeTab === 'cart' ? 'cart' : 'cart-outline'}
            size={22}
            color={activeTab === 'cart' ? activeColor : inactiveColor}
          />
          {totalCount > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{totalCount > 99 ? '99+' : totalCount}</Text>
            </View>
          ) : null}
        </View>
        <Text style={[styles.tabLabel, { color: inactiveColor }, activeTab === 'cart' && styles.tabLabelActive]}>
          {labels.cart}
        </Text>
      </TouchableOpacity>

      {/* Orders Tab */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onNavigate('my_orders')}
        activeOpacity={0.7}
      >
        <View style={[styles.iconWrapper, activeTab === 'orders' && { backgroundColor: activeBg }]}>
          <Ionicons
            name={activeTab === 'orders' ? 'receipt' : 'receipt-outline'}
            size={21}
            color={activeTab === 'orders' ? activeColor : inactiveColor}
          />
        </View>
        <Text style={[styles.tabLabel, { color: inactiveColor }, activeTab === 'orders' && styles.tabLabelActive]}>
          {labels.orders}
        </Text>
      </TouchableOpacity>

      {/* Profile Tab */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onNavigate('profile')}
        activeOpacity={0.7}
      >
        <View style={[styles.iconWrapper, activeTab === 'profile' && { backgroundColor: activeBg }]}>
          <Ionicons
            name={activeTab === 'profile' ? 'person' : 'person-outline'}
            size={21}
            color={activeTab === 'profile' ? activeColor : inactiveColor}
          />
        </View>
        <Text style={[styles.tabLabel, { color: inactiveColor }, activeTab === 'profile' && styles.tabLabelActive]}>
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
    borderTopColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    paddingBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    width: 48,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconWrapperActive: {
    backgroundColor: '#bbf7d0',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748b',
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#15803d',
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: 4,
    backgroundColor: '#16a34a',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
});
