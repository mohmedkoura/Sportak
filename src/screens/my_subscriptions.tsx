import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Dumbbell, ChevronRight, ShieldCheck } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';

type Props = NativeStackScreenProps<RootStackParamList, 'MySubscriptions'>;

export const MySubscriptionsScreen: React.FC<Props> = ({ navigation }) => {
  const subscriptions = [
    {
      id: 'sub_1',
      captainName: 'كابتن أحمد محمد',
      planName: 'باقة التضخيم العضلي الشامل',
      status: 'نشط',
      endDate: '2025-04-01',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="اشتراكاتي الحالية" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {subscriptions.map((sub) => (
          <TouchableOpacity
            key={sub.id}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('SubscriptionDetails', { subscriptionId: sub.id })}
          >
            <Card variant="white" style={styles.subCard}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.captainName}>{sub.captainName}</Text>
                  <Text style={styles.planName}>{sub.planName}</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{sub.status}</Text>
                </View>
              </View>
              <View style={styles.footerRow}>
                <Text style={styles.dateText}>ينتهي في: {sub.endDate}</Text>
                <ChevronRight size={20} color={colors.mutedIcon} />
              </View>
            </Card>
          </TouchableOpacity>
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
  subCard: {
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  captainName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  planName: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  badge: {
    backgroundColor: colors.greenSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.chip,
  },
  badgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
    color: colors.green,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.sm,
  },
  dateText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
});
