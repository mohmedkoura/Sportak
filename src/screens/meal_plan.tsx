import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Utensils, Flame } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { StatBox } from '../components/StatBox';

type Props = NativeStackScreenProps<RootStackParamList, 'MealPlan'>;

export const MealPlanScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="خطة التغذية والوجبات" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Macros Summary */}
        <View style={styles.statsRow}>
          <StatBox label="السعرات" value="2500" variant="orangeSoft" />
          <StatBox label="بروتين" value="180جم" variant="white" />
          <StatBox label="كارب" value="250جم" variant="white" />
        </View>

        <Text style={styles.sectionTitle}>وجبات اليوم</Text>

        <Card variant="white" style={styles.mealCard}>
          <Text style={styles.mealTime}>وجبة الإفطار</Text>
          <Text style={styles.mealDesc}>3 بيضات مسلوقة + رغيف أسمر + طبق فول + شرايح طماطم وخيار</Text>
        </Card>

        <Card variant="white" style={styles.mealCard}>
          <Text style={styles.mealTime}>وجبة الغداء</Text>
          <Text style={styles.mealDesc}>200 جرام صدور دجاج مشوية + 8 معالق أرز بسمتي + خضار سوتيه</Text>
        </Card>

        <Card variant="white" style={styles.mealCard}>
          <Text style={styles.mealTime}>وجبة العشاء</Text>
          <Text style={styles.mealDesc}>علبة تونة drained + طبق سلطة خضراء كبير + ثمرة فواكه</Text>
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
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
    textAlign: 'right',
  },
  mealCard: {
    gap: 6,
  },
  mealTime: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.orange,
  },
  mealDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.navy,
    lineHeight: 22,
  },
});
