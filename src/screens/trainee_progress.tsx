import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { StatBox } from '../components/StatBox';

type Props = NativeStackScreenProps<RootStackParamList, 'TraineeProgress'>;

export const TraineeProgressScreen: React.FC<Props> = ({ navigation }) => {
  const traineeName = 'أحمد محمود';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title={`متابعة تقدم: ${traineeName}`} onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatBox label="البداية" value="82 كجم" variant="white" />
          <StatBox label="الحالي" value="78 كجم" variant="white" />
          <StatBox label="الفرق" value="-4 كجم" variant="orangeSoft" />
        </View>

        <Text style={styles.sectionTitle}>سجل القياسات الأسبوعية</Text>

        <Card variant="white" style={styles.logCard}>
          <View style={styles.logHeader}>
            <Text style={styles.dateText}>الأسبوع الثالث (15 يناير)</Text>
            <Text style={styles.weightText}>78.5 كجم</Text>
          </View>
          <Text style={styles.noteText}>ملاحظة المتدرب: التزام ممتاز بالدايت والتمارين وعضلات البطن بدأت بالظهور.</Text>
        </Card>

        <Card variant="white" style={styles.logCard}>
          <View style={styles.logHeader}>
            <Text style={styles.dateText}>الأسبوع الثاني (8 يناير)</Text>
            <Text style={styles.weightText}>79.2 كجم</Text>
          </View>
          <Text style={styles.noteText}>ملاحظة المتدرب: شعرت ببعض الإرهاق وتم تعديل الوجبة قبل التمارين.</Text>
        </Card>

        <Card variant="white" style={styles.logCard}>
          <View style={styles.logHeader}>
            <Text style={styles.dateText}>الأسبوع الأول (1 يناير - البداية)</Text>
            <Text style={styles.weightText}>82.0 كجم</Text>
          </View>
          <Text style={styles.noteText}>تم اخذ القياسات الأولية وبدء البرنامج التدريبي.</Text>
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
  logCard: {
    gap: spacing.xs,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  weightText: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.green,
  },
  noteText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
});
