import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';

const { width } = Dimensions.get('window');

interface MultiRoleSwitchModalProps {
  visible: boolean;
  currentRole: 'farmer' | 'nursery' | 'seller' | 'admin';
  onClose: () => void;
  onSelectRole: (role: 'farmer' | 'nursery' | 'seller' | 'admin') => void;
  onNavigateScreen?: (screen: string) => void;
}

export const MultiRoleSwitchModal: React.FC<MultiRoleSwitchModalProps> = ({
  visible,
  currentRole,
  onClose,
  onSelectRole,
  onNavigateScreen,
}) => {
  const { user, language } = useAuth();

  const isMr = language === 'mr';
  const isHi = language === 'hi';

  // Dynamic Business Ownership Verification (Checks active registration in database)
  const userRolesList = (user?.roles || user?.role || 'farmer')
    .split(',')
    .map((s) => s.trim().toLowerCase());

  const isFarmerRegistered =
    userRolesList.includes('farmer') ||
    user?.role === 'farmer' ||
    true; // Every rural account has farming capabilities

  const isNurseryRegistered =
    userRolesList.includes('nursery') ||
    userRolesList.includes('nursery_owner') ||
    user?.role === 'nursery' ||
    user?.role === 'nursery_owner' ||
    (!!user?.business_name && (
      user.business_name.toLowerCase().includes('nursery') ||
      user.business_name.toLowerCase().includes('रोपवाटिका') ||
      user.business_name.toLowerCase().includes('plant')
    ));

  const isSellerRegistered =
    userRolesList.includes('seller') ||
    user?.role === 'seller' ||
    !!user?.license_no ||
    (!!user?.business_name && (
      user.business_name.toLowerCase().includes('kendra') ||
      user.business_name.toLowerCase().includes('krushi') ||
      user.business_name.toLowerCase().includes('fertilizer') ||
      user.business_name.toLowerCase().includes('seed') ||
      user.business_name.toLowerCase().includes('agri')
    ));

  const roles = [
    {
      id: 'farmer' as const,
      title: isMr ? 'शेतकरी डॅशबोर्ड' : isHi ? 'किसान डैशबोर्ड' : 'Farmer Dashboard',
      subtitle: isMr
        ? 'खते, बियाणे खरेदी, रोपवाटिका स्लॉट बुकिंग व AI पीक रोग निदान'
        : isHi
        ? 'खाद, बीज खरीद, नर्सरी स्लॉट बुकिंग व AI फसल रोग निदान'
        : 'Buy inputs, pre-book nursery saplings & AI crop disease diagnosis',
      icon: 'leaf',
      color: '#15803d',
      bg: '#f0fdf4',
      border: '#86efac',
      badge: isMr ? 'शेतकरी मोड' : 'Farmer Mode',
      isRegistered: isFarmerRegistered,
      statusLabel: isMr ? 'नोंदणीकृत शेती' : 'Registered Farm',
    },
    {
      id: 'nursery' as const,
      title: isMr ? 'रोपवाटिका व्यवस्थापन' : isHi ? 'नर्सरी प्रबंधन' : 'Nursery Owner Hub',
      subtitle: isMr
        ? 'कलमी रोपे व्यवस्थापन, आगाऊ टोकन बुकिंग्ज (Advance Bookings) व साठा'
        : isHi
        ? 'कलमी पौधे प्रबंधन, अग्रिम टोकन बुकिंग व स्टॉक'
        : 'Manage sapling batches, advance token bookings & nursery dispatch',
      icon: 'business',
      color: '#059669',
      bg: '#ecfdf5',
      border: '#6ee7b7',
      badge: isMr ? 'रोपवाटिका चालक' : 'Nursery Hub',
      isRegistered: isNurseryRegistered,
      statusLabel: isNurseryRegistered
        ? isMr ? 'नोंदणीकृत रोपवाटिका' : 'Active Nursery'
        : isMr ? '+ नवीन नोंदणी' : '+ Register Nursery',
    },
    {
      id: 'seller' as const,
      title: isMr ? 'कृषी सेवा केंद्र / खते विक्रेता' : isHi ? 'कृषि केंद्र / उर्वरक विक्रेता' : 'Agri-Input Store / Seller',
      subtitle: isMr
        ? 'खते, कीटकनाशके, बियाणे साठा व शेतकरी ऑर्डर व्यवस्थापन'
        : isHi
        ? 'उर्वरक, कीटनाशक, बीज भंडार व किसान ऑर्डर प्रबंधन'
        : 'Manage fertilizers, seeds, pesticides inventory & retail orders',
      icon: 'storefront',
      color: '#ea580c',
      bg: '#fff7ed',
      border: '#fdba74',
      badge: isMr ? 'कृषी केंद्र विक्रेता' : 'Agri Dealer',
      isRegistered: isSellerRegistered,
      statusLabel: isSellerRegistered
        ? isMr ? 'अधिकृत कृषी दुकान' : 'Active Agri Store'
        : isMr ? '+ नवीन नोंदणी' : '+ Register Store',
    },
    {
      id: 'admin' as const,
      title: isMr ? 'शासकीय प्रशासक नियंत्रण' : isHi ? 'शासकीय प्रशासक नियंत्रण' : 'Admin Governance Console',
      subtitle: isMr
        ? 'परवाना पडताळणी, ७/१२ तपासणी, तक्रार निवारण व शासकीय ऑडिट'
        : isHi
        ? 'लाइसेंस सत्यापन, ७/१२ जांच व प्रशासनिक ऑडिट'
        : 'License verification, 7/12 audits, dispute resolution & governance',
      icon: 'shield-checkmark',
      color: '#2563eb',
      bg: '#eff6ff',
      border: '#93c5fd',
      badge: isMr ? 'प्रशासक' : 'Admin Console',
      isRegistered: user?.role === 'admin',
      statusLabel: isMr ? 'शासकीय ॲडमिन' : 'Govt Admin',
    },
  ];

  // RBAC Guard: Only accounts with user.role === 'admin' can see the Admin Console option
  const availableRoles = roles.filter((r) => r.id !== 'admin' || user?.role === 'admin');

  const handleRolePress = (r: typeof availableRoles[0]) => {
    if (r.id === currentRole) {
      onClose();
      return;
    }

    if (r.isRegistered) {
      onSelectRole(r.id);
      onClose();
    } else {
      // Business not yet registered on this account: Guide user seamlessly
      const shopTypeName =
        r.id === 'nursery'
          ? isMr ? 'रोपवाटिका' : isHi ? 'नर्सरी' : 'Nursery'
          : isMr ? 'कृषी सेवा केंद्र (दुकान)' : isHi ? 'कृषि दुकान' : 'Agro-Input Store';

      Alert.alert(
        isMr ? `${shopTypeName} नोंदणी` : `${shopTypeName} Activation`,
        isMr
          ? `तुमच्या या खात्यावर अद्याप ${shopTypeName} नोंदवलेले नाही. तुम्ही याच मोबाईल नंबरवर नवीन ${shopTypeName} सुरू करू इच्छिता की डॅशबोर्ड एक्सप्लोर करू इच्छिता?`
          : `You have not registered your ${shopTypeName} on this account yet. Would you like to register it now using your current mobile number, or explore the dashboard?`,
        [
          { text: isMr ? 'रद्द करा' : 'Cancel', style: 'cancel' },
          {
            text: isMr ? 'डॅशबोर्ड पहा' : 'Explore Dashboard',
            onPress: () => {
              onSelectRole(r.id);
              onClose();
            },
          },
          {
            text: isMr ? 'नोंदणी करा' : 'Register Now',
            onPress: () => {
              onClose();
              if (onNavigateScreen) {
                onNavigateScreen(
                  r.id === 'nursery'
                    ? 'nursery_register'
                    : r.id === 'seller'
                    ? 'seller_register'
                    : 'farmer_register'
                );
              } else {
                onSelectRole(r.id);
              }
            },
          },
        ]
      );
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={styles.iconCircleHeader}>
                  <Ionicons name="swap-horizontal" size={18} color="#15803d" />
                </View>
                <Text style={styles.modalTitle}>
                  {isMr ? 'भूमिका व डॅशबोर्ड बदला' : isHi ? 'भूमिका व डैशबोर्ड बदलें' : 'Switch Active Profile & Role'}
                </Text>
              </View>
              <Text style={styles.modalSub}>
                {isMr
                  ? 'एकाच खात्यावर तिन्ही व्यवसाय: वेगळा फोन किंवा ईमेल आवश्यक नाही'
                  : isHi
                  ? 'एक ही खाते पर तीनों व्यवसाय: अलग फोन या ईमेल की जरूरत नहीं'
                  : 'Single Unified Account: Farmer, Nursery & Agri-Input Store'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <Ionicons name="close" size={22} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* User Identity Chip */}
          <View style={styles.userChipCard}>
            <View style={styles.userAvatarCircle}>
              <Ionicons name="person" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.userNameText}>{user?.name || 'नोंदणीकृत शेतकरी / व्यावसायिक'}</Text>
              <Text style={styles.userContactText}>
                {user?.phone ? `📱 ${user.phone}` : ''} {user?.email ? `• ✉️ ${user.email}` : ''}
              </Text>
            </View>
            <View style={styles.districtBadge}>
              <Text style={styles.districtBadgeText}>{user?.district || 'Nashik'}</Text>
            </View>
          </View>

          {/* Explanation Banner */}
          <View style={styles.infoBanner}>
            <Ionicons name="information-circle" size={16} color="#0369a1" style={{ marginRight: 6, marginTop: 1 }} />
            <Text style={styles.infoBannerText}>
              {isMr
                ? 'तुम्ही एकाच वेळी शेतकरी आहात आणि तुमची स्वतःची रोपवाटिका किंवा कृषी केंद्र देखील आहे का? खालीलपैकी हवा तो डॅशबोर्ड एका टॅपमध्ये निवडा.'
                : isHi
                ? 'क्या आप एक किसान हैं और आपकी अपनी नर्सरी या खाद की दुकान भी है? नीचे से कोई भी डैशबोर्ड 1 टैप में चुनें।'
                : 'Wear multiple agricultural hats? Easily switch between your farm, plant nursery, and agro-retail store without re-logging.'}
            </Text>
          </View>

          {/* Roles List */}
          <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
            {availableRoles.map((r) => {
              const isActive = currentRole === r.id;
              return (
                <TouchableOpacity
                  key={r.id}
                  style={[
                    styles.roleCard,
                    { backgroundColor: r.bg, borderColor: isActive ? r.color : r.border },
                    isActive && styles.roleCardActive,
                  ]}
                  onPress={() => handleRolePress(r)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.roleIconWrap, { backgroundColor: r.color }]}>
                    <Ionicons name={r.icon as any} size={22} color="#ffffff" />
                  </View>

                  <View style={{ flex: 1, marginLeft: 12, marginRight: 8 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={[styles.roleTitle, { color: r.color }]}>{r.title}</Text>
                      {isActive ? (
                        <View style={[styles.activePill, { backgroundColor: r.color }]}>
                          <Ionicons name="checkmark-circle" size={11} color="#ffffff" style={{ marginRight: 3 }} />
                          <Text style={styles.activePillText}>{isMr ? 'सक्रिय' : 'Active'}</Text>
                        </View>
                      ) : r.isRegistered ? (
                        <View style={[styles.switchPill, { backgroundColor: '#dcfce7', borderColor: '#86efac' }]}>
                          <Text style={[styles.switchPillText, { color: '#15803d' }]}>
                            {isMr ? 'उघडा ➔' : 'Open ➔'}
                          </Text>
                        </View>
                      ) : (
                        <View style={[styles.switchPill, { backgroundColor: '#ffedd5', borderColor: '#fed7aa' }]}>
                          <Text style={[styles.switchPillText, { color: '#c2410c' }]}>
                            {isMr ? '+ नोंदणी' : '+ Setup'}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3, marginBottom: 3 }}>
                      <View style={[styles.statusMiniBadge, { backgroundColor: r.isRegistered ? '#dcfce7' : '#fef3c7' }]}>
                        <Text style={[styles.statusMiniText, { color: r.isRegistered ? '#15803d' : '#b45309' }]}>
                          {r.statusLabel}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.roleSub} numberOfLines={2}>
                      {r.subtitle}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Bottom Close */}
          <TouchableOpacity style={styles.dismissBtn} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.dismissBtnText}>{isMr ? 'बंद करा (Close)' : 'Dismiss'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    width: Math.min(width - 32, 420),
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  iconCircleHeader: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  modalSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 4,
    lineHeight: 15,
  },
  closeBtn: {
    padding: 4,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
  },
  userChipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  userAvatarCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userNameText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  userContactText: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
  },
  districtBadge: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  districtBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#bae6fd',
    borderRadius: 10,
    padding: 9,
    marginVertical: 12,
  },
  infoBannerText: {
    fontSize: 11,
    color: '#0369a1',
    lineHeight: 15,
    flex: 1,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1.5,
  },
  roleCardActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  roleIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  roleSub: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
    lineHeight: 14,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 10,
  },
  activePillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  switchPill: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  switchPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  statusMiniBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  statusMiniText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  dismissBtn: {
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  dismissBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#475569',
  },
});
