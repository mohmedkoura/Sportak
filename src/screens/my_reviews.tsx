import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Stars } from '../components/Stars';

type Props = NativeStackScreenProps<RootStackParamList, 'MyReviews'>;

export const MyReviewsScreen: React.FC<Props> = ({ navigation }) => {
  const reviews = [
    { id: '1', name: 'أحمد محمود', rating: 5, comment: 'كابتن ممتاز جداً ومتابع دائم وجدول التمرين كان ممتاز وفرق معايا كتير.', date: 'منذ يومين' },
    { id: '2', name: 'محمود حسن', rating: 5, comment: 'أنصح بالاشتراك معه بشدة، محترف وفاهم تغذية وتمارين صح.', date: 'منذ أسبوع' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="تقييمات وآراء المتدربين" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Summary Card */}
        <Card variant="navy" style={styles.summaryCard}>
          <Text style={styles.summaryRating}>4.9</Text>
          <Stars rating={4.9} size={20} />
          <Text style={styles.summaryCount}>بناءً على 24 تقييم من المتدربين</Text>
        </Card>

        <Text style={styles.sectionTitle}>أحدث التقييمات</Text>

        {reviews.map((rev) => (
          <Card key={rev.id} variant="white" style={styles.reviewCard}>
            <View style={styles.revHeader}>
              <View>
                <Text style={styles.revName}>{rev.name}</Text>
                <Text style={styles.revDate}>{rev.date}</Text>
              </View>
              <Stars rating={rev.rating} size={16} />
            </View>
            <Text style={styles.revComment}>{rev.comment}</Text>
          </Card>
        ))}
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
  summaryCard: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: spacing.lg,
  },
  summaryRating: {
    fontFamily: fonts.headingBold,
    fontSize: 42,
    color: colors.white,
  },
  summaryCount: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.orangeSoft,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
    textAlign: 'right',
  },
  reviewCard: {
    gap: spacing.xs,
  },
  revHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  revName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  revDate: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  revComment: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.navy,
    lineHeight: 22,
  },
});
