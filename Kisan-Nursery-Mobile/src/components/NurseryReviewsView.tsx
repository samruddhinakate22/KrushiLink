import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Alert,
  Share,
  DimensionValue,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { NurseryBottomNav } from './NurseryBottomNav';

interface NurseryReviewsViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const NurseryReviewsView: React.FC<NurseryReviewsViewProps> = ({ onNavigate }) => {
  const { language } = useAuth();
  const { isDark } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStar, setSelectedStar] = useState<number | 'all'>('all');
  const [replyTextShinde, setReplyTextShinde] = useState('');
  const [repliedToShinde, setRepliedToShinde] = useState(false);
  const [likeCounts, setLikeCounts] = useState<{ [key: string]: number }>({
    r1: 24,
    r2: 9,
    r3: 14,
  });

  const handleLike = (id: string) => {
    setLikeCounts((prev) => ({ ...prev, [id]: prev[id] + 1 }));
  };

  const handleSendReply = () => {
    if (!replyTextShinde.trim()) {
      Alert.alert('उत्तर आवश्यक', 'कृपया शेतकर्‍यासाठी उत्तर संदेश प्रविष्ट करा.');
      return;
    }
    setRepliedToShinde(true);
    Alert.alert('प्रत्युत्तर पाठवले', 'संजय शिंदे यांच्या अभिप्रायावर आपले उत्तर यशस्वीरीत्या प्रकाशित झाले आहे.');
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: 'सह्याद्री हाय-टेक ॲग्रो रोपवाटिका - ४.८ रेटिंग व ३४२ शेतकरी अभिप्राय! KrushiLink वर पाहा.',
      });
    } catch {}
  };

  return (
    <View style={[styles.root, isDark && { backgroundColor: '#091510' }]}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => onNavigate('nursery_dashboard')}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>

          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="leaf" size={16} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.brandTitle}>KrushiLink</Text>
              <View style={styles.nurseryBadge}>
                <Text style={styles.nurseryBadgeText}>NURSERY HUB</Text>
              </View>
            </View>
            <Text style={styles.brandSub}>सह्याद्री हाय-टेक ॲग्रो (सायखेडा)</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <View style={styles.langPill}>
            <Text style={styles.langText}>मराठी</Text>
          </View>

          <TouchableOpacity style={styles.shareBtn} activeOpacity={0.7} onPress={handleShare}>
            <Ionicons name="share-social-outline" size={20} color="#0f172a" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Heading Row */}
        <View style={styles.headingRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="star" size={18} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.headingTitle}>शेतकरी अभिप्राय व रेटिंग</Text>
          </View>
          <View style={styles.liveRepBadge}>
            <Text style={styles.liveRepText}>Live Reputation</Text>
          </View>
        </View>
        <Text style={styles.headingSub}>Reviews & Ratings</Text>

        {/* Overall Rating Score Card */}
        <View style={styles.scoreCard}>
          <View style={styles.scoreLeftCol}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text style={styles.bigScore}>4.8</Text>
              <Ionicons name="star" size={18} color="#f59e0b" style={{ marginHorizontal: 3 }} />
              <Text style={styles.scoreTotal}>/ 5.0</Text>
            </View>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Ionicons key={s} name="star" size={14} color="#f59e0b" style={{ marginRight: 2 }} />
              ))}
            </View>
            <Text style={styles.totalReviewsText}>
              342 शेतकरी अभिप्राय (Verified Reviews)
            </Text>
          </View>

          <View style={styles.scoreRightCol}>
            <View style={styles.metricItemBox}>
              <View style={styles.metricIconCircle}>
                <Ionicons name="leaf-outline" size={13} color="#059669" />
              </View>
              <View>
                <Text style={styles.metricVal}>96%</Text>
                <Text style={styles.metricLabel}>उगवण क्षमता (Germination)</Text>
              </View>
            </View>

            <View style={[styles.metricItemBox, { marginTop: 6 }]}>
              <View style={styles.metricIconCircle}>
                <Ionicons name="time-outline" size={13} color="#0284c7" />
              </View>
              <View>
                <Text style={[styles.metricVal, { color: '#0284c7' }]}>99% वेळेवर</Text>
                <Text style={styles.metricLabel}>On-time Dispatch</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Star Rating Breakdown Bars */}
        <View style={styles.barsCard}>
          {[
            { star: 5, pct: '76%', count: 261, color: '#059669' },
            { star: 4, pct: '16%', count: 55, color: '#10b981' },
            { star: 3, pct: '4%', count: 14, color: '#f59e0b' },
            { star: 2, pct: '1.5%', count: 5, color: '#f97316' },
            { star: 1, pct: '0.5%', count: 2, color: '#ef4444' },
          ].map((b) => (
            <View key={b.star} style={styles.barLineRow}>
              <Text style={styles.starNumLabel}>{b.star} ★</Text>
              <View style={styles.barLineBg}>
                <View style={[styles.barLineFill, { width: b.pct as DimensionValue, backgroundColor: b.color }]} />
              </View>
              <Text style={styles.barPctText}>
                {b.pct} <Text style={{ color: '#94a3b8' }}>({b.count})</Text>
              </Text>
            </View>
          ))}

          <View style={styles.verifiedFarmerNotice}>
            <Ionicons name="shield-checkmark" size={13} color="#059669" style={{ marginRight: 4 }} />
            <Text style={styles.verifiedFarmerText}>
              Verified Farmer Purchase Only • केवळ प्रमाणित शेतकरी खरेदीदार
            </Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBarBox}>
          <Ionicons name="search-outline" size={18} color="#64748b" style={{ marginRight: 6 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="शोधा: शेतकरी नाव किंवा रोपांचे वाण (उदा. Abhinav, Kesar)..."
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Star Filter Pills */}
        <View style={styles.filterPillsRow}>
          <TouchableOpacity
            style={[styles.filterChip, selectedStar === 'all' && styles.filterChipActive]}
            onPress={() => setSelectedStar('all')}
          >
            <Text style={[styles.filterChipText, selectedStar === 'all' && styles.filterChipTextActive]}>
              सर्व (All 342)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, selectedStar === 5 && styles.filterChipActive]}
            onPress={() => setSelectedStar(5)}
          >
            <Text style={[styles.filterChipText, selectedStar === 5 && styles.filterChipTextActive]}>
              ५ स्टार (261) ★
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, selectedStar === 4 && styles.filterChipActive]}
            onPress={() => setSelectedStar(4)}
          >
            <Text style={[styles.filterChipText, selectedStar === 4 && styles.filterChipTextActive]}>
              ४ स्टार (55) ★
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, selectedStar === 3 && styles.filterChipActive]}
            onPress={() => setSelectedStar(3)}
          >
            <Text style={[styles.filterChipText, selectedStar === 3 && styles.filterChipTextActive]}>
              ३ स्टार (14) ★
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sort & Count Header */}
        <View style={styles.reviewsListHeader}>
          <Text style={styles.reviewsCountInfo}>दाखवत आहे: ३४२ पैकी ३ अभिप्राय</Text>
          <TouchableOpacity style={styles.sortDropdown}>
            <Text style={styles.sortDropdownText}>नवीन आधी (Newest First)</Text>
            <Ionicons name="chevron-down" size={12} color="#475569" style={{ marginLeft: 3 }} />
          </TouchableOpacity>
        </View>

        {/* Review Cards */}
        <View style={{ gap: 12 }}>
          {/* Review 1: Bhausaheb Thorat */}
          <View style={styles.reviewCard}>
            <View style={styles.revTopRow}>
              <View style={styles.revAvatarGreen}>
                <Text style={styles.revAvatarText}>भा.थो</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.revFarmerName}>भाऊसाहेब थोरात</Text>
                  <Text style={styles.revFarmerEn}> (Bhausaheb Thorat)</Text>
                </View>
                <Text style={styles.revFarmerLoc}>पिंपळगाव बसवंत, नाशिक</Text>
              </View>
              <View style={styles.kycVerifiedBadge}>
                <Text style={styles.kycVerifiedText}>KYC Verified</Text>
              </View>
            </View>

            {/* Product Purchased Tag */}
            <View style={styles.revProductTag}>
              <Ionicons name="leaf" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.revProductText}>
                3,000 अभिनव टोमॅटो रोपे (Abhinav F1 Tomato Trays)
              </Text>
              <Text style={styles.revOrderNum}>#KL-BK-2024-9182</Text>
            </View>

            {/* Stars & Rating Level */}
            <View style={styles.revRatingRow}>
              <View style={{ flexDirection: 'row' }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Ionicons key={s} name="star" size={14} color="#f59e0b" style={{ marginRight: 2 }} />
                ))}
              </View>
              <Text style={styles.revRatingVal}>5.0</Text>
              <View style={styles.excellentBadge}>
                <Text style={styles.excellentBadgeText}>उत्कृष्ट गुणवत्ता (Excellent)</Text>
              </View>
            </View>

            {/* Review Comment */}
            <Text style={styles.revComment}>
              सह्याद्री रोपवाटिकेकडून घेतलेली टोमॅटो रोपे एकदम टवटवीत आणि सशक्त मुळांची (healthy root balls) निघाली. 104 कॅव्हिटी ट्रेमध्ये एकही रोप खराब नव्हते, 4 एकरावर लागवड पूर्ण झाली.
            </Text>

            {/* Review Tags */}
            <View style={styles.revTagsRow}>
              <View style={styles.revTagPill}>
                <Text style={styles.revTagText}>🌿 सशक्त मुळे</Text>
              </View>
              <View style={styles.revTagPill}>
                <Text style={styles.revTagText}>📦 उत्कृष्ट ट्रे पॅकिंग</Text>
              </View>
              <View style={styles.revTagPill}>
                <Text style={styles.revTagText}>104 Cavity Pro-tray</Text>
              </View>
            </View>

            {/* Official Reply Box */}
            <View style={styles.officialReplyBox}>
              <View style={styles.officialReplyHeader}>
                <Ionicons name="storefront" size={13} color="#065f46" style={{ marginRight: 4 }} />
                <Text style={styles.officialReplyAuthor}>सह्याद्री हाय-टेक ॲग्रो (व्यवस्थापक प्रत्युत्तर)</Text>
                <View style={styles.officialTag}>
                  <Text style={styles.officialTagText}>OFFICIAL</Text>
                </View>
                <Text style={styles.officialReplyTime}>काल, 01:15 PM</Text>
              </View>
              <Text style={styles.officialReplyBody}>
                "धन्यवाद भाऊसाहेब! आपल्या टोमॅटो पिकासाठी शुभेच्छा. खत व्यवस्थापनासाठी काही अडचण असल्यास नक्की संपर्क करा."
              </Text>
              <View style={styles.officialReplyActions}>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.editReplyLink}>✏️ संपादन करा (Edit)</Text>
                </TouchableOpacity>
                <Text style={{ color: '#cbd5e1', marginHorizontal: 6 }}>•</Text>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.deleteReplyLink}>🗑️ हटवा</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Helpful & Report Row */}
            <View style={styles.helpfulRow}>
              <TouchableOpacity
                style={styles.helpfulBtn}
                activeOpacity={0.7}
                onPress={() => handleLike('r1')}
              >
                <Ionicons name="thumbs-up-outline" size={14} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.helpfulText}>{likeCounts.r1} शेतकऱ्यांना उपयुक्त वाटले</Text>
              </TouchableOpacity>

              <TouchableOpacity activeOpacity={0.7}>
                <Text style={styles.reportText}>तक्रार करा (Report)</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Review 2: Sanjay Shinde (with Direct Reply Input) */}
          <View style={styles.reviewCard}>
            <View style={styles.revTopRow}>
              <View style={styles.revAvatarOrange}>
                <Text style={styles.revAvatarText}>सं.शि</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.revFarmerName}>संजय शिंदे</Text>
                  <Text style={styles.revFarmerEn}> (Sanjay Shinde)</Text>
                </View>
                <Text style={styles.revFarmerLoc}>येवला, नाशिक</Text>
              </View>
              <View style={styles.verifiedFarmerPill}>
                <Text style={styles.verifiedFarmerPillText}>Verified Farmer</Text>
              </View>
            </View>

            {/* Product Purchased Tag */}
            <View style={styles.revProductTag}>
              <Ionicons name="flame" size={13} color="#ea580c" style={{ marginRight: 4 }} />
              <Text style={styles.revProductText}>
                1,500 सितारा गोल्ड मिरची (Chili Sitara Gold)
              </Text>
              <Text style={styles.revOrderNum}>#KL-BK-2024-8840</Text>
            </View>

            {/* Stars & Awaiting Reply */}
            <View style={styles.revRatingRow}>
              <View style={{ flexDirection: 'row' }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Ionicons key={s} name="star" size={14} color="#f59e0b" style={{ marginRight: 2 }} />
                ))}
              </View>
              <Text style={styles.revRatingVal}>5.0</Text>
              <View style={styles.awaitingBadge}>
                <Text style={styles.awaitingBadgeText}>
                  {repliedToShinde ? 'प्रत्युत्तर दिले' : 'उत्तर प्रलंबित (Awaiting Reply)'}
                </Text>
              </View>
            </View>

            <Text style={styles.revComment}>
              रोपांची उंची आणि पान एकदम निरोगी आहेत. शेडनेटमधून आणल्यामुळे लागवडीनंतर अजिबात झटका (transplant shock) बसला नाही. वेळेवर डिलिव्हरी मिळाली.
            </Text>

            {/* Attached Photos */}
            <View style={styles.attachedPhotosBox}>
              <Text style={styles.attachedPhotosLabel}>📷 शेतकऱ्याने जोडलेले फोटो (2 Photos):</Text>
              <View style={styles.photoThumbsRow}>
                <Image
                  source={{ uri: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=300&q=80' }}
                  style={styles.attachedThumb}
                />
                <Image
                  source={{ uri: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=300&q=80' }}
                  style={styles.attachedThumb}
                />
              </View>
            </View>

            {/* Direct Farmer Reply Interactive Input Box */}
            {repliedToShinde ? (
              <View style={styles.officialReplyBox}>
                <View style={styles.officialReplyHeader}>
                  <Ionicons name="storefront" size={13} color="#065f46" style={{ marginRight: 4 }} />
                  <Text style={styles.officialReplyAuthor}>सह्याद्री हाय-टेक ॲग्रो (व्यवस्थापक प्रत्युत्तर)</Text>
                  <View style={styles.officialTag}>
                    <Text style={styles.officialTagText}>OFFICIAL</Text>
                  </View>
                  <Text style={styles.officialReplyTime}>आत्ताच</Text>
                </View>
                <Text style={styles.officialReplyBody}>"{replyTextShinde}"</Text>
              </View>
            ) : (
              <View style={styles.replyInputContainer}>
                <Text style={styles.replyInputLabel}>
                  रोपवाटिका चालक उत्तर द्या (Direct Farmer Reply):
                </Text>
                <View style={styles.replyInputRow}>
                  <TextInput
                    style={styles.replyTextInput}
                    placeholder="संजय शिंदे यांच्यासाठी धन्यवाद संदेश टाइप करा..."
                    placeholderTextColor="#94a3b8"
                    value={replyTextShinde}
                    onChangeText={setReplyTextShinde}
                  />
                  <TouchableOpacity
                    style={styles.sendReplyBtn}
                    activeOpacity={0.8}
                    onPress={handleSendReply}
                  >
                    <Text style={styles.sendReplyBtnText}>पाठवा ➔</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Helpful & Report */}
            <View style={styles.helpfulRow}>
              <TouchableOpacity
                style={styles.helpfulBtn}
                activeOpacity={0.7}
                onPress={() => handleLike('r2')}
              >
                <Ionicons name="thumbs-up-outline" size={14} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.helpfulText}>{likeCounts.r2} शेतकऱ्यांनी योग्य केले</Text>
              </TouchableOpacity>

              <TouchableOpacity activeOpacity={0.7}>
                <Text style={styles.reportText}>तक्रार करा (Report)</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Review 3: Vilas Gaikwad */}
          <View style={styles.reviewCard}>
            <View style={styles.revTopRow}>
              <View style={styles.revAvatarBlue}>
                <Text style={styles.revAvatarText}>वि.गा</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.revFarmerName}>विलास गायकवाड</Text>
                  <Text style={styles.revFarmerEn}> (Vilas Gaikwad)</Text>
                </View>
                <Text style={styles.revFarmerLoc}>दिंडोरी, नाशिक</Text>
              </View>
              <View style={styles.regularBuyerPill}>
                <Text style={styles.regularBuyerText}>सलग खरेदीदार</Text>
              </View>
            </View>

            <View style={styles.revProductTag}>
              <Ionicons name="nutrition" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.revProductText}>
                50 केसर आंबा कलमे (Kesar Mango Grafts - Original Vengurla)
              </Text>
              <Text style={styles.revOrderNum}>#KL-BK-2024-8610</Text>
            </View>

            <View style={styles.revRatingRow}>
              <View style={{ flexDirection: 'row' }}>
                <Ionicons name="star" size={14} color="#f59e0b" style={{ marginRight: 2 }} />
                <Ionicons name="star" size={14} color="#f59e0b" style={{ marginRight: 2 }} />
                <Ionicons name="star" size={14} color="#f59e0b" style={{ marginRight: 2 }} />
                <Ionicons name="star-outline" size={14} color="#cbd5e1" style={{ marginRight: 2 }} />
                <Ionicons name="star-outline" size={14} color="#cbd5e1" style={{ marginRight: 2 }} />
              </View>
              <Text style={styles.revRatingVal}>3.0</Text>
              <View style={styles.needsAttentionBadge}>
                <Text style={styles.needsAttentionText}>सुधारणा आवश्यक (Needs Attention)</Text>
              </View>
            </View>

            <Text style={styles.revComment}>
              कलमे चांगली आहेत, पण गेटवर पिकअप करताना 30 मिनिटे वाट पाहावी लागली. गर्दी जास्त होती.
            </Text>

            <View style={styles.officialReplyBox}>
              <View style={styles.officialReplyHeader}>
                <Ionicons name="storefront" size={13} color="#065f46" style={{ marginRight: 4 }} />
                <Text style={styles.officialReplyAuthor}>सह्याद्री हाय-टेक ॲग्रो (प्रकल्प प्रमुख)</Text>
                <Text style={styles.officialReplyTime}>19 जून 2026</Text>
              </View>
              <Text style={styles.officialReplyBody}>
                "क्षमस्व साहेब, पिकअपच्या वेळी झालेल्या विलंबाबद्दल दिलगीर आहोत. आम्ही आता नवीन स्लॉट बुकिंग टोकन सिस्टीम लागू केली आहे जेणेकरून पुढील वेळी शून्य प्रतीक्षा वेळ राहील."
              </Text>
            </View>

            <View style={styles.helpfulRow}>
              <TouchableOpacity
                style={styles.helpfulBtn}
                activeOpacity={0.7}
                onPress={() => handleLike('r3')}
              >
                <Ionicons name="thumbs-up-outline" size={14} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.helpfulText}>{likeCounts.r3} शेतकऱ्यांना उपयुक्त वाटले</Text>
              </TouchableOpacity>

              <TouchableOpacity activeOpacity={0.7}>
                <Text style={styles.reportText}>Report Inappropriate</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Review Integrity Policy Banner */}
        <View style={styles.policyBanner}>
          <Ionicons name="shield-checkmark" size={18} color="#065f46" style={{ marginRight: 8, marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.policyTitle}>सुरक्षा धोरण (Review Integrity Policy)</Text>
            <Text style={styles.policyDesc}>
              रोपवाटिका चालकांना शेतकरी अभिप्राय बदलण्याची किंवा बनावट तयार करण्याची परवानगी नाही. सुविधेवर किंवा रोपांवर गैरसमजुतीचे अभिप्राय असल्यास आपण शेतकरी वाद निवारण कृषी कायदेशीर सेलकडे दाद मागू शकता.
            </Text>
          </View>
        </View>

        {/* Collect More Reviews Card */}
        <View style={styles.collectReviewsCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <View style={styles.collectIconBox}>
              <Ionicons name="qr-code" size={18} color="#ffffff" />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.collectTitle}>अधिक अभिप्राय मिळवा (Collect More Reviews)</Text>
              <Text style={styles.collectSub}>विश्वास वाढवा आणि शेतकऱ्यांकडून अधिक ऑर्डर्स मिळवा</Text>
            </View>
          </View>

          <Text style={styles.collectDesc}>
            डिलिव्हरी पावतीवरील अभिप्राय क्यूआर कोड शेतकऱ्याला स्कॅन करण्यास सांगा किंवा थेट WhatsApp लिंक पाठवून ५-स्टार अभिप्राय मागू शकता.
          </Text>

          <View style={styles.collectBtnsRow}>
            <TouchableOpacity
              style={styles.qrPosterBtn}
              activeOpacity={0.8}
              onPress={() => Alert.alert('QR Poster', 'QR पोस्टर प्रिंटसाठी डाऊनलोड झाले.')}
            >
              <Ionicons name="download-outline" size={15} color="#0f172a" style={{ marginRight: 4 }} />
              <Text style={styles.qrPosterText}>QR पोस्टर डाउनलोड करा</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.whatsAppShareBtn}
              activeOpacity={0.8}
              onPress={() => Alert.alert('WhatsApp Link', 'WhatsApp द्वारे रिव्ह्यू लिंक शेअर केली जात आहे.')}
            >
              <Ionicons name="logo-whatsapp" size={15} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.whatsAppShareText}>WhatsApp लिंक पाठवा</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Bottom Navigation */}
      <NurseryBottomNav activeTab="profile" onNavigate={onNavigate} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f1f8f5',
  },
  topHeader: {
    backgroundColor: '#ffffff',
    paddingTop: 44,
    paddingBottom: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    padding: 6,
    marginRight: 6,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#065f46',
  },
  nurseryBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  nurseryBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#92400e',
  },
  brandSub: {
    fontSize: 11,
    color: '#64748b',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langPill: {
    backgroundColor: '#ecfdf5',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  langText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '700',
  },
  shareBtn: {
    padding: 6,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 24,
  },
  headingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headingTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  liveRepBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  liveRepText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
  },
  headingSub: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 10,
  },
  scoreCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  scoreLeftCol: {
    flex: 1.1,
    borderRightWidth: 1,
    borderRightColor: '#f1f5f9',
    paddingRight: 8,
  },
  bigScore: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0f172a',
  },
  scoreTotal: {
    fontSize: 12,
    color: '#64748b',
  },
  starsRow: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  totalReviewsText: {
    fontSize: 10,
    color: '#64748b',
  },
  scoreRightCol: {
    flex: 1,
    paddingLeft: 10,
    justifyContent: 'center',
  },
  metricItemBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 6,
    padding: 6,
  },
  metricIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  metricVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#059669',
  },
  metricLabel: {
    fontSize: 8,
    color: '#64748b',
  },
  barsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  barLineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  starNumLabel: {
    width: 26,
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  barLineBg: {
    flex: 1,
    height: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 3,
    overflow: 'hidden',
    marginHorizontal: 8,
  },
  barLineFill: {
    height: '100%',
    borderRadius: 3,
  },
  barPctText: {
    width: 60,
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
    textAlign: 'right',
  },
  verifiedFarmerNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  verifiedFarmerText: {
    fontSize: 9,
    color: '#059669',
    fontWeight: '600',
  },
  searchBarBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 10,
    height: 40,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 11,
    color: '#0f172a',
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  filterChip: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  filterChipActive: {
    backgroundColor: '#064e3b',
    borderColor: '#064e3b',
  },
  filterChipText: {
    fontSize: 10,
    color: '#334155',
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  reviewsListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewsCountInfo: {
    fontSize: 10,
    color: '#64748b',
  },
  sortDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  sortDropdownText: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '600',
  },
  reviewCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  revTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  revAvatarGreen: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  revAvatarOrange: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ffedd5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  revAvatarBlue: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e0f2fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  revAvatarText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  revFarmerName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  revFarmerEn: {
    fontSize: 10,
    color: '#64748b',
  },
  revFarmerLoc: {
    fontSize: 10,
    color: '#64748b',
  },
  kycVerifiedBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  kycVerifiedText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
  },
  verifiedFarmerPill: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  verifiedFarmerPillText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#059669',
  },
  regularBuyerPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  regularBuyerText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
  },
  revProductTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 6,
    padding: 6,
    marginBottom: 8,
  },
  revProductText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0f172a',
    flex: 1,
  },
  revOrderNum: {
    fontSize: 9,
    color: '#94a3b8',
  },
  revRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  revRatingVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
    marginHorizontal: 6,
  },
  excellentBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  excellentBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#065f46',
  },
  awaitingBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  awaitingBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#92400e',
  },
  needsAttentionBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  needsAttentionText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#b45309',
  },
  revComment: {
    fontSize: 11,
    color: '#334155',
    lineHeight: 16,
    marginBottom: 8,
  },
  revTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  revTagPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  revTagText: {
    fontSize: 9,
    color: '#475569',
  },
  attachedPhotosBox: {
    marginBottom: 8,
  },
  attachedPhotosLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 4,
  },
  photoThumbsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  attachedThumb: {
    width: 60,
    height: 60,
    borderRadius: 6,
  },
  officialReplyBox: {
    backgroundColor: '#f0fdf4',
    borderLeftWidth: 3,
    borderLeftColor: '#059669',
    borderRadius: 6,
    padding: 8,
    marginVertical: 6,
  },
  officialReplyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  officialReplyAuthor: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065f46',
  },
  officialTag: {
    backgroundColor: '#065f46',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
    marginLeft: 4,
  },
  officialTagText: {
    fontSize: 7,
    fontWeight: '800',
    color: '#ffffff',
  },
  officialReplyTime: {
    fontSize: 8,
    color: '#64748b',
    marginLeft: 'auto',
  },
  officialReplyBody: {
    fontSize: 10,
    color: '#065f46',
    lineHeight: 14,
  },
  officialReplyActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  editReplyLink: {
    fontSize: 9,
    color: '#059669',
    fontWeight: '700',
  },
  deleteReplyLink: {
    fontSize: 9,
    color: '#dc2626',
  },
  replyInputContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 6,
    padding: 8,
    marginVertical: 6,
  },
  replyInputLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  replyInputRow: {
    flexDirection: 'row',
    gap: 6,
  },
  replyTextInput: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    paddingHorizontal: 8,
    height: 36,
    fontSize: 11,
    color: '#0f172a',
  },
  sendReplyBtn: {
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendReplyBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  helpfulRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  helpfulBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  helpfulText: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '600',
  },
  reportText: {
    fontSize: 10,
    color: '#94a3b8',
  },
  policyBanner: {
    flexDirection: 'row',
    backgroundColor: '#e6f7ef',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    marginVertical: 12,
  },
  policyTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#065f46',
  },
  policyDesc: {
    fontSize: 10,
    color: '#047857',
    marginTop: 2,
    lineHeight: 14,
  },
  collectReviewsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  collectIconBox: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
  },
  collectTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  collectSub: {
    fontSize: 10,
    color: '#64748b',
  },
  collectDesc: {
    fontSize: 10,
    color: '#475569',
    marginVertical: 6,
    lineHeight: 14,
  },
  collectBtnsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  qrPosterBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 9,
    borderRadius: 6,
  },
  qrPosterText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0f172a',
  },
  whatsAppShareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 9,
    borderRadius: 6,
  },
  whatsAppShareText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
  },
});
