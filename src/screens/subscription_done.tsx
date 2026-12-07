import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle2 } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

type Props = NativeStackScreenProps<RootStackParamList, 'SubscriptionDone'>;

export const SubscriptionDoneScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="تأكيد الاشتراك" />

      <View style={styles.container}>
        <Card variant="white" style={styles.card}>
          <View style={styles.iconBox}>
            <CheckCircle2 size={56} color={colors.green} />
          </View>
          <Text style={styles.title}>تم إرسال إيصال الدفع بنجاح!</Text>
          <Text style={styles.desc}>
            طلب اشتراكك قيد المراجعة حالياً من قِبل الكابتن. سيتم تفعيل باقتك وبرنامجك التدريبي خلال ساعات قليلة.
          </Text>
          <Button
            title="الانتقال إلى اشتراكاتي"
            variant="primary"
            onPress={() => navigation.navigate('MySubscriptions')}
            style={styles.btn}
          />
          <Button
            title="العودة للرئيسية"
            variant="outline"
            onPress={() => navigation.navigate('TraineeTabs', { screen: 'TraineeHome' } as any)}
            style={styles.btn}
          />
        </Card>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.screenX,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  iconBox: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.greenSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h1,
    color: colors.navy,
    textAlign: 'center',
  },
  desc: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 22,
  },
  btn: {
    width: '100%',
  },
});
