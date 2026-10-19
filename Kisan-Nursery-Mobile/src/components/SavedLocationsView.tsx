import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { apiService, SavedLocationItem } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';
import { LoadingStateView, EmptyStateView } from '@/components/AppStateScreens';
import { OpenStreetMapPicker, LocationCoordinates } from '@/components/OpenStreetMapPicker';

interface SavedLocationsViewProps {
  onBack: () => void;
}

export const SavedLocationsView: React.FC<SavedLocationsViewProps> = ({ onBack }) => {
  const { user } = useAuth();
  const [locations, setLocations] = useState<SavedLocationItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [showMapPicker, setShowMapPicker] = useState<boolean>(false);

  // New location form fields
  const [title, setTitle] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [taluka, setTaluka] = useState<string>('');
  const [district, setDistrict] = useState<string>(user?.district || 'Nashik');
  const [pincode, setPincode] = useState<string>('');
  const [isDefault, setIsDefault] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const fetchLocations = async () => {
    setIsLoading(true);
    try {
      const list = await apiService.getSavedLocations(user?.id || 1);
      setLocations(list);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const handleAddLocation = async () => {
    setErrorMessage('');
    if (!title.trim() || !address.trim()) {
      setErrorMessage('Please provide a Farm Label and Address.');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiService.addSavedLocation({
        user_id: user?.id || 1,
        title: title.trim(),
        address: address.trim(),
        taluka: taluka.trim(),
        district: district.trim(),
        pincode: pincode.trim(),
        is_default: isDefault,
      });
      setModalVisible(false);
      setTitle('');
      setAddress('');
      setTaluka('');
      setPincode('');
      fetchLocations();
    } catch (e: any) {
      setErrorMessage(e.message || 'Failed to save location.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    Alert.alert('Delete Location', 'Are you sure you want to remove this farm location?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiService.deleteSavedLocation(id);
            setLocations((prev) => prev.filter((l) => l.id !== id));
          } catch (e) {
            console.error(e);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title="Saved Farm Locations" subtitle="Quick Transit & Delivery Points" />

      {/* Add Location Header Button */}
      <View style={styles.topBar}>
        <Text style={styles.topCountText}>{locations.length} Saved Farm Locations</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)} activeOpacity={0.85}>
          <Ionicons name="add" size={16} color="#ffffff" />
          <Text style={styles.addBtnText}>Add Farm</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <LoadingStateView message="Loading your saved farm addresses..." />
      ) : locations.length === 0 ? (
        <EmptyStateView
          title="No Saved Locations"
          message="Add your orchard or farm addresses for 1-click seedling delivery calculation."
          actionText="+ Add Farm Address"
          onAction={() => setModalVisible(true)}
          iconName="location-outline"
        />
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {locations.map((item) => (
            <View key={item.id} style={styles.locationCard}>
              <View style={styles.cardHeader}>
                <View style={styles.titleRow}>
                  <Ionicons name="leaf" size={16} color="#107c41" />
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  {item.is_default && (
                    <View style={styles.defaultPill}>
                      <Text style={styles.defaultPillText}>Default</Text>
                    </View>
                  )}
                </View>

                <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
                  <Ionicons name="trash-outline" size={16} color="#dc2626" />
                </TouchableOpacity>
              </View>

              <Text style={styles.addressText}>{item.address}</Text>
              <Text style={styles.subAddressText}>
                {item.taluka ? `${item.taluka}, ` : ''}{item.district}, {item.state} {item.pincode ? `- ${item.pincode}` : ''}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Modal Add Farm */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Farm Location</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              <View>
                <Text style={styles.inputLabel}>Farm Label / Title *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Main Pomegranate Farm, Gut 42"
                  placeholderTextColor="#94a3b8"
                  value={title}
                  onChangeText={setTitle}
                />
              </View>

              <View>
                <Text style={styles.inputLabel}>Detailed Address / Landmark *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Near Canal Gate, Post Pimpalgaon"
                  placeholderTextColor="#94a3b8"
                  value={address}
                  onChangeText={setAddress}
                />
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Taluka</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Niphad"
                    placeholderTextColor="#94a3b8"
                    value={taluka}
                    onChangeText={setTaluka}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>District</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Nashik"
                    placeholderTextColor="#94a3b8"
                    value={district}
                    onChangeText={setDistrict}
                  />
                </View>
              </View>

              <View>
                <Text style={styles.inputLabel}>Pincode (Strictly 6 Digits)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 422209"
                  placeholderTextColor="#94a3b8"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={pincode}
                  onChangeText={(text) => setPincode(text.replace(/[^0-9]/g, '').slice(0, 6))}
                />
              </View>

              {/* OpenStreetMap Realtime Location Button */}
              <TouchableOpacity
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#ecfdf5',
                  paddingVertical: 10,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: '#a7f3d0',
                  marginTop: 6,
                }}
                onPress={() => setShowMapPicker(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="map" size={16} color="#059669" style={{ marginRight: 6 }} />
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#065f46' }}>
                  Pick on OpenStreetMap / नकाशावर स्थान निवडा
                </Text>
              </TouchableOpacity>

              {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

              <TouchableOpacity
                style={[styles.submitBtn, isSubmitting && styles.btnDisabled]}
                onPress={handleAddLocation}
                disabled={isSubmitting}
                activeOpacity={0.85}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text style={styles.submitBtnText}>Save Farm Location</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* OpenStreetMap Picker */}
      <OpenStreetMapPicker
        visible={showMapPicker}
        onClose={() => setShowMapPicker(false)}
        onSelectLocation={(loc: LocationCoordinates) => {
          if (loc.address) {
            setAddress(loc.address);
          }
        }}
        title="Pick Farm Location (OpenStreetMap)"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  topCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
  },
  addBtn: {
    backgroundColor: '#107c41',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 12,
  },
  locationCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  defaultPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  defaultPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15803d',
  },
  deleteBtn: {
    padding: 4,
  },
  addressText: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 17,
  },
  subAddressText: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0f172a',
  },
  errorText: {
    fontSize: 11,
    color: '#dc2626',
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: '#107c41',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 6,
  },
  btnDisabled: {
    backgroundColor: '#94a3b8',
  },
  submitBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
});
