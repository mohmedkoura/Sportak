import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Button } from '../components/Button';
import { ScreenHeader } from '../components/ScreenHeader';
import { authRepo, normalizeDigits } from '../data/repository';

type Props = NativeStackScreenProps<RootStackParamList, 'OtpCode'>;

export const OtpCodeScreen: React.FC<Props> = ({ navigation, route }) => {
  const phone = route.params?.phone || '';
  const role = route.params?.role || 'trainee';
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleVerify = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const result = await authRepo.verifyOtp({ phone, code, role });
      setError('');
      navigation.navigate(result.role === 'captain' ? 'CaptainSignupBasic' : 'TraineeSignup');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'الكود مش صح، جرّب تاني');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await authRepo.resendOtp(phone);
      setTimer(30);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر إعادة إرسال الكود');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="كود التحقق" onBack={() => navigation.goBack()} />

      <View style={styles.container}>
        <View style={styles.topGroup}>
          <Text style={styles.title}>أدخل الكود المرسل</Text>
          <Text style={styles.subtitle}>
            تم إرسال كود التحقق المكون من 4 أرقام إلى حسابك على الواتساب:{' '}
            <Text style={styles.phoneHighlight}>{phone}</Text>
          </Text>

          {/* OTP Box Inputs */}
          <Pressable style={styles.otpRow} onPress={() => inputRef.current?.focus()}>
            {[0, 1, 2, 3].map((index) => {
              const char = code[index] || '';
              return (
                <View
                  key={index}
                  style={[
                    styles.otpBox,
                    char !== '' && styles.otpBoxFilled,
                    !!error && styles.otpBoxError,
                  ]}
                >
                  <Text style={styles.otpChar}>{char}</Text>
                </View>
              );
            })}
          </Pressable>

          {/* Hidden input to handle focus and typing */}
          <TextInput
            ref={inputRef}
            style={styles.hiddenInput}
            keyboardType="number-pad"
            maxLength={4}
            value={code}
            onChangeText={(text) => {
              setCode(normalizeDigits(text));
              if (error) setError('');
            }}
            autoFocus
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {/* Resend Code Timer */}
          <View style={styles.resendRow}>
            {timer > 0 ? (
              <Text style={styles.timerText}>
                إعادة إرسال الكود خلال <Text style={styles.timerNum}>{timer} ثانية</Text>
              </Text>
            ) : (
              <TouchableOpacity onPress={handleResend}>
                <Text style={styles.resendLink}>إعادة إرسال الكود الآن</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.footer}>
          <Button
            title="تأكيد الكود"
            onPress={handleVerify}
            variant="primary"
            loading={loading}
            disabled={loading}
          />
        </View>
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
    paddingVertical: spacing.lg,
    justifyContent: 'space-between',
  },
  topGroup: {
    alignItems: 'center',
    marginTop: spacing.md,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h1,
    color: colors.navy,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  phoneHighlight: {
    fontFamily: fonts.bodyBold,
    color: colors.navy,
  },
  otpRow: {
    flexDirection: 'row-reverse', // RTL box ordering
    gap: 12,
    marginBottom: spacing.md,
  },
  otpBox: {
    width: 64,
    height: 64,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.line,
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpBoxFilled: {
    borderColor: colors.orange,
    backgroundColor: colors.orangeSoft,
  },
  otpBoxError: {
    borderColor: colors.danger,
  },
  otpChar: {
    fontFamily: fonts.heading,
    fontSize: fontSize.display,
    color: colors.navy,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.danger,
    textAlign: 'center',
    marginTop: 8,
  },
  resendRow: {
    marginTop: spacing.lg,
  },
  timerText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  timerNum: {
    fontFamily: fonts.bodyBold,
    color: colors.orange,
  },
  resendLink: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.orange,
  },
  footer: {
    marginBottom: spacing.md,
  },
});
