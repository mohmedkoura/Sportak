import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UserPlus, FileText, Wallet } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Avatar } from '../components/Avatar';

type Props = NativeStackScreenProps<RootStackParamList, 'SubscriptionRequests'>;

interface RequestItem {
  id: string;
  traineeName: string;
  planName: string;
  amount: string;
  method: string;
  receiptUrl?: string;
  date: string;
}

export const SubscriptionRequestsScreen: React.FC<Props> = ({ navigation }) => {
  const [requests, setRequests] = useState<RequestItem[]>([
    {
      id: 'req_1',
      traineeName: 'محمود حسن',
      planName: 'باقة التحول الشامل (شهر)',
      amount: '800 ج.م',
      method: 'فودافون كاش',
      date: 'منذ ساعتين',
    },
    {
      id: 'req_2',
      traineeName: 'عمر خالد',
      planName: 'باقة التخسيس وحرق الدهون',
      amount: '500 ج.م',
      method: 'إنستاباي',
      date: 'أمس',
    },
  ]);

  const handleAction = (id: string, accepted: boolean) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="طلبات الاشتراك الجديدة" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {requests.length === 0 ? (
          <Card variant="white" style={styles.emptyCard}>
            <UserPlus size={48} color={colors.mutedIcon} />
            <Text style={styles.emptyTitle}>لا توجد طلبات معلقة</Text>
            <Text style={styles.emptyDesc}>جميع طلبات الاشتراك تم مراجعتها وقبولها.</Text>
          </Card>
        ) : (
          requests.map((req) => (
            <Card key={req.id} variant="white" style={styles.requestCard}>
              <View style={styles.reqHeader}>
                <Avatar name={req.traineeName} size={48} />
                <View style={styles.headerText}>
                  <Text style={styles.traineeName}>{req.traineeName}</Text>
                  <Text style={styles.planName}>{req.planName}</Text>
                </View>
                <Text style={styles.amount}>{req.amount}</Text>
              </View>

              <View style={styles.methodRow}>
                <Wallet size={16} color={colors.orange} />
                <Text style={styles.methodText}>طريقة الدفع: {req.method} ({req.date})</Text>
              </View>

              <View style={styles.receiptBox}>
                <FileText size={20} color={colors.mutedIcon} />
                <Text style={styles.receiptText}>إيصال التحويل مرفق ومطابق</Text>
              </View>

              <View style={styles.actionRow}>
                <Button
                  title="رفض"
                  variant="outline"
                  size="sm"
                  onPress={() => handleAction(req.id, false)}
                  style={styles.btnFlex}
                  textStyle={{ color: colors.danger }}
                />
                <Button
                  title="قبول وتفعيل الاشتراك"
                  variant="primary"
                  size="sm"
                  onPress={() => handleAction(req.id, true)}
                  style={styles.btnFlex}
                />
              </View>
            </Card>
          ))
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
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  emptyTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
  },
  emptyDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
  },
  requestCard: {
    gap: spacing.md,
  },
  reqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  traineeName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  planName: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  amount: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.green,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  methodText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
    color: colors.navy,
  },
  receiptBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.bg,
    padding: spacing.sm,
    borderRadius: radius.input,
  },
  receiptText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  btnFlex: {
    flex: 1,
  },
});
