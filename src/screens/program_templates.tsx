import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FileText, Plus, ChevronRight } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';

type Props = NativeStackScreenProps<RootStackParamList, 'ProgramTemplates'>;

export const ProgramTemplatesScreen: React.FC<Props> = ({ navigation }) => {
  const [templates] = useState([
    { id: '1', title: 'قالب التضخيم العضلي الشامل', category: 'كمال أجسام', exercisesCount: 6 },
    { id: '2', title: 'قالب حرق الدهون والتنشيف', category: 'تخسيس وفتنس', exercisesCount: 5 },
    { id: '3', title: 'قالب القوة البدنية (باورليفتنج)', category: 'قوة', exercisesCount: 4 },
  ]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="قوالب البرامج الجاهزة"
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('CaptainTabs', { screen: 'BuildProgram' } as any)}>
            <Plus size={22} color={colors.navy} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {templates.map((tpl) => (
          <TouchableOpacity
            key={tpl.id}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('CaptainTabs', { screen: 'BuildProgram' } as any)}
          >
            <Card variant="white" style={styles.tplCard}>
              <View style={styles.iconBox}>
                <FileText size={22} color={colors.orange} />
              </View>
              <View style={styles.tplTextGroup}>
                <Text style={styles.tplTitle}>{tpl.title}</Text>
                <Text style={styles.tplSubtitle}>{tpl.category} • {tpl.exercisesCount} تمارين</Text>
              </View>
              <ChevronRight size={20} color={colors.mutedIcon} />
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
  tplCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tplTextGroup: {
    flex: 1,
    gap: 2,
  },
  tplTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  tplSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
});
