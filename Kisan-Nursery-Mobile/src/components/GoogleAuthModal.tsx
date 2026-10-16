import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';

interface GoogleAuthModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (role?: string) => void;
  onRequiresOtp?: (email: string, role?: string, user?: any) => void;
}

const AVAILABLE_GOOGLE_ACCOUNTS = [
  {
    name: 'Om Salokhe',
    email: 'omsalokhe2004@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
  },
  {
    name: 'Ramesh Patil (Farmer)',
    email: 'ramesh.patil.farmer@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80',
  },
  {
    name: 'Sahyadri Agro Member',
    email: 'grower.sahyadri@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
  },
];

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({
  visible,
  onClose,
  onSuccess,
  onRequiresOtp,
}) => {
  const { googleLogin } = useAuth();

  const handleSelectAccount = async (account: typeof AVAILABLE_GOOGLE_ACCOUNTS[0]) => {
    try {
      const res = await googleLogin(account.email, account.name, account.avatar);
      onClose();
      if (res.requires_otp && onRequiresOtp) {
        onRequiresOtp(account.email, res.role, res.user);
      } else {
        onSuccess(res.role);
      }
    } catch (err: any) {
      console.error('Google login error:', err);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Google Header */}
          <View style={styles.header}>
            <View style={styles.googleBrandRow}>
              <Ionicons name="logo-google" size={24} color="#ea4335" style={{ marginRight: 10 }} />
              <Text style={styles.headerTitle}>Choose an account</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtext}>
            to continue to <Text style={{ fontWeight: '700', color: '#064e3b' }}>Kisan Nursery Connect</Text>
          </Text>

          <ScrollView style={styles.accountList} showsVerticalScrollIndicator={false}>
            {AVAILABLE_GOOGLE_ACCOUNTS.map((acc, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.accountItem}
                onPress={() => handleSelectAccount(acc)}
                activeOpacity={0.7}
              >
                <Image source={{ uri: acc.avatar }} style={styles.avatar} />
                <View style={styles.accountInfo}>
                  <Text style={styles.accountName}>{acc.name}</Text>
                  <Text style={styles.accountEmail}>{acc.email}</Text>
                </View>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.addAccountItem}
              onPress={() => handleSelectAccount(AVAILABLE_GOOGLE_ACCOUNTS[0])}
            >
              <View style={styles.addIconCircle}>
                <Ionicons name="person-add-outline" size={18} color="#107c41" />
              </View>
              <Text style={styles.addAccountText}>Use another account</Text>
            </TouchableOpacity>
          </ScrollView>

          <View style={styles.footerNote}>
            <Ionicons name="shield-checkmark-outline" size={14} color="#107c41" />
            <Text style={styles.footerNoteText}>
              Fast, secure Google Sign In synced in realtime with database.
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  googleBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  closeBtn: {
    padding: 4,
  },
  subtext: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 20,
  },
  accountList: {
    maxHeight: 260,
  },
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    borderRadius: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginRight: 14,
    backgroundColor: '#e5e7eb',
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  accountEmail: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  addAccountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  addIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#e6f7ec',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  addAccountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#107c41',
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  footerNoteText: {
    fontSize: 11,
    color: '#4b5563',
    flex: 1,
  },
});
