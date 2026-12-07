import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ShieldCheck, Calendar, Wallet } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

type Props = NativeStackScreenProps<RootStackParamList, 'SubscriptionDetails'>;

export const SubscriptionDetailsScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="تفاصيل الاشتراك" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card variant="white" style={styles.card}>
          <Text style={styles.title}>باقة التضخيم العضلي الشامل</Text>
          <Text style={styles.subTitle}>الكابتن: أحمد محمد</Text>

          <View style={styles.row}>
            <Text style={styles.val}>نشط</Text>
            <Text style={styles.label}>حالة الاشتراك:</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.val}>800 ج.م / شهر</Text>
            <Text style={styles.label}>السعر:</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.val}>01 يناير 2025 إلى 01 أبريل 2025</Text>
            <Text style={styles.label}>الفترة:</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.val}>فودافون كاش</Text>
            <Text style={styles.label}>طريقة الدفع:</Text>
          </View>

          <Button
            title="إلغاء الاشتراك"
            variant="outline"
            onPress={() => navigation.goBack()}
            style={styles.cancelBtn}
            textStyle={{ color: colors.danger }}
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
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
    textAlign: 'right',
  },
  subTitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'right',
    marginTop: -4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  val: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.navy,
  },
  cancelBtn: {
    marginTop: spacing.sm,
    borderColor: colors.danger,
  },
});
