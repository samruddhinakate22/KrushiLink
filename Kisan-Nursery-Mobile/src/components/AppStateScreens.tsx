import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const LoadingStateView: React.FC<{ message?: string }> = ({
  message = 'Fetching realtime agricultural database...',
}) => (
  <View style={styles.centerContainer}>
    <View style={styles.loadingCircle}>
      <ActivityIndicator size="large" color="#107c41" />
    </View>
    <Text style={styles.loadingTitle}>Syncing Kisan Nursery DB</Text>
    <Text style={styles.loadingMessage}>{message}</Text>
  </View>
);

export const EmptyStateView: React.FC<{
  title: string;
  message: string;
  actionText?: string;
  onAction?: () => void;
  iconName?: any;
}> = ({
  title,
  message,
  actionText,
  onAction,
  iconName = 'file-tray-outline',
}) => (
  <View style={styles.centerContainer}>
    <View style={styles.emptyIconCircle}>
      <Ionicons name={iconName} size={48} color="#94a3b8" />
    </View>
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptyMessage}>{message}</Text>
    {actionText && onAction && (
      <TouchableOpacity style={styles.actionBtn} onPress={onAction} activeOpacity={0.85}>
        <Ionicons name="sparkles" size={16} color="#ffffff" />
        <Text style={styles.actionBtnText}>{actionText}</Text>
      </TouchableOpacity>
    )}
  </View>
);

export const ErrorStateView: React.FC<{
  title?: string;
  message: string;
  onRetry?: () => void;
}> = ({
  title = 'Something Went Wrong',
  message,
  onRetry,
}) => (
  <View style={styles.centerContainer}>
    <View style={styles.errorIconCircle}>
      <Ionicons name="alert-circle-outline" size={48} color="#dc2626" />
    </View>
    <Text style={styles.errorTitle}>{title}</Text>
    <Text style={styles.errorMessage}>{message}</Text>
    {onRetry && (
      <TouchableOpacity style={styles.retryBtn} onPress={onRetry} activeOpacity={0.85}>
        <Ionicons name="refresh" size={16} color="#ffffff" />
        <Text style={styles.retryBtnText}>Retry Realtime Connection</Text>
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f8fafc',
  },
  loadingCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#ecfdf5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#a7f3d0',
    marginBottom: 16,
  },
  loadingTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#064e3b',
  },
  loadingMessage: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 260,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1e293b',
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
    maxWidth: 300,
    lineHeight: 18,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#107c41',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  errorIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fef2f2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#991b1b',
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 13,
    color: '#7f1d1d',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
    maxWidth: 300,
    lineHeight: 18,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dc2626',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
  },
  retryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
});
