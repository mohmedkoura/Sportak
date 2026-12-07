import React, { useState } from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle2 } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';

type Props = NativeStackScreenProps<RootStackParamList, 'AddPlan'>;

export const AddPlanScreen: React.FC<Props> = ({ navigation }) => {
  const [planName, setPlanName] = useState('');
  const [price, setPrice] = useState('');
  const [period, setPeriod] = useState('');
  const [features, setFeatures] = useState('');

  const handleSave = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="إضافة أو تعديل باقة تدريب" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card variant="white" style={styles.formCard}>
          <Input
            label="اسم الباقة"
            placeholder="مثال: باقة التحول السريع"
            value={planName}
            onChangeText={setPlanName}
          />
          <Input
            label="السعر (بالجنيه المصري)"
            placeholder="مثال: 800"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
          />
          <Input
            label="مدة الباقة"
            placeholder="مثال: شهر أو 3 شهور"
            value={period}
            onChangeText={setPeriod}
          />
          <Input
            label="مميزات الباقة (مفصولة بفاصلة)"
            placeholder="مثال: برنامج تمرين مخصص, متابعة يومية, شات خاص"
            value={features}
            onChangeText={setFeatures}
            multiline
            style={{ height: 80, textAlignVertical: 'top' }}
          />

          <Button
            title="حفظ الباقة ونشرها"
            variant="primary"
            icon={<CheckCircle2 size={20} color={colors.white} />}
            onPress={handleSave}
            style={styles.submitBtn}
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
  formCard: {
    gap: spacing.sm,
  },
  submitBtn: {
    marginTop: spacing.md,
  },
});
