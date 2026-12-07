import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { WifiOff } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

type Props = NativeStackScreenProps<RootStackParamList, 'Offline'>;

export const OfflineScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="الاتصال بالإنترنت" onBack={() => navigation.goBack()} />

      <View style={styles.container}>
        <Card variant="white" style={styles.card}>
          <View style={styles.iconBox}>
            <WifiOff size={48} color={colors.orange} />
          </View>
          <Text style={styles.title}>لا يوجد اتصال بالإنترنت</Text>
          <Text style={styles.desc}>
            يرجى التحقق من اتصال شبكة Wi-Fi أو بيانات الهاتف المحاولة مرة أخرى.
          </Text>
          <Button
            title="إعادة المحاولة"
            variant="primary"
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
    backgroundColor: colors.orangeSoft,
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
