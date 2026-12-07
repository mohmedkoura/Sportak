import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Star, CheckCircle2 } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Avatar } from '../components/Avatar';

type Props = NativeStackScreenProps<RootStackParamList, 'RateCaptain'>;

export const RateCaptainScreen: React.FC<Props> = ({ navigation }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const handleRate = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="تقييم الكابتن" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card variant="white" style={styles.card}>
          <View style={styles.profileHeader}>
            <Avatar name="كابتن أحمد محمد" size={64} isVerified={true} />
            <Text style={styles.captainName}>كابتن أحمد محمد</Text>
            <Text style={styles.subText}>متخصص كمال أجسام وتغذية</Text>
          </View>

          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={32}
                color={star <= rating ? colors.gold : colors.line}
                fill={star <= rating ? colors.gold : 'transparent'}
                onPress={() => setRating(star)}
              />
            ))}
          </View>

          <Input
            label="رأيك في أداء الكابتن والبرنامج"
            placeholder="اكتب تقييمك لمساعدة المتدربين الآخرين..."
            value={comment}
            onChangeText={setComment}
            multiline
            style={{ height: 100, textAlignVertical: 'top' }}
          />

          <Button
            title="إرسال التقييم"
            variant="primary"
            icon={<CheckCircle2 size={20} color={colors.white} />}
            onPress={handleRate}
            style={styles.submitBtn}
          />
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
  },
  card: {
    alignItems: 'center',
    gap: spacing.md,
  },
  profileHeader: {
    alignItems: 'center',
    gap: 6,
  },
  captainName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
  },
  subText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: spacing.xs,
  },
  submitBtn: {
    width: '100%',
    marginTop: spacing.xs,
  },
});
