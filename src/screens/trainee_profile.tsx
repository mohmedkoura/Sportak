import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MessageSquare, Star } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { StatBox } from '../components/StatBox';

type Props = NativeStackScreenProps<RootStackParamList, 'TraineeProfile'>;

export const TraineeProfileScreen: React.FC<Props> = ({ navigation, route }) => {
  const params = route.params as { traineeId?: string } | undefined;
  const traineeId = params?.traineeId ?? 'trainee_1';

  const [trainee] = useState({
    id: traineeId,
    name: 'أحمد محمود',
    phone: '01012345678',
    email: 'ahmed@example.com',
    age: 26,
    weight: '78 كجم',
    height: '175 سم',
    goal: 'تضخيم العضلات وزيادة القوة',
    planName: 'باقة تضخيم العضلات (3 شهور)',
    startDate: '2025-01-01',
    endDate: '2025-04-01',
    adherence: 88,
    status: 'نشط',
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="ملف المتدرب" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <Card variant="white" style={styles.profileCard}>
          <Avatar name={trainee.name} size={72} />
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{trainee.name}</Text>
            <Text style={styles.subText}>{trainee.goal}</Text>
            <Text style={styles.planBadgeText}>{trainee.planName}</Text>
          </View>
        </Card>

        {/* Stats Grid */}
        <View style={styles.statsRow}>
          <StatBox label="الوزن الحالي" value={trainee.weight} variant="white" />
          <StatBox label="الطول" value={trainee.height} variant="white" />
          <StatBox label="نسبة الالتزام" value={`${trainee.adherence}%`} variant="orangeSoft" />
        </View>

        {/* Details Section */}
        <Text style={styles.sectionTitle}>معلومات الاشتراك والاتصال</Text>
        <Card variant="white" style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailVal}>{trainee.phone}</Text>
            <Text style={styles.detailLabel}>رقم الموبايل:</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailVal}>{trainee.email}</Text>
            <Text style={styles.detailLabel}>البريد الإلكتروني:</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailVal}>{trainee.age} سنة</Text>
            <Text style={styles.detailLabel}>العمر:</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailVal}>{trainee.startDate} إلى {trainee.endDate}</Text>
            <Text style={styles.detailLabel}>فترة الاشتراك:</Text>
          </View>
        </Card>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <Button
            title="متابعة تقدم المتدرب والقياسات"
            variant="outline"
            onPress={() => navigation.navigate('TraineeProgress', { traineeId })}
          />
          <Button
            title="فتح محادثة خاصة"
            variant="navy"
            icon={<MessageSquare size={18} color={colors.white} />}
            onPress={() => navigation.navigate('ChatThread', { chatId: `chat_${traineeId}`, recipientName: trainee.name })}
          />
          <Button
            title="تقييم المتدرب"
            variant="secondary"
            icon={<Star size={18} color={colors.orange} />}
            onPress={() => navigation.navigate('RateTrainee', { traineeId })}
          />
        </View>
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
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  profileInfo: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
  },
  subText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  planBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
    color: colors.orange,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  detailsCard: {
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  detailLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  detailVal: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.navy,
  },
  actionsContainer: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
