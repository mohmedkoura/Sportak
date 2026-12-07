import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Award, Plus, ShieldCheck } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

type Props = NativeStackScreenProps<RootStackParamList, 'CertificatesResults'>;

export const CertificatesResultsScreen: React.FC<Props> = ({ navigation }) => {
  const [certs] = useState([
    { id: '1', title: 'شهادة تدريب معتمدة من الاتحاد المصري', date: '2023' },
    { id: '2', title: 'دبلومة التغذية الرياضية المتقدمة', date: '2024' },
  ]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="الشهادات والنتايج السابقة"
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity activeOpacity={0.8} onPress={() => {}}>
            <Plus size={22} color={colors.navy} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>شهادات الاعتماد المهنية</Text>
        {certs.map((cert) => (
          <Card key={cert.id} variant="white" style={styles.certCard}>
            <View style={styles.certHeader}>
              <ShieldCheck size={24} color={colors.green} />
              <View style={styles.certTextGroup}>
                <Text style={styles.certTitle}>{cert.title}</Text>
                <Text style={styles.certDate}>سنة الإصدار: {cert.date}</Text>
              </View>
            </View>
          </Card>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: spacing.md }]}>معرض نتائج المتدربين (قبل وبعد)</Text>
        <Card variant="white" style={styles.galleryCard}>
          <Award size={40} color={colors.orange} />
          <Text style={styles.galleryTitle}>أضف صور تحولات المتدربين</Text>
          <Text style={styles.galleryDesc}>ارفع صور قبل وبعد لزيادة ثقة المتدربين الجدد في كفاءة برامجك.</Text>
          <Button title="إضافة صورة جديدة" variant="outline" size="sm" onPress={() => {}} style={{ marginTop: 8 }} />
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
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
    textAlign: 'right',
  },
  certCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  certHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  certTextGroup: {
    flex: 1,
    gap: 2,
  },
  certTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  certDate: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  galleryCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
  },
  galleryTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  galleryDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
    textAlign: 'center',
  },
});
