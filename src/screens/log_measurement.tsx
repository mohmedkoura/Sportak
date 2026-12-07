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

type Props = NativeStackScreenProps<RootStackParamList, 'LogMeasurement'>;

export const LogMeasurementScreen: React.FC<Props> = ({ navigation }) => {
  const [weight, setWeight] = useState('');
  const [chest, setChest] = useState('');
  const [waist, setWaist] = useState('');
  const [notes, setNotes] = useState('');

  const handleSave = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="تسجيل القياسات الأسبوعية" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card variant="white" style={styles.formCard}>
          <Input
            label="الوزن الحالي (كجم)"
            placeholder="مثال: 78.5"
            value={weight}
            onChangeText={setWeight}
            keyboardType="numeric"
          />
          <Input
            label="محيط الصدر (سم)"
            placeholder="مثال: 105"
            value={chest}
            onChangeText={setChest}
            keyboardType="numeric"
          />
          <Input
            label="محيط الوسط (سم)"
            placeholder="مثال: 82"
            value={waist}
            onChangeText={setWaist}
            keyboardType="numeric"
          />
          <Input
            label="ملاحظات أسبوعية للكابتن"
            placeholder="كيف شعرت هذا الأسبوع؟ التزامك بالدايت؟"
            value={notes}
            onChangeText={setNotes}
            multiline
            style={{ height: 90, textAlignVertical: 'top' }}
          />

          <Button
            title="حفظ وإرسال القياسات"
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
