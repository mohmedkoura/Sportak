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

type Props = NativeStackScreenProps<RootStackParamList, 'CaptainMealPlan'>;

export const CaptainMealPlanScreen: React.FC<Props> = ({ navigation }) => {
  const [mealPlanTitle, setMealPlanTitle] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');

  const handleSave = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="إنشاء خطة التغذية المخصصة" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card variant="white" style={styles.formCard}>
          <Input
            label="عنوان خطة الأكل"
            placeholder="مثال: نظام التخسيس عالي البروتين"
            value={mealPlanTitle}
            onChangeText={setMealPlanTitle}
          />
          <Input
            label="السعرات الحرارية اليومية المستهدفة"
            placeholder="مثال: 2500 سعرة"
            value={calories}
            onChangeText={setCalories}
            keyboardType="numeric"
          />
          <Input
            label="البروتين (جرام)"
            placeholder="مثال: 180 جم"
            value={protein}
            onChangeText={setProtein}
            keyboardType="numeric"
          />
          <Input
            label="الكاربوهيدرات (جرام)"
            placeholder="مثال: 250 جم"
            value={carbs}
            onChangeText={setCarbs}
            keyboardType="numeric"
          />
          <Input
            label="الدهون الصحية (جرام)"
            placeholder="مثال: 70 جم"
            value={fats}
            onChangeText={setFats}
            keyboardType="numeric"
          />

          <Button
            title="حفظ وإرسال خطة الأكل للمتدرب"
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
