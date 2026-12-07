import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors, fonts, fontSize, sizes } from '../theme/tokens';

export interface AvatarProps {
  name: string;
  size?: number;
  bg?: string;
  isVerified?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  size = sizes.avatar,
  bg = colors.navy,
  isVerified = false,
  style,
}) => {
  // Extract initials from Arabic name (first letters of first and last word if available)
  const getInitials = (fullName: string): string => {
    if (!fullName) return 'س';
    const parts = fullName.trim().split(' ');
    if (parts.length === 1) return parts[0].substring(0, 2);
    return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`;
  };

  const initials = getInitials(name);
  const calculatedFontSize = Math.max(fontSize.sm, size * 0.38);

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      <View
        style={[
          styles.circle,
          { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
        ]}
      >
        <Text style={[styles.initialsText, { fontSize: calculatedFontSize }]}>
          {initials}
        </Text>
      </View>
      {isVerified && (
        <View
          style={[
            styles.badge,
            {
              width: Math.max(12, size * 0.28),
              height: Math.max(12, size * 0.28),
              borderRadius: size * 0.14,
            },
          ]}
        >
          <Text style={styles.badgeCheck}>✓</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circle: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    fontFamily: fonts.headingBold,
    color: colors.white,
    textAlign: 'center',
  },
  badge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.green,
    borderWidth: 1.5,
    borderColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeCheck: {
    color: colors.white,
    fontSize: 9,
    fontWeight: 'bold',
  },
});
