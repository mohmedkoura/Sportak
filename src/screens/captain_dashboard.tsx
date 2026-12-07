import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Bell, Users, UserPlus, Dumbbell, Wallet, Star, ChevronRight, ShieldCheck, FilePlus } from 'lucide-react-native';
import { CaptainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { StatBox } from '../components/StatBox';
import { captainAccountRepo } from '../data/repository';
import { CaptainDashboardSummary } from '../data/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<CaptainTabParamList, 'CaptainDashboard'>,
  NativeStackScreenProps<RootStackParamList>
>;

const EMPTY_DASHBOARD: CaptainDashboardSummary = {
  name: '',
  verified: false,
  activeTrainees: 0,
  newRequests: 0,
  monthlyEarnings: '0 ج.م',
  rating: '0.0',
};

export const CaptainDashboardScreen: React.FC<Props> = ({ navigation }) => {
  const [captain, setCaptain] = useState<CaptainDashboardSummary>(EMPTY_DASHBOARD);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      captainAccountRepo
        .getDashboardSummary()
        .then((data) => {
          if (active) setCaptain(data);
        })
        .catch(() => {
          if (active) setCaptain(EMPTY_DASHBOARD);
        });
      return () => {
        active = false;
      };
    }, [])
  );

  const displayName = captain.name || 'كابتن جديد';

  const menuItems: Array<{
    id: string;
    title: string;
    desc: string;
    icon: React.ReactNode;
    badge?: string;
    badgeColor?: string;
    screen: keyof RootStackParamList | 'BuildProgram';
  }> = [
    {
      id: 'trainees',
      title: 'متدربيني الحاليين',
      desc: 'متابعة البرامج والقياسات اليومية',
      icon: <Users size={22} color={colors.orange} />,
      badge: `${captain.activeTrainees} متدرب`,
      screen: 'CaptainTrainees' as keyof RootStackParamList,
    },
    {
      id: 'requests',
      title: 'طلبات الاشتراك الجديدة',
      desc: 'مراجعة تحويلات وشروط المتدربين الجدد',
      icon: <UserPlus size={22} color={colors.green} />,
      badge: `${captain.newRequests} جديدة`,
      badgeColor: colors.orange,
      screen: 'SubscriptionRequests',
    },
    {
      id: 'build_program',
      title: 'عمل برنامج وتدريب جديد',
      desc: 'إنشاء خطة تمرين أو تغذية مخصصة',
      icon: <FilePlus size={22} color={colors.navy} />,
      screen: 'BuildProgram',
    },
    {
      id: 'my_plans',
      title: 'باقاتي والأسعار',
      desc: 'تعديل أسعار ومميزات باقاتك',
      icon: <Dumbbell size={22} color={colors.orange} />,
      screen: 'CaptainMyPlans',
    },
    {
      id: 'earnings',
      title: 'أرباحي والمحفظة',
      desc: 'استعراض سجل التحويلات والأرباح',
      icon: <Wallet size={22} color={colors.green} />,
      screen: 'Earnings',
    },
    {
      id: 'my_reviews',
      title: 'تقييماتي والمراجعات',
      desc: 'تقييمات وآراء المتدربين في خدماتك',
      icon: <Star size={22} color={colors.gold} />,
      screen: 'MyReviews',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.topHeader}>
          <View style={styles.userInfo}>
            <Avatar name={displayName} size={52} isVerified={captain.verified} />
            <View>
              <View style={styles.nameRow}>
                <Text style={styles.captainName}>{displayName}</Text>
                {captain.verified && <ShieldCheck size={18} color={colors.green} />}
              </View>
              <Text style={styles.subTitle}>لوحة التحكم الرئيسية</Text>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Notifications')}
            style={styles.iconBtn}
          >
            <Bell size={22} color={colors.navy} />
          </TouchableOpacity>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsRow}>
          <StatBox label="المتدربين الحالية" value={captain.activeTrainees} variant="orangeSoft" />
          <StatBox label="طلبات معلقة" value={captain.newRequests} variant="white" />
          <StatBox label="التقييم العام" value={captain.rating} variant="white" />
        </View>

        {/* Monthly Earnings Hero Card */}
        <Card variant="navy" style={styles.earningsCard}>
          <View style={styles.earningsHeader}>
            <Text style={styles.earningsLabel}>إجمالي أرباح هذا الشهر</Text>
            <Wallet size={24} color={colors.orangeSoft} />
          </View>
          <Text style={styles.earningsVal}>{captain.monthlyEarnings}</Text>
        </Card>

        {/* Menu Items List */}
        <Text style={styles.sectionTitle}>إدارة الخدمات والعمليات</Text>

        <View style={styles.menuList}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              onPress={() => navigation.navigate(item.screen as never)}
            >
              <Card variant="white" style={styles.menuCard}>
                <View style={styles.iconBox}>{item.icon}</View>

                <View style={styles.menuTextGroup}>
                  <View style={styles.titleRow}>
                    <Text style={styles.menuTitle}>{item.title}</Text>
                    {item.badge && (
                      <View
                        style={[
                          styles.badgePill,
                          item.badgeColor ? { backgroundColor: item.badgeColor } : undefined,
                        ]}
                      >
                        <Text style={styles.badgeText}>{item.badge}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.menuDesc}>{item.desc}</Text>
                </View>

                <ChevronRight size={22} color={colors.mutedIcon} />
              </Card>
            </TouchableOpacity>
          ))}
        </View>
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
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  captainName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
  },
  subTitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.iconBtn,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notifBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.orange,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  earningsCard: {
    gap: 8,
  },
  earningsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: spacing.xs,
  },
  earningsLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.orangeSoft,
  },
  earningsVal: {
    fontFamily: fonts.heading,
    fontSize: fontSize.display,
    color: colors.white,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  menuList: {
    gap: spacing.sm,
  },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuTextGroup: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  menuDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  badgePill: {
    backgroundColor: colors.green,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.chip,
  },
  badgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
    color: colors.white,
  },
});
