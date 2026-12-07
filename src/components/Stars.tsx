import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Star } from 'lucide-react-native';
import { colors, fonts, fontSize } from '../theme/tokens';

export interface StarsProps {
  rating: number; // e.g. 4.9
  count?: number; // optional count e.g. (120)
  size?: number;
  showNumeric?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const Stars: React.FC<StarsProps> = ({
  rating,
  count,
  size = 16,
  showNumeric = true,
  style,
}) => {
  const roundedRating = Math.round(rating);

  return (
    <View style={[styles.container, style]}>
      {showNumeric && (
        <Text style={[styles.ratingText, { fontSize: size * 0.85 }]}>
          {rating.toFixed(1)}
        </Text>
      )}
      <View style={styles.starRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            color={colors.gold}
            fill={star <= roundedRating ? colors.gold : 'transparent'}
          />
        ))}
      </View>
      {count !== undefined && (
        <Text style={[styles.countText, { fontSize: size * 0.75 }]}>
          ({count})
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingText: {
    fontFamily: fonts.headingBold,
    color: colors.navy,
  },
  countText: {
    fontFamily: fonts.body,
    color: colors.muted,
  },
});
