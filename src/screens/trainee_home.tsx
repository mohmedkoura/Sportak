import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Bell, Search, Dumbbell, ShieldCheck, ArrowLeft, Flame, Calendar } from 'lucide-react-native';
import { RootStackParamList, TraineeTabParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { Stars } from '../components/Stars';
import { Tag } from '../components/Tag';
import { Button } from '../components/Button';
import { traineeRepo } from '../data/repository';
import { TraineeHomeSummary } from '../data/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TraineeTabParamList, 'TraineeHome'>,
  NativeStackScreenProps<RootStackParamList>
>;

const EMPTY_SUMMARY: TraineeHomeSummary = {
  trainee: {
    id: '',
    name: '',
    phone: '',
    email: '',
    verified: false,
    createdAt: '',
  },
  todayWorkout: null,
  remainingDays: 0,
  adherencePercent: 0,
  featuredCaptains: [],
};

export const TraineeHomeScreen: React.FC<Props> = ({ navigation }) => {
  const [summary, setSummary] = useState<TraineeHomeSummary>(EMPTY_SUMMARY);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      traineeRepo
        .getHomeSummary()
        .then((data) => {
          if (active) setSummary(data);
        })
        .catch(() => {
          if (active) setSummary(EMPTY_SUMMARY);
        });
      return () => {
        active = false;
      };
    }, [])
  );

  const displayName = summary.trainee.name || 'مستخدم جديد';
  const todayWorkout = summary.todayWorkout;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Top Header */}
        <View style={styles.topHeader}>
          <View style={styles.userInfo}>
            <Avatar name={displayName} size={48} bg={colors.navy} />
            <View>
              <Text style={styles.greetingText}>أهلاً بك 👋</Text>
              <Text style={styles.userName}>{displayName}</Text>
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

        {/* Hero Card: Today Workout (or empty prompt) */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate(todayWorkout ? 'TodayWorkout' : 'Explore')}
        >
          <Card variant="navy" style={styles.heroCard}>
            <View style={styles.heroHeader}>
              <Tag label="تمرين اليوم" variant="orange" />
              <View style={styles.heroBadgeRow}>
                <Flame size={18} color={colors.orange} />
                <Text style={styles.heroBadgeText}>
                  {todayWorkout ? todayWorkout.badge : 'غير مجدول'}
                </Text>
              </View>
            </View>

            <Text style={styles.heroTitle}>
              {todayWorkout ? todayWorkout.title : 'لا يوجد تمرين اليوم'}
            </Text>
            <Text style={styles.heroSubtitle}>
              {todayWorkout
                ? todayWorkout.subtitle
                : 'اختر كابتن واشترك في باقة لبدء برنامجك التدريبي'}
            </Text>

            <View style={styles.heroActionRow}>
              <Button
                title={todayWorkout ? 'ابدأ تمرين النهاردة' : 'استكشف الكباتن'}
                onPress={() => navigation.navigate(todayWorkout ? 'TodayWorkout' : 'Explore')}
                variant="primary"
                size="sm"
                icon={<ArrowLeft size={16} color={colors.white} />}
                iconPosition="left"
              />
            </View>
          </Card>
        </TouchableOpacity>

        {/* Quick Stats Grid */}
        <View style={styles.statsRow}>
          <Card variant="white" style={styles.statCard}>
            <Calendar size={22} color={colors.orange} />
            <Text style={styles.statVal}>{summary.remainingDays} يوم</Text>
            <Text style={styles.statLabel}>متبقي في اشتراكك</Text>
          </Card>

          <Card variant="white" style={styles.statCard}>
            <Dumbbell size={22} color={colors.green} />
            <Text style={styles.statVal}>{summary.adherencePercent}%</Text>
            <Text style={styles.statLabel}>نسبة التزامك</Text>
          </Card>
        </View>

        {/* Search Bar */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Explore')}
          style={styles.searchBar}
        >
          <Search size={20} color={colors.mutedIcon} />
          <Text style={styles.searchPlaceholder}>ابحث عن كابتن، تخصص، أو هدف...</Text>
        </TouchableOpacity>

        {/* Section Header: Recommended Captains */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>أفضل الكباتن المعتمدين</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Explore')}>
            <Text style={styles.seeAllText}>عرض الكل</Text>
          </TouchableOpacity>
        </View>

        {/* Captain Cards List */}
        {summary.featuredCaptains.length === 0 ? (
          <Card variant="white" style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>لا يوجد كباتن حالياً</Text>
            <Text style={styles.emptySub}>
              سيظهر الكباتن المعتمدون هنا فور ربط التطبيق بالخادم.
            </Text>
          </Card>
        ) : (
          <View style={styles.captainsList}>
            {summary.featuredCaptains.map((captain) => (
              <TouchableOpacity
                key={captain.id}
                activeOpacity={0.9}
                onPress={() => navigation.navigate('CaptainProfile', { captainId: captain.id })}
              >
                <Card variant="white" style={styles.captainCard}>
                  <View style={styles.captainHeader}>
                    <Avatar name={captain.name} size={52} isVerified={captain.verified} />

                    <View style={styles.captainInfo}>
                      <View style={styles.nameRow}>
                        <Text style={styles.captainName}>{captain.name}</Text>
                        {captain.verified && (
                          <ShieldCheck size={18} color={colors.green} style={styles.verifiedIcon} />
                        )}
                      </View>

                      <Text style={styles.captainTitleText}>{captain.title}</Text>

                      <View style={styles.ratingRow}>
                        <Stars rating={captain.rating} count={captain.reviewsCount} size={14} />
                      </View>
                    </View>
                  </View>

                  <View style={styles.tagsRow}>
                    {captain.tags.map((tag) => (
                      <Tag key={tag} label={tag} variant="orange" />
                    ))}
                  </View>

                  <View style={styles.cardFooter}>
                    <Text style={styles.priceText}>{captain.price}</Text>
                    <Button
                      title="عرض البروفايل"
                      onPress={() => navigation.navigate('CaptainProfile', { captainId: captain.id })}
                      variant="secondary"
                      size="sm"
                    />
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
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
  greetingText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  userName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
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
  heroCard: {
    gap: spacing.xs,
    padding: spacing.lg,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
    color: colors.orangeSoft,
  },
  heroTitle: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h1,
    color: colors.white,
    marginTop: 4,
  },
  heroSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.orangeSoft,
    marginBottom: spacing.xs,
  },
  heroActionRow: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
    gap: 4,
  },
  statVal: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h2,
    color: colors.navy,
  },
  statLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  searchBar: {
    height: 50,
    backgroundColor: colors.card,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: 10,
  },
  searchPlaceholder: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.mutedIcon,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
  },
  seeAllText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.orange,
  },
  captainsList: {
    gap: spacing.md,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
  },
  emptyTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
    textAlign: 'center',
  },
  emptySub: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
  },
  captainCard: {
    gap: spacing.md,
  },
  captainHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  captainInfo: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  captainName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
  },
  verifiedIcon: {
    marginTop: 2,
  },
  captainTitleText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  ratingRow: {
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.sm,
  },
  priceText: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
});
