import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { apiService } from '@/services/apiService';

interface NurseryVerificationScreenProps {
  nurseryData?: {
    ownerName?: string;
    nurseryName?: string;
    phone?: string;
    email?: string;
    district?: string;
    state?: string;
    villageCity?: string;
    licenseNo?: string;
  };
  onBack: () => void;
  onGoToDashboard: () => void;
  onLogout: () => void;
}

type VerificationTab = 'pending' | 'approved' | 'action_req' | 'rejected';

export const NurseryVerificationScreen: React.FC<NurseryVerificationScreenProps> = ({
  nurseryData,
  onBack,
  onGoToDashboard,
  onLogout,
}) => {
  const { user, language, setLanguage, logout } = useAuth();
  const [activeStatus, setActiveStatus] = useState<VerificationTab>('pending');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const displayOwner = nurseryData?.ownerName || user?.name || 'Ramesh Maruti Patil';
  const displayNursery = nurseryData?.nurseryName || user?.business_name || 'Sahyadri Hi-Tech Agro Nursery';
  const displayDistrict = nurseryData?.district || user?.district || 'Nashik';
  const displayVillage = nurseryData?.villageCity || user?.village_taluka || 'Saykheda, Niphad';
  const displayAppId = `KL-NUR-${user?.id || '2024'}-9842`;

  const handleRefreshStatus = async () => {
    setIsRefreshing(true);
    try {
      if (user?.id) {
        const u = await apiService.getUserProfile(user.id);
        if (u && u.is_approved) {
          setActiveStatus('approved');
          Alert.alert(
            'अभिनंदन! (Approved)',
            'आपली रोपवाटिका कृषी विभागाकडून मंजूर झाली आहे. आपण आता थेट डॅशबोर्डवर जाऊ शकता.',
            [{ text: 'Open Dashboard', onPress: onGoToDashboard }]
          );
          return;
        }
      }
      Alert.alert('स्थिती अद्ययावत', 'सध्या आपली पडताळणी प्रगतीपथावर आहे.');
    } catch {
      Alert.alert('स्थिती अद्ययावत', 'सध्या आपली पडताळणी प्रगतीपथावर आहे.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCopyId = () => {
    Alert.alert('Copied', `Application ID: ${displayAppId} copied to clipboard.`);
  };

  const handleViewSubmittedDetails = () => {
    Alert.alert(
      'सादर केलेले तपशील (Submitted Details)',
      `मालक: ${displayOwner}\nरोपवाटिका: ${displayNursery}\nपत्ता: ${displayVillage}, ${displayDistrict}\nपरवाना क्र.: ${nurseryData?.licenseNo || user?.license_no || 'MH-NSK-NUR-2024-8541'}\nमोबाईल: ${nurseryData?.phone || user?.phone || '98221 45670'}`
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Header App Bar */}
      <View style={styles.appBar}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>

        <View style={styles.brandRow}>
          <View style={styles.brandIconMini}>
            <Ionicons name="leaf" size={17} color="#ffffff" />
          </View>
          <View>
            <Text style={styles.appBarTitle}>KrushiLink</Text>
            <Text style={styles.appBarSub}>Agri Portal | कृषी पोर्टल</Text>
          </View>
        </View>

        {/* Language & Logout row */}
        <View style={styles.headerRightRow}>
          <View style={styles.langCapsule}>
            <TouchableOpacity
              style={[styles.langOption, language === 'mr' && styles.langOptionActive]}
              onPress={() => setLanguage('mr')}
            >
              <Text style={[styles.langText, language === 'mr' && styles.langTextActive]}>मराठी</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.langOption, language === 'en' && styles.langOptionActive]}
              onPress={() => setLanguage('en')}
            >
              <Text style={[styles.langText, language === 'en' && styles.langTextActive]}>EN</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.logoutIconBtn} onPress={onLogout} activeOpacity={0.7}>
            <Ionicons name="log-out-outline" size={20} color="#dc2626" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Status Pill Badge */}
        <View style={styles.statusPillRow}>
          <View style={styles.nurseryStatusBadge}>
            <Ionicons name="shield-outline" size={13} color="#065f46" style={{ marginRight: 4 }} />
            <Text style={styles.nurseryStatusBadgeText}>
              रोपवाटिका पडताळणी / Nursery Verification Status
            </Text>
          </View>
          <View style={styles.kisanPortalBadge}>
            <Text style={styles.kisanPortalBadgeText}>Kisan Portal</Text>
          </View>
        </View>

        {/* Hero Card */}
        <View style={styles.heroCard}>
          <Image
            source={require('../../assets/images/nursery_banner.png')}
            style={styles.heroBannerImage}
            resizeMode="cover"
          />
          <View style={styles.heroOverlayBadge}>
            <View
              style={[
                styles.statusDotPill,
                activeStatus === 'approved'
                  ? { backgroundColor: '#15803d' }
                  : activeStatus === 'action_req'
                  ? { backgroundColor: '#d97706' }
                  : activeStatus === 'rejected'
                  ? { backgroundColor: '#dc2626' }
                  : { backgroundColor: '#f59e0b' },
              ]}
            >
              <Text style={styles.statusDotPillText}>
                {activeStatus === 'approved'
                  ? '● पडताळणी मंजूर / Approved'
                  : activeStatus === 'action_req'
                  ? '● माहिती आवश्यक / Action Req'
                  : activeStatus === 'rejected'
                  ? '● पडताळणी अमान्य / Rejected'
                  : '● पडताळणी प्रलंबित / Pending'}
              </Text>
            </View>
          </View>

          <View style={styles.heroBody}>
            <View style={styles.polyhouseBadge}>
              <Text style={styles.polyhouseBadgeText}>शेडनेट आणि पॉलीहाऊस केंद्र (Polyhouse Unit)</Text>
            </View>

            <Text style={styles.heroTitle}>Your Nursery Is Under Review</Text>
            <Text style={styles.heroSubtitle}>तुमची रोपवाटिका पडताळणी अंतर्गत आहे</Text>

            <Text style={styles.heroDesc}>
              Your submitted nursery details, shade-net facilities, and horticulture license documents are
              currently being verified by <Text style={{ fontWeight: '800' }}>KrushiLink Agri Officers</Text> and the local{' '}
              <Text style={{ fontWeight: '800' }}>Taluka Horticulture Board</Text>.
            </Text>

            <View style={styles.estimatedTimeBox}>
              <Ionicons name="time-outline" size={18} color="#b45309" style={{ marginRight: 8, marginTop: 1 }} />
              <Text style={styles.estimatedTimeText}>
                <Text style={{ fontWeight: '800' }}>अपेक्षित वेळ / Estimated Review Time:</Text> Normally completed within{' '}
                <Text style={{ fontWeight: '800', color: '#b45309' }}>24 to 48 working hours</Text>. You will receive an SMS
                and WhatsApp update on your registered phone number.
              </Text>
            </View>
          </View>
        </View>

        {/* Statutory Restriction Alert */}
        <View style={styles.statutoryCard}>
          <View style={styles.statutoryHeaderRow}>
            <Ionicons name="lock-closed" size={16} color="#b91c1c" style={{ marginRight: 6 }} />
            <Text style={styles.statutoryTitle}>कायदेशीर सूचना / STATUTORY SELLING RESTRICTION</Text>
            <View style={styles.lockedPill}>
              <Text style={styles.lockedPillText}>LOCKED</Text>
            </View>
          </View>
          <Text style={styles.statutoryDesc}>
            In compliance with state horticulture nursery guidelines,{' '}
            <Text style={{ fontWeight: '800' }}>adding seedling listings</Text>, accepting advance bookings (रोपांची आगाऊ
            नोंदणी), and public catalog visibility remain locked until the digital verification seal is granted.
          </Text>
        </View>

        {/* Application Reference Details */}
        <View style={styles.referenceCard}>
          <View style={styles.referenceHeaderRow}>
            <Ionicons name="document-text-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.referenceTitle}>Application Reference Details</Text>
            <View style={styles.pipelineBadge}>
              <Text style={styles.pipelineBadgeText}>CL-VERIFIED PIPELINE</Text>
            </View>
          </View>

          {/* Item 1: Nursery Entity */}
          <View style={styles.refItemBox}>
            <Text style={styles.refItemLabel}>NURSERY ENTITY / रोपवाटिकेचे नाव</Text>
            <Text style={styles.refItemValueBold}>{displayNursery}</Text>
            <Text style={styles.refItemSub}>(सह्याद्री हाय-टेक ॲग्रो रोपवाटिका)</Text>
          </View>

          {/* Item 2: Application Ref ID */}
          <View style={styles.refItemBox}>
            <Text style={styles.refItemLabel}>APPLICATION REF ID / अर्ज क्रमांक</Text>
            <View style={styles.refIdRow}>
              <Text style={styles.refIdText}>{displayAppId}</Text>
              <TouchableOpacity onPress={handleCopyId} style={styles.copyBtn} activeOpacity={0.7}>
                <Ionicons name="copy-outline" size={13} color="#059669" style={{ marginRight: 3 }} />
                <Text style={styles.copyBtnText}>Copy ID</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Item 3: Owner Name */}
          <View style={styles.refItemBox}>
            <Text style={styles.refItemLabel}>OWNER NAME / मालकाचे नाव</Text>
            <Text style={styles.refItemValueBold}>{displayOwner}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
              <Ionicons name="location-outline" size={13} color="#64748b" style={{ marginRight: 3 }} />
              <Text style={styles.refItemSub}>
                {displayVillage}, {displayDistrict} (नाशिक)
              </Text>
            </View>
          </View>

          {/* Item 4: Submitted On */}
          <View style={styles.refItemBox}>
            <Text style={styles.refItemLabel}>SUBMITTED ON / सादर दिनांक</Text>
            <Text style={styles.refItemValueBold}>14 May 2024, 11:30 AM</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
              <Ionicons name="time-outline" size={13} color="#d97706" style={{ marginRight: 3 }} />
              <Text style={[styles.refItemSub, { color: '#b45309', fontWeight: '700' }]}>
                Review Window: 24 - 48 Hours
              </Text>
            </View>
          </View>
        </View>

        {/* Document & Physical Review Steps */}
        <View style={styles.stepsCard}>
          <View style={styles.stepsHeaderRow}>
            <Text style={styles.stepsTitle}>Document & Physical Review Steps</Text>
            <View style={styles.stepProgressBadge}>
              <Text style={styles.stepProgressBadgeText}>टप्पा २/४</Text>
            </View>
          </View>
          <Text style={styles.stepsSubtitle}>पडताळणी टप्पे आणि कागदपत्रे तपासणी</Text>

          {/* Step 1 */}
          <View style={styles.stepRow}>
            <View style={styles.stepIconCompleted}>
              <Ionicons name="checkmark" size={14} color="#ffffff" />
            </View>
            <View style={styles.stepContent}>
              <View style={styles.stepContentTitleRow}>
                <Text style={styles.stepContentTitle}>Step 1: Application & KYC Submitted</Text>
                <View style={styles.stepBadgeCompleted}>
                  <Text style={styles.stepBadgeCompletedText}>पूर्ण (Completed)</Text>
                </View>
              </View>
              <Text style={styles.stepContentDesc}>
                Aadhaar, PAN Card, and registered bank details successfully filed and validated.
              </Text>
            </View>
          </View>

          {/* Step 2 */}
          <View style={styles.stepRow}>
            <View style={styles.stepIconProgress}>
              <Ionicons name="sync" size={13} color="#ffffff" />
            </View>
            <View style={styles.stepContent}>
              <View style={styles.stepContentTitleRow}>
                <Text style={styles.stepContentTitle}>Step 2: Horticulture License & 7/12 Land Review</Text>
                <View style={styles.stepBadgeProgress}>
                  <Text style={styles.stepBadgeProgressText}>प्रगतीपथावर (In Progress)</Text>
                </View>
              </View>
              <Text style={styles.stepContentDesc}>
                Currently being vetted against Maharashtra Horticulture Act records by the Taluka Desk Officer.
              </Text>
              <View style={styles.fileAttachedRow}>
                <Ionicons name="document-attach-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.fileAttachedText}>Govt_Sahyadri_7_12_Extract_2024.pdf (Verified)</Text>
              </View>
            </View>
          </View>

          {/* Step 3 */}
          <View style={styles.stepRow}>
            <View style={styles.stepIconPending}>
              <Ionicons name="ellipsis-horizontal" size={13} color="#94a3b8" />
            </View>
            <View style={styles.stepContent}>
              <View style={styles.stepContentTitleRow}>
                <Text style={styles.stepContentTitle}>Step 3: Geo-location & Polyhouse Verification</Text>
                <View style={styles.stepBadgePending}>
                  <Text style={styles.stepBadgePendingText}>प्रलंबित (Queued)</Text>
                </View>
              </View>
              <Text style={styles.stepContentDesc}>
                Satellite geotagging and high resolution greenhouse structure inspection.
              </Text>
            </View>
          </View>

          {/* Step 4 */}
          <View style={[styles.stepRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <View style={styles.stepIconPending}>
              <Ionicons name="help" size={14} color="#94a3b8" />
            </View>
            <View style={styles.stepContent}>
              <View style={styles.stepContentTitleRow}>
                <Text style={styles.stepContentTitle}>Step 4: Digital Seal & Final Approval</Text>
                <View style={styles.stepBadgePending}>
                  <Text style={styles.stepBadgePendingText}>प्रलंबित (Pending)</Text>
                </View>
              </View>
              <Text style={styles.stepContentDesc}>
                Generation of QR-enabled KrushiLink Certified Nursery Seal and store enablement.
              </Text>
            </View>
          </View>
        </View>

        {/* Interactive Status Demo Box */}
        <View style={styles.interactiveCard}>
          <View style={styles.interactiveHeaderRow}>
            <Text style={styles.interactiveTitle}>Interactive Status Demo</Text>
            <Ionicons name="options-outline" size={16} color="#059669" />
          </View>
          <Text style={styles.interactiveSubtitle}>
            हवी असलेली स्थिती निवडा (Pending / Approved / Rejected / Action Req)
          </Text>

          {/* 4 Status Tabs */}
          <View style={styles.statusTabsGrid}>
            <TouchableOpacity
              style={[styles.statusTabBtn, activeStatus === 'pending' && styles.statusTabBtnActive]}
              onPress={() => setActiveStatus('pending')}
            >
              <Text
                style={[
                  styles.statusTabBtnText,
                  activeStatus === 'pending' && styles.statusTabBtnTextActive,
                ]}
              >
                1. Pending (प्रलंबित)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.statusTabBtn, activeStatus === 'approved' && styles.statusTabBtnActive]}
              onPress={() => setActiveStatus('approved')}
            >
              <Text
                style={[
                  styles.statusTabBtnText,
                  activeStatus === 'approved' && styles.statusTabBtnTextActive,
                ]}
              >
                2. Approved (मंजूर)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.statusTabBtn, activeStatus === 'action_req' && styles.statusTabBtnActive]}
              onPress={() => setActiveStatus('action_req')}
            >
              <Text
                style={[
                  styles.statusTabBtnText,
                  activeStatus === 'action_req' && styles.statusTabBtnTextActive,
                ]}
              >
                3. Action Req (माहिती)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.statusTabBtn, activeStatus === 'rejected' && styles.statusTabBtnActive]}
              onPress={() => setActiveStatus('rejected')}
            >
              <Text
                style={[
                  styles.statusTabBtnText,
                  activeStatus === 'rejected' && styles.statusTabBtnTextActive,
                ]}
              >
                4. Rejected (अमान्य)
              </Text>
            </TouchableOpacity>
          </View>

          {/* Dynamic Review Status Card */}
          <View style={styles.dynamicStatusCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <Ionicons
                name={
                  activeStatus === 'approved'
                    ? 'checkmark-circle'
                    : activeStatus === 'action_req'
                    ? 'alert-circle'
                    : activeStatus === 'rejected'
                    ? 'close-circle'
                    : 'hourglass-outline'
                }
                size={18}
                color={
                  activeStatus === 'approved'
                    ? '#059669'
                    : activeStatus === 'action_req'
                    ? '#d97706'
                    : activeStatus === 'rejected'
                    ? '#dc2626'
                    : '#b45309'
                }
                style={{ marginRight: 6 }}
              />
              <Text style={styles.dynamicStatusTitle}>
                {activeStatus === 'approved'
                  ? 'पडताळणी पूर्ण झाली आहे [Approved]'
                  : activeStatus === 'action_req'
                  ? 'अतिरिक्त कागदपत्र आवश्यक [Action Required]'
                  : activeStatus === 'rejected'
                  ? 'पडताळणी अमान्य झाली [Verification Rejected]'
                  : 'सध्या पडताळणी सुरू आहे [Active Review]'}
              </Text>
            </View>

            <Text style={styles.dynamicStatusDesc}>
              {activeStatus === 'approved'
                ? 'Your nursery credentials and polyhouses are 100% verified. You can now unlock your full catalog, accept bookings, and manage orders.'
                : activeStatus === 'action_req'
                ? 'The horticulture officer has requested a clear copy of your valid 7/12 land extract. Please update your document.'
                : activeStatus === 'rejected'
                ? 'Your application could not be verified under the state nursery guidelines. Contact helpline for assistance.'
                : 'You do not need to resubmit any files. Our agri officer will contact you if an on-site greenhouse survey is required.'}
            </Text>

            <View style={styles.deskButtonRow}>
              <View style={styles.deskButton}>
                <Ionicons name="document-text-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.deskButtonText}>सरकारी डेस्क: पत्र क्र. ३८/ २०२४</Text>
              </View>

              <View style={styles.deskButton}>
                <Ionicons name="call-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.deskButtonText}>अग्रि सल्लागारांशी संपर्क</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Big Refresh Status Button */}
        <TouchableOpacity
          style={styles.refreshStatusBtn}
          onPress={handleRefreshStatus}
          activeOpacity={0.85}
          disabled={isRefreshing}
        >
          {isRefreshing ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <Ionicons name="refresh-outline" size={18} color="#ffffff" style={{ marginRight: 6 }} />
              <Text style={styles.refreshStatusBtnText}>Refresh Status / स्थिती तपासा</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Go to Nursery Dashboard Button */}
        <TouchableOpacity
          style={styles.goToDashboardBtn}
          onPress={onGoToDashboard}
          activeOpacity={0.85}
        >
          <Ionicons name="speedometer-outline" size={18} color="#ffffff" style={{ marginRight: 6 }} />
          <Text style={styles.goToDashboardBtnText}>Go to Nursery Dashboard / रोपवाटिका डॅशबोर्डवर जा →</Text>
        </TouchableOpacity>

        {/* View Submitted Details Button */}
        <TouchableOpacity
          style={styles.viewSubmittedBtn}
          onPress={handleViewSubmittedDetails}
          activeOpacity={0.8}
        >
          <Ionicons name="document-attach-outline" size={16} color="#065f46" style={{ marginRight: 6 }} />
          <Text style={styles.viewSubmittedBtnText}>
            View Submitted Details / सादर केलेले तपशील पहा
          </Text>
        </TouchableOpacity>

        {/* Agri Support Helpline Card */}
        <View style={styles.helplineCard}>
          <View style={styles.helplineHeader}>
            <Ionicons name="headset-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.helplineTitle}>Agri Support Helpline</Text>
          </View>
          <Text style={styles.helplineSub}>मदत आणि तांत्रिक सहाय्यता केंद्र</Text>

          <View style={styles.helplineBoxRow}>
            <View style={styles.helplineBox}>
              <Ionicons name="call" size={18} color="#059669" style={{ marginBottom: 4 }} />
              <Text style={styles.helplineBoxLabel}>Toll-Free Helpline</Text>
              <Text style={styles.helplineBoxValue}>1800-KRUSHI</Text>
              <Text style={styles.helplineBoxTime}>सकाळी ८ ते संध्याकाळी ७</Text>
            </View>

            <View style={styles.helplineBox}>
              <Ionicons name="logo-whatsapp" size={18} color="#16a34a" style={{ marginBottom: 4 }} />
              <Text style={styles.helplineBoxLabel}>WhatsApp Support</Text>
              <Text style={styles.helplineBoxValue}>+91 98765 43210</Text>
              <Text style={styles.helplineBoxTime}>तातडीने मेसेज करा</Text>
            </View>
          </View>
        </View>

        {/* Logout from this Device */}
        <TouchableOpacity style={styles.logoutFooterBtn} onPress={onLogout} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={16} color="#dc2626" style={{ marginRight: 6 }} />
          <Text style={styles.logoutFooterText}>Logout from this Device / लॉगआउट व्हा</Text>
        </TouchableOpacity>

        <Text style={styles.securityFooterText}>
          KrushiLink Security Encrypted • Version 2.4.1
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6fbf7',
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 44,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 10,
  },
  brandIconMini: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  appBarTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#064e3b',
  },
  appBarSub: {
    fontSize: 10,
    fontWeight: '600',
    color: '#059669',
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langCapsule: {
    flexDirection: 'row',
    backgroundColor: '#e6f4ea',
    borderRadius: 12,
    padding: 2,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  langOption: {
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  langOptionActive: {
    backgroundColor: '#065f46',
  },
  langText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  langTextActive: {
    color: '#ffffff',
  },
  logoutIconBtn: {
    padding: 6,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },
  statusPillRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  nurseryStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  nurseryStatusBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#065f46',
  },
  kisanPortalBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  kisanPortalBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#475569',
  },
  heroCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  heroBannerImage: {
    width: '100%',
    height: 110,
  },
  heroOverlayBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  statusDotPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDotPillText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  heroBody: {
    padding: 14,
  },
  polyhouseBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    marginBottom: 6,
  },
  polyhouseBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065f46',
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  heroSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#059669',
    marginBottom: 8,
  },
  heroDesc: {
    fontSize: 11.5,
    color: '#475569',
    lineHeight: 16,
    marginBottom: 12,
  },
  estimatedTimeBox: {
    flexDirection: 'row',
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 10,
    padding: 10,
  },
  estimatedTimeText: {
    flex: 1,
    fontSize: 11,
    color: '#92400e',
    lineHeight: 15,
  },
  statutoryCard: {
    backgroundColor: '#fff1f2',
    borderWidth: 1,
    borderColor: '#fecdd3',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  statutoryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  statutoryTitle: {
    flex: 1,
    fontSize: 11,
    fontWeight: '900',
    color: '#991b1b',
  },
  lockedPill: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#fca5a5',
  },
  lockedPillText: {
    fontSize: 9.5,
    fontWeight: '900',
    color: '#b91c1c',
  },
  statutoryDesc: {
    fontSize: 10.5,
    color: '#7f1d1d',
    lineHeight: 14,
  },
  referenceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 14,
  },
  referenceHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  referenceTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  pipelineBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  pipelineBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  refItemBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  refItemLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748b',
    marginBottom: 2,
  },
  refItemValueBold: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  refItemSub: {
    fontSize: 10.5,
    color: '#64748b',
  },
  refIdRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  refIdText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#059669',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  copyBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#059669',
  },
  stepsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 14,
  },
  stepsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepsTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  stepProgressBadge: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  stepProgressBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#334155',
  },
  stepsSubtitle: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  stepIconCompleted: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepIconProgress: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#f59e0b',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepIconPending: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepContent: {
    flex: 1,
    marginLeft: 10,
  },
  stepContentTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  stepContentTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  stepBadgeCompleted: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  stepBadgeCompletedText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#15803d',
  },
  stepBadgeProgress: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  stepBadgeProgressText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#b45309',
  },
  stepBadgePending: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  stepBadgePendingText: {
    fontSize: 9.5,
    color: '#64748b',
  },
  stepContentDesc: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
    lineHeight: 14,
  },
  fileAttachedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  fileAttachedText: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '600',
  },
  interactiveCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 14,
  },
  interactiveHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  interactiveTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  interactiveSubtitle: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 10,
  },
  statusTabsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  statusTabBtn: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingVertical: 7,
    alignItems: 'center',
  },
  statusTabBtnActive: {
    backgroundColor: '#ecfdf5',
    borderColor: '#059669',
  },
  statusTabBtnText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748b',
  },
  statusTabBtnTextActive: {
    color: '#059669',
    fontWeight: '800',
  },
  dynamicStatusCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  dynamicStatusTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  dynamicStatusDesc: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 15,
    marginBottom: 8,
  },
  deskButtonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  deskButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  deskButtonText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#334155',
  },
  refreshStatusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#15803d',
    borderRadius: 12,
    paddingVertical: 13,
    marginBottom: 10,
    elevation: 2,
  },
  refreshStatusBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  goToDashboardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    borderRadius: 12,
    paddingVertical: 13,
    marginBottom: 10,
    elevation: 2,
  },
  goToDashboardBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  viewSubmittedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    borderRadius: 12,
    paddingVertical: 11,
    marginBottom: 14,
  },
  viewSubmittedBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065f46',
  },
  helplineCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 14,
  },
  helplineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  helplineTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  helplineSub: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 10,
  },
  helplineBoxRow: {
    flexDirection: 'row',
    gap: 8,
  },
  helplineBox: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  helplineBoxLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748b',
  },
  helplineBoxValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 2,
  },
  helplineBoxTime: {
    fontSize: 9.5,
    color: '#059669',
    marginTop: 1,
  },
  logoutFooterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  logoutFooterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#dc2626',
  },
  securityFooterText: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 6,
  },
});

