import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle2, ArrowLeft } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Tag } from '../components/Tag';
import { ScreenHeader } from '../components/ScreenHeader';
import { captainsRepo } from '../data/repository';
import { Plan } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'CaptainPlans'>;

export const CaptainPlansScreen: React.FC<Props> = ({ navigation, route }) => {
  const captainId = route.params?.captainId || '';
  const [plans, setPlans] = useState<Plan[]>([]);
  const [captainName, setCaptainName] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState('');

  useEffect(() => {
    let active = true;
    if (captainId) {
      captainsRepo.getPlans(captainId).then((list) => {
        if (active) {
          setPlans(list);
          if (list.length > 0) setSelectedPlanId(list[0].id);
        }
      });
      captainsRepo.getById(captainId).then((cap) => {
        if (active && cap) setCaptainName(cap.name);
      });
    }
    return () => {
      active = false;
    };
  }, [captainId]);

  const handleSelectPlan = () => {
    if (!selectedPlanId) return;
    navigation.navigate('SubscriptionReview', { planId: selectedPlanId });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="باقات الكابتن والأسعار" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.headerSubtitle}>
          {captainName
            ? `اختر الباقة المناسبة لاحتياجاتك وابدأ رحلتك الآن مع ${captainName}`
            : 'اختر الباقة المناسبة لاحتياجاتك وابدأ رحلتك الآن'}
        </Text>

        {plans.length === 0 ? (
          <Card variant="white" style={styles.emptyCard}>
            <Text style={styles.planName}>لا توجد باقات متاحة حالياً</Text>
            <Text style={styles.headerSubtitle}>
              ستظهر باقات الكابتن هنا فور ربط التطبيق بالخادم.
            </Text>
          </Card>
        ) : (
          <View style={styles.plansList}>
            {plans.map((plan) => {
              const isSelected = selectedPlanId === plan.id;
              return (
                <TouchableOpacity
                  key={plan.id}
                  activeOpacity={0.9}
                  onPress={() => setSelectedPlanId(plan.id)}
                >
                  <Card
                    variant={isSelected ? 'orangeSoft' : 'white'}
                    style={[
                      styles.planCard,
                      isSelected && styles.selectedPlanCard,
                    ]}
                  >
                    <View style={styles.planHeader}>
                      <View style={styles.planTitleGroup}>
                        <Text style={styles.planName}>{plan.name}</Text>
                        {plan.popular && <Tag label="الأكثر مبيعاً" variant="orange" />}
                        {plan.discount && <Tag label={plan.discount} variant="green" />}
                      </View>

                      <Text style={styles.planPrice}>
                        {plan.priceLabel ?? `${plan.price} ج.م`}
                      </Text>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.featuresList}>
                      {plan.features.map((feat, idx) => (
                        <View key={idx} style={styles.featureRow}>
                          <CheckCircle2 size={18} color={isSelected ? colors.orange : colors.green} />
                          <Text style={styles.featureText}>{feat}</Text>
                        </View>
                      ))}
                    </View>
                  </Card>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Footer Confirm Button */}
      <View style={styles.footer}>
        <Button
          title="تأكيد الباقة والمتابعة للدفع"
          onPress={handleSelectPlan}
          variant="primary"
          disabled={!selectedPlanId}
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
  headerSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.xs,
  },
  plansList: {
    gap: spacing.md,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
  },
  planCard: {
    borderWidth: 2,
    borderColor: colors.line,
    gap: spacing.md,
  },
  selectedPlanCard: {
    borderColor: colors.orange,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  planTitleGroup: {
    flex: 1,
    gap: 4,
    alignItems: 'flex-start',
  },
  planName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
  },
  planPrice: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h1,
    color: colors.orange,
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
  },
  featuresList: {
    gap: 8,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.navy,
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
