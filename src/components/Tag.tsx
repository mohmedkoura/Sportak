import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp, TextStyle } from 'react-native';
import { colors, fonts, fontSize, radius } from '../theme/tokens';

export type TagVariant = 'orange' | 'green' | 'navy' | 'muted' | 'danger';

export interface TagProps {
  label: string;
  variant?: TagVariant;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Tag: React.FC<TagProps> = ({
  label,
  variant = 'orange',
  icon,
  style,
  textStyle,
}) => {
  const getStyles = (): { bg: ViewStyle; text: TextStyle } => {
    switch (variant) {
      case 'green':
        return {
          bg: { backgroundColor: colors.greenSoft },
          text: { color: colors.green },
        };
      case 'navy':
        return {
          bg: { backgroundColor: colors.navy },
          text: { color: colors.white },
        };
      case 'muted':
        return {
          bg: { backgroundColor: colors.chipBg },
          text: { color: colors.muted },
        };
      case 'danger':
        return {
          bg: { backgroundColor: '#FDE8E8' },
          text: { color: colors.danger },
        };
      case 'orange':
      default:
        return {
          bg: { backgroundColor: colors.orangeSoft },
          text: { color: colors.orange },
        };
    }
  };

  const currentStyles = getStyles();

  return (
    <View style={[styles.tag, currentStyles.bg, style]}>
      {icon}
      <Text style={[styles.text, currentStyles.text, textStyle]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  tag: {
    borderRadius: radius.chip,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
  },
});
