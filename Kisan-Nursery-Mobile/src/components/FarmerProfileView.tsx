import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/context/AuthContext';
import { FarmerBottomNav } from '@/components/FarmerBottomNav';
import { resolveImageUrl } from '@/services/apiService';
import { MultiRoleSwitchModal } from '@/components/MultiRoleSwitchModal';

interface FarmerProfileViewProps {
  onNavigate: (screen: string, params?: any) => void;
  onBack: () => void;
}

export const FarmerProfileView: React.FC<FarmerProfileViewProps> = ({ onNavigate, onBack }) => {
  const { user, language, setLanguage, logout, uploadAvatar, updateProfile } = useAuth();

  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);
  const [roleModalVisible, setRoleModalVisible] = useState<boolean>(false);

  // Edit form state
  const [editName, setEditName] = useState<string>(user?.name || '');
  const [editPhone, setEditPhone] = useState<string>(user?.phone || '');
  const [editAcres, setEditAcres] = useState<string>(user?.farm_size_acres ? user.farm_size_acres.toString() : '');
  const [editCrops, setEditCrops] = useState<string>(user?.primary_crops || '');
  const [editDistrict, setEditDistrict] = useState<string>(user?.district || '');

  const farmerName = user?.name || 'Farmer Member';
  const farmerPhone = user?.phone ? (user.phone.startsWith('+91') ? user.phone : `+91 ${user.phone}`) : 'Not Provided';
  const avatarUri = user?.avatar_url
    ? resolveImageUrl(user.avatar_url)
    : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80';

  const handlePickImage = async (useCamera: boolean = false) => {
    try {
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Camera Permission Required',
            'Please allow camera access in your device settings to take a profile picture.'
          );
          return;
        }

        const result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
          base64: true,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          await processUpload(asset.uri, asset.base64 || undefined, asset.mimeType || 'image/jpeg');
        }
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Gallery Permission Required',
            'Please allow photo library access to choose a profile picture.'
          );
          return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
          base64: true,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          await processUpload(asset.uri, asset.base64 || undefined, asset.mimeType || 'image/jpeg');
        }
      }
    } catch (err: any) {
      console.log('Pick image error:', err);
      Alert.alert('Upload Error', err.message || 'Failed to select image');
    }
  };

  const processUpload = async (uri: string, base64?: string, mimeType: string = 'image/jpeg') => {
    setIsUploading(true);
    try {
      const res = await uploadAvatar(uri, base64, mimeType);
      Alert.alert(
        'Photo Uploaded Successfully! / प्रोफाईल फोटो बदलला!',
        'Your profile image has been permanently stored in the KrushiLink database and synchronized across your dashboard.',
        [{ text: 'OK' }]
      );
    } catch (err: any) {
      console.log('Upload avatar error:', err);
      Alert.alert('Upload Failed', err.message || 'Could not upload photo to server');
    } finally {
      setIsUploading(false);
    }
  };

  const showPhotoOptions = () => {
    Alert.alert(
      'Profile Photo / प्रोफाईल फोटो',
      'Upload a realtime photo of yourself or farm to keep your MahaAgri farmer ID verified.',
      [
        {
          text: 'Take Realtime Photo / कॅमेऱ्याने फोटो घ्या',
          onPress: () => handlePickImage(true),
        },
        {
          text: 'Choose from Gallery / गॅलरीतून निवडा',
          onPress: () => handlePickImage(false),
        },
        { text: 'Cancel / रद्द करा', style: 'cancel' },
      ]
    );
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      await updateProfile({
        name: editName,
        phone: editPhone.replace('+91', '').trim(),
        farm_size_acres: parseFloat(editAcres) || 5.5,
        primary_crops: editCrops,
        district: editDistrict,
      });
      setShowEditModal(false);
      Alert.alert(
        'Profile Updated / माहिती अद्ययावत केली!',
        'Your farmer information has been updated and synchronized in realtime with the database.'
      );
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Failed to update profile');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleLanguageToggle = () => {
    const nextLang = language === 'mr' ? 'en' : language === 'en' ? 'hi' : 'mr';
    setLanguage(nextLang);
  };

  const handleCallSupport = () => {
    Linking.openURL('tel:18001801551').catch(() => {
      Alert.alert('Kisan Helpline', 'Calling Kisan Call Center: 1800-180-1551');
    });
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout / लॉग आउट',
      'Are you sure you want to log out of KrushiLink?',
      [
        { text: 'Cancel / रद्द करा', style: 'cancel' },
        {
          text: 'Logout / लॉग आउट',
          style: 'destructive',
          onPress: () => {
            logout();
            onNavigate('login');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={styles.logoBadge}>
            <Ionicons name="leaf" size={16} color="#ffffff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>KrushiLink</Text>
            <Text style={styles.headerSubtitle}>Profile / माझे प्रोफाईल</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={styles.farmerPill}>
            <View style={styles.greenDot} />
            <Text style={styles.farmerPillText}>Farmer / शेतकरी</Text>
          </View>

          <TouchableOpacity
            style={styles.langToggleBtn}
            onPress={handleLanguageToggle}
            activeOpacity={0.7}
          >
            <Ionicons name="language" size={13} color="#334155" style={{ marginRight: 3 }} />
            <Text style={styles.langToggleText}>
              {language === 'mr' ? 'मराठी' : language === 'en' ? 'ENG' : 'हिन्दी'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.notifIconBtn}
            onPress={() => onNavigate('notifications')}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications-outline" size={20} color="#334155" />
            <View style={styles.redNotifDot} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Farmer Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileTopRow}>
            {/* Avatar with Camera Overlay */}
            <TouchableOpacity
              style={styles.avatarWrapper}
              onPress={showPhotoOptions}
              activeOpacity={0.8}
            >
              <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
              {isUploading ? (
                <View style={styles.uploadingOverlay}>
                  <ActivityIndicator size="small" color="#ffffff" />
                </View>
              ) : null}
              <View style={styles.verifiedBadgeCircle}>
                <Ionicons name="checkmark" size={12} color="#ffffff" />
              </View>
            </TouchableOpacity>

            {/* Farmer Info */}
            <View style={{ flex: 1, marginLeft: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                <Text style={styles.farmerName}>{farmerName}</Text>

              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
                <Ionicons name="phone-portrait-outline" size={13} color="#475569" style={{ marginRight: 4 }} />
                <Text style={styles.farmerPhone}>{farmerPhone}</Text>
                <Ionicons
                  name="checkmark-circle"
                  size={14}
                  color="#15803d"
                  style={{ marginLeft: 5 }}
                />
              </View>

              <View style={styles.mahaAgriPill}>
                <Ionicons name="id-card-outline" size={12} color="#15803d" style={{ marginRight: 4 }} />
                <Text style={styles.mahaAgriPillText}>MahaAgri ID: MH-NSK-49821</Text>
              </View>
            </View>
          </View>

          {/* Farm Location & Crop Overview */}
          <View style={styles.farmDetailsRow}>
            <Ionicons name="leaf-outline" size={14} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.farmDetailsText} numberOfLines={1}>
              {user?.village_taluka || 'Niphad'}, {user?.district || 'Nashik'} • {user?.farm_size_acres || '5.5'} Acres Farm ({user?.primary_crops || 'Cotton & Onion'} / ...)
            </Text>
          </View>

          {/* Edit Profile / Upload Photo Button */}
          <TouchableOpacity
            style={styles.editProfileBtn}
            onPress={() => setShowEditModal(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="pencil" size={14} color="#15803d" style={{ marginRight: 6 }} />
            <Text style={styles.editProfileBtnText}>Edit Profile / प्रोफाईल बदला</Text>
          </TouchableOpacity>
        </View>

        {/* Live Counters / Stats Row (3 Cards) */}
        <View style={styles.statsRow}>
          {/* Card 1: My Orders */}
          <TouchableOpacity
            style={styles.statCard}
            onPress={() => onNavigate('my_orders')}
            activeOpacity={0.8}
          >
            <View style={styles.statBadgeGreen}>
              <Text style={styles.statBadgeTextGreen}>2 Active</Text>
            </View>
            <Text style={styles.statNumber}>5</Text>
            <Text style={styles.statLabel}>My Orders /</Text>
            <Text style={styles.statLabelMr}>ऑर्डर्स</Text>
          </TouchableOpacity>

          {/* Card 2: Wishlist / Saved Nurseries */}
          <TouchableOpacity
            style={styles.statCard}
            onPress={() => onNavigate('farmer_saved_nurseries')}
            activeOpacity={0.8}
          >
            <View style={styles.statBadgeOrange}>
              <Text style={styles.statBadgeTextOrange}>Saved</Text>
            </View>
            <Text style={styles.statNumber}>8</Text>
            <Text style={styles.statLabel}>Wishlist /</Text>
            <Text style={styles.statLabelMr}>आवडीचे</Text>
          </TouchableOpacity>

          {/* Card 3: Subsidy Saved */}
          <View style={styles.statCard}>
            <View style={styles.statBadgeBenefit}>
              <Ionicons name="wallet-outline" size={10} color="#15803d" style={{ marginRight: 2 }} />
              <Text style={styles.statBadgeTextBenefit}>Kisan Benefit</Text>
            </View>
            <Text style={[styles.statNumber, { color: '#15803d' }]}>₹2,450</Text>
            <Text style={styles.statLabel}>Subsidy Saved /</Text>
            <Text style={styles.statLabelMr}>बचत</Text>
          </View>
        </View>

        {/* Section: MULTI-STORE & BUSINESS ROLES */}
        <Text style={styles.sectionHeader}>MULTI-STORE & BUSINESS ROLES / माझी खाती व व्यवसाय</Text>
        
        <View style={styles.multiRoleContainer}>
          <View style={styles.multiRoleHeader}>
            <View style={styles.multiRoleBadge}>
              <Ionicons name="apps" size={14} color="#15803d" />
              <Text style={styles.multiRoleBadgeText}>Unified Identity / एकच खाते</Text>
            </View>
            <TouchableOpacity 
              style={styles.switchRolePill}
              onPress={() => setRoleModalVisible(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.switchRolePillText}>बदला / Switch</Text>
              <Ionicons name="swap-horizontal" size={14} color="#ffffff" style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          </View>

          <Text style={styles.multiRoleDesc}>
            {language === 'mr'
              ? 'एकाच मोबाईल नंबर व खात्यावर शेतकरी, रोपवाटिका व कृषी सेवा केंद्र (दुकान) व्यवस्थापित करा.'
              : language === 'hi'
              ? 'एक ही मोबाइल नंबर व खाते पर किसान, नर्सरी व कृषि सेवा केंद्र (दुकान) प्रबंधित करें।'
              : 'Manage Farmer, Nursery & Agro-Input shop seamlessly with a single phone & account.'}
          </Text>

          {/* Quick Switch Grid */}
          <View style={styles.roleGrid}>
            {/* Farmer (Current) */}
            <View style={[styles.roleGridItem, styles.roleGridActive]}>
              <View style={[styles.roleGridIcon, { backgroundColor: '#dcfce7' }]}>
                <Ionicons name="leaf" size={20} color="#15803d" />
              </View>
              <Text style={styles.roleGridTitle}>
                {language === 'mr' ? 'शेतकरी' : language === 'hi' ? 'किसान' : 'Farmer'}
              </Text>
              <View style={styles.activePill}>
                <Text style={styles.activePillText}>सक्रिय / Active</Text>
              </View>
            </View>

            {/* Nursery */}
            <TouchableOpacity
              style={styles.roleGridItem}
              onPress={() => onNavigate('nursery_dashboard')}
              activeOpacity={0.75}
            >
              <View style={[styles.roleGridIcon, { backgroundColor: '#fef3c7' }]}>
                <Ionicons name="flower" size={20} color="#d97706" />
              </View>
              <Text style={styles.roleGridTitle}>
                {language === 'mr' ? 'रोपवाटिका' : language === 'hi' ? 'नर्सरी' : 'Nursery'}
              </Text>
              <Text style={styles.roleGridAction}>जा / Go →</Text>
            </TouchableOpacity>

            {/* Seller */}
            <TouchableOpacity
              style={styles.roleGridItem}
              onPress={() => onNavigate('seller_dashboard')}
              activeOpacity={0.75}
            >
              <View style={[styles.roleGridIcon, { backgroundColor: '#e0e7ff' }]}>
                <Ionicons name="cart" size={20} color="#4338ca" />
              </View>
              <Text style={styles.roleGridTitle}>
                {language === 'mr' ? 'कृषी दुकान' : language === 'hi' ? 'कृषि दुकान' : 'Seller'}
              </Text>
              <Text style={styles.roleGridAction}>जा / Go →</Text>
            </TouchableOpacity>

            {/* Admin (Only if role === 'admin') */}
            {user?.role === 'admin' && (
              <TouchableOpacity
                style={styles.roleGridItem}
                onPress={() => onNavigate('admin_dashboard')}
                activeOpacity={0.75}
              >
                <View style={[styles.roleGridIcon, { backgroundColor: '#fee2e2' }]}>
                  <Ionicons name="shield-checkmark" size={20} color="#dc2626" />
                </View>
                <Text style={styles.roleGridTitle}>Admin</Text>
                <Text style={styles.roleGridAction}>जा / Go →</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Section: ACCOUNT & FARM SETTINGS */}
        <Text style={styles.sectionHeader}>ACCOUNT & FARM SETTINGS / खाते आणि शेती माहिती</Text>

        <View style={styles.settingsGroupCard}>
          {/* Saved Addresses */}
          <TouchableOpacity
            style={styles.settingsRow}
            onPress={() => onNavigate('saved_locations')}
            activeOpacity={0.7}
          >
            <View style={styles.settingIconBox}>
              <Ionicons name="location-outline" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              <Text style={styles.settingTitle}>Saved Delivery Addresses / पत्ता व्यवस्थापन</Text>
              <Text style={styles.settingSub}>
                Primary: Gat No. 142, Niphad Farm (2 addresses)
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          </TouchableOpacity>

          {/* Preferred Language */}
          <TouchableOpacity
            style={styles.settingsRow}
            onPress={handleLanguageToggle}
            activeOpacity={0.7}
          >
            <View style={styles.settingIconBox}>
              <Ionicons name="globe-outline" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              <Text style={styles.settingTitle}>Preferred Language / भाषा निवडा</Text>
              <Text style={styles.settingSub}>
                Active: {language === 'mr' ? 'Marathi / मराठी' : language === 'en' ? 'English' : 'Hindi / हिन्दी'} (Tap to change)
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          </TouchableOpacity>

          {/* Payment Methods */}
          <TouchableOpacity
            style={styles.settingsRow}
            onPress={() =>
              Alert.alert(
                'Payment Methods / देयके पद्धती',
                'Linked methods:\n• UPI (PhonePe, GPay)\n• Kisan Credit Card (SBI Agri & Bank of Maharashtra)\n• Cash on Delivery (COD) enabled'
              )
            }
            activeOpacity={0.7}
          >
            <View style={styles.settingIconBox}>
              <Ionicons name="card-outline" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              <Text style={styles.settingTitle}>Payment Methods & History / देयके आणि व्यवहार</Text>
              <Text style={styles.settingSub}>UPI, Kisan Credit Card (KCC), Pay on Delivery</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          </TouchableOpacity>

          {/* Saved Nurseries */}
          <TouchableOpacity
            style={styles.settingsRow}
            onPress={() => onNavigate('farmer_saved_nurseries')}
            activeOpacity={0.7}
          >
            <View style={styles.settingIconBox}>
              <Ionicons name="bookmark-outline" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              <Text style={styles.settingTitle}>जतन केलेल्या रोपवाटिका (Saved Nurseries)</Text>
              <Text style={styles.settingSub}>४ आवडत्या रोपवाटिका • थेट क्लाऊड समक्रमित</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          </TouchableOpacity>

          {/* My Nursery Bookings */}
          <TouchableOpacity
            style={styles.settingsRow}
            onPress={() => onNavigate('farmer_nursery_bookings')}
            activeOpacity={0.7}
          >
            <View style={styles.settingIconBox}>
              <Ionicons name="receipt-outline" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              <Text style={styles.settingTitle}>माझी रोपे बुकिंग (My Nursery Bookings)</Text>
              <Text style={styles.settingSub}>३ सक्रिय बुकिंग्ज • प्रगती व डिजिटल गेट पास</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          </TouchableOpacity>

          {/* My Reviews */}
          <TouchableOpacity
            style={[styles.settingsRow, { borderBottomWidth: 0 }]}
            onPress={() => onNavigate('shop_details', { shopId: 'patil-krushi-seva-kendra' })}
            activeOpacity={0.7}
          >
            <View style={styles.settingIconBox}>
              <Ionicons name="chatbubbles-outline" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              <Text style={styles.settingTitle}>My Reviews & Ratings / दिलेले अभिप्राय</Text>
              <Text style={styles.settingSub}>3 shop reviews for local Krushi Seva Kendras</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Section: HELP & TRUST */}
        <Text style={styles.sectionHeader}>HELP & TRUST / साहाय्य आणि सुरक्षा</Text>

        <View style={styles.settingsGroupCard}>
          {/* Kisan Help & Support */}
          <TouchableOpacity
            style={styles.settingsRow}
            onPress={handleCallSupport}
            activeOpacity={0.7}
          >
            <View style={styles.settingIconBox}>
              <Ionicons name="headset-outline" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              <Text style={styles.settingTitle}>Kisan Help & Support / शेतकरी साहाय्य</Text>
              <Text style={styles.settingSub}>
                Toll-Free 1800-180-1551 • WhatsApp Advisory
              </Text>
            </View>
            <Ionicons name="call" size={18} color="#15803d" />
          </TouchableOpacity>

          {/* Terms & Privacy Policy */}
          <TouchableOpacity
            style={[styles.settingsRow, { borderBottomWidth: 0 }]}
            onPress={() =>
              Alert.alert(
                'Terms & Privacy Policy',
                'KrushiLink complies with Government Mandi Regulations, Seeds Act 1966, and Agritech Data Privacy Protection.'
              )
            }
            activeOpacity={0.7}
          >
            <View style={styles.settingIconBox}>
              <Ionicons name="shield-checkmark-outline" size={18} color="#15803d" />
            </View>
            <View style={{ flex: 1, paddingRight: 6 }}>
              <Text style={styles.settingTitle}>Terms & Privacy Policy / नियम आणि अटी</Text>
              <Text style={styles.settingSub}>Mandi compliance, Agritech data privacy</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={18} color="#dc2626" style={{ marginRight: 6 }} />
          <Text style={styles.logoutBtnText}>Logout / लॉग आउट</Text>
        </TouchableOpacity>

        {/* Footer Notes */}
        <View style={styles.footerInfoBox}>
          <Text style={styles.footerVersion}>KrushiLink Kisan Edition v3.4.1 (Nashik Region)</Text>
          <Text style={styles.footerMotto}>
            Dedicated to India's Annadata / बळीराजासाठी समर्पित
          </Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={showEditModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile / प्रोफाईल बदला</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)} activeOpacity={0.7}>
                <Ionicons name="close" size={22} color="#0f172a" />
              </TouchableOpacity>
            </View>

            {/* Change Photo Trigger */}
            <TouchableOpacity
              style={styles.modalPhotoRow}
              onPress={showPhotoOptions}
              activeOpacity={0.8}
            >
              <Image source={{ uri: avatarUri }} style={styles.modalAvatar} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.changePhotoText}>📸 Change Profile Photo</Text>
                <Text style={styles.changePhotoSub}>Tap to take camera photo or pick from gallery</Text>
              </View>
            </TouchableOpacity>

            {/* Input Fields */}
            <Text style={styles.inputLabel}>Farmer Full Name / शेतकरी नाव</Text>
            <TextInput
              style={styles.modalInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="e.g. Rahul Patil"
            />

            <Text style={styles.inputLabel}>Mobile Number / मोबाईल नंबर</Text>
            <TextInput
              style={styles.modalInput}
              value={editPhone}
              onChangeText={setEditPhone}
              keyboardType="phone-pad"
              placeholder="e.g. 9822012345"
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Farm Size (Acres) / जमीन (एकर)</Text>
                <TextInput
                  style={styles.modalInput}
                  value={editAcres}
                  onChangeText={setEditAcres}
                  keyboardType="numeric"
                  placeholder="5.5"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>District / जिल्हा</Text>
                <TextInput
                  style={styles.modalInput}
                  value={editDistrict}
                  onChangeText={setEditDistrict}
                  placeholder="Nashik"
                />
              </View>
            </View>

            <Text style={styles.inputLabel}>Primary Crops / मुख्य पिके</Text>
            <TextInput
              style={styles.modalInput}
              value={editCrops}
              onChangeText={setEditCrops}
              placeholder="e.g. Cotton, Onion, Grapes"
            />

            {/* Save Button */}
            <TouchableOpacity
              style={styles.saveModalBtn}
              onPress={handleSaveProfile}
              disabled={isSavingProfile}
              activeOpacity={0.85}
            >
              {isSavingProfile ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.saveModalBtnText}>Save Changes / माहिती जतन करा</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Multi-Role Switcher Modal */}
      <MultiRoleSwitchModal
        visible={roleModalVisible}
        currentRole="farmer"
        onClose={() => setRoleModalVisible(false)}
        onNavigateScreen={onNavigate}
        onSelectRole={(role) => {
          setRoleModalVisible(false);
          if (role === 'farmer') onNavigate('home');
          else if (role === 'nursery') onNavigate('nursery_dashboard');
          else if (role === 'seller') onNavigate('seller_dashboard');
          else if (role === 'admin') onNavigate('admin_dashboard');
        }}
      />

      {/* Bottom Navigation */}
      <FarmerBottomNav activeTab="profile" onNavigate={onNavigate} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6fdf7',
  },
  topHeader: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  logoBadge: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerSubtitle: {
    fontSize: 10,
    color: '#475569',
  },
  farmerPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#86efac',
  },
  greenDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#16a34a',
    marginRight: 4,
  },
  farmerPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  langToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  langToggleText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  notifIconBtn: {
    position: 'relative',
    padding: 2,
  },
  redNotifDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#dc2626',
    borderWidth: 1,
    borderColor: '#ffffff',
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  profileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarWrapper: {
    position: 'relative',
    width: 68,
    height: 68,
  },
  avatarImage: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: '#15803d',
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 34,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedBadgeCircle: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#15803d',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  farmerName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
  },
  farmerNameMr: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  farmerPhone: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  mahaAgriPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 5,
  },
  mahaAgriPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  farmDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  farmDetailsText: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '600',
    flex: 1,
  },
  editProfileBtn: {
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  editProfileBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 2,
    elevation: 1,
  },
  statBadgeGreen: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
    marginBottom: 4,
  },
  statBadgeTextGreen: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803d',
  },
  statBadgeOrange: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
    marginBottom: 4,
  },
  statBadgeTextOrange: {
    fontSize: 9,
    fontWeight: '700',
    color: '#b45309',
  },
  statBadgeBenefit: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statBadgeTextBenefit: {
    fontSize: 8,
    fontWeight: '700',
    color: '#15803d',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
    marginTop: 2,
  },
  statLabelMr: {
    fontSize: 9,
    fontWeight: '600',
    color: '#64748b',
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: '#475569',
    marginBottom: 6,
    marginLeft: 2,
    letterSpacing: 0.2,
  },
  settingsGroupCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  settingIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#f0fdf4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  settingTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  settingSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  logoutBtn: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#fca5a5',
    marginBottom: 12,
  },
  logoutBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#dc2626',
  },
  footerInfoBox: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  footerVersion: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  footerMotto: {
    fontSize: 9,
    color: '#94a3b8',
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
  },
  modalPhotoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 12,
  },
  modalAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: '#15803d',
  },
  changePhotoText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803d',
  },
  changePhotoSub: {
    fontSize: 10,
    color: '#166534',
    marginTop: 2,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 4,
  },
  modalInput: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
    color: '#0f172a',
    marginBottom: 10,
  },
  saveModalBtn: {
    backgroundColor: '#15803d',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  saveModalBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  multiRoleContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: '#bbf7d0',
    shadowColor: '#15803d',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  multiRoleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  multiRoleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#86efac',
  },
  multiRoleBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
    marginLeft: 4,
  },
  switchRolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803d',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  switchRolePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  multiRoleDesc: {
    fontSize: 11,
    color: '#64748b',
    lineHeight: 16,
    marginBottom: 12,
  },
  roleGrid: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  roleGridItem: {
    flex: 1,
    minWidth: 90,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  roleGridActive: {
    backgroundColor: '#f0fdf4',
    borderColor: '#15803d',
    borderWidth: 1.5,
  },
  roleGridIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  roleGridTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  activePill: {
    marginTop: 4,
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
  roleGridAction: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2563eb',
    marginTop: 4,
  },
});
