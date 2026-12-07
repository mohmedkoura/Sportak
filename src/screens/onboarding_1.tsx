import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Target, Dumbbell, Award } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding1'>;

export const Onboarding1Screen: React.FC<Props> = ({ navigation }) => {
  const handleNext = () => {
    navigation.navigate('Onboarding2');
  };

  const handleSkip = () => {
    navigation.navigate('AccountType');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleSkip} activeOpacity={0.7} style={styles.skipBtn}>
          <Text style={styles.skipText}>تخطي</Text>
        </TouchableOpacity>
        <Text style={styles.stepText}>1 من 3</Text>
      </View>

      <View style={styles.content}>
        <Card variant="orangeSoft" style={styles.illustrationCard}>
          <View style={styles.iconCircle}>
            <Dumbbell size={64} color={colors.orange} />
          </View>
        </Card>

        <View style={styles.textGroup}>
          <Text style={styles.title}>اختر كابتنك المناسب وأنت في مكانك</Text>
          <Text style={styles.description}>
            تصفح ملفات الكباتن، قارن التقييمات والنتائج الحقيقية للمتدربين، واختر الباقة المناسبة لهدفك.
          </Text>
        </View>

        {/* Dots */}
        <View style={styles.dotsRow}>
          <View style={[styles.dot, styles.activeDot]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </View>

      <View style={styles.footer}>
        <Button title="التالي" onPress={handleNext} variant="primary" />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.md,
  },
  skipBtn: {
    padding: spacing.xs,
  },
  skipText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.muted,
  },
  stepText: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.sm,
    color: colors.orange,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.screenX,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xl,
  },
  illustrationCard: {
    width: '100%',
    height: 240,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.hero,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.navy,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  textGroup: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h1,
    color: colors.navy,
    textAlign: 'center',
    lineHeight: 34,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 24,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.line,
  },
  activeDot: {
    width: 24,
    backgroundColor: colors.orange,
  },
  footer: {
    paddingHorizontal: spacing.screenX,
    paddingBottom: spacing.xl,
  },
});
