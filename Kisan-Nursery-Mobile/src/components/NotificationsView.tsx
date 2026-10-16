import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HeaderBrand } from '@/components/HeaderBrand';
import { apiService, NotificationItem } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';
import { LoadingStateView, EmptyStateView } from '@/components/AppStateScreens';

interface NotificationsViewProps {
  onBack: () => void;
  onNavigateHome: () => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  onBack,
  onNavigateHome,
}) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const fetchNotifs = async () => {
    try {
      const list = await apiService.getNotifications(user?.id || 1);
      setNotifications(list);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchNotifs();
  };

  const handleMarkRead = async (id: number) => {
    try {
      await apiService.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (e) {
      console.error(e);
    }
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'ORDER':
        return { icon: 'cube', color: '#107c41', bg: '#ecfdf5' };
      case 'WEATHER':
        return { icon: 'partly-sunny', color: '#0284c7', bg: '#e0f2fe' };
      case 'AGRONOMY':
        return { icon: 'leaf', color: '#059669', bg: '#d1fae5' };
      default:
        return { icon: 'notifications', color: '#c25e00', bg: '#fef3e2' };
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBrand onBack={onBack} title="Agronomic Alerts" subtitle="Real-time Nursery & Weather Sync" />

      {isLoading ? (
        <LoadingStateView message="Fetching real-time notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyStateView
          title="No Notifications"
          message="You're all caught up! Booking updates, transit sensor telemetry, and ISRO weather advisories will appear here."
          actionText="Back to Dashboard"
          onAction={onNavigateHome}
          iconName="notifications-off-outline"
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#107c41']} />}
        >
          {notifications.map((item) => {
            const styleInfo = getNotifIcon(item.type);
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.notifCard, !item.is_read && styles.notifCardUnread]}
                onPress={() => handleMarkRead(item.id)}
                activeOpacity={0.85}
              >
                <View style={[styles.iconWrap, { backgroundColor: styleInfo.bg }]}>
                  <Ionicons name={styleInfo.icon as any} size={20} color={styleInfo.color} />
                </View>

                <View style={styles.contentWrap}>
                  <View style={styles.headerRow}>
                    <Text style={styles.notifTitle}>{item.title}</Text>
                    {!item.is_read && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.notifMessage}>{item.message}</Text>
                  <Text style={styles.timeText}>{item.created_at || 'Just now'}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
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
    gap: 10,
  },
  notifCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 12,
    alignItems: 'flex-start',
  },
  notifCardUnread: {
    borderColor: '#bbf7d0',
    backgroundColor: '#f0fdf4',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentWrap: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#107c41',
  },
  notifMessage: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 17,
  },
  timeText: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 6,
    fontWeight: '600',
  },
});
