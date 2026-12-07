import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp, TouchableOpacity } from 'react-native';
import { colors, radius, shadow, spacing } from '../theme/tokens';

export interface CardProps {
  children: React.ReactNode;
  variant?: 'white' | 'navy' | 'orangeSoft' | 'greenSoft' | 'outlined';
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'white',
  onPress,
  style,
}) => {
  const getVariantStyle = (): ViewStyle => {
    switch (variant) {
      case 'navy':
        return { backgroundColor: colors.navy };
      case 'orangeSoft':
        return { backgroundColor: colors.orangeSoft };
      case 'greenSoft':
        return { backgroundColor: colors.greenSoft };
      case 'outlined':
        return { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line };
      case 'white':
      default:
        return { backgroundColor: colors.card };
    }
  };

  const Component = onPress ? TouchableOpacity : View;

  return (
    <Component
      activeOpacity={onPress ? 0.85 : 1}
      onPress={onPress}
      style={[
        styles.card,
        shadow.card,
        getVariantStyle(),
        style,
      ]}
    >
      {children}
    </Component>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    padding: spacing.lg,
  },
});
