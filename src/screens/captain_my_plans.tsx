import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Plus, Check } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

type Props = NativeStackScreenProps<RootStackParamList, 'CaptainMyPlans'>;

export const CaptainMyPlansScreen: React.FC<Props> = ({ navigation }) => {
  const [plans, setPlans] = useState([
    { id: '1', name: 'باقة المتابعة الشهرية الشاملة', price: '800 ج.م', period: 'شهر', features: ['برنامج تمرين مخصص', 'متابعة تغذية يومية', 'تواصل عبر الشات'] },
    { id: '2', name: 'باقة الـ 3 شهور للتحول الجذري', price: '2000 ج.م', period: '3 شهور', features: ['برنامج تمرين وتغذية متكامل', 'تعديل اسبوعي', 'مكالمات فيديو أسبوعية'] },
  ]);

  const handleDeletePlan = (id: string) => {
    setPlans(prev => prev.filter(p => p.id !== id));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="باقاتي وأسعار التدريب"
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('AddPlan')}>
            <Plus size={22} color={colors.navy} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {plans.map((plan) => (
          <Card key={plan.id} variant="white" style={styles.planCard}>
            <View style={styles.planHeader}>
              <View>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={styles.planPeriod}>{plan.period}</Text>
              </View>
              <Text style={styles.planPrice}>{plan.price}</Text>
            </View>

            <View style={styles.featuresList}>
              {plan.features.map((feat, idx) => (
                <View key={idx} style={styles.featureRow}>
                  <Check size={16} color={colors.green} />
                  <Text style={styles.featureText}>{feat}</Text>
                </View>
              ))}
            </View>

            <View style={styles.cardActions}>
              <Button
                title="حذف الباقة"
                variant="outline"
                size="sm"
                onPress={() => handleDeletePlan(plan.id)}
                style={styles.actionBtn}
                textStyle={{ color: colors.danger }}
              />
              <Button
                title="تعديل الباقة"
                variant="navy"
                size="sm"
                onPress={() => navigation.navigate('AddPlan')}
                style={styles.actionBtn}
              />
            </View>
          </Card>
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
  planCard: {
    gap: spacing.md,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  planName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  planPeriod: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  planPrice: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.orange,
  },
  featuresList: {
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.navy,
  },
  cardActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionBtn: {
    flex: 1,
  },
});
