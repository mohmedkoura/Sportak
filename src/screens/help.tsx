import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HelpCircle, MessageCircle, Mail, ChevronRight, Search } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { ScreenHeader } from '../components/ScreenHeader';
import { Input } from '../components/Input';
import { supportRepo } from '../data/repository';
import { FAQItem } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Help'>;

export const HelpScreen: React.FC<Props> = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const [faqItems, setFaqItems] = useState<FAQItem[]>([]);

  useEffect(() => {
    let active = true;
    supportRepo.getFaqItems(query).then((items) => {
      if (active) setFaqItems(items);
    });
    return () => {
      active = false;
    };
  }, [query]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="المساعدة"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerCard}>
          <Search size={24} color={colors.mutedIcon} style={styles.searchIcon} />
          <Text style={styles.headerTitle}>كيف يمكننا مساعدتك؟</Text>
          <Text style={styles.headerSubtitle}>ابحث في الأسئلة الشائعة أو تواصل معنا</Text>
          <View style={styles.searchWrapper}>
            <Input
              placeholder="ابحث عن سؤال..."
              value={query}
              onChangeText={setQuery}
              rightIcon={<Search size={20} color={colors.mutedIcon} />}
              containerStyle={{ marginBottom: 0 }}
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>الأسئلة الشائعة</Text>

        <View style={styles.faqList}>
          {faqItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              activeOpacity={0.85}
              style={styles.faqWrapper}
            >
              <Card variant="white" style={styles.faqCard}>
                <View style={styles.faqRow}>
                  <View style={styles.faqIconWrapper}>
                    <HelpCircle size={22} color={colors.navy} />
                  </View>
                  <View style={styles.faqContent}>
                    <Text style={styles.faqQuestion}>{item.question}</Text>
                    <Text style={styles.faqAnswer}>{item.answer}</Text>
                  </View>
                  <ChevronRight size={22} color={colors.mutedIcon} />
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.contactSection}>
          <Text style={styles.contactTitle}>لم تجد إجابتك؟</Text>
          <Text style={styles.contactSubtitle}>تواصل معنا مباشرة</Text>
          <View style={styles.contactButtons}>
            <TouchableOpacity style={[styles.contactBtn, styles.chatBtn]}>
              <MessageCircle size={22} color={colors.white} />
              <Text style={styles.contactBtnText}>الشات المباشر</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.contactBtn, styles.emailBtn]}>
              <Mail size={22} color={colors.white} />
              <Text style={styles.contactBtnText}>البريد الإلكتروني</Text>
            </TouchableOpacity>
          </View>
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
  headerCard: {
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.navy,
    borderRadius: radius.card,
  },
  searchIcon: {
    backgroundColor: colors.orange,
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.white,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.orangeSoft,
    textAlign: 'center',
  },
  searchWrapper: {
    width: '100%',
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.navy,
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  faqList: {
    gap: spacing.sm,
  },
  faqWrapper: {},
  faqCard: {
    padding: spacing.md,
  },
  faqRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  faqIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: radius.chip,
    backgroundColor: colors.orangeSoft,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  faqContent: {
    flex: 1,
    gap: 4,
  },
  faqQuestion: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  faqAnswer: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    lineHeight: 20,
  },
  contactSection: {
    marginTop: spacing.md,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.navy,
    borderRadius: radius.card,
  },
  contactTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.white,
  },
  contactSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.orangeSoft,
    textAlign: 'center',
  },
  contactButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xs,
    width: '100%',
  },
  contactBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: radius.button,
  },
  chatBtn: {
    backgroundColor: colors.orange,
  },
  emailBtn: {
    backgroundColor: colors.navy,
    borderWidth: 1,
    borderColor: colors.orange,
  },
  contactBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.white,
  },
});