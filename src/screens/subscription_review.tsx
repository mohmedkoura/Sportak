import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle2, ArrowLeft, Smartphone, CreditCard } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Avatar } from '../components/Avatar';
import { ScreenHeader } from '../components/ScreenHeader';
import { captainsRepo, subscriptionsRepo } from '../data/repository';
import { Plan } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'SubscriptionReview'>;

export const SubscriptionReviewScreen: React.FC<Props> = ({ navigation, route }) => {
  const planId = route.params?.planId || '';
  const [paymentMethod, setPaymentMethod] = useState<'vodafone' | 'instapay'>('vodafone');
  const [planDetails, setPlanDetails] = useState<(Plan & { captainName: string }) | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    if (planId) {
      captainsRepo.getPlanById(planId).then((data) => {
        if (active) setPlanDetails(data);
      });
    }
    return () => {
      active = false;
    };
  }, [planId]);

  const handleProceedToPayment = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await subscriptionsRepo.create({ planId, paymentMethod });
      navigation.navigate('Payment', { planId });
    } finally {
      setSubmitting(false);
    }
  };

  const captainName = planDetails?.captainName || '—';
  const planName = planDetails?.name || '—';
  const period = planDetails?.period || '—';
  const priceText = planDetails ? `${planDetails.price} ج.م` : '—';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="تأكيد ملخص الاشتراك" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Order Summary Card */}
        <Card variant="white" style={styles.summaryCard}>
          <Text style={styles.cardSectionTitle}>ملخص الطلب</Text>

          <View style={styles.captainRow}>
            <Avatar name={captainName} size={48} isVerified={Boolean(planDetails)} />
            <View style={styles.captainInfo}>
              <Text style={styles.captainName}>{captainName}</Text>
              <Text style={styles.planName}>{planName}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>المدة:</Text>
            <Text style={styles.priceValText}>{period}</Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>سعر الباقة:</Text>
            <Text style={styles.priceValText}>{priceText}</Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>رسوم المنصة وتأكيد الاشتراك:</Text>
            <Text style={styles.freeText}>مجاناً</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>المبلغ الإجمالي المطلوب تحويله:</Text>
            <Text style={styles.totalVal}>{priceText}</Text>
          </View>
        </Card>

        {/* Payment Method Selection */}
        <Text style={styles.sectionTitle}>اختر طريقة التحويل</Text>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setPaymentMethod('vodafone')}
        >
          <Card
            variant={paymentMethod === 'vodafone' ? 'orangeSoft' : 'white'}
            style={[styles.methodCard, paymentMethod === 'vodafone' && styles.selectedMethodCard]}
          >
            <Smartphone size={28} color={colors.orange} />
            <View style={styles.methodInfo}>
              <Text style={styles.methodTitle}>فودافون كاش (Vodafone Cash)</Text>
              <Text style={styles.methodSub}>تحويل مباشر عبر محفظة فودافون كاش</Text>
            </View>
            {paymentMethod === 'vodafone' && <CheckCircle2 size={22} color={colors.orange} />}
          </Card>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setPaymentMethod('instapay')}
        >
          <Card
            variant={paymentMethod === 'instapay' ? 'orangeSoft' : 'white'}
            style={[styles.methodCard, paymentMethod === 'instapay' && styles.selectedMethodCard]}
          >
            <CreditCard size={28} color={colors.navy} />
            <View style={styles.methodInfo}>
              <Text style={styles.methodTitle}>إنستاباي (InstaPay)</Text>
              <Text style={styles.methodSub}>تحويل لحظي عبر تطبيق إنستاباي</Text>
            </View>
            {paymentMethod === 'instapay' && <CheckCircle2 size={22} color={colors.orange} />}
          </Card>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="المتابعة لخطوات التحويل والدفع"
          onPress={handleProceedToPayment}
          variant="primary"
          loading={submitting}
          disabled={submitting}
          icon={<ArrowLeft size={20} color={colors.white} />}
          iconPosition="left"
        />
      </View>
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
    paddingTop: spacing.xs,
    paddingBottom: 100,
    gap: spacing.md,
  },
  summaryCard: {
    gap: spacing.sm,
  },
  cardSectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.navy,
  },
  captainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  captainInfo: {
    flex: 1,
    gap: 2,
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
  divider: {
    height: 1,
    backgroundColor: colors.line,
    marginVertical: 4,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  priceValText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.navy,
  },
  freeText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.green,
  },
  totalLabel: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  totalVal: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h1,
    color: colors.orange,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.navy,
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 2,
    borderColor: colors.line,
  },
  selectedMethodCard: {
    borderColor: colors.orange,
  },
  methodInfo: {
    flex: 1,
    gap: 2,
  },
  methodTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  methodSub: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: spacing.screenX,
    paddingVertical: spacing.md,
  },
});
