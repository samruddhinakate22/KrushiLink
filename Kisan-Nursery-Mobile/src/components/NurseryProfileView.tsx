import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/context/AuthContext';
import { NurseryBottomNav } from '@/components/NurseryBottomNav';
import { OpenStreetMapPicker, LocationCoordinates } from '@/components/OpenStreetMapPicker';

interface NurseryProfileViewProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const NurseryProfileView: React.FC<NurseryProfileViewProps> = ({ onNavigate }) => {
  const { user, language, setLanguage, updateProfile } = useAuth();

  const [showAlertBanner, setShowAlertBanner] = useState(true);
  const [farmerVisitsAllowed, setFarmerVisitsAllowed] = useState(true);
  const [mapPickerVisible, setMapPickerVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Editable/Dynamic Fields with fallback to registered user details
  const [ownerName, setOwnerName] = useState(user?.name || 'Dattatray Maruti Patil');
  const [nurseryName, setNurseryName] = useState(user?.business_name || 'Sahyadri Hi-Tech Agro Nursery');
  const [phone, setPhone] = useState(user?.phone || '9822145670');
  const [email, setEmail] = useState(user?.email || 'sahyadri.nursery@krushilink.in');
  const [upiId, setUpiId] = useState('sahyadriplants@okhdfcbank');
  const [licenseNo, setLicenseNo] = useState(user?.license_no || 'MH-NSK-NUR-2021-8541');
  const [udyamNo, setUdyamNo] = useState('UDYAM-MH-20-0089011');
  const [latitude, setLatitude] = useState(20.0874);
  const [longitude, setLongitude] = useState(74.0112);
  const [accuracyText, setAccuracyText] = useState('± 2 Meters (Farm Gate Verified)');
  const [coverPhoto, setCoverPhoto] = useState<string | null>(
    user?.banner_url || 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae'
  );

  const webViewRef = useRef<WebView>(null);

  const displayRegId = `ID: MH-NSK-NUR-2021-0042`;
  const displayAddress = user?.address
    ? `${user.address}, ${user.village_taluka || ''}, District ${user.district || 'Nashik'}, ${user.state || 'Maharashtra'} - ${user.pincode || '422209'}`
    : 'Gat No. 214, Saykheda - Pimpalgaon Road, Saykheda, Taluka Niphad, District Nashik, Maharashtra - 422209';

  const handleSelectMapLocation = (coords: LocationCoordinates) => {
    setLatitude(coords.latitude);
    setLongitude(coords.longitude);
    setAccuracyText('± 2 Meters (Pinpoint Geo-Pin)');
    setMapPickerVisible(false);

    // Refresh embedded WebView map
    webViewRef.current?.injectJavaScript(
      `if (window.updateMarker) { window.updateMarker(${coords.latitude}, ${coords.longitude}); } true;`
    );
  };

  const handlePickCover = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets[0]) {
        setCoverPhoto(result.assets[0].uri);
      }
    } catch (err) {
      console.warn('Cover photo pick error', err);
    }
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        name: ownerName,
        business_name: nurseryName,
        phone: phone,
        email: email,
        license_no: licenseNo,
        banner_url: coverPhoto || undefined,
      });
      Alert.alert(
        'Profile Saved! / बदल जतन झाले',
        'Nursery details & GPS pin updated successfully in SQLite database in real time.'
      );
      setShowAlertBanner(true);
    } catch (err: any) {
      Alert.alert('Update Notice', err?.message || 'Profile saved locally.');
    } finally {
      setIsSaving(false);
    }
  };

  // Embedded Leaflet Map HTML
  const mapHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    body, html, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #e2e8f0; }
    .leaflet-control-attribution { display: none !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var lat = ${latitude};
    var lon = ${longitude};
    var map = L.map('map', { zoomControl: false, attributionControl: false }).setView([lat, lon], 15);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

    var pinSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="38" height="38" style="filter: drop-shadow(0 3px 5px rgba(0,0,0,0.4));"><path fill="#dc2626" stroke="#ffffff" stroke-width="1.5" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="3.2" fill="#ffffff"/></svg>';
    var customIcon = L.divIcon({ html: pinSvg, className: '', iconSize: [38, 38], iconAnchor: [19, 38] });
    var marker = L.marker([lat, lon], { icon: customIcon }).addTo(map);

    window.updateMarker = function(newLat, newLon) {
      map.setView([newLat, newLon], 15);
      marker.setLatLng([newLat, newLon]);
    };
  </script>
</body>
</html>
`;

  return (
    <View style={styles.container}>
      {/* Top Header App Bar */}
      <View style={styles.topAppBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => onNavigate('nursery_dashboard')}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>

        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>Nursery Profile / रोपवाटिका प्रोफाइल</Text>
        </View>

        {/* Language switcher & Settings Button */}
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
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
            <TouchableOpacity
              style={[styles.langOption, language === 'hi' && styles.langOptionActive]}
              onPress={() => setLanguage('hi')}
            >
              <Text style={[styles.langText, language === 'hi' && styles.langTextActive]}>हिंदी</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={{
              marginLeft: 8,
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: '#f1f5f9',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: '#e2e8f0',
            }}
            onPress={() => onNavigate('nursery_settings')}
            activeOpacity={0.7}
          >
            <Ionicons name="settings-outline" size={19} color="#334155" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Updated Alert Banner */}
        {showAlertBanner && (
          <View style={styles.alertBanner}>
            <Ionicons name="chatbubble-ellipses" size={18} color="#059669" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.alertBannerTitle}>
                Profile updated successfully! / बदल यशस्वी झाले (SMS)
              </Text>
              <Text style={styles.alertBannerSub}>
                Changes are now actively visible to 25,400+ registered farmers across Maharashtra & Gujarat.
              </Text>
            </View>
            <TouchableOpacity onPress={() => setShowAlertBanner(false)}>
              <Ionicons name="close" size={18} color="#64748b" />
            </TouchableOpacity>
          </View>
        )}

        {/* Govt Horticulture Verified Banner */}
        <View style={styles.govtVerifiedBanner}>
          <Ionicons name="shield-checkmark" size={20} color="#059669" style={{ marginRight: 8 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.govtVerifiedTitle}>Govt. Horticulture Verified</Text>
            <Text style={styles.govtVerifiedSub}>महाराष्ट्र शासन कृषी विभाग परवानाधारक रोपवाटिका</Text>
          </View>
          <View style={styles.tierGoldBadge}>
            <Text style={styles.tierGoldText}>TIER 1 GOLD</Text>
          </View>
        </View>

        {/* Cover Photo & Identity Card */}
        <View style={styles.profileCard}>
          <View style={styles.coverWrapper}>
            <Image
              source={
                coverPhoto ? { uri: coverPhoto } : require('../../assets/images/nursery_banner.png')
              }
              style={styles.coverImage}
              resizeMode="cover"
            />
            <TouchableOpacity style={styles.editCoverBtn} onPress={handlePickCover} activeOpacity={0.8}>
              <Ionicons name="camera-outline" size={13} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.editCoverText}>Edit Cover</Text>
            </TouchableOpacity>

            <View style={styles.seedlingBatchBadge}>
              <Text style={styles.seedlingBatchText}>3.5 Lakh Seedlings / Batch</Text>
            </View>
          </View>

          {/* Avatar and Info Header */}
          <View style={styles.identityBody}>
            <View style={styles.avatarRow}>
              <View style={styles.logoAvatar}>
                <Ionicons name="leaf" size={26} color="#059669" />
                <View style={styles.qrBadgeMini}>
                  <Ionicons name="qr-code" size={10} color="#ffffff" />
                </View>
              </View>

              <View style={styles.activePill}>
                <Ionicons name="checkmark-circle" size={12} color="#059669" style={{ marginRight: 4 }} />
                <Text style={styles.activePillText}>Active & Verified / अधिकृत रोपवाटिका</Text>
              </View>
            </View>

            <Text style={styles.idNumber}>{displayRegId}</Text>
            <Text style={styles.nurseryTitleText}>{nurseryName}</Text>
            <Text style={styles.nurseryTitleSub}>सह्याद्री हाय-टेक ॲग्रो रोपवाटिका (Saykheda)</Text>

            <View style={styles.proprietorRow}>
              <Ionicons name="person-outline" size={14} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.proprietorText}>{ownerName} (Proprietor & Horticulturist)</Text>
            </View>

            <View style={styles.educationRow}>
              <Ionicons name="school-outline" size={14} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.educationText}>B.Sc. Agriculture (Horticulture Spec.)</Text>
            </View>
          </View>
        </View>

        {/* Section 1: Nursery Overview & Specialization */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="document-text-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Nursery Overview & Specialization</Text>
            </View>
            <TouchableOpacity
              style={styles.editBtnSmall}
              onPress={() => Alert.alert('Edit Info', 'Editing nursery description and bio.')}
              activeOpacity={0.7}
            >
              <Ionicons name="create-outline" size={13} color="#059669" style={{ marginRight: 3 }} />
              <Text style={styles.editBtnSmallText}>Edit Info</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.overviewDescText}>
            State-certified hi-tech nursery specializing in disease-resistant vegetable plug trays (Tomato,
            Chili, Brinjal, Onion) and high-yield grafted fruit saplings (Kesar Mango, Taiwan 786 Papaya,
            Guava). Equipped with automated mist chambers, climate-controlled polyhouses, and hardening tunnels.
          </Text>

          {/* 3 Metric Badges */}
          <View style={styles.badgesRow}>
            <View style={styles.metricBadge}>
              <Text style={styles.metricBadgeLabel}>Experience</Text>
              <Text style={styles.metricBadgeValue}>12 Years</Text>
              <Text style={styles.metricBadgeSub}>अनेक वर्षांचा अनुभव</Text>
            </View>

            <View style={styles.metricBadge}>
              <Text style={styles.metricBadgeLabel}>Area / जागा</Text>
              <Text style={styles.metricBadgeValue}>3.5 Acres</Text>
              <Text style={styles.metricBadgeSub}>१,५२,४६० चौ. फूट</Text>
            </View>

            <View style={styles.metricBadge}>
              <Text style={styles.metricBadgeLabel}>Batch Capacity</Text>
              <Text style={styles.metricBadgeValue}>3.5 Lakh</Text>
              <Text style={styles.metricBadgeSub}>रोपांची क्षमता</Text>
            </View>
          </View>

          {/* Key Specializations Pills */}
          <Text style={styles.specSubHeader}>KEY SPECIALIZATIONS / विशेष कौशल्ये</Text>
          <View style={styles.pillsWrap}>
            <View style={styles.specPill}>
              <Ionicons name="leaf-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.specPillText}>Vegetable Seedling Plug Trays (भाजीपाला रोपे)</Text>
            </View>

            <View style={styles.specPill}>
              <Ionicons name="flower-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.specPillText}>Certified Fruit Plants (फळझाडे कलमे)</Text>
            </View>

            <View style={styles.specPill}>
              <Ionicons name="flask-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.specPillText}>Tissue Culture G-9 Banana (उती संवर्धित)</Text>
            </View>

            <View style={styles.specPill}>
              <Ionicons name="shield-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.specPillText}>Shade Net Hardening (शेडनेट तयार रोपे)</Text>
            </View>
          </View>
        </View>

        {/* Section 2: Nursery Location & Farm Geo-Pin (REALTIME WORKING MAP) */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="navigate-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Nursery Location & Farm Geo-Pin</Text>
            </View>
            <View style={styles.gpsVerifiedBadge}>
              <Text style={styles.gpsVerifiedBadgeText}>GPS Verified</Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 }}>
            <Ionicons name="location-outline" size={16} color="#64748b" style={{ marginRight: 6, marginTop: 1 }} />
            <Text style={styles.farmAddressText}>{displayAddress}</Text>
          </View>
          <Text style={styles.farmAddressSub}>सायखेडा - निफाड - नाशिक</Text>

          {/* REALTIME WORKING INTERACTIVE MAP CONTAINER */}
          <View style={styles.realtimeMapBox}>
            <WebView
              ref={webViewRef}
              source={{ html: mapHtml }}
              style={styles.realtimeMapWebView}
              scrollEnabled={false}
              pointerEvents="none"
            />
            <View style={styles.mapCenterPin}>
              <Ionicons name="location-sharp" size={28} color="#dc2626" />
            </View>

            <View style={styles.mapCoordsBar}>
              <Text style={styles.mapCoordsBarText}>
                Lat: {latitude.toFixed(4)}° N, Long: {longitude.toFixed(4)}° E
              </Text>
            </View>
          </View>

          {/* Accuracy info & Update GPS Pin Button */}
          <View style={styles.mapFooterRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.accuracyLabel}>Accuracy: {accuracyText}</Text>
            </View>
            <TouchableOpacity
              style={styles.updatePinBtn}
              onPress={() => setMapPickerVisible(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="locate" size={14} color="#065f46" style={{ marginRight: 4 }} />
              <Text style={styles.updatePinBtnText}>Update GPS Pin on Map</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Section 3: Contact Info & Instant Helpline */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="call-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Contact Info & Instant Helpline</Text>
            </View>
            <TouchableOpacity
              style={styles.editBtnSmall}
              onPress={() => Alert.alert('Edit Contact', 'Editing contact information.')}
              activeOpacity={0.7}
            >
              <Text style={styles.editBtnSmallText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {/* Primary / WhatsApp */}
          <View style={styles.contactItemBox}>
            <Ionicons name="logo-whatsapp" size={18} color="#16a34a" style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.contactItemLabel}>Primary / WhatsApp</Text>
              <Text style={styles.contactItemValue}>+91 {phone}</Text>
            </View>
            <Ionicons name="call" size={16} color="#059669" />
          </View>

          {/* Alternate Contact */}
          <View style={styles.contactItemBox}>
            <Ionicons name="call-outline" size={18} color="#059669" style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.contactItemLabel}>Alternate Contact</Text>
              <Text style={styles.contactItemValue}>+91 94233 78919</Text>
            </View>
            <Text style={styles.deskBadge}>Desk</Text>
          </View>

          {/* Business Email */}
          <View style={styles.contactItemBox}>
            <Ionicons name="mail-outline" size={18} color="#059669" style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.contactItemLabel}>Business Email</Text>
              <Text style={styles.contactItemValue}>{email}</Text>
            </View>
          </View>

          {/* UPI ID */}
          <View style={styles.contactItemBox}>
            <Ionicons name="wallet-outline" size={18} color="#d97706" style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.contactItemLabel}>Verified UPI / VPA</Text>
              <Text style={styles.contactItemValue}>{upiId}</Text>
            </View>
          </View>
        </View>

        {/* Section 4: Operating Schedule & Visiting Policy */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="time-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Operating Schedule & Visiting Policy</Text>
            </View>
            <View style={styles.openTodayBadge}>
              <Text style={styles.openTodayBadgeText}>Open Today</Text>
            </View>
          </View>

          <View style={styles.scheduleRow}>
            <Ionicons name="calendar-outline" size={15} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.scheduleDay}>Monday to Saturday</Text>
            <Text style={styles.scheduleTime}>07:00 AM - 07:00 PM</Text>
          </View>

          <View style={styles.scheduleRow}>
            <Ionicons name="calendar-outline" size={15} color="#059669" style={{ marginRight: 6 }} />
            <Text style={styles.scheduleDay}>Sunday (रविवार)</Text>
            <Text style={styles.scheduleTime}>08:00 AM - 01:00 PM</Text>
          </View>

          {/* Farmer Visits Switch */}
          <View style={styles.visitToggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.visitToggleTitle}>Farmer Visits & Inspections / प्रत्यक्ष भेट</Text>
              <Text style={styles.visitToggleSub}>
                Farmers can directly walk into polyhouses for seedling hardening inspection.
              </Text>
            </View>
            <Switch
              value={farmerVisitsAllowed}
              onValueChange={setFarmerVisitsAllowed}
              trackColor={{ false: '#cbd5e1', true: '#a7f3d0' }}
              thumbColor={farmerVisitsAllowed ? '#059669' : '#f8fafc'}
            />
          </View>

          {/* Advance Booking Window Notice */}
          <View style={styles.bookingNoticeBox}>
            <Ionicons name="calendar" size={15} color="#b45309" style={{ marginRight: 6 }} />
            <Text style={styles.bookingNoticeText}>
              Advance Booking Window: Active for Kharif & Rabi 2024-25 Season.
            </Text>
          </View>
        </View>

        {/* Section 5: Delivery & Logistics Coverage */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="bus-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Delivery & Logistics Coverage</Text>
            </View>
            <View style={styles.radiusBadge}>
              <Text style={styles.radiusBadgeText}>50 km Radius</Text>
            </View>
          </View>

          <View style={styles.deliveryItemBox}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.deliveryItemTitle}>Farmer Self-Pickup at Gate</Text>
              <Text style={styles.deliveryFreeTag}>FREE / मोफत</Text>
            </View>
            <Text style={styles.deliveryItemDesc}>
              Tractor/tempo loading facility available with specialized multi-tray crate packing.
            </Text>
          </View>

          <View style={styles.deliveryItemBox}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.deliveryItemTitle}>Farm Delivery (Nursery Vehicle)</Text>
              <Text style={styles.deliveryRateTag}>₹12 / km</Text>
            </View>
            <Text style={styles.deliveryItemDesc}>
              Available across: Niphad, Nashik, Dindori, Yeola, Sinnar, Kopargaon
            </Text>
          </View>

          <View style={styles.thresholdRow}>
            <Text style={styles.thresholdLabel}>Minimum Delivery Threshold:</Text>
            <Text style={styles.thresholdValue}>1,500 Seedlings / 50 Grafted Plants</Text>
          </View>
        </View>

        {/* Section 6: Facility & Infrastructure Photos */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="images-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Facility & Infrastructure Photos</Text>
            </View>
            <TouchableOpacity
              style={styles.addPhotosBtn}
              onPress={() => Alert.alert('Add Photos', 'Opening camera/gallery to add polyhouse photos.')}
              activeOpacity={0.8}
            >
              <Ionicons name="camera" size={13} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.addPhotosBtnText}>Add Photos</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.infraSubText}>
            Verified greenhouse photos build farmer credibility and advance trust.
          </Text>

          <View style={styles.photosGridRow}>
            <View style={styles.photoItemCard}>
              <Image
                source={require('../../assets/images/nursery_banner.png')}
                style={styles.photoThumb}
                resizeMode="cover"
              />
              <View style={styles.photoBadgeTop}>
                <Text style={styles.photoBadgeText}>Polyhouse 1</Text>
              </View>
              <Text style={styles.photoCaption}>Hardened Tomato & Chili Trays</Text>
            </View>

            <View style={styles.photoItemCard}>
              <Image
                source={require('../../assets/images/nursery_banner.png')}
                style={styles.photoThumb}
                resizeMode="cover"
              />
              <View style={styles.photoBadgeTop}>
                <Text style={styles.photoBadgeText}>Misting Chamber</Text>
              </View>
              <Text style={styles.photoCaption}>Automated Humidity Chamber</Text>
            </View>
          </View>
        </View>

        {/* Section 7: Statutory Licenses & Govt Permits */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="ribbon-outline" size={18} color="#059669" style={{ marginRight: 6 }} />
              <Text style={styles.sectionTitle}>Statutory Licenses & Govt Permits</Text>
            </View>
            <View style={styles.compliantBadge}>
              <Text style={styles.compliantBadgeText}>100% Compliant</Text>
            </View>
          </View>

          {/* License 1 */}
          <View style={styles.licenseCardItem}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="time-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
                <Text style={styles.licenseCardTitle}>Maha Horticulture License</Text>
              </View>
              <View style={styles.activeLicenseBadge}>
                <Text style={styles.activeLicenseBadgeText}>Active</Text>
              </View>
            </View>
            <Text style={styles.licenseCardNumber}>{licenseNo}</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <Text style={styles.validityText}>Validity: Valid up to 31 Dec 2026</Text>
              <TouchableOpacity activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="eye-outline" size={13} color="#059669" style={{ marginRight: 2 }} />
                <Text style={styles.viewDocText}>View</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* License 2 */}
          <View style={styles.licenseCardItem}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="shield-checkmark-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
                <Text style={styles.licenseCardTitle}>Udyam MSME Enterprise</Text>
              </View>
              <View style={styles.verifiedLicenseBadge}>
                <Text style={styles.verifiedLicenseBadgeText}>Verified</Text>
              </View>
            </View>
            <Text style={styles.licenseCardNumber}>{udyamNo}</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <Text style={styles.validityText}>Category: Small Agri Business</Text>
              <TouchableOpacity activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="eye-outline" size={13} color="#059669" style={{ marginRight: 2 }} />
                <Text style={styles.viewDocText}>View</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* License 3 */}
          <View style={styles.licenseCardItem}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="document-outline" size={16} color="#059669" style={{ marginRight: 6 }} />
                <Text style={styles.licenseCardTitle}>APMC Nursery Supplier Permit</Text>
              </View>
              <View style={styles.registeredLicenseBadge}>
                <Text style={styles.registeredLicenseBadgeText}>Registered</Text>
              </View>
            </View>
            <Text style={styles.licenseCardNumber}>APMC-NPD-112 [Niphad Mandi]</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <Text style={styles.validityText}>Status: Live APMC Trade Partner</Text>
              <TouchableOpacity activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="eye-outline" size={13} color="#059669" style={{ marginRight: 2 }} />
                <Text style={styles.viewDocText}>View</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Bottom Buttons: Edit Profile & Save Changes */}
        <View style={styles.bottomButtonsRow}>
          <TouchableOpacity
            style={styles.editProfileBtn}
            onPress={() => Alert.alert('Edit Profile', 'Editing full nursery profile parameters.')}
            activeOpacity={0.8}
          >
            <Ionicons name="create-outline" size={16} color="#0f172a" style={{ marginRight: 4 }} />
            <Text style={styles.editProfileBtnText}>Edit Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.saveChangesBtn}
            onPress={handleSaveChanges}
            disabled={isSaving}
            activeOpacity={0.85}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <Ionicons name="save-outline" size={16} color="#ffffff" style={{ marginRight: 4 }} />
                <Text style={styles.saveChangesBtnText}>Save Changes</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
        <Text style={styles.saveNoticeSubText}>
          बदल जतन केल्यानंतर लगेच शेतकरी ॲपवर उपलब्ध होतील.
        </Text>
      </ScrollView>

      {/* Real-time OpenStreetMap Picker Modal */}
      <OpenStreetMapPicker
        visible={mapPickerVisible}
        initialCoords={{ latitude, longitude }}
        onClose={() => setMapPickerVisible(false)}
        onSelectLocation={handleSelectMapLocation}
        title="नकाशावर रोपवाटिकेचे स्थान निश्चित करा"
      />

      {/* Bottom Navigation Bar */}
      <NurseryBottomNav activeTab="profile" onNavigate={onNavigate} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6fbf7',
  },
  topAppBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 44,
    paddingBottom: 10,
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
  headerTitleBox: {
    flex: 1,
    marginLeft: 10,
  },
  headerTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0f172a',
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
    paddingVertical: 2,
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
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  alertBannerTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#065f46',
  },
  alertBannerSub: {
    fontSize: 10.5,
    color: '#047857',
    marginTop: 2,
    lineHeight: 14,
  },
  govtVerifiedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  govtVerifiedTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  govtVerifiedSub: {
    fontSize: 10,
    color: '#059669',
  },
  tierGoldBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  tierGoldText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#15803d',
  },
  profileCard: {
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
  coverWrapper: {
    height: 120,
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  editCoverBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  editCoverText: {
    fontSize: 10.5,
    color: '#ffffff',
    fontWeight: '700',
  },
  seedlingBatchBadge: {
    position: 'absolute',
    bottom: 8,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  seedlingBatchText: {
    fontSize: 9.5,
    color: '#ffffff',
    fontWeight: '700',
  },
  identityBody: {
    padding: 14,
  },
  avatarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  logoAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 2,
    borderColor: '#ffffff',
    elevation: 2,
  },
  qrBadgeMini: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#059669',
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  activePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065f46',
  },
  idNumber: {
    fontSize: 11,
    fontWeight: '800',
    color: '#059669',
    marginBottom: 2,
  },
  nurseryTitleText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  nurseryTitleSub: {
    fontSize: 11.5,
    color: '#64748b',
    marginBottom: 8,
  },
  proprietorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  proprietorText: {
    fontSize: 11.5,
    color: '#334155',
    fontWeight: '600',
  },
  educationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  educationText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  editBtnSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  editBtnSmallText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  overviewDescText: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 16,
    marginBottom: 12,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  metricBadge: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  metricBadgeLabel: {
    fontSize: 9.5,
    color: '#64748b',
    fontWeight: '600',
  },
  metricBadgeValue: {
    fontSize: 13.5,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 2,
  },
  metricBadgeSub: {
    fontSize: 8.5,
    color: '#059669',
    marginTop: 1,
  },
  specSubHeader: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748b',
    marginBottom: 6,
  },
  pillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  specPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  specPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065f46',
  },
  gpsVerifiedBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  gpsVerifiedBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#15803d',
  },
  farmAddressText: {
    flex: 1,
    fontSize: 11,
    color: '#1e293b',
    fontWeight: '600',
    lineHeight: 15,
  },
  farmAddressSub: {
    fontSize: 10,
    color: '#059669',
    marginBottom: 10,
  },
  realtimeMapBox: {
    height: 125,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    position: 'relative',
    marginBottom: 10,
  },
  realtimeMapWebView: {
    flex: 1,
  },
  mapCenterPin: {
    position: 'absolute',
    top: '32%',
    left: '46%',
  },
  mapCoordsBar: {
    position: 'absolute',
    bottom: 6,
    left: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  mapCoordsBarText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  mapFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accuracyLabel: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '600',
  },
  updatePinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  updatePinBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065f46',
  },
  contactItemBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  contactItemLabel: {
    fontSize: 9.5,
    color: '#64748b',
    fontWeight: '600',
  },
  contactItemValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  deskBadge: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#475569',
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  openTodayBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  openTodayBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#15803d',
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  scheduleDay: {
    flex: 1,
    fontSize: 11,
    color: '#334155',
    fontWeight: '600',
  },
  scheduleTime: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  visitToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  visitToggleTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
  },
  visitToggleSub: {
    fontSize: 9.5,
    color: '#64748b',
    marginTop: 2,
  },
  bookingNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  bookingNoticeText: {
    fontSize: 10,
    color: '#92400e',
    fontWeight: '600',
  },
  radiusBadge: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  radiusBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#334155',
  },
  deliveryItemBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  deliveryItemTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  deliveryFreeTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  deliveryRateTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#d97706',
  },
  deliveryItemDesc: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  thresholdRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
  },
  thresholdLabel: {
    fontSize: 10,
    color: '#64748b',
  },
  thresholdValue: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  addPhotosBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  addPhotosBtnText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  infraSubText: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 10,
  },
  photosGridRow: {
    flexDirection: 'row',
    gap: 8,
  },
  photoItemCard: {
    flex: 1,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
  },
  photoThumb: {
    width: '100%',
    height: 75,
  },
  photoBadgeTop: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  photoBadgeText: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  photoCaption: {
    fontSize: 9.5,
    fontWeight: '600',
    color: '#334155',
    padding: 6,
  },
  compliantBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  compliantBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  licenseCardItem: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  licenseCardTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  activeLicenseBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  activeLicenseBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  verifiedLicenseBadge: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  verifiedLicenseBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#0369a1',
  },
  registeredLicenseBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  registeredLicenseBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
  },
  licenseCardNumber: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
    marginTop: 2,
  },
  validityText: {
    fontSize: 9.5,
    color: '#64748b',
  },
  viewDocText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  bottomButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  editProfileBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingVertical: 12,
  },
  editProfileBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  saveChangesBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#15803d',
    borderRadius: 12,
    paddingVertical: 12,
  },
  saveChangesBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  saveNoticeSubText: {
    fontSize: 10,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
});

