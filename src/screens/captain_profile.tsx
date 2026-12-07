import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ShieldCheck, Heart, CheckCircle2 } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { Stars } from '../components/Stars';
import { Tag } from '../components/Tag';
import { Button } from '../components/Button';
import { StatBox } from '../components/StatBox';
import { ScreenHeader } from '../components/ScreenHeader';
import { captainsRepo } from '../data/repository';
import { Captain } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'CaptainProfile'>;

export const CaptainProfileScreen: React.FC<Props> = ({ navigation, route }) => {
  const captainId = route.params?.captainId || '';
  const [activeTab, setActiveTab] = useState<'bio' | 'certs' | 'results' | 'reviews'>('bio');
  const [isFavorite, setIsFavorite] = useState(false);
  const [captain, setCaptain] = useState<Captain | null>(null);

  useEffect(() => {
    let active = true;
    if (captainId) {
      captainsRepo.getById(captainId).then((data) => {
        if (active) setCaptain(data);
      });
      captainsRepo.isFavorite(captainId).then((fav) => {
        if (active) setIsFavorite(fav);
      });
    }
    return () => {
      active = false;
    };
  }, [captainId]);

  const handleToggleFavorite = async () => {
    if (!captainId) return;
    const next = await captainsRepo.toggleFavorite(captainId);
    setIsFavorite(next);
  };

  if (!captain) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="بروفايل الكابتن" onBack={() => navigation.goBack()} />
        <View style={styles.emptyContainer}>
          <Card variant="white" style={styles.emptyCard}>
            <Text style={styles.contentTitle}>لا توجد بيانات لهذا الكابتن</Text>
            <Text style={styles.bioText}>
              ستظهر السيرة الذاتية والباقات هنا فور ربط التطبيق بالخادم.
            </Text>
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  const certs = captain.certs ?? [];
  const results = captain.results ?? [];
  const reviews = captain.reviews ?? [];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="بروفايل الكابتن"
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity onPress={handleToggleFavorite} style={styles.iconHeaderBtn}>
            <Heart size={20} color={isFavorite ? colors.danger : colors.navy} fill={isFavorite ? colors.danger : 'transparent'} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Card Header */}
        <Card variant="white" style={styles.profileHeaderCard}>
          {/* Avatar Row */}
          <View style={styles.avatarRow}>
            <Avatar name={captain.name} size={72} isVerified={captain.verified} />
          </View>

          {/* Name & Info Row */}
          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.captainName} numberOfLines={1}>{captain.name}</Text>
              {captain.verified && (
                <ShieldCheck size={20} color={colors.green} />
              )}
            </View>
            <Text style={styles.titleText}>{captain.title}</Text>
            <Stars rating={captain.rating} count={captain.reviewsCount} size={15} />
          </View>

          {/* Stats Bar */}
          <View style={styles.statsRow}>
            <StatBox label="متدربين" value={captain.traineesCount ?? '0'} variant="orangeSoft" />
            <StatBox label="خبرة" value={captain.experienceYears ?? '—'} variant="white" />
            <StatBox label="تقييم" value={captain.rating.toString()} variant="white" />
          </View>
        </Card>

        {/* 4 Tabs Header */}
        <View style={styles.tabsRow}>
          {[
            { id: 'bio', label: 'نبذة' },
            { id: 'certs', label: 'شهادات' },
            { id: 'results', label: 'نتايج' },
            { id: 'reviews', label: 'تقييمات' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                activeOpacity={0.8}
                onPress={() => setActiveTab(tab.id as any)}
                style={[styles.tabBtn, isActive && styles.tabBtnActive]}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Tab Content */}
        {activeTab === 'bio' && (
          <Card variant="white" style={styles.contentCard}>
            <Text style={styles.contentTitle}>عن الكابتن</Text>
            <Text style={styles.bioText}>{captain.bio || '—'}</Text>
          </Card>
        )}

        {activeTab === 'certs' && (
          <Card variant="white" style={styles.contentCard}>
            <Text style={styles.contentTitle}>الشهادات والاعتمادات</Text>
            <View style={styles.certsList}>
              {certs.map((cert, idx) => (
                <View key={idx} style={styles.certRow}>
                  <CheckCircle2 size={20} color={colors.green} />
                  <Text style={styles.certText}>{cert}</Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        {activeTab === 'results' && (
          <View style={styles.resultsList}>
            {results.map((res) => (
              <Card key={res.id} variant="white" style={styles.resultCard}>
                <View style={styles.resultBadge}>
                  <Tag label={res.duration} variant="green" />
                </View>
                <Text style={styles.resultTitle}>{res.title}</Text>
              </Card>
            ))}
          </View>
        )}

        {activeTab === 'reviews' && (
          <View style={styles.reviewsList}>
            {reviews.map((rev) => (
              <Card key={rev.id} variant="white" style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <Avatar name={rev.name} size={40} bg={colors.navy} />
                  <View style={styles.reviewUser}>
                    <Text style={styles.reviewerName}>{rev.name}</Text>
                    <Text style={styles.reviewDate}>{rev.date}</Text>
                  </View>
                  <Stars rating={rev.rating} showNumeric={false} size={14} />
                </View>
                <Text style={styles.commentText}>{rev.comment}</Text>
              </Card>
            ))}
          </View>
        )}

        {/* Bottom Action Card - inside scroll view */}
        <Card variant="white" style={styles.bottomActionCard}>
          <View style={styles.priceContainer}>
            <Text style={styles.priceLabel}>سعر الاشتراك</Text>
            <Text style={styles.priceVal}>{captain.price}</Text>
          </View>

          <Button
            title="عرض الباقات والاشتراك"
            onPress={() => navigation.navigate('CaptainPlans', { captainId })}
            variant="primary"
            size="lg"
            style={{ width: '100%' }}
          />
        </Card>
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
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  emptyContainer: {
    flex: 1,
    paddingHorizontal: spacing.screenX,
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
  },
  iconHeaderBtn: {
    width: 42,
    height: 42,
    borderRadius: radius.iconBtn,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileHeaderCard: {
    gap: spacing.md,
    alignItems: 'center',
  },
  avatarRow: {
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  profileInfo: {
    width: '100%',
    alignItems: 'center',
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'nowrap',
  },
  captainName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
  },
  titleText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'nowrap',
  },
  // Ensure StatBoxes in statsRow can shrink properly
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.button,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.line,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: radius.button - 4,
  },
  tabBtnActive: {
    backgroundColor: colors.orangeSoft,
  },
  tabText: {
    fontFamily: fonts.bodySemi,
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  tabTextActive: {
    fontFamily: fonts.bodyBold,
    color: colors.orange,
  },
  contentCard: {
    gap: spacing.xs,
  },
  contentTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.navy,
    marginBottom: 4,
  },
  bioText: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.navy,
    lineHeight: 24,
  },
  certsList: {
    gap: 10,
    marginTop: 4,
  },
  certRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  certText: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.navy,
    flex: 1,
    flexShrink: 1,
    flexWrap: 'wrap',
    lineHeight: 22,
  },
  resultsList: {
    gap: spacing.sm,
  },
  resultCard: {
    gap: 8,
  },
  resultBadge: {
    alignSelf: 'flex-start',
  },
  resultTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  reviewsList: {
    gap: spacing.sm,
  },
  reviewCard: {
    gap: spacing.xs,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  reviewUser: {
    flex: 1,
  },
  reviewerName: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  reviewDate: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  commentText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.navy,
    lineHeight: 20,
    marginTop: 4,
  },
  bottomActionCard: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  priceContainer: {
    alignItems: 'center',
    width: '100%',
  },
  priceLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  priceVal: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
  },
});
