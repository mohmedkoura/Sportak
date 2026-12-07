import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle2, ArrowLeft } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export const WelcomeScreen: React.FC<Props> = ({ navigation, route }) => {
  const role = route.params?.role || 'trainee';
  const isTrainee = role === 'trainee';

  const handleProceed = () => {
    if (isTrainee) {
      navigation.replace('TraineeTabs');
    } else {
      navigation.replace('CaptainTabs');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.checkIconCircle}>
            <CheckCircle2 size={64} color={colors.white} />
          </View>

          <Image
            source={require('../../assets/logo.jpg')}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.title}>أهلاً بيك في سبورتاك!</Text>
          <Text style={styles.subtitle}>
            {isTrainee
              ? 'تم إنشاء حسابك بنجاح. هتلاقي أفضل الكباتن المعتمدين في انتظارك لتغيير أسلوب حياتك!'
              : 'تم تسجيل حسابك ككابتن بنجاح. ابدأ الآن في إضافة باقاتك واستقبال متدربين جدد!'}
          </Text>

          <Card variant="orangeSoft" style={styles.infoCard}>
            <Text style={styles.infoCardText}>
              {isTrainee
                ? 'جاهز تبدأ رحلتك؟ استكشف الكباتن واشترك في الباقة المناسبة لك.'
                : 'ادخل على لوحة الكابتن وابدأ في تجهيز البرامج والخطط التدريبية.'}
            </Text>
          </Card>
        </View>

        <View style={styles.footer}>
          <Button
            title={isTrainee ? 'شوف الكباتن' : 'لوحة التحكم'}
            onPress={handleProceed}
            variant="primary"
            icon={<ArrowLeft size={20} color={colors.white} />}
            iconPosition="left"
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.navy,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.screenX,
    paddingVertical: spacing.xl,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  checkIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.green,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 16,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.display,
    color: colors.white,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.orangeSoft,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: spacing.md,
  },
  infoCard: {
    width: '100%',
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
  },
  infoCardText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.navy,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    marginBottom: spacing.md,
  },
});
