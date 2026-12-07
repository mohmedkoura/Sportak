import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, fontSize, spacing, radius } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

export interface PlaceholderScreenProps {
  title: string;
  screenNumber: string;
  subtitle?: string;
  navigation?: any;
}

export const PlaceholderScreen: React.FC<PlaceholderScreenProps> = ({
  title,
  screenNumber,
  subtitle = 'شاشة مؤقتة - جاري العمل عليها',
  navigation,
}) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title={title}
        onBack={navigation?.canGoBack() ? () => navigation.goBack() : undefined}
      />
      <ScrollView contentContainerStyle={styles.container}>
        <Card variant="white" style={styles.card}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Screen {screenNumber}</Text>
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          <View style={styles.divider} />
          <Text style={styles.infoText}>
            هذه الشاشة مجهزة كـ Placeholder وستتصل بالمسار المخصص لها في Navigation.
          </Text>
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
  container: {
    padding: spacing.screenX,
    justifyContent: 'center',
    alignItems: 'center',
    flexGrow: 1,
  },
  card: {
    width: '100%',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  badge: {
    backgroundColor: colors.orangeSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.chip,
  },
  badgeText: {
    fontFamily: fonts.headingBold,
    color: colors.orange,
    fontSize: fontSize.sm,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h1,
    color: colors.navy,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fonts.bodySemi,
    fontSize: fontSize.md,
    color: colors.muted,
    textAlign: 'center',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: colors.line,
    marginVertical: spacing.sm,
  },
  infoText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
