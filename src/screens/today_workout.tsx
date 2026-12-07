import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Dumbbell, CheckCircle2, Circle } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';

type Props = NativeStackScreenProps<RootStackParamList, 'TodayWorkout'>;

export const TodayWorkoutScreen: React.FC<Props> = ({ navigation }) => {
  const [exercises, setExercises] = useState([
    { id: '1', name: 'تمرين بنش بريس بالبار', sets: '4 مجموعات', reps: '10 تكرارات', completed: true },
    { id: '2', name: 'تمرين تجميع انكلين بالدمبلز', sets: '3 مجموعات', reps: '12 تكرار', completed: false },
    { id: '3', name: 'تمرين تفتيح بالدمبلز', sets: '3 مجموعات', reps: '15 تكرار', completed: false },
  ]);

  const toggleExercise = (id: string) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.id === id ? { ...ex, completed: !ex.completed } : ex))
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="تمرين النهاردة (الصدر والجوانح)" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {exercises.map((ex) => (
          <TouchableOpacity
            key={ex.id}
            activeOpacity={0.85}
            onPress={() => toggleExercise(ex.id)}
          >
            <Card variant="white" style={styles.exerciseCard}>
              <View style={styles.exInfo}>
                <Dumbbell size={22} color={colors.orange} />
                <View>
                  <Text style={styles.exName}>{ex.name}</Text>
                  <Text style={styles.exDetails}>{ex.sets} • {ex.reps}</Text>
                </View>
              </View>
              {ex.completed ? (
                <CheckCircle2 size={24} color={colors.green} />
              ) : (
                <Circle size={24} color={colors.mutedIcon} />
              )}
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
    gap: spacing.sm,
  },
  exerciseCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  exName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  exDetails: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
});
