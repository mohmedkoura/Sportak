import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { ScreenHeader } from '../components/ScreenHeader';
import { authRepo } from '../data/repository';

type Props = NativeStackScreenProps<RootStackParamList, 'PhoneLogin'>;

export const PhoneLoginScreen: React.FC<Props> = ({ navigation, route }) => {
  const role = route.params?.role ?? 'trainee';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loading) return;
    setError('');
    setPasswordError('');
    setResetMessage('');

    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      setError('البريد الإلكتروني غير صالح');
      return;
    }
    if (!password || password.length < 8) {
      setPasswordError('كلمة المرور يجب ألا تقل عن 8 أحرف');
      return;
    }

    setLoading(true);
    try {
      const result = await authRepo.signIn(cleanedEmail, password);
      navigation.replace(result.role === 'captain' ? 'CaptainTabs' : 'TraineeTabs');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      setError('أدخل البريد الإلكتروني أولاً لإعادة تعيين كلمة المرور');
      return;
    }
    try {
      await authRepo.resetPassword(cleanedEmail);
      setResetMessage('تم إرسال تعليمات إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل إرسال طلب إعادة تعيين كلمة المرور');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="تسجيل الدخول" onBack={() => navigation.goBack()} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <View style={styles.container}>
          <View style={styles.topGroup}>
            <View style={styles.iconCircle}>
              <Mail size={40} color={colors.orange} />
            </View>

            <Text style={styles.title}>تسجيل الدخول بالبريد</Text>
            <Text style={styles.subtitle}>
              أدخل بريدك الإلكتروني وكلمة المرور للوصول إلى حسابك بأمان.
            </Text>

            <View style={styles.inputWrapper}>
              <Input
                label="البريد الإلكتروني"
                placeholder="name@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) setError('');
                  if (resetMessage) setResetMessage('');
                }}
                error={error}
                rightIcon={<Mail size={20} color={colors.mutedIcon} />}
              />

              <Input
                label="كلمة المرور"
                placeholder="••••••••"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (passwordError) setPasswordError('');
                }}
                error={passwordError}
                rightIcon={
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    {showPassword ? (
                      <EyeOff size={20} color={colors.mutedIcon} />
                    ) : (
                      <Eye size={20} color={colors.mutedIcon} />
                    )}
                  </TouchableOpacity>
                }
              />

              {resetMessage ? (
                <Text style={styles.resetSuccessText}>{resetMessage}</Text>
              ) : null}

              <TouchableOpacity style={styles.forgotPasswordContainer} onPress={handleResetPassword}>
                <Text style={styles.forgotPasswordText}>نسيت الباسورد؟</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.footer}>
            <Button
              title="تسجيل الدخول"
              onPress={handleLogin}
              variant="primary"
              loading={loading}
              disabled={loading}
            />
            <Text style={styles.termsText}>
              بتسجيل دخولك، أنت توافق على شروط الاستخدام وسياسة الخصوصية لـ سبورتاك.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  keyboardView: {
    flex: 1,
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
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.orangeSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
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
  inputWrapper: {
    width: '100%',
  },
  forgotPasswordContainer: {
    alignSelf: 'flex-start',
    marginTop: 4,
    marginBottom: spacing.md,
  },
  forgotPasswordText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.orange,
  },
  resetSuccessText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.success || '#27ae60',
    marginBottom: spacing.sm,
    textAlign: 'right',
  },
  footer: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  termsText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
