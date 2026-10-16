import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { useAuth } from '@/context/AuthContext';
import { LanguageKey } from '@/constants/translations';

interface ProfileViewProps {
  onBack: () => void;
  onGoToSavedLocations: () => void;
  onGoToMyOrders: () => void;
  onLogout: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  onBack,
  onGoToSavedLocations,
  onGoToMyOrders,
  onLogout,
}) => {
  const { user, updateProfile, language, setLanguage, logout } = useAuth();
  const [name, setName] = useState<string>(user?.name || '');
  const [district, setDistrict] = useState<string>(user?.district || 'Nashik');
  const [farmSize, setFarmSize] = useState<string>(user?.farm_size_acres ? String(user.farm_size_acres) : '');
  const [primaryCrops, setPrimaryCrops] = useState<string>(user?.primary_crops || '');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');

  const handleSave = async () => {
    setMessage('');
    if (!name.trim()) {
      setMessage('Name cannot be empty.');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        district: district.trim(),
        farm_size_acres: farmSize ? parseFloat(farmSize) : 0,
        primary_crops: primaryCrops.trim(),
      });
      Alert.alert('Profile Updated', 'Your farm profile information has been saved in realtime.');
    } catch (e: any) {
      setMessage(e.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of Kisan Nursery?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => {
          logout();
          onLogout();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title="Farmer Profile" subtitle="Account & Land Agronomic Record" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Avatar Profile Card */}
        <View style={styles.avatarCard}>
          <View style={styles.avatarCircle}>
            <Ionicons name="person" size={36} color="#107c41" />
          </View>
          <Text style={styles.userName}>{user?.name || 'Farmer Member'}</Text>
          <Text style={styles.userRole}>🌱 ICAR Verified Agrarian Member</Text>
          <Text style={styles.userPhone}>
            {user?.phone ? `+91 ${user.phone}` : ''} {user?.email ? `• ${user.email}` : ''}
          </Text>
        </View>

        {/* Quick Nav Actions */}
        <View style={styles.navRow}>
          <TouchableOpacity style={styles.navCard} onPress={onGoToMyOrders} activeOpacity={0.8}>
            <Ionicons name="cube-outline" size={22} color="#0284c7" />
            <Text style={styles.navCardTitle}>My Orders</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navCard} onPress={onGoToSavedLocations} activeOpacity={0.8}>
            <Ionicons name="location-outline" size={22} color="#15803d" />
            <Text style={styles.navCardTitle}>Saved Farms</Text>
          </TouchableOpacity>
        </View>

        {/* Language Preference */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>App Language (भाषा)</Text>
          <View style={styles.langRow}>
            {[
              { key: 'mr', label: 'मराठी' },
              { key: 'hi', label: 'हिंदी' },
              { key: 'en', label: 'English' },
            ].map((item) => (
              <TouchableOpacity
                key={item.key}
                style={[styles.langChip, language === item.key && styles.langChipActive]}
                onPress={() => setLanguage(item.key as LanguageKey)}
              >
                <Text style={[styles.langChipText, language === item.key && styles.langChipTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Editable Farm Profile */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Farm & Contact Information</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor="#94a3b8"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Home / Farm District</Text>
            <TextInput
              style={styles.input}
              value={district}
              onChangeText={setDistrict}
              placeholder="e.g. Nashik, Solapur, Pune"
              placeholderTextColor="#94a3b8"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Total Farm Land Size (Acres)</Text>
            <TextInput
              style={styles.input}
              value={farmSize}
              onChangeText={setFarmSize}
              keyboardType="numeric"
              placeholder="e.g. 5.0"
              placeholderTextColor="#94a3b8"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Primary Cultivated Crops</Text>
            <TextInput
              style={styles.input}
              value={primaryCrops}
              onChangeText={setPrimaryCrops}
              placeholder="e.g. Pomegranate Bhagwa, Grapes, Sugarcane"
              placeholderTextColor="#94a3b8"
            />
          </View>

          {message ? <Text style={styles.errorText}>{message}</Text> : null}

          <TouchableOpacity
            style={[styles.saveBtn, isSaving && styles.btnDisabled]}
            onPress={handleSave}
            disabled={isSaving}
            activeOpacity={0.85}
          >
            {isSaving ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={18} color="#ffffff" />
                <Text style={styles.saveBtnText}>Save Profile Updates</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleConfirmLogout} activeOpacity={0.85}>
          <Ionicons name="log-out-outline" size={18} color="#dc2626" />
          <Text style={styles.logoutBtnText}>Log Out Account</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  avatarCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#ecfdf5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#a7f3d0',
    marginBottom: 10,
  },
  userName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  userRole: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803d',
    marginTop: 2,
  },
  userPhone: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 4,
  },
  navRow: {
    flexDirection: 'row',
    gap: 12,
  },
  navCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 6,
  },
  navCardTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f172a',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 12,
  },
  langRow: {
    flexDirection: 'row',
    gap: 8,
  },
  langChip: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  langChipActive: {
    backgroundColor: '#dcfce7',
    borderColor: '#107c41',
  },
  langChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  langChipTextActive: {
    color: '#15803d',
  },
  fieldGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0f172a',
    backgroundColor: '#ffffff',
  },
  errorText: {
    fontSize: 12,
    color: '#dc2626',
    fontWeight: '600',
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    marginTop: 6,
  },
  btnDisabled: {
    backgroundColor: '#94a3b8',
  },
  saveBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fef2f2',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#fecaca',
    gap: 8,
  },
  logoutBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#dc2626',
  },
});
