import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Award, Star } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Stars } from '../components/Stars';

type Props = NativeStackScreenProps<RootStackParamList, 'CaptainProfileResultsReviews'>;

export const CaptainProfileResultsReviewsScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="النتائج والتقييمات" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>معرض نتائج التحولات (قبل وبعد)</Text>
        <Card variant="white" style={styles.card}>
          <Award size={48} color={colors.orange} />
          <Text style={styles.cardTitle}>تحول المتدرب أحمد - بعد 3 شهور</Text>
          <Text style={styles.cardDesc}>زيادة الكتلة العضلية بمقدار 5 كجم ونسبة دهون مثالية.</Text>
        </Card>

        <Text style={[styles.sectionTitle, { marginTop: spacing.md }]}>آراء وتقييمات المتدربين</Text>
        <Card variant="white" style={styles.card}>
          <View style={styles.revHeader}>
            <Text style={styles.revName}>محمود حسن</Text>
            <Stars rating={5} size={16} />
          </View>
          <Text style={styles.revText}>كابتن محترف جداً ومتابع دعي ويعدل البرنامج حسب الاستجابة.</Text>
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
    paddingTop: spacing.md,
    paddingBottom: spacing.navHeight + 20,
    gap: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
    textAlign: 'right',
  },
  card: {
    gap: spacing.xs,
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  cardTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  cardDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
    textAlign: 'center',
  },
  revHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  revName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  revText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.navy,
    textAlign: 'right',
    width: '100%',
    lineHeight: 22,
  },
});
