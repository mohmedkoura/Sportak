import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image as ImageIcon } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { ScreenHeader } from '../components/ScreenHeader';
import { programsRepo } from '../data/repository';

type Props = NativeStackScreenProps<RootStackParamList, 'ExerciseDetails'>;

interface ExerciseDisplayData {
  id: string;
  name: string;
  sets: number | string;
  reps: number | string;
  restSeconds: number | string;
  coachNote: string;
  completed: boolean;
}

const EMPTY_EXERCISE: ExerciseDisplayData = {
  id: '',
  name: 'تفاصيل التمرين',
  sets: '—',
  reps: '—',
  restSeconds: '—',
  coachNote: 'لا توجد ملاحظات متاحة حالياً.',
  completed: false,
};

export const ExerciseDetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const exerciseId = route.params?.exerciseId;
  const [exercise, setExercise] = useState<ExerciseDisplayData>(EMPTY_EXERCISE);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!exerciseId) return;
    let isMounted = true;

    programsRepo
      .getExerciseById(exerciseId)
      .then((item) => {
        if (!isMounted || !item) return;
        setExercise({
          id: item.id,
          name: item.name,
          sets: item.sets ?? '—',
          reps: item.reps ?? '—',
          restSeconds: item.restSeconds ?? '—',
          coachNote: item.description || EMPTY_EXERCISE.coachNote,
          completed: item.completed,
        });
      })
      .catch(() => {
        if (isMounted) setExercise(EMPTY_EXERCISE);
      });

    return () => {
      isMounted = false;
    };
  }, [exerciseId]);

  const handleComplete = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      if (exerciseId) {
        await programsRepo.toggleExerciseCompleted(exerciseId);
      }
      navigation.goBack();
    } catch {
      navigation.goBack();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title={exercise.name} onBack={() => navigation.goBack()} />

      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Media Placeholder Box */}
          <View style={styles.mediaBox}>
            <ImageIcon size={28} color={colors.mutedIcon} />
            <Text style={styles.mediaText}>صورة أو فيديو من الكابتن</Text>
          </View>

          {/* 3 Stats Row: Sets / Reps / Rest */}
          <View style={styles.statsRow}>
            <Card variant="white" style={styles.statCard}>
              <Text style={styles.statValue}>{exercise.sets}</Text>
              <Text style={styles.statLabel}>مجموعات</Text>
            </Card>

            <Card variant="white" style={styles.statCard}>
              <Text style={styles.statValue}>{exercise.reps}</Text>
              <Text style={styles.statLabel}>عدات</Text>
            </Card>

            <Card variant="white" style={styles.statCard}>
              <Text style={styles.statValue}>
                {typeof exercise.restSeconds === 'number'
                  ? `${exercise.restSeconds} ث`
                  : exercise.restSeconds}
              </Text>
              <Text style={styles.statLabel}>راحة</Text>
            </Card>
          </View>

          {/* Coach Note */}
          <Text style={styles.noteText}>ملاحظة الكابتن: {exercise.coachNote}</Text>
        </ScrollView>

        {/* Bottom CTA */}
        <View style={styles.footer}>
          <Button
            title="تمام، خلّصت التمرين"
            onPress={handleComplete}
            variant="primary"
            loading={submitting}
          />
        </View>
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
    justifyContent: 'space-between',
  },
  scrollContent: {
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  mediaBox: {
    height: 170,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.line,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  mediaText: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.muted,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xs,
    gap: spacing.xs,
  },
  statValue: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h2,
    color: colors.navy,
    textAlign: 'center',
  },
  statLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
  },
  noteText: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.muted,
    textAlign: 'right',
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: spacing.screenX,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
  },
});
