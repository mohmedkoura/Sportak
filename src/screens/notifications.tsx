import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Bell, AlertCircle, CheckCircle, MessageCircle } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { ScreenHeader } from '../components/ScreenHeader';
import { notificationsRepo } from '../data/repository';
import { Notification } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

export const NotificationsScreen: React.FC<Props> = ({ navigation }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    let active = true;
    notificationsRepo.list().then((list) => {
      if (active) setNotifications(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const markAsRead = async (id: string) => {
    await notificationsRepo.markAsRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllAsRead = async () => {
    await notificationsRepo.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const iconBgStyle: Record<Notification['type'], object> = {
    info: styles.infoIcon,
    success: styles.successIcon,
    warning: styles.warningIcon,
    message: styles.messageIcon,
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="الإشعارات"
        onBack={() => navigation.goBack()}
        rightAction={
          unreadCount > 0 && (
            <TouchableOpacity onPress={markAllAsRead} style={styles.markAllBtn}>
              <Text style={styles.markAllText}>تحديد الكل كمقروء</Text>
            </TouchableOpacity>
          )
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>لديك {unreadCount} إشعار غير مقروء</Text>
          </View>
        )}

        <View style={styles.listContent}>
          {notifications.map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              onPress={() => markAsRead(item.id)}
              style={styles.notificationWrapper}
            >
              <Card variant="white" style={[styles.notificationCard, !item.read && styles.notificationCardUnread]}>
                <View style={styles.notificationRow}>
                  <View style={[styles.iconWrapper, iconBgStyle[item.type]]}>
                    {item.type === 'message' && <MessageCircle size={20} color={colors.white} />}
                    {item.type === 'success' && <CheckCircle size={20} color={colors.white} />}
                    {item.type === 'warning' && <AlertCircle size={20} color={colors.white} />}
                    {item.type === 'info' && <Bell size={20} color={colors.white} />}
                  </View>
                  <View style={styles.notificationContent}>
                    <View style={styles.notificationHeader}>
                      <Text style={[styles.notificationTitle, !item.read && styles.notificationTitleUnread]}>{item.title}</Text>
                      <Text style={styles.notificationTime}>{item.time}</Text>
                    </View>
                    <Text style={styles.notificationBody}>{item.body}</Text>
                  </View>
                  {!item.read && <View style={styles.unreadDot} />}
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        {notifications.length === 0 && (
          <View style={styles.emptyState}>
            <Bell size={48} color={colors.mutedIcon} />
            <Text style={styles.emptyText}>لا توجد إشعارات</Text>
            <Text style={styles.emptySubText}>ستظهر إشعاراتك هنا عند وصولها</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.md,
    paddingBottom: spacing.navHeight + 20,
    gap: spacing.md,
  },
  markAllBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  markAllText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.orange,
  },
  unreadBadge: {
    backgroundColor: colors.orangeSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.chip,
  },
  unreadText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.orange,
    textAlign: 'center',
  },
  listContent: {
    gap: spacing.sm,
    paddingBottom: spacing.navHeight + 20,
  },
  notificationWrapper: {
  },
  notificationCard: {
    padding: spacing.md,
  },
  notificationCardUnread: {
    borderWidth: 1,
    borderColor: colors.orange,
  },
  notificationRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: radius.chip,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  infoIcon: { backgroundColor: colors.navy },
  successIcon: { backgroundColor: colors.green },
  warningIcon: { backgroundColor: colors.gold },
  messageIcon: { backgroundColor: colors.orange },
  notificationContent: {
    flex: 1,
    gap: 4,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.navy,
    flex: 1,
  },
  notificationTitleUnread: { fontFamily: fonts.headingBold },
  notificationTime: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.mutedIcon,
    marginRight: spacing.sm,
  },
  notificationBody: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    lineHeight: 20,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.orange,
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
    gap: spacing.sm,
  },
  emptyText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.muted,
  },
  emptySubText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.mutedIcon,
  },
});