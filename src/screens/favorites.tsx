import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Heart, ChevronRight, ShieldCheck } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { Stars } from '../components/Stars';

type Props = NativeStackScreenProps<RootStackParamList, 'Favorites'>;

export const FavoritesScreen: React.FC<Props> = ({ navigation }) => {
  const [favorites] = useState([
    {
      id: 'cap_1',
      name: 'كابتن أحمد محمد',
      title: 'مدرب كمال أجسام وتغذية',
      rating: 4.9,
      verified: true,
      price: '800 ج.م',
    },
  ]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="الكابتنية المفضلة" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {favorites.length === 0 ? (
          <Card variant="white" style={styles.emptyCard}>
            <Heart size={48} color={colors.mutedIcon} />
            <Text style={styles.emptyTitle}>لا توجد كابتنية في المفضلة</Text>
            <Text style={styles.emptyDesc}>اضغط على علامة القلب في بروفايل أي كابتن لإضافته هنا.</Text>
          </Card>
        ) : (
          favorites.map((cap) => (
            <TouchableOpacity
              key={cap.id}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('CaptainProfile', { captainId: cap.id })}
            >
              <Card variant="white" style={styles.capCard}>
                <Avatar name={cap.name} size={52} isVerified={cap.verified} />
                <View style={styles.capInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.capName}>{cap.name}</Text>
                    {cap.verified && <ShieldCheck size={16} color={colors.green} />}
                  </View>
                  <Text style={styles.capTitle}>{cap.title}</Text>
                  <Stars rating={cap.rating} size={14} />
                </View>
                <ChevronRight size={20} color={colors.mutedIcon} />
              </Card>
            </TouchableOpacity>
          ))
        )}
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
  capCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  capInfo: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  capName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  capTitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
});
