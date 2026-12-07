import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Users, Search, MessageSquare } from 'lucide-react-native';
import { CaptainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { captainAccountRepo } from '../data/repository';
import { CaptainTraineeItem } from '../data/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<CaptainTabParamList, 'CaptainTrainees'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const CaptainTraineesScreen: React.FC<Props> = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('الكل');
  const [trainees, setTrainees] = useState<CaptainTraineeItem[]>([]);
  const [loading, setLoading] = useState(true);

  const statuses = ['الكل', 'نشط', 'متوقف', 'مكتمل'];

  useEffect(() => {
    loadTrainees();
  }, [selectedStatus, searchQuery]);

  const loadTrainees = async () => {
    try {
      setLoading(true);
      const data = await captainAccountRepo.listTrainees({
        query: searchQuery,
        statusLabel: selectedStatus,
      });
      setTrainees(data);
    } catch {
      setTrainees([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="متدربيني الحاليين" onBack={() => navigation.goBack()} />

      <View style={styles.container}>
        {/* Search & Filter Bar */}
        <View style={styles.searchRow}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color={colors.mutedIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="ابحث باسم المتدرب أو الهدف..."
              placeholderTextColor={colors.mutedIcon}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Status Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll} contentContainerStyle={styles.chipsContainer}>
          {statuses.map((status) => (
            <TouchableOpacity
              key={status}
              activeOpacity={0.8}
              onPress={() => setSelectedStatus(status)}
              style={[
                styles.chip,
                selectedStatus === status && styles.activeChip,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedStatus === status && styles.activeChipText,
                ]}
              >
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Trainees List */}
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {trainees.length === 0 ? (
            <Card variant="white" style={styles.emptyCard}>
              <Users size={48} color={colors.mutedIcon} />
              <Text style={styles.emptyTitle}>لا يوجد متدربين حالياً</Text>
              <Text style={styles.emptyDesc}>سوف تظهر قائمة المتدربين هنا فور قبول طلبات الاشتراك.</Text>
            </Card>
          ) : (
            trainees.map((trainee) => (
              <TouchableOpacity
                key={trainee.id}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('TraineeProfile', { traineeId: trainee.id })}
              >
                <Card variant="white" style={styles.traineeCard}>
                  <View style={styles.traineeHeader}>
                    <View style={styles.userInfo}>
                      <Avatar name={trainee.name} size={48} />
                      <View>
                        <Text style={styles.traineeName}>{trainee.name}</Text>
                        <Text style={styles.traineeGoal}>{trainee.goal} • {trainee.level}</Text>
                      </View>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor:
                            trainee.status === 'active'
                              ? colors.greenSoft
                              : trainee.status === 'paused'
                              ? colors.orangeSoft
                              : colors.card,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color:
                              trainee.status === 'active'
                                ? colors.green
                                : trainee.status === 'paused'
                                ? colors.orange
                                : colors.muted,
                          },
                        ]}
                      >
                        {trainee.status === 'active' ? 'نشط' : trainee.status === 'paused' ? 'متوقف' : 'مكتمل'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.progressSection}>
                    <View style={styles.progressInfo}>
                      <Text style={styles.progressLabel}>نسبة الالتزام البرنامج</Text>
                      <Text style={styles.progressVal}>{trainee.progress}%</Text>
                    </View>
                    <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${trainee.progress}%` }]} />
                    </View>
                  </View>

                  <View style={styles.cardActions}>
                    <Button
                      title="متابعة التقدم"
                      variant="outline"
                      size="sm"
                      onPress={() => navigation.navigate('TraineeProgress', { traineeId: trainee.id })}
                      style={styles.actionBtn}
                    />
                    <Button
                      title="محادثة"
                      variant="navy"
                      size="sm"
                      icon={<MessageSquare size={16} color={colors.white} />}
                      onPress={() => navigation.navigate('ChatThread', { chatId: `chat_${trainee.id}`, recipientName: trainee.name })}
                      style={styles.actionBtn}
                    />
                  </View>
                </Card>
              </TouchableOpacity>
            ))
          )}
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
    paddingHorizontal: spacing.screenX,
  },
  searchRow: {
    marginVertical: spacing.xs,
  },
  searchInputContainer: {
    height: 48,
    backgroundColor: colors.card,
    borderRadius: radius.input,
    borderWidth: 1.5,
    borderColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.navy,
    textAlign: 'right',
  },
  chipsScroll: {
    maxHeight: 50,
    marginVertical: spacing.xs,
  },
  chipsContainer: {
    gap: 8,
    alignItems: 'center',
    paddingRight: 2,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.chip,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  activeChip: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  chipText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.navy,
  },
  activeChipText: {
    color: colors.white,
  },
  listContent: {
    paddingBottom: spacing.navHeight + 20,
    paddingTop: spacing.xs,
    gap: spacing.md,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  emptyTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
  },
  emptyDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
  },
  traineeCard: {
    gap: spacing.md,
  },
  traineeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  traineeName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  traineeGoal: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.chip,
  },
  statusText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
  },
  progressSection: {
    gap: 6,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  progressVal: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.xs,
    color: colors.navy,
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.line,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.orange,
    borderRadius: 4,
  },
  cardActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionBtn: {
    flex: 1,
  },
});
