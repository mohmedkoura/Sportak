import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Plus, Trash2, CheckCircle2 } from 'lucide-react-native';
import { CaptainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';

type Props = CompositeScreenProps<
  BottomTabScreenProps<CaptainTabParamList, 'BuildProgram'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const BuildProgramScreen: React.FC<Props> = ({ navigation }) => {
  const [programTitle, setProgramTitle] = useState('');
  const [traineeName, setTraineeName] = useState('');
  const [exercises, setExercises] = useState([
    { id: '1', name: 'تمرين بنش بريس', sets: '4 مجموعات', reps: '10 تكرارات' },
    { id: '2', name: 'تمرين ظهر بار عريض', sets: '4 مجموعات', reps: '12 تكرار' },
  ]);

  const handleAddExercise = () => {
    navigation.navigate('AddExercise');
  };

  const handleSaveProgram = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="إنشاء برنامج تمرين وتغذية" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card variant="white" style={styles.formCard}>
          <Input
            label="عنوان البرنامج"
            placeholder="مثال: برنامج التضخيم الأسبوعي"
            value={programTitle}
            onChangeText={setProgramTitle}
          />
          <Input
            label="اسم المتدرب المستهدف"
            placeholder="اختر المتدرب أو اكتب اسمه"
            value={traineeName}
            onChangeText={setTraineeName}
          />
        </Card>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>تمارين الجدول (الأيام)</Text>
          <Button
            title="إضافة تمرين جديد"
            variant="outline"
            size="sm"
            icon={<Plus size={16} color={colors.navy} />}
            onPress={handleAddExercise}
          />
        </View>

        {exercises.map((ex, index) => (
          <Card key={ex.id} variant="white" style={styles.exerciseCard}>
            <View style={styles.exerciseInfo}>
              <View style={styles.numberBadge}>
                <Text style={styles.numberText}>{index + 1}</Text>
              </View>
              <View>
                <Text style={styles.exerciseName}>{ex.name}</Text>
                <Text style={styles.exerciseDetails}>{ex.sets} • {ex.reps}</Text>
              </View>
            </View>
            <TouchableOpacity activeOpacity={0.7} onPress={() => setExercises(prev => prev.filter(item => item.id !== ex.id))}>
              <Trash2 size={20} color={colors.danger} />
            </TouchableOpacity>
          </Card>
        ))}

        <Button
          title="حفظ وإرسال البرنامج للمتدرب"
          variant="primary"
          icon={<CheckCircle2 size={20} color={colors.white} />}
          onPress={handleSaveProgram}
          style={styles.saveBtn}
        />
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
  formCard: {
    gap: spacing.xs,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
  },
  exerciseCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  numberBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberText: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.sm,
    color: colors.navy,
  },
  exerciseName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  exerciseDetails: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  saveBtn: {
    marginTop: spacing.md,
  },
});
