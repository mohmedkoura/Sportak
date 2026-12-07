import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Clock } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { paymentsRepo } from '../data/repository';
import { PendingPaymentSummary } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentPending'>;

export const PaymentPendingScreen: React.FC<Props> = ({ navigation }) => {
  const [summary, setSummary] = useState<PendingPaymentSummary | null>(null);

  useEffect(() => {
    let active = true;
    paymentsRepo.getLatestPendingSummary().then((data) => {
      if (active) setSummary(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleGoHome = () => {
    navigation.replace('TraineeTabs');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.iconCircle}>
            <Clock size={64} color={colors.orange} />
          </View>

          <Text style={styles.title}>في انتظار تأكيد التحويل</Text>
          <Text style={styles.subtitle}>
            تم استلام صورة الإيصال بنجاح. يتم الآن مراجعة التحويل من الكابتن وسيتم تفعيل خطتك خلال وقت قصير!
          </Text>

          <Card variant="white" style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>كابتن:</Text>
              <Text style={styles.detailVal}>{summary?.captainName ?? '—'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>الباقة المختارة:</Text>
              <Text style={styles.detailVal}>{summary?.planName ?? '—'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>المبلغ المدفوع:</Text>
              <Text style={styles.detailVal}>{summary?.amountFormatted ?? '—'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>حالة الطلب:</Text>
              <Text style={styles.statusVal}>{summary?.statusLabel ?? 'قيد المراجعة ⏳'}</Text>
            </View>
          </Card>
        </View>

        <View style={styles.footer}>
          <Button
            title="العودة للصفحة الرئيسية"
            onPress={handleGoHome}
            variant="primary"
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.screenX,
    paddingVertical: spacing.xl,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.orangeSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h1,
    color: colors.navy,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: spacing.md,
  },
  detailsCard: {
    width: '100%',
    gap: 12,
    marginTop: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  detailVal: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.navy,
  },
  statusVal: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.orange,
  },
  footer: {
    marginBottom: spacing.md,
  },
});
