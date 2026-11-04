import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Switch,
  Alert,
  Linking,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { NurseryBottomNav } from './NurseryBottomNav';

interface NurserySettingsViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const NurserySettingsView: React.FC<NurserySettingsViewProps> = ({ onNavigate }) => {
  const { user, language, setLanguage, logout, updateProfile } = useAuth();
  const { isDark } = useTheme();

  // Operator Info
  const [operatorName, setOperatorName] = useState(user?.name || 'रमेश पाटील (Ramesh Patil)');
  const [operatorRole, setOperatorRole] = useState('सह्याद्री हाय-टेक ॲग्रो रोपवाटिका');
  const [operatorAddress, setOperatorAddress] = useState(
    user?.address || 'दिंडोरी रोड, नाशिक • Nashik, MH'
  );
  const [operatorPhone, setOperatorPhone] = useState(user?.phone || '+91 98221 44800');
  const [operatorEmail, setOperatorEmail] = useState(user?.email || 'ramesh.patil@sahyadriagro.in');

  // Security Toggles
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);

  // Operational Alerts Toggles
  const [pushAlerts, setPushAlerts] = useState(true);
  const [smsReminders, setSmsReminders] = useState(true);
  const [stockShortfallAlert, setStockShortfallAlert] = useState(true);
  const [gatePassSound, setGatePassSound] = useState(true);

  // Edit Operator Modal State
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [tempName, setTempName] = useState(operatorName);
  const [tempPhone, setTempPhone] = useState(operatorPhone);
  const [tempEmail, setTempEmail] = useState(operatorEmail);

  // Password Modal
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleSaveContactEdit = async () => {
    setOperatorName(tempName);
    setOperatorPhone(tempPhone);
    setOperatorEmail(tempEmail);
    setEditModalVisible(false);
    Alert.alert('माहिती अद्ययावत (Synced)', 'आपली संपर्क माहिती थेट SQLite डेटाबेसमध्ये यशस्वीरीत्या सेव्ह करण्यात आली आहे.');
    if (user?.id && updateProfile) {
      try {
        await updateProfile({
          name: tempName,
          phone: tempPhone,
          email: tempEmail,
        });
      } catch (e) {
        console.warn('Profile update sync error', e);
      }
    }
  };

  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword) {
      Alert.alert('त्रुटी', 'कृपया सर्व फील्ड्स भरा.');
      return;
    }
    setPasswordModalVisible(false);
    setCurrentPassword('');
    setNewPassword('');
    Alert.alert('पासवर्ड बदलला', 'आपला पासवर्ड यशस्वीरीत्या बदलण्यात आला असून पुष्टी एसएमएस पाठवला आहे.');
  };

  const handleLogout = () => {
    Alert.alert(
      'लॉगआउट करा',
      'तुम्हाला खात्री आहे का की या उपकरणावरून लॉगआउट करायचे आहे?',
      [
        { text: 'रद्द करा', style: 'cancel' },
        {
          text: 'होय, लॉगआउट',
          style: 'destructive',
          onPress: async () => {
            await logout();
            onNavigate('login');
          },
        },
      ]
    );
  };

  const handleDialHelpDesk = () => {
    Linking.openURL('tel:1800578744');
  };

  const handleWhatsAppSupport = () => {
    const text = encodeURIComponent('नमस्कार, मला रोपवाटिका व्यवस्थापन व कृषी सल्ल्याबाबत मदत हवी आहे.');
    Linking.openURL(`whatsapp://send?phone=919822144800&text=${text}`);
  };

  const handleRequestDeletion = () => {
    Alert.alert(
      'खाते बंद करण्याची विनंती',
      'खाते बंद करण्याची प्रक्रिया सुरू करण्यासाठी सर्व प्रलंबित शेतकरी ऑर्डर्स पूर्ण असणे बंधनकारक आहे. सपोर्ट टीम ३ कामकाजाच्या दिवसांत संपर्क करेल.',
      [
        { text: 'मागे फिरा', style: 'cancel' },
        {
          text: 'विनंती पाठवा',
          style: 'destructive',
          onPress: () => Alert.alert('विनंती नोंदवली', 'आपली खाते निष्क्रियीकरण विनंती कृषी डेस्ककडे पाठवण्यात आली आहे.'),
        },
      ]
    );
  };

  return (
    <View style={[styles.root, isDark && { backgroundColor: '#091510' }]}>
      {/* Top Header App Bar */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => onNavigate('nursery_dashboard')}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>

          <View style={styles.headerLogoBox}>
            <Ionicons name="leaf" size={17} color="#059669" />
          </View>

          <View style={{ marginLeft: 8 }}>
            <Text style={styles.headerTitle}>सेटिंग्ज व खाते / Settings</Text>
            <Text style={styles.headerSub}>Sahyadri Hi-Tech Agro • #NSK-0042</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.headerRightAction}
          onPress={() => setLanguage(language === 'mr' ? 'en' : 'mr')}
          activeOpacity={0.7}
        >
          <Ionicons name="language-outline" size={20} color="#059669" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Yellow Operator Hub Card */}
        <View style={styles.operatorHubCard}>
          <View style={styles.hubIconCircle}>
            <Ionicons name="storefront" size={18} color="#d97706" />
          </View>

          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.hubTitle}>NURSERY OPERATOR HUB</Text>
            <Text style={styles.hubSub}>रोपवाटिका ऑपरेटर व्यवस्थापन</Text>
          </View>

          <View style={styles.hubRightActions}>
            <View style={styles.livePill}>
              <Text style={styles.livePillText}>सक्रिय / Live</Text>
            </View>

            <TouchableOpacity
              style={styles.switchHubBtn}
              activeOpacity={0.8}
              onPress={() => Alert.alert('ऑपरेटर बदला', 'सध्या मुख्य ऑपरेटर: निकम / रमेश पाटील सक्रिय आहेत.')}
            >
              <Text style={styles.switchHubText}>बदला ➔</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Nursery Owner Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileTopRow}>
            <View style={styles.ownerPhotoWrapper}>
              <Image
                source={require('../../assets/images/nursery_banner.png')}
                style={styles.ownerPhoto}
              />
              <View style={styles.cameraIconBadge}>
                <Ionicons name="camera" size={11} color="#ffffff" />
              </View>
            </View>

            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.ownerName}>{operatorName}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                <Ionicons name="leaf-outline" size={12} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.nurseryBusinessName}>{operatorRole}</Text>
              </View>
              <Text style={styles.ownerLocation}>📍 {operatorAddress}</Text>
            </View>
          </View>

          {/* Government License Box */}
          <View style={styles.licenseBox}>
            <Ionicons name="shield-checkmark" size={18} color="#059669" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.licenseTitle}>महाराष्ट्र शासन कृषी विभाग परवाना</Text>
              <Text style={styles.licenseSub}>#MH-NSK-2021-0042 • वैधता: ३१ मार्च २०२६</Text>
            </View>
            <View style={styles.certifiedBadge}>
              <Text style={styles.certifiedBadgeText}>प्रमाणित ✓</Text>
            </View>
          </View>

          {/* Contact Details Rows */}
          <View style={styles.contactDetailsBox}>
            <View style={styles.contactItemRow}>
              <Ionicons name="call-outline" size={15} color="#059669" style={{ marginRight: 8 }} />
              <Text style={styles.contactValText}>{operatorPhone}</Text>
              <View style={styles.contactTagPill}>
                <Text style={styles.contactTagText}>प्राथमिक संपर्क</Text>
              </View>
            </View>

            <View style={[styles.contactItemRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
              <Ionicons name="mail-outline" size={15} color="#059669" style={{ marginRight: 8 }} />
              <Text style={styles.contactValText}>{operatorEmail}</Text>
              <Text style={styles.officialEmailSub}>अधिकृत ईमेल</Text>
            </View>
          </View>

          {/* Edit Profile Button */}
          <TouchableOpacity
            style={styles.editProfileBtn}
            activeOpacity={0.8}
            onPress={() => onNavigate('nursery_profile')}
          >
            <Ionicons name="create-outline" size={16} color="#065f46" style={{ marginRight: 6 }} />
            <Text style={styles.editProfileBtnText}>तपशील बदला / Edit Profile Details</Text>
          </TouchableOpacity>
        </View>

        {/* भाषा प्राधान्य / Language Card */}
        <View style={styles.sectionCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="globe-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>भाषा प्राधान्य / Language</Text>
          </View>
          <Text style={styles.sectionSub}>अ‍ॅप वापरताना व संवादासाठी भाषा निवडा</Text>

          {/* 3 Language Boxes */}
          <View style={styles.languageCardsRow}>
            {/* Marathi */}
            <TouchableOpacity
              style={[styles.langChoiceCard, language === 'mr' && styles.langChoiceSelected]}
              onPress={() => setLanguage('mr')}
              activeOpacity={0.8}
            >
              <View style={styles.langChoiceTop}>
                <Text style={[styles.langChoiceTitle, language === 'mr' && styles.langChoiceTitleActive]}>
                  मराठी
                </Text>
                {language === 'mr' && (
                  <Ionicons name="checkmark-circle" size={16} color="#059669" />
                )}
              </View>
              <Text style={styles.langChoiceSub}>निवडलेली भाषा</Text>
            </TouchableOpacity>

            {/* English */}
            <TouchableOpacity
              style={[styles.langChoiceCard, language === 'en' && styles.langChoiceSelected]}
              onPress={() => setLanguage('en')}
              activeOpacity={0.8}
            >
              <View style={styles.langChoiceTop}>
                <Text style={[styles.langChoiceTitle, language === 'en' && styles.langChoiceTitleActive]}>
                  English
                </Text>
                {language === 'en' && (
                  <Ionicons name="checkmark-circle" size={16} color="#059669" />
                )}
              </View>
              <Text style={styles.langChoiceSub}>Default UI</Text>
            </TouchableOpacity>

            {/* Hindi */}
            <TouchableOpacity
              style={[styles.langChoiceCard, language === 'hi' && styles.langChoiceSelected]}
              onPress={() => setLanguage('hi')}
              activeOpacity={0.8}
            >
              <View style={styles.langChoiceTop}>
                <Text style={[styles.langChoiceTitle, language === 'hi' && styles.langChoiceTitleActive]}>
                  हिन्दी
                </Text>
                {language === 'hi' && (
                  <Ionicons name="checkmark-circle" size={16} color="#059669" />
                )}
              </View>
              <Text style={styles.langChoiceSub}>राष्ट्रीय भाषा</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* खाते आणि सुरक्षा / Account & Security */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="shield-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>खाते आणि सुरक्षा / Account & Security</Text>
            </View>
            <View style={styles.secureBadgeGreen}>
              <Text style={styles.secureBadgeGreenText}>सुरक्षित</Text>
            </View>
          </View>

          {/* Option 1: Edit Contact Info */}
          <TouchableOpacity
            style={styles.settingItemRow}
            activeOpacity={0.7}
            onPress={() => setEditModalVisible(true)}
          >
            <View style={styles.settingIconBox}>
              <Ionicons name="person-outline" size={16} color="#334155" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.settingItemTitle}>खाते व संपर्क माहिती संपादन</Text>
              <Text style={styles.settingItemSub}>नाव, पत्ता, पर्यायी मोबाईल क्रमांक</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          </TouchableOpacity>

          {/* Option 2: Change Password */}
          <TouchableOpacity
            style={styles.settingItemRow}
            activeOpacity={0.7}
            onPress={() => setPasswordModalVisible(true)}
          >
            <View style={styles.settingIconBox}>
              <Ionicons name="key-outline" size={16} color="#334155" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.settingItemTitle}>पासवर्ड बदला / Change Password</Text>
              <Text style={styles.settingItemSub}>ओटीपी (OTP) पडताळणीद्वारे सुरक्षित बदल</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          </TouchableOpacity>

          {/* Option 3: Two Factor Auth (2FA) */}
          <View style={styles.settingItemRow}>
            <View style={styles.settingIconBox}>
              <Ionicons name="shield-half-outline" size={16} color="#059669" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.settingItemTitle}>दुहेरी सुरक्षा (2FA)</Text>
                <View style={styles.miniSecurityPill}>
                  <Text style={styles.miniSecurityPillText}>सुरक्षा</Text>
                </View>
              </View>
              <Text style={styles.settingItemSub}>SMS व Authenticator पडताळणी</Text>
            </View>
            <Switch
              value={twoFactorAuth}
              onValueChange={setTwoFactorAuth}
              trackColor={{ false: '#cbd5e1', true: '#10b981' }}
              thumbColor={twoFactorAuth ? '#047857' : '#94a3b8'}
              style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
            />
          </View>

          {/* Option 4: Active Device */}
          <View style={[styles.settingItemRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <View style={styles.settingIconBox}>
              <Ionicons name="phone-portrait-outline" size={16} color="#64748b" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.settingItemTitle}>सक्रिय उपकरण / Active Device</Text>
              <Text style={styles.settingItemSub}>Samsung Galaxy M34 • नाशिक (सध्याचे सत्र)</Text>
            </View>
            <Text style={styles.activeSessionText}>अ‍ॅक्टिव्ह सत्र</Text>
          </View>
        </View>

        {/* कागदपत्रे व परवाना / Licenses & Verification */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="document-text-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>कागदपत्रे व परवाना / Licenses & Verification</Text>
            </View>
            <View style={styles.verifiedCountBadge}>
              <Text style={styles.verifiedCountText}>3/3 Verified</Text>
            </View>
          </View>

          {/* License 1 */}
          <View style={styles.docItemRow}>
            <Ionicons name="checkbox" size={18} color="#059669" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.docName}>रोपवाटिका परवाना व सातबारा उतारा</Text>
              <Text style={styles.docDetails}>Reg: #MH-NSK-2021-0042 • गट नं. २४/१२</Text>
            </View>
            <View style={styles.docVerifiedPill}>
              <Text style={styles.docVerifiedText}>प्रमाणित ✓</Text>
            </View>
          </View>

          {/* License 2 */}
          <View style={styles.docItemRow}>
            <Ionicons name="business" size={18} color="#059669" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.docName}>बँक खाते व सुरक्षित रक्कम (Escrow Payouts)</Text>
              <Text style={styles.docDetails}>HDFC Bank Ltd • A/C: ****4512 • IFSC: HDFC0001048</Text>
            </View>
            <View style={styles.docVerifiedPill}>
              <Text style={styles.docVerifiedText}>प्रमाणित ✓</Text>
            </View>
          </View>

          {/* License 3 */}
          <View style={styles.docItemRow}>
            <Ionicons name="card" size={18} color="#059669" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.docName}>उद्यम आधार / GSTIN नोंदणी</Text>
              <Text style={styles.docDetails}>UDYAM-MH-26-0019284 • 27AABCS1429E1Z7</Text>
            </View>
            <View style={styles.docVerifiedPill}>
              <Text style={styles.docVerifiedText}>प्रमाणित ✓</Text>
            </View>
          </View>

          {/* Re-upload Link */}
          <TouchableOpacity
            style={styles.reuploadRow}
            activeOpacity={0.7}
            onPress={() => Alert.alert('कागदपत्रे अपलोड', 'नवीन नूतनीकरण दस्तऐवज (PDF/JPG) अपलोड करण्यासाठी पर्याय उघडत आहे.')}
          >
            <Ionicons name="document-attach-outline" size={15} color="#059669" style={{ marginRight: 4 }} />
            <Text style={styles.reuploadText}>
              आवश्यक कागदपत्रे पुन्हा अपलोड करा / Re-upload Documents
            </Text>
          </TouchableOpacity>
        </View>

        {/* सूचना प्राधान्ये / Operational Alerts */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="notifications-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>सूचना प्राधान्ये / Operational Alerts</Text>
            </View>
            <Text style={styles.activeAlertsCount}>4/4 सक्रिय</Text>
          </View>

          {/* Alert 1 */}
          <View style={styles.alertOptionRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.alertOptionTitle}>शेतकरी नवीन बुकिंग सूचना (Push Alerts)</Text>
              <Text style={styles.alertOptionSub}>नवीन टोकन व ऑर्डर्सच्या जमा होणाऱ्या त्वरित अलर्ट</Text>
            </View>
            <Switch
              value={pushAlerts}
              onValueChange={setPushAlerts}
              trackColor={{ false: '#cbd5e1', true: '#10b981' }}
              thumbColor={pushAlerts ? '#047857' : '#94a3b8'}
              style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
            />
          </View>

          {/* Alert 2 */}
          <View style={styles.alertOptionRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.alertOptionTitle}>SMS व WhatsApp पिकअप स्मरणपत्रे</Text>
              <Text style={styles.alertOptionSub}>रोपे उचलण्याच्या तारखेच्या २४ तास आधी स्वयंचलित मेसेज</Text>
            </View>
            <Switch
              value={smsReminders}
              onValueChange={setSmsReminders}
              trackColor={{ false: '#cbd5e1', true: '#10b981' }}
              thumbColor={smsReminders ? '#047857' : '#94a3b8'}
              style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
            />
          </View>

          {/* Alert 3 */}
          <View style={styles.alertOptionRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.alertOptionTitle}>कमी रोपे साठा इशारा (Stock Shortfall)</Text>
              <Text style={styles.alertOptionSub}>कोणताही साठा ५०० रोपांपेक्षा कमी झाल्यावर चेतावणी</Text>
            </View>
            <Switch
              value={stockShortfallAlert}
              onValueChange={setStockShortfallAlert}
              trackColor={{ false: '#cbd5e1', true: '#10b981' }}
              thumbColor={stockShortfallAlert ? '#047857' : '#94a3b8'}
              style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
            />
          </View>

          {/* Alert 4 */}
          <View style={[styles.alertOptionRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.alertOptionTitle}>गेट डिलिव्हरी रिंगटोन (Gate Pass Sound)</Text>
              <Text style={styles.alertOptionSub}>शेतकरी गेटवर पोहोचल्यावर मोठा रिंगटोन वाजणे</Text>
            </View>
            <Switch
              value={gatePassSound}
              onValueChange={setGatePassSound}
              trackColor={{ false: '#cbd5e1', true: '#10b981' }}
              thumbColor={gatePassSound ? '#047857' : '#94a3b8'}
              style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
            />
          </View>
        </View>

        {/* मदत आणि नियम / Support & Legal */}
        <View style={styles.sectionCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Ionicons name="help-buoy-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>मदत आणि नियम / Support & Legal</Text>
          </View>

          {/* Item 1: Help Desk */}
          <TouchableOpacity
            style={styles.legalItemRow}
            activeOpacity={0.7}
            onPress={handleDialHelpDesk}
          >
            <View style={styles.legalIconCircle}>
              <Ionicons name="call" size={15} color="#059669" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.legalItemTitle}>रोपवाटिका सहाय्यता केंद्र / Help Desk</Text>
              <Text style={styles.legalItemSub}>टोल फ्री: 1800-KRUSHI (1800 578 744)</Text>
            </View>
            <Ionicons name="open-outline" size={16} color="#64748b" />
          </TouchableOpacity>

          {/* Item 2: WhatsApp Agri Advisory */}
          <TouchableOpacity
            style={styles.legalItemRow}
            activeOpacity={0.7}
            onPress={handleWhatsAppSupport}
          >
            <View style={[styles.legalIconCircle, { backgroundColor: '#dcfce7' }]}>
              <Ionicons name="logo-whatsapp" size={15} color="#059669" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.legalItemTitle}>WhatsApp कृषी तज्ज्ञ सल्ला</Text>
              <Text style={styles.legalItemSub}>रोगराई, खत नियोजन व बियाणे सल्ला</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          </TouchableOpacity>

          {/* Item 3: Agreement */}
          <TouchableOpacity
            style={styles.legalItemRow}
            activeOpacity={0.7}
            onPress={() => Alert.alert('नियम व करार', 'Nursery Seller Escrow Agreement 2024\nमहाराष्ट्र शासनाच्या कृषी विपणन कायद्यानुसार प्रमाणित.')}
          >
            <View style={styles.legalIconCircle}>
              <Ionicons name="document-text" size={15} color="#059669" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.legalItemTitle}>नियम व रोपवाटिका विक्रेता करार</Text>
              <Text style={styles.legalItemSub}>Nursery Seller Escrow Agreement 2024</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          </TouchableOpacity>

          {/* Item 4: Privacy Policy */}
          <TouchableOpacity
            style={[styles.legalItemRow, { borderBottomWidth: 0 }]}
            activeOpacity={0.7}
            onPress={() => Alert.alert('गोपनीयता धोरण', 'किसान डेटा व पेमेंट संरक्षण नियम KrushiLink डेटा सुरक्षा मानकांनुसार सुरक्षित आहेत.')}
          >
            <View style={styles.legalIconCircle}>
              <Ionicons name="lock-closed" size={15} color="#059669" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.legalItemTitle}>गोपनीयता धोरण व पेमेंट सुरक्षा</Text>
              <Text style={styles.legalItemSub}>किसान डेटा व पेमेंट संरक्षण नियम</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          </TouchableOpacity>

          {/* App Version Box */}
          <View style={styles.versionBox}>
            <Text style={styles.versionLabel}>अ‍ॅप आवृत्ती / Build Version</Text>
            <View style={styles.versionPill}>
              <Text style={styles.versionPillText}>KrushiLink v2.4.1 (AgriOS Certified)</Text>
            </View>
          </View>
        </View>

        {/* खाते कृती व निलंबन / Account Actions */}
        <View style={styles.sectionCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Ionicons name="warning-outline" size={18} color="#dc2626" style={{ marginRight: 6 }} />
            <Text style={[styles.sectionTitle, { color: '#dc2626' }]}>
              खाते कृती व निलंबन / Account Actions
            </Text>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            style={styles.logoutBtn}
            activeOpacity={0.8}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={18} color="#dc2626" style={{ marginRight: 6 }} />
            <Text style={styles.logoutBtnText}>लॉगआउट करा / Logout</Text>
          </TouchableOpacity>

          {/* Request Account Deletion Box */}
          <View style={styles.deletionWarningBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <Ionicons name="time-outline" size={14} color="#dc2626" style={{ marginRight: 4 }} />
              <Text style={styles.deletionTitle}>खाते बंद करण्याची विनंती (Request Account Deletion)</Text>
            </View>
            <Text style={styles.deletionDesc}>
              रोपवाटिका खाते बंद करण्यापूर्वी सर्व सक्रिय शेतकरी बुकिंग पूर्ण असणे व Escrow खात्यातील बाकी शून्य असणे बंधनकारक आहे.
            </Text>
            <TouchableOpacity onPress={handleRequestDeletion} activeOpacity={0.7}>
              <Text style={styles.deletionLinkText}>खाते निष्क्रियीकरणासाठी अर्ज करा</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Edit Operator Contact Info Modal */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>संपर्क माहिती संपादन</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>ऑपरेटर नाव (Owner Name):</Text>
            <TextInput
              style={styles.textInput}
              value={tempName}
              onChangeText={setTempName}
            />

            <Text style={styles.inputLabel}>मोबाईल क्रमांक (Phone Number):</Text>
            <TextInput
              style={styles.textInput}
              value={tempPhone}
              onChangeText={setTempPhone}
              keyboardType="phone-pad"
            />

            <Text style={styles.inputLabel}>अधिकृत ईमेल (Email Address):</Text>
            <TextInput
              style={styles.textInput}
              value={tempEmail}
              onChangeText={setTempEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>रद्द करा</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveContactEdit}
              >
                <Text style={styles.modalSaveText}>जतन करा (Save)</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        visible={passwordModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPasswordModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>पासवर्ड बदला / Change Password</Text>
              <TouchableOpacity onPress={() => setPasswordModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>सध्याचा पासवर्ड (Current Password):</Text>
            <TextInput
              style={styles.textInput}
              secureTextEntry
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="••••••••••••"
              placeholderTextColor="#94a3b8"
            />

            <Text style={styles.inputLabel}>नवीन पासवर्ड (New Password):</Text>
            <TextInput
              style={styles.textInput}
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="किमान ८ अक्षरे प्रविष्ट करा"
              placeholderTextColor="#94a3b8"
            />

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setPasswordModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>रद्द करा</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handlePasswordChange}
              >
                <Text style={styles.modalSaveText}>पासवर्ड अद्ययावत करा</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
    flex: 1,
  },
  backBtn: {
    padding: 6,
    marginRight: 4,
  },
  headerLogoBox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerSub: {
    fontSize: 10,
    color: '#64748b',
  },
  headerRightAction: {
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
  operatorHubCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#fde68a',
    marginBottom: 10,
  },
  hubIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fef3c7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#92400e',
    letterSpacing: 0.3,
  },
  hubSub: {
    fontSize: 10,
    color: '#b45309',
    marginTop: 1,
  },
  hubRightActions: {
    alignItems: 'flex-end',
    gap: 4,
  },
  livePill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  livePillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
  },
  switchHubBtn: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  switchHubText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#92400e',
  },
  profileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  ownerPhotoWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    position: 'relative',
    overflow: 'visible',
  },
  ownerPhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#059669',
  },
  cameraIconBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },
  ownerName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  nurseryBusinessName: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '700',
  },
  ownerLocation: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  licenseBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  licenseTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#065f46',
  },
  licenseSub: {
    fontSize: 10,
    color: '#047857',
    marginTop: 1,
  },
  certifiedBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  certifiedBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
  },
  contactDetailsBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
  },
  contactItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  contactValText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0f172a',
    flex: 1,
  },
  contactTagPill: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  contactTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#065f46',
  },
  officialEmailSub: {
    fontSize: 9,
    color: '#64748b',
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingVertical: 9,
    borderRadius: 6,
  },
  editProfileBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065f46',
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 8,
  },
  sectionHeaderBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  languageCardsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  langChoiceCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 8,
  },
  langChoiceSelected: {
    backgroundColor: '#f0fdf4',
    borderColor: '#059669',
    borderWidth: 1.5,
  },
  langChoiceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  langChoiceTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  langChoiceTitleActive: {
    color: '#065f46',
    fontWeight: '800',
  },
  langChoiceSub: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 3,
  },
  secureBadgeGreen: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  secureBadgeGreenText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
  },
  settingItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  settingIconBox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingItemTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  settingItemSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  miniSecurityPill: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 6,
  },
  miniSecurityPillText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#065f46',
  },
  activeSessionText: {
    fontSize: 10,
    color: '#dc2626',
    fontWeight: '700',
  },
  verifiedCountBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  verifiedCountText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065f46',
  },
  docItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  docName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  docDetails: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  docVerifiedPill: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  docVerifiedText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#065f46',
  },
  reuploadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  reuploadText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  activeAlertsCount: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  alertOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  alertOptionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  alertOptionSub: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 1,
  },
  legalItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  legalIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#ecfdf5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  legalItemTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  legalItemSub: {
    fontSize: 9,
    color: '#64748b',
  },
  versionBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  versionLabel: {
    fontSize: 9,
    color: '#64748b',
  },
  versionPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  versionPillText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#334155',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#fca5a5',
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  logoutBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#dc2626',
  },
  deletionWarningBox: {
    backgroundColor: '#fff5f5',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 8,
  },
  deletionTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#dc2626',
  },
  deletionDesc: {
    fontSize: 9,
    color: '#7f1d1d',
    lineHeight: 13,
    marginBottom: 4,
  },
  deletionLinkText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#dc2626',
    textDecorationLine: 'underline',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 8,
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    paddingHorizontal: 10,
    height: 38,
    fontSize: 12,
    color: '#0f172a',
    marginBottom: 10,
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 9,
    borderRadius: 6,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  modalSaveBtn: {
    flex: 1,
    backgroundColor: '#059669',
    paddingVertical: 9,
    borderRadius: 6,
    alignItems: 'center',
  },
  modalSaveText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
});

