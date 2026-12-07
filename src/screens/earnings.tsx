import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Wallet } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { StatBox } from '../components/StatBox';

type Props = NativeStackScreenProps<RootStackParamList, 'Earnings'>;

export const EarningsScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="أرباحي والمحفظة المالية" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Total Earnings Hero Card */}
        <Card variant="navy" style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <Text style={styles.heroLabel}>الرصيد المتاح للسحب</Text>
            <Wallet size={24} color={colors.orangeSoft} />
          </View>
          <Text style={styles.heroVal}>4,800 ج.م</Text>
          <Button
            title="طلب سحب الأرباح"
            variant="primary"
            size="sm"
            onPress={() => {}}
            style={styles.withdrawBtn}
          />
        </Card>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatBox label="هذا الشهر" value="4,800 ج.م" variant="white" />
          <StatBox label="الشهر السابق" value="3,600 ج.م" variant="white" />
        </View>

        <Text style={styles.sectionTitle}>سجل التحويلات المالية</Text>

        <Card variant="white" style={styles.txCard}>
          <View style={styles.txHeader}>
            <View>
              <Text style={styles.txTitle}>اشتراك متدرب: محمود حسن</Text>
              <Text style={styles.txDate}>15 يناير 2025 • فودافون كاش</Text>
            </View>
            <Text style={styles.txAmount}>+800 ج.م</Text>
          </View>
        </Card>

        <Card variant="white" style={styles.txCard}>
          <View style={styles.txHeader}>
            <View>
              <Text style={styles.txTitle}>اشتراك متدرب: عمر خالد</Text>
              <Text style={styles.txDate}>12 يناير 2025 • إنستاباي</Text>
            </View>
            <Text style={styles.txAmount}>+500 ج.م</Text>
          </View>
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
  heroCard: {
    gap: spacing.sm,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.orangeSoft,
  },
  heroVal: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.display,
    color: colors.white,
  },
  withdrawBtn: {
    marginTop: spacing.xs,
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
  txCard: {
    gap: 4,
  },
  txHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  txTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  txDate: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  txAmount: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.green,
  },
});
