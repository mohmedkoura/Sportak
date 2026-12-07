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

type Props = NativeStackScreenProps<RootStackParamList, 'AddExercise'>;

export const AddExerciseScreen: React.FC<Props> = ({ navigation }) => {
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [notes, setNotes] = useState('');

  const handleSave = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="إضافة تمرين جديد للجدول" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card variant="white" style={styles.formCard}>
          <Input
            label="اسم التمرين"
            placeholder="مثال: ديدليفت بار"
            value={exerciseName}
            onChangeText={setExerciseName}
          />
          <Input
            label="عدد المجموعات"
            placeholder="مثال: 4 مجموعات"
            value={sets}
            onChangeText={setSets}
          />
          <Input
            label="عدد التكرارات أو المدة"
            placeholder="مثال: 10 تكرارات أو 60 ثانية"
            value={reps}
            onChangeText={setReps}
          />
          <Input
            label="رابط فيديو الشرح (اختياري)"
            placeholder="رابط يوتيوب أو فيديو توضيحي"
            value={videoUrl}
            onChangeText={setVideoUrl}
          />
          <Input
            label="ملاحظات التمرين للكابتن أو المتدرب"
            placeholder="مثال: حافظ على استقامة الظهر..."
            value={notes}
            onChangeText={setNotes}
            multiline
            style={{ height: 90, textAlignVertical: 'top' }}
          />

          <Button
            title="حفظ وإضافة التمرين"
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
