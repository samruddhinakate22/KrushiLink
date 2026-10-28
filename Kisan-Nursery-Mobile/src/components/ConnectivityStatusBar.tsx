import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiService, ConnectionInfo } from '@/services/apiService';
import { getCandidateApiUrls, ACTIVE_MACHINE_LAN_IP } from '@/config/api';

export const ConnectivityStatusBar: React.FC = () => {
  const [connInfo, setConnInfo] = useState<ConnectionInfo>(apiService.getConnectionInfo());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [candidatesStatus, setCandidatesStatus] = useState<Array<{ url: string; ok: boolean; latencyMs: number }>>([]);
  const [customUrl, setCustomUrl] = useState('');
  const [switching, setSwitching] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = apiService.subscribeConnection((info) => {
      setConnInfo(info);
    });
    return unsubscribe;
  }, []);

  const handleRunDiagnostics = async () => {
    setIsDiagnosing(true);
    setStatusMessage(null);
    try {
      const results = await apiService.diagnoseAllCandidates();
      setCandidatesStatus(results);
    } catch {
      setStatusMessage('Diagnostics run encountered an issue.');
    } finally {
      setIsDiagnosing(false);
    }
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
    setCustomUrl(connInfo.activeHost);
    handleRunDiagnostics();
  };

  const handleSwitchToUrl = async (targetUrl: string) => {
    setSwitching(true);
    setStatusMessage(`Verifying connection to ${targetUrl}...`);
    try {
      const success = await apiService.switchHost(targetUrl);
      if (success) {
        setStatusMessage(`✓ Successfully connected to ${targetUrl}`);
        handleRunDiagnostics();
      } else {
        setStatusMessage(`✕ Could not connect to ${targetUrl}. Is the backend running?`);
      }
    } catch {
      setStatusMessage(`✕ Connection error for ${targetUrl}`);
    } finally {
      setSwitching(false);
    }
  };

  const handleClearCacheAndSync = async () => {
    apiService.invalidateCache();
    setStatusMessage('✓ Network cache cleared. Re-syncing queries...');
    await apiService.autoDiscoverWorkingHost(true);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const isConnected = connInfo.status === 'connected';
  const isConnecting = connInfo.status === 'connecting';

  return (
    <>
      {/* Top Floating Connectivity Badge */}
      <View style={styles.badgeContainer} pointerEvents="box-none">
        <TouchableOpacity
          style={[
            styles.badge,
            isConnected ? styles.badgeConnected : isConnecting ? styles.badgeConnecting : styles.badgeOffline,
          ]}
          onPress={handleOpenModal}
          activeOpacity={0.85}
        >
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: isConnected ? '#10b981' : isConnecting ? '#f59e0b' : '#ef4444',
              },
            ]}
          />
          <Ionicons
            name={isConnected ? 'server-outline' : isConnecting ? 'sync-outline' : 'cloud-offline-outline'}
            size={13}
            color={isConnected ? '#065f46' : isConnecting ? '#92400e' : '#991b1b'}
            style={{ marginRight: 4 }}
          />
          <Text
            style={[
              styles.badgeText,
              { color: isConnected ? '#065f46' : isConnecting ? '#92400e' : '#991b1b' },
            ]}
            numberOfLines={1}
          >
            {isConnected
              ? `Live (${connInfo.latencyMs >= 0 ? `${connInfo.latencyMs}ms` : 'Connected'})`
              : isConnecting
              ? 'Connecting Server...'
              : 'Offline (Tap)'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Connectivity & Diagnostic Modal */}
      <Modal visible={isModalOpen} transparent animationType="slide" onRequestClose={() => setIsModalOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.headerTitleRow}>
                <View style={[styles.headerIconBox, { backgroundColor: isConnected ? '#d1fae5' : '#fee2e2' }]}>
                  <Ionicons
                    name="pulse-outline"
                    size={20}
                    color={isConnected ? '#059669' : '#dc2626'}
                  />
                </View>
                <View>
                  <Text style={styles.modalTitle}>KrushiLink Connectivity</Text>
                  <Text style={styles.modalSubTitle}>Frontend ↔ Backend Pipeline</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setIsModalOpen(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Active Connection Summary Card */}
              <View style={styles.statusCard}>
                <View style={styles.statusCardRow}>
                  <Text style={styles.cardLabel}>Active Backend Node</Text>
                  <View style={[styles.pillBadge, { backgroundColor: isConnected ? '#ecfdf5' : '#fef2f2' }]}>
                    <Text style={[styles.pillText, { color: isConnected ? '#059669' : '#dc2626' }]}>
                      {connInfo.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={styles.activeHostText} selectable>
                  {connInfo.activeHost}
                </Text>
                <View style={styles.statusCardFooter}>
                  <Text style={styles.footerInfoText}>
                    Ping Latency: <Text style={{ fontWeight: '700' }}>{connInfo.latencyMs >= 0 ? `${connInfo.latencyMs} ms` : 'N/A'}</Text>
                  </Text>
                  <Text style={styles.footerInfoText}>
                    LAN IP: <Text style={{ fontWeight: '700' }}>{ACTIVE_MACHINE_LAN_IP}</Text>
                  </Text>
                </View>
              </View>

              {statusMessage && (
                <View style={styles.messageBox}>
                  <Text style={styles.messageText}>{statusMessage}</Text>
                </View>
              )}

              {/* Candidate Nodes Diagnostic Section */}
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Detected Backend Candidates</Text>
                <TouchableOpacity
                  onPress={handleRunDiagnostics}
                  disabled={isDiagnosing}
                  style={styles.refreshMiniBtn}
                >
                  {isDiagnosing ? (
                    <ActivityIndicator size="small" color="#16a34a" />
                  ) : (
                    <>
                      <Ionicons name="refresh" size={14} color="#16a34a" />
                      <Text style={styles.refreshMiniText}>Scan</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>

              <View style={styles.candidateList}>
                {(candidatesStatus.length > 0
                  ? candidatesStatus
                  : getCandidateApiUrls().map((url) => ({
                      url,
                      ok: url === connInfo.activeHost && isConnected,
                      latencyMs: url === connInfo.activeHost ? connInfo.latencyMs : -1,
                    }))
                ).map((c, idx) => {
                  const isActive = c.url === connInfo.activeHost;
                  return (
                    <View
                      key={`${c.url}-${idx}`}
                      style={[styles.candidateItem, isActive && styles.candidateItemActive]}
                    >
                      <View style={{ flex: 1, marginRight: 8 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <View
                            style={[
                              styles.smallDot,
                              { backgroundColor: c.ok ? '#10b981' : '#ef4444' },
                            ]}
                          />
                          <Text
                            style={[
                              styles.candidateUrlText,
                              isActive && { fontWeight: '700', color: '#047857' },
                            ]}
                            numberOfLines={1}
                          >
                            {c.url}
                          </Text>
                        </View>
                        <Text style={styles.candidateLatencyText}>
                          {c.ok ? `Responsive (${c.latencyMs} ms)` : 'Unreachable / Port Closed'}
                          {isActive ? ' • CURRENT ACTIVE' : ''}
                        </Text>
                      </View>
                      {!isActive && c.ok && (
                        <TouchableOpacity
                          style={styles.connectCandidateBtn}
                          onPress={() => handleSwitchToUrl(c.url)}
                          disabled={switching}
                        >
                          <Text style={styles.connectCandidateText}>Connect</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  );
                })}
              </View>

              {/* Custom Host Override Form */}
              <View style={styles.customSection}>
                <Text style={styles.sectionTitle}>Custom Server URL</Text>
                <Text style={styles.customDesc}>
                  Connect to a specific Wi-Fi IP, tunneling host, or cloud server.
                </Text>
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.input}
                    value={customUrl}
                    onChangeText={setCustomUrl}
                    placeholder="http://10.10.117.189:8000"
                    placeholderTextColor="#9ca3af"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity
                    style={[styles.applyBtn, (!customUrl || switching) && styles.applyBtnDisabled]}
                    onPress={() => handleSwitchToUrl(customUrl)}
                    disabled={!customUrl || switching}
                  >
                    {switching ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Text style={styles.applyBtnText}>Apply</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Cache Management Action */}
              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.secondaryActionBtn} onPress={handleClearCacheAndSync}>
                  <Ionicons name="trash-outline" size={16} color="#4b5563" />
                  <Text style={styles.secondaryActionText}>Clear Offline Cache & Resync</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  badgeContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 44 : 6,
    right: 12,
    zIndex: 9999,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 3,
  },
  badgeConnected: {
    backgroundColor: '#ecfdf5',
    borderColor: '#a7f3d0',
  },
  badgeConnecting: {
    backgroundColor: '#fffbeb',
    borderColor: '#fde68a',
  },
  badgeOffline: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  modalSubTitle: {
    fontSize: 12,
    color: '#6b7280',
  },
  closeBtn: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
  },
  modalBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  statusCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 14,
    marginBottom: 16,
  },
  statusCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  pillBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  pillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  activeHostText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 10,
  },
  statusCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 8,
  },
  footerInfoText: {
    fontSize: 11,
    color: '#4b5563',
  },
  messageBox: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
  },
  messageText: {
    fontSize: 12,
    color: '#1d4ed8',
    fontWeight: '500',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
  },
  refreshMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: '#f0fdf4',
  },
  refreshMiniText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16a34a',
  },
  candidateList: {
    gap: 8,
    marginBottom: 18,
  },
  candidateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 10,
  },
  candidateItemActive: {
    borderColor: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  smallDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  candidateUrlText: {
    fontSize: 13,
    color: '#374151',
  },
  candidateLatencyText: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 2,
    marginLeft: 12,
  },
  connectCandidateBtn: {
    backgroundColor: '#15803d',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  connectCandidateText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600',
  },
  customSection: {
    marginBottom: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  customDesc: {
    fontSize: 11,
    color: '#6b7280',
    marginBottom: 8,
    marginTop: 2,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#111827',
  },
  applyBtn: {
    backgroundColor: '#15803d',
    paddingHorizontal: 14,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtnDisabled: {
    backgroundColor: '#9ca3af',
  },
  applyBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  actionRow: {
    marginBottom: 10,
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
  },
  secondaryActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4b5563',
  },
});
