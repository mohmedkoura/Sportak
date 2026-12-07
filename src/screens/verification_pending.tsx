import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Clock, CheckCircle2 } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

type Props = NativeStackScreenProps<RootStackParamList, 'VerificationPending'>;

export const VerificationPendingScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="حالة توثيق الحساب" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card variant="white" style={styles.card}>
          <View style={styles.iconBox}>
            <Clock size={48} color={colors.orange} />
          </View>
          <Text style={styles.title}>حسابك قيد المراجعة والتحقق</Text>
          <Text style={styles.desc}>
            تم استلام شهاداتك ومستنداتك بنجاح. فريق الدعم يقوم بمراجعتها وتأكيدها خلال 24 ساعة لضمان شارة التوثيق الرسمية.
          </Text>

          <View style={styles.stepsBox}>
            <View style={styles.stepRow}>
              <CheckCircle2 size={20} color={colors.green} />
              <Text style={styles.stepText}>رفع بيانات الحساب الشخصي</Text>
            </View>
            <View style={styles.stepRow}>
              <CheckCircle2 size={20} color={colors.green} />
              <Text style={styles.stepText}>رفع شهادة الاعتماد المهنية</Text>
            </View>
            <View style={styles.stepRow}>
              <Clock size={20} color={colors.orange} />
              <Text style={styles.stepText}>مراجعة وتفعيل شارة الكابتن الموثق</Text>
            </View>
          </View>

          <Button
            title="العودة إلى لوحة التحكم"
            variant="navy"
            onPress={() => navigation.navigate('CaptainTabs')}
            style={styles.backBtn}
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
    paddingTop: spacing.md,
    paddingBottom: spacing.navHeight + 20,
  },
  card: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  iconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.orangeSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h1,
    color: colors.navy,
    textAlign: 'center',
  },
  desc: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 22,
  },
  stepsBox: {
    width: '100%',
    backgroundColor: colors.bg,
    padding: spacing.md,
    borderRadius: radius.card,
    gap: spacing.sm,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.navy,
  },
  backBtn: {
    width: '100%',
    marginTop: spacing.sm,
  },
});
