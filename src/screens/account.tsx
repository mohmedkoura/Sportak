import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { User, Bell, Settings, HelpCircle, AlertTriangle, LogOut, Trash2, ChevronRight, Mail, Lock } from 'lucide-react-native';
import { CaptainTabParamList, RootStackParamList, TraineeTabParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { ScreenHeader } from '../components/ScreenHeader';
import { authRepo, captainAccountRepo, traineeRepo } from '../data/repository';
import { UserRole } from '../data/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TraineeTabParamList & CaptainTabParamList, 'Account'>,
  NativeStackScreenProps<RootStackParamList>
>;

interface MenuItem {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  screen: keyof RootStackParamList | 'Logout' | 'DeleteAccount';
  variant?: 'default' | 'danger';
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: 'edit_info',
    title: 'تعديل البيانات',
    subtitle: 'تحديث الاسم، رقم الموبايل، والبريد الإلكتروني',
    icon: <User size={22} color={colors.navy} />,
    screen: 'EditInfo',
  },
  {
    id: 'notifications',
    title: 'الإشعارات',
    subtitle: 'إدارة تفضيلات الإشعارات والتنبيهات',
    icon: <Bell size={22} color={colors.orange} />,
    screen: 'Notifications',
  },
  {
    id: 'settings',
    title: 'الإعدادات',
    subtitle: 'تفضيلات التطبيق والخصوصية',
    icon: <Settings size={22} color={colors.muted} />,
    screen: 'Settings',
  },
  {
    id: 'help',
    title: 'المساعدة',
    subtitle: 'الأسئلة الشائعة والدعم الفني',
    icon: <HelpCircle size={22} color={colors.navy} />,
    screen: 'Help',
  },
  {
    id: 'report_issue',
    title: 'بلاغ',
    subtitle: 'إرسال شكوى أو مشكلة تقنية',
    icon: <AlertTriangle size={22} color={colors.danger} />,
    screen: 'ReportIssue',
  },
  {
    id: 'delete_account',
    title: 'حذف الحساب',
    subtitle: 'حذف الحساب نهائياً مع جميع البيانات',
    icon: <Trash2 size={22} color={colors.danger} />,
    screen: 'DeleteAccount',
    variant: 'danger',
  },
];

export const AccountScreen: React.FC<Props> = ({ navigation }) => {
  const [role, setRole] = useState<UserRole>('trainee');
  const [accountInfo, setAccountInfo] = useState<{
    name: string;
    email: string;
    phone: string;
    verified: boolean;
  } | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const currentRole = authRepo.getCurrentRole();
      setRole(currentRole);

      const loader =
        currentRole === 'captain'
          ? captainAccountRepo.getProfile()
          : traineeRepo.getProfile();

      loader
        .then((data) => {
          if (active) {
            setAccountInfo({
              name: data.name,
              email: data.email,
              phone: data.phone,
              verified: data.verified,
            });
          }
        })
        .catch(() => {
          if (active) setAccountInfo(null);
        });
      return () => {
        active = false;
      };
    }, [])
  );

  const isCaptain = role === 'captain';
  const displayName = accountInfo?.name || (isCaptain ? 'كابتن جديد' : 'مستخدم جديد');
  const displayEmail = accountInfo?.email || '—';
  const displayPhone = accountInfo?.phone || '—';

  const handleLogout = async () => {
    await authRepo.logout();
    navigation.replace('AccountType');
  };

  const handlePress = (item: MenuItem) => {
    if (item.screen === 'Logout') {
      handleLogout();
      return;
    }
    if (item.screen === 'DeleteAccount') {
      navigation.navigate('DeleteAccount');
      return;
    }
    navigation.navigate(item.screen as never);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="حسابي"
        onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        rightAction={
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <LogOut size={20} color={colors.navy} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card variant="white" style={styles.profileCard}>
          <View style={styles.profileRow}>
            <Avatar name={displayName} size={64} isVerified={Boolean(accountInfo?.verified)} />
            <View style={styles.profileInfo}>
              <Text style={styles.userName}>{displayName}</Text>
              <Text style={styles.userRole}>{isCaptain ? 'كابتن / مدرب' : 'متدرب'}</Text>
              <View style={styles.contactRow}>
                <Mail size={14} color={colors.mutedIcon} />
                <Text style={styles.contactText}>{displayEmail}</Text>
              </View>
              <View style={styles.contactRow}>
                <Lock size={14} color={colors.mutedIcon} />
                <Text style={styles.contactText}>{displayPhone}</Text>
              </View>
            </View>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>الإعدادات والحساب</Text>

        <View style={styles.menuList}>
          {MENU_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              onPress={() => handlePress(item)}
              style={styles.menuCardWrapper}
            >
              <Card variant="white" style={[styles.menuCard, item.variant === 'danger' && styles.menuCardDanger]}>
                <View style={styles.menuCardContent}>
                  <View style={styles.iconWrapper}>{item.icon}</View>
                  <View style={styles.menuTextGroup}>
                    <Text style={[styles.menuTitle, item.variant === 'danger' && styles.menuTitleDanger]}>{item.title}</Text>
                    <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                  </View>
                  <ChevronRight size={22} color={colors.mutedIcon} />
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleLogout}
          style={styles.logoutCard}
        >
          <Card variant="white" style={styles.logoutCardContent}>
            <View style={styles.logoutRow}>
              <View style={styles.logoutIconWrapper}>
                <LogOut size={22} color={colors.danger} />
              </View>
              <Text style={styles.logoutText}>تسجيل الخروج</Text>
            </View>
          </Card>
        </TouchableOpacity>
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
  logoutBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.iconBtn,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileCard: {
    padding: spacing.lg,
  },
  profileRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  userName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
  },
  userRole: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.muted,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  contactText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.navy,
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  menuList: {
    gap: spacing.sm,
  },
  menuCardWrapper: {
  },
  menuCard: {
    padding: spacing.md,
  },
  menuCardDanger: {
    borderWidth: 1,
    borderColor: colors.danger,
  },
  menuCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuTextGroup: {
    flex: 1,
    gap: 2,
  },
  menuTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  menuTitleDanger: {
    color: colors.danger,
  },
  menuSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  logoutCard: {
    marginTop: spacing.md,
  },
  logoutCardContent: {
    padding: spacing.md,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  logoutIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FDE8E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.danger,
  },
});