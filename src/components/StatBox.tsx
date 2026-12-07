import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';

export interface StatBoxProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  variant?: 'white' | 'orangeSoft' | 'navy';
  style?: StyleProp<ViewStyle>;
}

export const StatBox: React.FC<StatBoxProps> = ({
  label,
  value,
  icon,
  variant = 'white',
  style,
}) => {
  const getContainerStyle = (): ViewStyle => {
    switch (variant) {
      case 'orangeSoft':
        return { backgroundColor: colors.orangeSoft };
      case 'navy':
        return { backgroundColor: colors.navy };
      case 'white':
      default:
        return { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line };
    }
  };

  const getTextColor = (): { title: string; subtitle: string } => {
    if (variant === 'navy') {
      return { title: colors.white, subtitle: colors.orangeSoft };
    }
    return { title: colors.navy, subtitle: colors.muted };
  };

  const textColor = getTextColor();

  return (
    <View style={[styles.box, getContainerStyle(), style]}>
      {icon && <View style={styles.iconWrapper}>{icon}</View>}
      <Text style={[styles.value, { color: textColor.title }]} numberOfLines={1}>{value}</Text>
      <Text style={[styles.label, { color: textColor.subtitle }]} numberOfLines={1}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    flex: 1,
    borderRadius: radius.card,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minWidth: 95,
    flexShrink: 1,
  },
  iconWrapper: {
    marginBottom: 2,
  },
  value: {
    fontFamily: fonts.heading,
    fontSize: fontSize.lg,
    textAlign: 'center',
  },
  label: {
    fontFamily: fonts.bodySemi,
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
});
