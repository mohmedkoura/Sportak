import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Dumbbell, Utensils, Play, ChevronRight, CheckCircle2 } from 'lucide-react-native';
import { RootStackParamList, TraineeTabParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Tag } from '../components/Tag';
import { programsRepo } from '../data/repository';
import { Program } from '../data/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TraineeTabParamList, 'MyProgram'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const MyProgramScreen: React.FC<Props> = ({ navigation }) => {
  const [program, setProgram] = useState<Program | null>(null);
  const [selectedDayKey, setSelectedDayKey] = useState('sat');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      programsRepo
        .getMyProgram()
        .then((data) => {
          if (active) {
            setProgram(data);
            if (data?.days.length) {
              setSelectedDayKey(data.days[0].key);
            }
          }
        })
        .catch(() => {
          if (active) setProgram(null);
        });
      return () => {
        active = false;
      };
    }, [])
  );

  if (!program) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Dumbbell size={64} color={colors.orange} />
          <Text style={styles.emptyTitle}>لا يوجد برنامج مخصص بعد</Text>
          <Text style={styles.emptySub}>
            عند اشتراكك مع كابتن وتجهيز جدولك، سيظهر برنامجك التدريبي هنا.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const days = program.days;
  const selectedDay = days.find((d) => d.key === selectedDayKey) ?? days[0];
  const exercises = selectedDay?.exercises ?? [];
  const completedCount = exercises.filter((e) => e.completed).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.pageTitle}>برنامجي الرياضي</Text>

          {/* Quick Switch Button to Meal Plan */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('MealPlan')}
            style={styles.mealPlanBtn}
          >
            <Utensils size={18} color={colors.orange} />
            <Text style={styles.mealPlanBtnText}>خطة الأكل</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Days Horizontal Scroll */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.daysRow}>
            {days.map((day) => {
              const isSelected = selectedDayKey === day.key;
              return (
                <TouchableOpacity
                  key={day.key}
                  activeOpacity={0.8}
                  onPress={() => setSelectedDayKey(day.key)}
                  style={[styles.dayCard, isSelected && styles.selectedDayCard]}
                >
                  <Text style={[styles.dayName, isSelected && styles.selectedDayName]}>
                    {day.name}
                  </Text>
                  <Text style={[styles.dayLabel, isSelected && styles.selectedDayLabel]}>
                    {day.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Today Workout Summary Header */}
          <Card variant="navy" style={styles.workoutHeaderCard}>
            <View style={styles.workoutTitleRow}>
              <View>
                <Tag label="يوم التدريب" variant="orange" />
                <Text style={styles.workoutTitle}>
                  {selectedDay?.workoutTitle ?? selectedDay?.label ?? ''}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => navigation.navigate('TodayWorkout')}
                style={styles.startBtn}
              >
                <Play size={20} color={colors.navy} fill={colors.navy} />
                <Text style={styles.startBtnText}>ابدأ</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.workoutSub}>
              {exercises.length} تمارين • المكتمل: {completedCount} من {exercises.length}
            </Text>
          </Card>

          {/* Exercise List */}
          <Text style={styles.sectionTitle}>قائمة تمارين اليوم</Text>
          <View style={styles.exerciseList}>
            {exercises.map((ex, index) => (
              <TouchableOpacity
                key={ex.id}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('ExerciseDetails', { exerciseId: ex.id })}
              >
                <Card variant="white" style={styles.exerciseCard}>
                  <View style={styles.exIndexBox}>
                    <Text style={styles.exIndexText}>{index + 1}</Text>
                  </View>

                  <View style={styles.exInfo}>
                    <Text style={styles.exName}>{ex.name}</Text>
                    <Text style={styles.exSets}>{ex.sets}</Text>
                  </View>

                  {ex.completed ? (
                    <CheckCircle2 size={24} color={colors.green} />
                  ) : (
                    <ChevronRight size={22} color={colors.mutedIcon} />
                  )}
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  pageTitle: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h1,
    color: colors.navy,
  },
  mealPlanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.orangeSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.chip,
  },
  mealPlanBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
    color: colors.orange,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  emptyTitle: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h1,
    color: colors.navy,
    textAlign: 'center',
  },
  emptySub: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 24,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.xs,
    paddingBottom: spacing.navHeight + 20,
    gap: spacing.md,
  },
  daysRow: {
    gap: spacing.xs,
    paddingVertical: 4,
  },
  dayCard: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
    minWidth: 80,
  },
  selectedDayCard: {
    borderColor: colors.orange,
    backgroundColor: colors.orangeSoft,
  },
  dayName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.sm,
    color: colors.navy,
  },
  selectedDayName: {
    color: colors.orange,
  },
  dayLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
    marginTop: 2,
  },
  selectedDayLabel: {
    color: colors.navy,
    fontFamily: fonts.bodyBold,
  },
  workoutHeaderCard: {
    gap: spacing.xs,
  },
  workoutTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workoutTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.white,
    marginTop: 4,
  },
  workoutSub: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.orangeSoft,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.button,
  },
  startBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.navy,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
    textAlign: 'right',
  },
  exerciseList: {
    gap: spacing.sm,
  },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  exIndexBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  exIndexText: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  exInfo: {
    flex: 1,
    gap: 2,
  },
  exName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  exSets: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
});
