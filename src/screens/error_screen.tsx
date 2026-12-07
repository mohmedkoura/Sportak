import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AlertTriangle } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

type Props = NativeStackScreenProps<RootStackParamList, 'Error'>;

export const ErrorScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="حالة النظام" onBack={() => navigation.goBack()} />

      <View style={styles.container}>
        <Card variant="white" style={styles.card}>
          <View style={styles.iconBox}>
            <AlertTriangle size={48} color={colors.danger} />
          </View>
          <Text style={styles.title}>حدث خطأ غير متوقع</Text>
          <Text style={styles.desc}>
            نعتذر عن هذا الخلل الفني. فريق الدعم يعمل على إصلاحه، يرجى المحاولة مرة أخرى لاحقاً.
          </Text>
          <Button
            title="العودة للرئيسية"
            variant="navy"
            onPress={() => navigation.goBack()}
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
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFE5E5',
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
    marginTop: spacing.sm,
  },
});
