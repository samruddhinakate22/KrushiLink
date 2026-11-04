import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Modal,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { apiService, NurseryItem, resolveImageUrl } from '@/services/apiService';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';
import { nurseryCart, NurseryCartItem } from '@/services/nurseryCartService';

interface NearbyNurseriesViewProps {
  onBack: () => void;
  onSelectNursery: (nurseryId: number | string) => void;
  onNavigate?: (screen: string, params?: any) => void;
}

export const NearbyNurseriesView: React.FC<NearbyNurseriesViewProps> = ({
  onBack,
  onSelectNursery,
  onNavigate,
}) => {
  const { user, language, setLanguage } = useAuth();
  const [nurseries, setNurseries] = useState<NurseryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'nearby' | 'certified'>('all');
  const [selectedTaluka, setSelectedTaluka] = useState<string>('दिंडोरी, नाशिक (Dindori, Nashik - 422209)');
  const [talukaModalVisible, setTalukaModalVisible] = useState(false);
  const [cartCount, setCartCount] = useState<number>(0);

  const talukaList = [
    'दिंडोरी, नाशिक (Dindori, Nashik - 422209)',
    'निफाड, नाशिक (Niphad, Nashik - 422303)',
    'सिन्नर, नाशिक (Sinnar, Nashik - 422103)',
    'नाशिक शहर (Nashik City - 422001)',
    'कळवण, नाशिक (Kalwan, Nashik - 423501)',
    'येवला, नाशिक (Yeola, Nashik - 423401)',
  ];

  useEffect(() => {
    const unsub = nurseryCart.subscribe((items) => {
      setCartCount(items.length);
    });
    return unsub;
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const targetDistrict = selectedFilter === 'nearby' ? (user?.district || 'Nashik') : undefined;
      const data = await apiService.getNurseries(targetDistrict, searchQuery || undefined);
      setNurseries(data || []);
    } catch (e) {
      console.warn('Failed to fetch live nurseries', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [searchQuery, selectedFilter]);

  const handleNavigate = (screen: string, params?: any) => {
    if (onNavigate) {
      onNavigate(screen, params);
    } else {
      if (screen === 'home') onBack();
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
          <View style={styles.headerIconCircle}>
            <Ionicons name="leaf" size={16} color="#ffffff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>रोपवाटिका शोधा</Text>
            <Text style={styles.headerSub}>Discover Nurseries</Text>
          </View>
        </View>

        {/* Language Pill */}
        <TouchableOpacity
          style={styles.langPill}
          onPress={() => setLanguage(language === 'mr' ? 'en' : 'mr')}
          activeOpacity={0.7}
        >
          <Ionicons name="language" size={14} color="#15803d" style={{ marginRight: 4 }} />
          <Text style={styles.langPillText}>मराठी | EN</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Location Selector Bar */}
        <View style={styles.locationCard}>
          <View style={styles.locationLeft}>
            <Ionicons name="location" size={18} color="#16a34a" style={{ marginTop: 2, marginRight: 8 }} />
            <View style={{ flex: 1 }}>
              <View style={styles.locationTitleRow}>
                <Text style={styles.locationTitle} numberOfLines={1}>{selectedTaluka}</Text>
                <View style={styles.pinCodeBadge}>
                  <Text style={styles.pinCodeText}>422209</Text>
                </View>
              </View>
              <Text style={styles.locationSubtitle} numberOfLines={1}>
                रोपवाटिका तालुका / गाव थेट निवडा (Manual Select)
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.changeBtn}
            onPress={() => setTalukaModalVisible(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.changeBtnText}>बदला</Text>
          </TouchableOpacity>
        </View>

        {/* Search Input Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#64748b" style={{ marginRight: 10 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="रोपवाटिका, पिकाचे नाव किंवा वाण शोधा (उदा. टोमॅटो...)"
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={{ marginRight: 6 }}>
              <Ionicons name="close-circle" size={18} color="#94a3b8" />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity activeOpacity={0.7}>
            <Ionicons name="mic" size={20} color="#16a34a" />
          </TouchableOpacity>
        </View>

        {/* Filter Pills */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterChip, selectedFilter === 'all' && styles.filterChipActive]}
            onPress={() => setSelectedFilter('all')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="layers-outline"
              size={14}
              color={selectedFilter === 'all' ? '#ffffff' : '#475569'}
              style={{ marginRight: 5 }}
            />
            <Text style={[styles.filterChipText, selectedFilter === 'all' && styles.filterChipTextActive]}>
              सर्व रोपवाटिका (All)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, selectedFilter === 'nearby' && styles.filterChipActive]}
            onPress={() => setSelectedFilter('nearby')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="navigate-outline"
              size={14}
              color={selectedFilter === 'nearby' ? '#ffffff' : '#475569'}
              style={{ marginRight: 5 }}
            />
            <Text style={[styles.filterChipText, selectedFilter === 'nearby' && styles.filterChipTextActive]}>
              जवळपासचे (&lt; 15 km)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, selectedFilter === 'certified' && styles.filterChipActive]}
            onPress={() => setSelectedFilter('certified')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="shield-checkmark-outline"
              size={14}
              color={selectedFilter === 'certified' ? '#ffffff' : '#475569'}
              style={{ marginRight: 5 }}
            />
            <Text style={[styles.filterChipText, selectedFilter === 'certified' && styles.filterChipTextActive]}>
              प्रमाणित
            </Text>
          </TouchableOpacity>
        </View>

        {/* Kharif 2025 Promo Banner */}
        <View style={styles.promoBanner}>
          <View style={styles.promoLeft}>
            <View style={styles.promoTag}>
              <Text style={styles.promoTagText}>🌾 खरीप हंगाम विशेष २०२५</Text>
            </View>
            <Text style={styles.promoTitle}>रोपवाटिका बुकिंग सुरू!</Text>
            <Text style={styles.promoDesc}>
              खात्रीशीर अंकुरण, निरोगी मुळांचे बॉल्स आणि थेट तुमच्या बांधावर पिकअप/डिलिव्हरी उपलब्ध.
            </Text>
            <View style={styles.promoBtnRow}>
              <TouchableOpacity
                style={styles.promoCtaBtn}
                onPress={() => {
                  if (nurseries.length > 0) {
                    onSelectNursery(nurseries[0].id);
                  }
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.promoCtaText}>आताच बुक करा ➔</Text>
              </TouchableOpacity>
              <View style={styles.tokenTag}>
                <Text style={styles.tokenTagText}>टोकन फक्त २०%</Text>
              </View>
            </View>
          </View>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae' }}
            style={styles.promoImage}
          />
        </View>

        {/* Stats Notification Strip */}
        <View style={styles.statsStrip}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <Ionicons name="checkmark-circle" size={16} color="#16a34a" style={{ marginRight: 6 }} />
            <Text style={styles.statsStripText}>
              {nurseries.length > 0
                ? `${nurseries.length} प्रमाणित रोपवाटिका उपलब्ध (Live Database)`
                : 'रोपवाटिका लोड होत आहेत...'}
            </Text>
          </View>
          <TouchableOpacity activeOpacity={0.7} onPress={loadData}>
            <Ionicons name="refresh-outline" size={18} color="#16a34a" />
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#16a34a" />
            <Text style={{ marginTop: 10, color: '#64748b', fontSize: 13 }}>
              डेटाबेस मधून थेट रोपवाटिका लोड होत आहेत...
            </Text>
          </View>
        ) : nurseries.length > 0 ? (
          <>
            {/* Featured Top-Rated Nursery Card (1st nursery) */}
            <View style={styles.sectionHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.sectionTitle}>शिफारस केलेली रोपवाटिका</Text>
                <View style={styles.topRatedBadge}>
                  <Text style={styles.topRatedBadgeText}>Top Rated</Text>
                </View>
              </View>
              <Text style={styles.sectionSubtitle}>महाराष्ट्र शासन कृषी विभाग प्रमाणित रोपवाटिका</Text>
            </View>

            <View style={styles.featuredCard}>
              <View style={styles.featuredCoverWrap}>
                <Image
                  source={{
                    uri: resolveImageUrl(nurseries[0].image_url) ||
                      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae',
                  }}
                  style={styles.featuredCoverImage}
                />
                <View style={styles.coverTopRow}>
                  <View style={styles.govtBadge}>
                    <Ionicons name="shield-checkmark" size={12} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text style={styles.govtBadgeText}>
                      {nurseries[0].audit_badge || 'महा-कृषी प्रमाणित ✓'} • #{nurseries[0].license_no || 'MH-GOV-2024'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.bookmarkBtn}
                    onPress={() => handleNavigate('farmer_saved_nurseries')}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="bookmark" size={16} color="#ffffff" />
                  </TouchableOpacity>
                </View>

                <View style={styles.coverBottomRow}>
                  <View style={styles.distanceBadge}>
                    <Ionicons name="navigate" size={11} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text style={styles.distanceBadgeText}>{nurseries[0].district || 'नाशिक'}, महाराष्ट्र</Text>
                  </View>
                  <View style={styles.polyhouseBadge}>
                    <Ionicons name="business" size={11} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text style={styles.polyhouseBadgeText}>हाय-टेक पॉलीहाऊस</Text>
                  </View>
                </View>
              </View>

              <View style={styles.featuredBody}>
                <View style={styles.titleRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.featuredName}>{nurseries[0].name_mr || nurseries[0].name}</Text>
                    <Text style={styles.featuredSubName}>{nurseries[0].name}</Text>
                  </View>
                  <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={14} color="#f59e0b" style={{ marginRight: 4 }} />
                    <Text style={styles.ratingBadgeText}>{nurseries[0].rating || 4.9}</Text>
                    <Text style={styles.reviewCountText}>({nurseries[0].review_count || 340}+)</Text>
                  </View>
                </View>

                <View style={styles.chipsRow}>
                  <View style={styles.chipGreen}>
                    <Ionicons name="leaf" size={12} color="#15803d" style={{ marginRight: 4 }} />
                    <Text style={styles.chipGreenText}>{nurseries[0].speciality || 'टोमॅटो, वांगी व मिरची ग्राफ्टिंग'}</Text>
                  </View>
                  <View style={styles.chipOrange}>
                    <Ionicons name="flash" size={12} color="#c2410c" style={{ marginRight: 4 }} />
                    <Text style={styles.chipOrangeText}>
                      {nurseries[0].total_saplings_available
                        ? `${nurseries[0].total_saplings_available} रोपे शिल्लक`
                        : '१२,०००+ रोपे सज्ज'}
                    </Text>
                  </View>
                </View>

                <View style={styles.ownerRow}>
                  <Ionicons name="person-circle-outline" size={16} color="#64748b" style={{ marginRight: 6 }} />
                  <Text style={styles.ownerText}>संचालक: {nurseries[0].owner_name || 'प्रमाणित रोपवाटिका चालक'}</Text>
                  {nurseries[0].phone ? (
                    <TouchableOpacity
                      style={styles.callIconBtn}
                      onPress={() => Linking.openURL(`tel:${nurseries[0].phone}`)}
                    >
                      <Ionicons name="call" size={12} color="#15803d" />
                    </TouchableOpacity>
                  ) : null}
                </View>

                <TouchableOpacity
                  style={styles.viewNurseryBtn}
                  onPress={() => onSelectNursery(nurseries[0].id)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.viewNurseryBtnText}>रोपवाटिका पहा / View Nursery</Text>
                  <Ionicons name="arrow-forward" size={16} color="#ffffff" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Section: All Nearby / Database Nurseries */}
            {nurseries.length > 1 && (
              <>
                <View style={styles.subSectionHeader}>
                  <Text style={styles.sectionTitle}>तुमच्या परिसरातील सर्व रोपवाटिका</Text>
                  <Text style={styles.seeAllLink}>({nurseries.length} उपलब्ध)</Text>
                </View>
                <Text style={styles.subSectionSubtitle}>Live Verified Nurseries from SQLite Database</Text>

                {nurseries.slice(1).map((nursery) => (
                  <View key={nursery.id} style={styles.nearbyCard}>
                    <View style={styles.nearbyRow}>
                      <View style={styles.nearbyImageWrap}>
                        <Image
                          source={{
                            uri: resolveImageUrl(nursery.image_url) ||
                              'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d',
                          }}
                          style={styles.nearbyImage}
                        />
                        <View style={styles.nearbyDistBadge}>
                          <Text style={styles.nearbyDistText}>{nursery.district || 'महाराष्ट्र'}</Text>
                        </View>
                      </View>
                      <View style={styles.nearbyInfo}>
                        <View style={styles.nearbyBadgeRow}>
                          <View style={styles.pillGreen}>
                            <Text style={styles.pillGreenText}>
                              {nursery.is_verified ? '✓ प्रमाणित' : 'नोंदणीकृत'}
                            </Text>
                          </View>
                          <View style={styles.pillGray}>
                            <Text style={styles.pillGrayText}>
                              {nursery.audit_badge || 'रोपवाटिका'}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.nearbyName}>{nursery.name_mr || nursery.name}</Text>
                        <Text style={styles.nearbySub}>{nursery.name}</Text>
                        <View style={styles.nearbyRatingRow}>
                          <Ionicons name="star" size={12} color="#f59e0b" />
                          <Text style={styles.nearbyRatingText}>
                            {' '}{nursery.rating || 4.8} • {nursery.review_count || 120} शेतकरी अभिप्राय
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.nearbySpecsBox}>
                      <View style={styles.specLine}>
                        <Ionicons name="pin" size={12} color="#16a34a" style={{ marginRight: 4 }} />
                        <Text style={styles.specLineText} numberOfLines={1}>
                          विशेषता: {nursery.speciality || 'भाजीपाला प्रो-ट्रे व फळझाडे कलमे'}
                        </Text>
                      </View>
                      <View style={styles.specLine}>
                        <Ionicons name="location-outline" size={12} color="#0284c7" style={{ marginRight: 4 }} />
                        <Text style={styles.specLineText} numberOfLines={1}>
                          पत्ता: {nursery.address || `${nursery.district}, महाराष्ट्र`}
                        </Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.nearbyViewBtn}
                      onPress={() => onSelectNursery(nursery.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.nearbyViewBtnText}>रोपवाटिका पहा / View Nursery &gt;</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </>
            )}
          </>
        ) : (
          /* Empty State */
          <View style={styles.notFoundBox}>
            <View style={styles.notFoundIconCircle}>
              <Ionicons name="leaf-outline" size={20} color="#16a34a" />
            </View>
            <Text style={styles.notFoundTitle}>कोणतीही रोपवाटिका आढळली नाही</Text>
            <Text style={styles.notFoundSubtitle}>
              या तालुक्यामध्ये सध्या नोंदणीकृत रोपवाटिका उपलब्ध नाहीत. कृपया शोध परीघ वाढवा किंवा इतर तालुका निवडा.
            </Text>
            <View style={styles.notFoundBtnRow}>
              <TouchableOpacity
                style={styles.expandRadiusBtn}
                onPress={() => setSelectedFilter('all')}
                activeOpacity={0.8}
              >
                <Text style={styles.expandRadiusBtnText}>शोध परीघ वाढवा</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.otherTalukaBtn}
                onPress={() => setTalukaModalVisible(true)}
                activeOpacity={0.8}
              >
                <Text style={styles.otherTalukaBtnText}>इतर तालुका निवडा</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Agri Advisory Note */}
        <View style={styles.advisoryCard}>
          <Ionicons name="bulb-outline" size={18} color="#d97706" style={{ marginRight: 8, marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.advisoryTitle}>कृषी सल्लागार सूचना (Nursery Advisory)</Text>
            <Text style={styles.advisoryText}>
              रोप खरेदी करताना खोडाची जाडी (Stem Girth), पांढऱ्या मुळांचे जाळे आणि रोगमुक्त पाने तपासूनच डिलिव्हरी स्वीकारा.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Taluka Selector Modal */}
      <Modal visible={talukaModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>तालुका / परिसर निवडा</Text>
              <TouchableOpacity onPress={() => setTalukaModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {talukaList.map((taluka, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.talukaOption,
                    selectedTaluka === taluka && styles.talukaOptionActive,
                  ]}
                  onPress={() => {
                    setSelectedTaluka(taluka);
                    setTalukaModalVisible(false);
                  }}
                >
                  <Ionicons
                    name={selectedTaluka === taluka ? 'radio-button-on' : 'radio-button-off'}
                    size={18}
                    color={selectedTaluka === taluka ? '#16a34a' : '#94a3b8'}
                    style={{ marginRight: 10 }}
                  />
                  <Text
                    style={[
                      styles.talukaOptionText,
                      selectedTaluka === taluka && styles.talukaOptionTextActive,
                    ]}
                  >
                    {taluka}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Farmer Bottom Navigation */}
      <FarmerBottomNav
        activeTab="categories"
        onNavigate={(screen) => {
          if (screen === 'cart' && cartCount > 0) {
            handleNavigate('farmer_nursery_cart');
          } else {
            handleNavigate(screen);
          }
        }}
      />
    </View>
  );
};


const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#fef3c7',
  },
  ratingBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#b45309',
  },
  reviewCountText: {
    fontSize: 11,
    color: '#92400e',
    marginLeft: 2,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  chipGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chipGreenText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  chipOrange: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffedd5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chipOrangeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#c2410c',
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ownerText: {
    fontSize: 11,
    color: '#475569',
    flex: 1,
  },
  callIconBtn: {
    padding: 4,
    borderRadius: 12,
    backgroundColor: '#dcfce7',
  },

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
          marginLeft: 12,
  },
          headerIconCircle: {
            width: 28,
          height: 28,
          borderRadius: 14,
          backgroundColor: '#16a34a',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 8,
  },
          headerTitle: {
            fontSize: 16,
          fontWeight: '800',
          color: '#0f172a',
  },
          headerSub: {
            fontSize: 11,
          color: '#64748b',
          fontWeight: '500',
  },
          langPill: {
            flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#dcfce7',
          paddingHorizontal: 10,
          paddingVertical: 5,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: '#86efac',
  },
          langPillText: {
            fontSize: 11,
          fontWeight: '700',
          color: '#15803d',
  },
          scrollContent: {
            padding: 14,
          paddingBottom: 24,
  },
          locationCard: {
            flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#ffffff',
          borderRadius: 12,
          padding: 10,
          borderWidth: 1,
          borderColor: '#e2e8f0',
          marginBottom: 10,
  },
          locationLeft: {
            flexDirection: 'row',
          alignItems: 'flex-start',
          flex: 1,
          marginRight: 10,
  },
          locationTitleRow: {
            flexDirection: 'row',
          alignItems: 'center',
  },
          locationTitle: {
            fontSize: 13,
          fontWeight: '700',
          color: '#0f172a',
          marginRight: 6,
  },
          pinCodeBadge: {
            backgroundColor: '#dcfce7',
          paddingHorizontal: 6,
          paddingVertical: 1,
          borderRadius: 4,
  },
          pinCodeText: {
            fontSize: 10,
          fontWeight: '700',
          color: '#15803d',
  },
          locationSubtitle: {
            fontSize: 11,
          color: '#64748b',
          marginTop: 2,
  },
          changeBtn: {
            backgroundColor: '#f0fdf4',
          paddingHorizontal: 10,
          paddingVertical: 5,
          borderRadius: 6,
          borderWidth: 1,
          borderColor: '#bbf7d0',
  },
          changeBtnText: {
            fontSize: 12,
          fontWeight: '700',
          color: '#16a34a',
  },
          searchBar: {
            flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#ffffff',
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderWidth: 1,
          borderColor: '#e2e8f0',
          marginBottom: 10,
  },
          searchInput: {
            flex: 1,
          fontSize: 13,
          color: '#0f172a',
          paddingVertical: 2,
  },
          filterRow: {
            flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 12,
  },
          filterChip: {
            flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#f1f5f9',
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: 20,
          marginRight: 6,
  },
          filterChipActive: {
            backgroundColor: '#15803d',
  },
          filterChipText: {
            fontSize: 11,
          fontWeight: '600',
          color: '#475569',
  },
          filterChipTextActive: {
            color: '#ffffff',
          fontWeight: '700',
  },
          promoBanner: {
            flexDirection: 'row',
          backgroundColor: '#14532d',
          borderRadius: 14,
          padding: 14,
          marginBottom: 12,
          alignItems: 'center',
          overflow: 'hidden',
  },
          promoLeft: {
            flex: 1,
          paddingRight: 8,
  },
          promoTag: {
            alignSelf: 'flex-start',
          backgroundColor: '#fef3c7',
          paddingHorizontal: 8,
          paddingVertical: 2,
          borderRadius: 4,
          marginBottom: 4,
  },
          promoTagText: {
            fontSize: 10,
          fontWeight: '800',
          color: '#92400e',
  },
          promoTitle: {
            fontSize: 15,
          fontWeight: '800',
          color: '#ffffff',
          marginBottom: 3,
  },
          promoDesc: {
            fontSize: 11,
          color: '#bbf7d0',
          lineHeight: 15,
          marginBottom: 8,
  },
          promoBtnRow: {
            flexDirection: 'row',
          alignItems: 'center',
  },
          promoCtaBtn: {
            backgroundColor: '#ffffff',
          paddingHorizontal: 10,
          paddingVertical: 5,
          borderRadius: 6,
          marginRight: 8,
  },
          promoCtaText: {
            fontSize: 11,
          fontWeight: '800',
          color: '#14532d',
  },
          tokenTag: {
            backgroundColor: 'rgba(255,255,255,0.2)',
          paddingHorizontal: 8,
          paddingVertical: 5,
          borderRadius: 6,
  },
          tokenTagText: {
            fontSize: 10,
          fontWeight: '700',
          color: '#ffffff',
  },
          promoImage: {
            width: 85,
          height: 85,
          borderRadius: 10,
          borderWidth: 2,
          borderColor: '#ffffff',
  },
          statsStrip: {
            flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#ffffff',
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: '#e2e8f0',
          marginBottom: 14,
  },
          statsStripText: {
            fontSize: 12,
          fontWeight: '700',
          color: '#0f172a',
  },
          sectionHeader: {
            marginBottom: 10,
  },
          sectionTitle: {
            fontSize: 14,
          fontWeight: '800',
          color: '#0f172a',
          marginRight: 8,
  },
          topRatedBadge: {
            backgroundColor: '#fef3c7',
          paddingHorizontal: 6,
          paddingVertical: 2,
          borderRadius: 4,
  },
          topRatedBadgeText: {
            fontSize: 10,
          fontWeight: '800',
          color: '#b45309',
  },
          sectionSubtitle: {
            fontSize: 11,
          color: '#64748b',
          marginTop: 2,
  },
          featuredCard: {
            backgroundColor: '#ffffff',
          borderRadius: 16,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: '#cbd5e1',
          marginBottom: 18,
          shadowColor: '#000',
          shadowOpacity: 0.05,
          shadowRadius: 5,
          elevation: 2,
  },
          featuredCoverWrap: {
            width: '100%',
          height: 140,
          position: 'relative',
  },
          featuredCoverImage: {
            width: '100%',
          height: '100%',
  },
          coverTopRow: {
            position: 'absolute',
          top: 8,
          left: 8,
          right: 8,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
  },
          govtBadge: {
            flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: 'rgba(21, 128, 61, 0.92)',
          paddingHorizontal: 8,
          paddingVertical: 3,
          borderRadius: 6,
  },
          govtBadgeText: {
            fontSize: 10,
          fontWeight: '800',
          color: '#ffffff',
  },
          bookmarkBtn: {
            backgroundColor: 'rgba(0,0,0,0.5)',
          padding: 6,
          borderRadius: 16,
  },
          coverBottomRow: {
            position: 'absolute',
          bottom: 8,
          left: 8,
          right: 8,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
  },
          distanceBadge: {
            flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          paddingHorizontal: 8,
          paddingVertical: 3,
          borderRadius: 6,
  },
          distanceBadgeText: {
            fontSize: 10,
          fontWeight: '700',
          color: '#ffffff',
  },
          polyhouseBadge: {
            backgroundColor: 'rgba(16, 185, 129, 0.9)',
          paddingHorizontal: 8,
          paddingVertical: 3,
          borderRadius: 6,
  },
          polyhouseBadgeText: {
            fontSize: 10,
          fontWeight: '800',
          color: '#ffffff',
  },
          featuredBody: {
            padding: 12,
  },
          nurseryTitleRow: {
            flexDirection: 'row',
          alignItems: 'flex-start',
          marginBottom: 8,
  },
          featuredName: {
            fontSize: 15,
          fontWeight: '800',
          color: '#0f172a',
  },
          featuredSubName: {
            fontSize: 11,
          color: '#64748b',
          marginTop: 1,
  },
          ratingBox: {
            flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#fffbeb',
          paddingHorizontal: 6,
          paddingVertical: 3,
          borderRadius: 6,
          borderWidth: 1,
          borderColor: '#fef3c7',
  },
          ratingText: {
            fontSize: 12,
          fontWeight: '800',
          color: '#b45309',
  },
          ratingCount: {
            fontSize: 11,
          color: '#92400e',
  },
          seedlingsBox: {
            backgroundColor: '#f8fafc',
          borderRadius: 10,
          padding: 10,
          borderWidth: 1,
          borderColor: '#e2e8f0',
          marginBottom: 10,
  },
          seedlingsBoxTitle: {
            fontSize: 11,
          fontWeight: '700',
          color: '#334155',
          marginBottom: 6,
  },
          cropsGrid: {
            flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 6,
  },
          cropPill: {
            flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#ffffff',
          paddingHorizontal: 7,
          paddingVertical: 4,
          borderRadius: 6,
          borderWidth: 1,
          borderColor: '#cbd5e1',
  },
          cropPillEmoji: {
            fontSize: 11,
          marginRight: 4,
  },
          cropPillText: {
            fontSize: 11,
          fontWeight: '600',
          color: '#0f172a',
  },
          featuresRow: {
            flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 5,
  },
          featureItem: {
            flexDirection: 'row',
          alignItems: 'center',
          flex: 1,
  },
          featureText: {
            fontSize: 11,
          color: '#475569',
          marginLeft: 5,
          fontWeight: '500',
  },
          viewNurseryBtn: {
            flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#16a34a',
          borderRadius: 10,
          paddingVertical: 10,
          marginTop: 10,
  },
          viewNurseryBtnText: {
            fontSize: 13,
          fontWeight: '800',
          color: '#ffffff',
          marginRight: 6,
  },
          subSectionHeader: {
            flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 6,
  },
          seeAllLink: {
            fontSize: 12,
          fontWeight: '700',
          color: '#16a34a',
  },
          subSectionSubtitle: {
            fontSize: 11,
          color: '#64748b',
          marginBottom: 10,
  },
          nearbyCard: {
            backgroundColor: '#ffffff',
          borderRadius: 14,
          padding: 12,
          borderWidth: 1,
          borderColor: '#e2e8f0',
          marginBottom: 12,
  },
          nearbyRow: {
            flexDirection: 'row',
  },
          nearbyImageWrap: {
            position: 'relative',
          marginRight: 10,
  },
          nearbyImage: {
            width: 72,
          height: 72,
          borderRadius: 8,
  },
          nearbyDistBadge: {
            position: 'absolute',
          bottom: 4,
          left: 4,
          backgroundColor: 'rgba(0,0,0,0.65)',
          paddingHorizontal: 4,
          paddingVertical: 1,
          borderRadius: 4,
  },
          nearbyDistText: {
            fontSize: 9,
          fontWeight: '700',
          color: '#ffffff',
  },
          nearbyInfo: {
            flex: 1,
  },
          nearbyBadgeRow: {
            flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 3,
  },
          pillGreen: {
            backgroundColor: '#dcfce7',
          paddingHorizontal: 6,
          paddingVertical: 2,
          borderRadius: 4,
          marginRight: 6,
  },
          pillGreenText: {
            fontSize: 10,
          fontWeight: '700',
          color: '#15803d',
  },
          pillGray: {
            backgroundColor: '#f1f5f9',
          paddingHorizontal: 6,
          paddingVertical: 2,
          borderRadius: 4,
  },
          pillGrayText: {
            fontSize: 10,
          fontWeight: '600',
          color: '#475569',
  },
          nearbyName: {
            fontSize: 13,
          fontWeight: '800',
          color: '#0f172a',
  },
          nearbySub: {
            fontSize: 10,
          color: '#64748b',
  },
          nearbyRatingRow: {
            flexDirection: 'row',
          alignItems: 'center',
          marginTop: 3,
  },
          nearbyRatingText: {
            fontSize: 11,
          color: '#92400e',
          fontWeight: '600',
  },
          nearbySpecsBox: {
            backgroundColor: '#f8fafc',
          borderRadius: 8,
          padding: 8,
          marginTop: 8,
          borderWidth: 1,
          borderColor: '#f1f5f9',
  },
          specLine: {
            flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 2,
  },
          specLineText: {
            fontSize: 11,
          color: '#334155',
          flex: 1,
  },
          nearbyViewBtn: {
            alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 8,
          marginTop: 6,
  },
          nearbyViewBtnText: {
            fontSize: 12,
          fontWeight: '700',
          color: '#16a34a',
  },
          notFoundBox: {
            backgroundColor: '#ffffff',
          borderRadius: 14,
          padding: 14,
          borderWidth: 1,
          borderColor: '#cbd5e1',
          borderStyle: 'dashed',
          alignItems: 'center',
          marginVertical: 10,
  },
          notFoundIconCircle: {
            width: 38,
          height: 38,
          borderRadius: 19,
          backgroundColor: '#dcfce7',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 6,
  },
          notFoundTitle: {
            fontSize: 13,
          fontWeight: '800',
          color: '#0f172a',
  },
          notFoundSubtitle: {
            fontSize: 11,
          color: '#64748b',
          textAlign: 'center',
          lineHeight: 15,
          marginTop: 3,
          marginBottom: 10,
  },
          notFoundBtnRow: {
            flexDirection: 'row',
          gap: 8,
  },
          expandRadiusBtn: {
            backgroundColor: '#f1f5f9',
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: 6,
  },
          expandRadiusBtnText: {
            fontSize: 11,
          fontWeight: '700',
          color: '#334155',
  },
          otherTalukaBtn: {
            backgroundColor: '#dcfce7',
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: 6,
  },
          otherTalukaBtnText: {
            fontSize: 11,
          fontWeight: '700',
          color: '#15803d',
  },
          advisoryCard: {
            flexDirection: 'row',
          backgroundColor: '#fffbeb',
          borderRadius: 10,
          padding: 10,
          borderWidth: 1,
          borderColor: '#fef3c7',
          marginBottom: 12,
  },
          advisoryTitle: {
            fontSize: 11,
          fontWeight: '800',
          color: '#92400e',
          marginBottom: 2,
  },
          advisoryText: {
            fontSize: 11,
          color: '#78350f',
          lineHeight: 15,
  },
          modalOverlay: {
            flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'center',
          padding: 20,
  },
          modalContent: {
            backgroundColor: '#ffffff',
          borderRadius: 16,
          padding: 18,
  },
          modalHeader: {
            flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 14,
          borderBottomWidth: 1,
          borderBottomColor: '#f1f5f9',
          paddingBottom: 8,
  },
          modalTitle: {
            fontSize: 15,
          fontWeight: '800',
          color: '#0f172a',
  },
          talukaOption: {
            flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 10,
          borderBottomWidth: 1,
          borderBottomColor: '#f8fafc',
  },
          talukaOptionActive: {
            backgroundColor: '#f0fdf4',
  },
          talukaOptionText: {
            fontSize: 13,
          color: '#334155',
  },
          talukaOptionTextActive: {
            fontWeight: '700',
          color: '#16a34a',
  },
});
