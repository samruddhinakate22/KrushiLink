import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';

interface FarmerSavedNurseriesViewProps {
  onBack: () => void;
  onNavigate: (screen: string, params?: any) => void;
}

export const FarmerSavedNurseriesView: React.FC<FarmerSavedNurseriesViewProps> = ({
  onBack,
  onNavigate,
}) => {
  const { language, setLanguage } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'distance' | 'rating'>('all');
  const [savedIds, setSavedIds] = useState<string[]>([
    'sahyadri-hitech-nursery',
    'godavari-hitech-nursery',
    'yashwant-agro-nursery',
    'mauli-hitech-nursery',
  ]);

  const toggleSave = (id: string) => {
    if (savedIds.includes(id)) {
      setSavedIds(savedIds.filter((i) => i !== id));
      Alert.alert('काढून टाकले', 'रोपवाटिका जतन सूचीमधून काढली आहे.');
    } else {
      setSavedIds([...savedIds, id]);
      Alert.alert('जतन केले', 'रोपवाटिका पसंती सूचीमध्ये जोडली आहे.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Header App Bar */}
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>

        <View style={styles.headerTitleBox}>
          <View style={styles.krushiIconWrap}>
            <Ionicons name="leaf" size={14} color="#ffffff" />
          </View>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.headerTitle}>KrushiLink</Text>
              <View style={styles.farmerPill}>
                <Text style={styles.farmerPillText}>शेतकरी</Text>
              </View>
            </View>
            <Text style={styles.headerSub}>नाशिक विभाग (MH)</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.langPill}
          onPress={() => setLanguage(language === 'mr' ? 'en' : 'mr')}
          activeOpacity={0.7}
        >
          <Text style={styles.langPillText}>A/अ मराठी | EN</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header Hero Banner */}
        <View style={styles.headerHeroCard}>
          <View style={styles.heroTopRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <Ionicons name="bookmark" size={20} color="#15803d" style={{ marginRight: 6 }} />
              <Text style={styles.heroTitle}>जतन केलेल्या रोपवाटिका</Text>
            </View>
            <View style={styles.activePill}>
              <Text style={styles.activePillText}>✓ सक्रिय</Text>
            </View>
          </View>
          <Text style={styles.heroSubtitle}>
            तुमच्या पसंतीच्या रोपवाटिका (Favorite Nurseries) • पुढील हंगामाच्या पूर्व-नोंदणीसाठी
          </Text>

          <View style={styles.heroStatStrip}>
            <Text style={styles.syncStatusText}>
              ● खाजगी क्लाउड सिंक (Synced with Farmer Account ✓)
            </Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>
                एकूण {savedIds.length} जतन केलेल्या रोपवाटिका
              </Text>
            </View>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="रोपवाटिका, गाव किंवा पिके शोधा... (Search saved)"
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color="#94a3b8" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Filter Pills */}
        <View style={styles.filterPillsRow}>
          <TouchableOpacity
            style={[styles.filterChip, activeFilter === 'all' && styles.filterChipActive]}
            onPress={() => setActiveFilter('all')}
          >
            <Ionicons
              name="bookmark"
              size={12}
              color={activeFilter === 'all' ? '#ffffff' : '#475569'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.filterChipText, activeFilter === 'all' && styles.filterChipTextActive]}>
              मनोभावे जतन
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, activeFilter === 'distance' && styles.filterChipActive]}
            onPress={() => setActiveFilter('distance')}
          >
            <Ionicons
              name="navigate-outline"
              size={12}
              color={activeFilter === 'distance' ? '#ffffff' : '#475569'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.filterChipText, activeFilter === 'distance' && styles.filterChipTextActive]}>
              जवळचे अंतर
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, activeFilter === 'rating' && styles.filterChipActive]}
            onPress={() => setActiveFilter('rating')}
          >
            <Ionicons
              name="star-outline"
              size={12}
              color={activeFilter === 'rating' ? '#ffffff' : '#475569'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.filterChipText, activeFilter === 'rating' && styles.filterChipTextActive]}>
              उच्च समाधान (४.५+)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Nursery Card 1: Sahyadri Hi-Tech */}
        {savedIds.includes('sahyadri-hitech-nursery') && (
          <View style={styles.nurseryCard}>
            <View style={styles.nurseryCardHeader}>
              <View style={styles.certBadge}>
                <Ionicons name="shield-checkmark" size={11} color="#15803d" style={{ marginRight: 3 }} />
                <Text style={styles.certBadgeText}>महा-कृषी प्रमाणित ✓ (MH-NSK-2021-0842)</Text>
              </View>
              <TouchableOpacity
                onPress={() => toggleSave('sahyadri-hitech-nursery')}
                activeOpacity={0.7}
              >
                <Ionicons name="heart" size={20} color="#dc2626" />
              </TouchableOpacity>
            </View>

            <Text style={styles.nurseryTitle}>सह्याद्री हाय-टेक ॲग्रो रोपवाटिका</Text>
            <Text style={styles.nurseryDist}>📍 दिंडोरी रोड, म्हसरूळ, नाशिक • ४.२ किमी अंतर</Text>

            <View style={styles.ratingRow}>
              <Ionicons name="star" size={13} color="#f59e0b" />
              <Text style={styles.ratingText}> ४.८ ★ (१,२००+ शेतकरी पसंतीक्रमांकन) • ९८% समाधान हमी</Text>
            </View>

            <View style={styles.specBox}>
              <Text style={styles.specTitle}>विशेष पिके व वाण (Specializations):</Text>
              <View style={styles.pillWrap}>
                <View style={styles.specPill}><Text style={styles.specPillText}>टोमॅटो वाण (Abhinav F1)</Text></View>
                <View style={styles.specPill}><Text style={styles.specPillText}>मिरची (Teja-4)</Text></View>
                <View style={styles.specPill}><Text style={styles.specPillText}>शिमला मिरची</Text></View>
                <View style={styles.specPill}><Text style={styles.specPillText}>कलमी डाळींब</Text></View>
              </View>
            </View>

            <View style={styles.featureLine}>
              <Ionicons name="checkmark-circle-outline" size={13} color="#15803d" style={{ marginRight: 4 }} />
              <Text style={styles.featureLineText}>
                आधुनिक पॉलीहाऊस • निर्जंतुक कोकोपीट • पांढऱ्या मुळांचे सशक्त जाळे
              </Text>
            </View>

            <View style={styles.statusLineReady}>
              <Text style={styles.statusLineReadyText}>
                ● हिरवा दिवा: सद्यस्थितीत रोपे उपलब्ध (Ready Stock Available)
              </Text>
            </View>

            <View style={styles.cardActionsRow}>
              <TouchableOpacity
                style={styles.infoOutlineBtn}
                onPress={() => onNavigate('nursery_details', { nurseryId: 'sahyadri-hitech-nursery' })}
              >
                <Ionicons name="information-circle-outline" size={14} color="#334155" style={{ marginRight: 4 }} />
                <Text style={styles.infoOutlineText}>रोपवाटिका माहिती</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.browseGreenBtn}
                onPress={() => onNavigate('farmer_nursery_catalog')}
              >
                <Text style={styles.browseGreenText}>रोपे ब्राउझ करा ➔</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Nursery Card 2: Godavari Hi-Tech */}
        {savedIds.includes('godavari-hitech-nursery') && (
          <View style={styles.nurseryCard}>
            <View style={styles.nurseryCardHeader}>
              <View style={styles.certBadge}>
                <Ionicons name="shield-checkmark" size={11} color="#15803d" style={{ marginRight: 3 }} />
                <Text style={styles.certBadgeText}>प्रमाणित रोपवाटिका ✓ (MH-NSK-2019-0512)</Text>
              </View>
              <TouchableOpacity
                onPress={() => toggleSave('godavari-hitech-nursery')}
                activeOpacity={0.7}
              >
                <Ionicons name="heart" size={20} color="#dc2626" />
              </TouchableOpacity>
            </View>

            <Text style={styles.nurseryTitle}>गोदावरी कृषी हाय-टेक नर्सरी</Text>
            <Text style={styles.nurseryDist}>📍 निफाड, जि. नाशिक • २५.४ किमी अंतर</Text>

            <View style={styles.ratingRow}>
              <Ionicons name="star" size={13} color="#f59e0b" />
              <Text style={styles.ratingText}> ४.७ ★ (१,५००+ शेतकरी) • कांदा रोपांचे निष्णात केंद्र</Text>
            </View>

            <View style={styles.specBox}>
              <Text style={styles.specTitle}>विशेष पिके व वाण:</Text>
              <View style={styles.pillWrap}>
                <View style={styles.specPill}><Text style={styles.specPillText}>कांदा रोपे (Phule Samarth)</Text></View>
                <View style={styles.specPill}><Text style={styles.specPillText}>टोमॅटो</Text></View>
                <View style={styles.specPill}><Text style={styles.specPillText}>झेंडू फुले (अष्टगंधा)</Text></View>
                <View style={styles.specPill}><Text style={styles.specPillText}>पपई (Red Lady 786)</Text></View>
              </View>
            </View>

            <View style={styles.statusLineAmber}>
              <Text style={styles.statusLineAmberText}>
                ● हार्डनिंग सुरू (Hardening In Progress - 5 Days to Ready)
              </Text>
            </View>

            <View style={styles.cardActionsRow}>
              <TouchableOpacity
                style={styles.infoOutlineBtn}
                onPress={() => onNavigate('nursery_details', { nurseryId: 'godavari-hitech-nursery' })}
              >
                <Ionicons name="information-circle-outline" size={14} color="#334155" style={{ marginRight: 4 }} />
                <Text style={styles.infoOutlineText}>तपशील पहा</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.browseGreenBtn}
                onPress={() => onNavigate('farmer_nursery_catalog')}
              >
                <Text style={styles.browseGreenText}>रोपे पहा ➔</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Nursery Card 3: Yashwant Agro */}
        {savedIds.includes('yashwant-agro-nursery') && (
          <View style={styles.nurseryCard}>
            <View style={styles.nurseryCardHeader}>
              <View style={styles.certBadge}>
                <Ionicons name="shield-checkmark" size={11} color="#15803d" style={{ marginRight: 3 }} />
                <Text style={styles.certBadgeText}>शासकीय नोंदणीकृत • (MH-NSK-2022-1104)</Text>
              </View>
              <TouchableOpacity
                onPress={() => toggleSave('yashwant-agro-nursery')}
                activeOpacity={0.7}
              >
                <Ionicons name="heart" size={20} color="#dc2626" />
              </TouchableOpacity>
            </View>

            <Text style={styles.nurseryTitle}>यशवंत ॲग्रो बायोटेक रोपवाटिका</Text>
            <Text style={styles.nurseryDist}>📍 पिंपळगाव, नाशिक रोड • १२.० किमी अंतर</Text>

            <View style={styles.ratingRow}>
              <Ionicons name="star" size={13} color="#f59e0b" />
              <Text style={styles.ratingText}> ४.६ ★ (९२० शेतकरी) • टिशू कल्चर रोपे</Text>
            </View>

            <View style={styles.specBox}>
              <Text style={styles.specTitle}>विशेष पिके:</Text>
              <View style={styles.pillWrap}>
                <View style={styles.specPill}><Text style={styles.specPillText}>कलमी फळझाडे (कागदी लिंबू, पेरू VNR)</Text></View>
                <View style={styles.specPill}><Text style={styles.specPillText}>भाजीपाला रोपे</Text></View>
              </View>
            </View>

            <View style={styles.statusLineWarn}>
              <Text style={styles.statusLineWarnText}>
                ⚠️ साठा मर्यादित (Limited Trays Available)
              </Text>
            </View>

            <View style={styles.cardActionsRow}>
              <TouchableOpacity
                style={styles.infoOutlineBtn}
                onPress={() => onNavigate('nursery_details', { nurseryId: 'yashwant-agro-nursery' })}
              >
                <Ionicons name="information-circle-outline" size={14} color="#334155" style={{ marginRight: 4 }} />
                <Text style={styles.infoOutlineText}>माहिती पहा</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.browseGreenBtn}
                onPress={() => onNavigate('farmer_nursery_catalog')}
              >
                <Text style={styles.browseGreenText}>रोपे ब्राउझ करा ➔</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Nursery Card 4: Mauli Hi-Tech */}
        {savedIds.includes('mauli-hitech-nursery') && (
          <View style={styles.nurseryCard}>
            <View style={styles.nurseryCardHeader}>
              <View style={styles.certBadge}>
                <Ionicons name="car" size={11} color="#15803d" style={{ marginRight: 3 }} />
                <Text style={styles.certBadgeText}>गेट शेतकरी डिलिव्हरी उपलब्ध</Text>
              </View>
              <TouchableOpacity
                onPress={() => toggleSave('mauli-hitech-nursery')}
                activeOpacity={0.7}
              >
                <Ionicons name="heart" size={20} color="#dc2626" />
              </TouchableOpacity>
            </View>

            <Text style={styles.nurseryTitle}>माऊली हाय-टेक नर्सरी</Text>
            <Text style={styles.nurseryDist}>📍 भगूर - नाशिक महामार्ग • २५.० किमी अंतर</Text>

            <View style={styles.ratingRow}>
              <Ionicons name="star" size={13} color="#f59e0b" />
              <Text style={styles.ratingText}> ४.५ ★ (६४० शेतकरी) • किफायतशीर दर</Text>
            </View>

            <View style={styles.specBox}>
              <Text style={styles.specTitle}>विशेष पिके:</Text>
              <View style={styles.pillWrap}>
                <View style={styles.specPill}><Text style={styles.specPillText}>मिरची वाण (Navtej, Sitara)</Text></View>
                <View style={styles.specPill}><Text style={styles.specPillText}>कोबी व फ्लॉवर रोपे</Text></View>
              </View>
            </View>

            <View style={styles.statusLineReady}>
              <Text style={styles.statusLineReadyText}>
                ● बुकिंग सुरू (Open for Pre-Booking)
              </Text>
            </View>

            <View style={styles.cardActionsRow}>
              <TouchableOpacity
                style={styles.infoOutlineBtn}
                onPress={() => onNavigate('nursery_details', { nurseryId: 'mauli-hitech-nursery' })}
              >
                <Ionicons name="information-circle-outline" size={14} color="#334155" style={{ marginRight: 4 }} />
                <Text style={styles.infoOutlineText}>रोपवाटिका माहिती</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.browseGreenBtn}
                onPress={() => onNavigate('farmer_nursery_catalog')}
              >
                <Text style={styles.browseGreenText}>रोपे पहा ➔</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Empty State / Add More Card */}
        <View style={styles.addMoreCard}>
          <View style={styles.heartCircle}>
            <Ionicons name="heart-outline" size={24} color="#15803d" />
          </View>
          <Text style={styles.addMoreTitle}>अद्याप कोणतीही रोपवाटिका जतन केलेली नाही?</Text>
          <Text style={styles.addMoreSub}>
            तुमच्या जिल्ह्याची उत्कृष्ट व प्रमाणित रोपे शोधून ती येथे सेव्ह करा जेणेकरून पुढील हंगामासाठी वेळेत बुकिंग करता येईल.
          </Text>
          <TouchableOpacity
            style={styles.discoverBtn}
            onPress={() => onNavigate('nearby_nurseries')}
            activeOpacity={0.85}
          >
            <Ionicons name="search" size={14} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={styles.discoverBtnText}>नवीन रोपवाटिका शोधा (Discover Nurseries)</Text>
          </TouchableOpacity>
        </View>

        {/* Cloud Sync Reassurance Note */}
        <View style={styles.cloudNoteBox}>
          <Ionicons name="cloud-done-outline" size={16} color="#15803d" style={{ marginRight: 6, marginTop: 2 }} />
          <Text style={styles.cloudNoteText}>
            सुरक्षित क्लाउड साठवणूक सक्रिय: तुमच्या शेतकरी प्रोफाइलशी लिंक असलेल्या सर्व उपकरणांवर जतन केलेल्या रोपवाटिका सुरक्षित राहतात (Synced with your KrushiLink Farmer account).
          </Text>
        </View>
      </ScrollView>

      {/* Farmer Bottom Nav */}
      <FarmerBottomNav
        activeTab="profile"
        onNavigate={(screen) => onNavigate(screen)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6fbf7',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  headerTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 10,
  },
  krushiIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  farmerPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 4,
  },
  farmerPillText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#15803d',
  },
  headerSub: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  langPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  langPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  scrollContent: {
    padding: 12,
    paddingBottom: 80,
  },
  headerHeroCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  activePill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activePillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  heroSubtitle: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 8,
  },
  heroStatStrip: {
    backgroundColor: '#f8fafc',
    borderRadius: 6,
    padding: 8,
    gap: 4,
  },
  syncStatusText: {
    fontSize: 9,
    color: '#15803d',
    fontWeight: '700',
  },
  countBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  countBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#0f172a',
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  filterChipActive: {
    backgroundColor: '#15803d',
  },
  filterChipText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
  },
  filterChipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  nurseryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  nurseryCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  certBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  certBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803d',
  },
  nurseryTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  nurseryDist: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 10,
    color: '#b45309',
    fontWeight: '600',
  },
  specBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    marginBottom: 6,
  },
  specTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 4,
  },
  pillWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  specPill: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  specPillText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#334155',
  },
  featureLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  featureLineText: {
    fontSize: 10,
    color: '#475569',
    flex: 1,
  },
  statusLineReady: {
    backgroundColor: '#f0fdf4',
    padding: 6,
    borderRadius: 6,
    marginVertical: 4,
  },
  statusLineReadyText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  statusLineAmber: {
    backgroundColor: '#fffbeb',
    padding: 6,
    borderRadius: 6,
    marginVertical: 4,
  },
  statusLineAmberText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#b45309',
  },
  statusLineWarn: {
    backgroundColor: '#fef2f2',
    padding: 6,
    borderRadius: 6,
    marginVertical: 4,
  },
  statusLineWarnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#b91c1c',
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  infoOutlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  infoOutlineText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  browseGreenBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#15803d',
    borderRadius: 6,
    paddingVertical: 8,
  },
  browseGreenText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  addMoreCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderStyle: 'dashed',
    marginVertical: 8,
  },
  heartCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  addMoreTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  addMoreSub: {
    fontSize: 10,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 14,
    marginTop: 4,
    marginBottom: 10,
  },
  discoverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803d',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  discoverBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  cloudNoteBox: {
    flexDirection: 'row',
    backgroundColor: '#f0fdf4',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  cloudNoteText: {
    fontSize: 10,
    color: '#166534',
    lineHeight: 14,
    flex: 1,
  },
});

