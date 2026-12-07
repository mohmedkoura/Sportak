import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AlertTriangle, CheckCircle, Lock } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { ScreenHeader } from '../components/ScreenHeader';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { authRepo } from '../data/repository';

type Props = NativeStackScreenProps<RootStackParamList, 'DeleteAccount'>;

export const DeleteAccountScreen: React.FC<Props> = ({ navigation }) => {
  const [confirmText, setConfirmText] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDeleting, setIsDeleting] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (confirmText !== 'حذف حسابي') newErrors.confirm = 'يجب كتابة "حذف حسابي" بالضبط';
    if (!password.trim()) newErrors.password = 'كلمة المرور مطلوبة';
    if (!agreed) newErrors.agreed = 'يجب الموافقة على الشروط';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleDelete = async () => {
    if (!validateForm() || isDeleting) return;
    setIsDeleting(true);
    try {
      await authRepo.deleteAccount({ confirmText, password });
      navigation.replace('AccountType');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="حذف الحساب"
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoiding}
        keyboardVerticalOffset={90}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Card variant="white" style={styles.warningCard}>
            <View style={styles.warningHeader}>
              <View style={styles.warningIconWrapper}>
                <AlertTriangle size={32} color={colors.danger} />
              </View>
              <View style={styles.warningText}>
                <Text style={styles.warningTitle}>تحذير: إجراء لا يمكن التراجع عنه</Text>
                <Text style={styles.warningDescription}>
                  حذف الحساب سيزيل جميع بياناتك نهائياً بما في ذلك:
                </Text>
              </View>
            </View>
            <View style={styles.warningList}>
              {[
                'الملف الشخصي والصور',
                'الاشتراكات والبرامج',
                'سجل الدفعات والفواتير',
                'المحادثات والرسائل',
                'التقييمات والمراجعات',
              ].map((item, index) => (
                <View key={index} style={styles.warningItem}>
                  <CheckCircle size={18} color={colors.danger} />
                  <Text style={styles.warningItemText}>{item}</Text>
                </View>
              ))}
            </View>
          </Card>

          <Card variant="white" style={styles.formCard}>
            <Text style={styles.sectionTitle}>تأكيد الحذف</Text>

            <View style={styles.confirmRow}>
              <Text style={styles.confirmLabel}>اكتب "حذف حسابي" للتأكيد:</Text>
              <Input
                value={confirmText}
                onChangeText={setConfirmText}
                error={errors.confirm}
                placeholder="حذف حسابي"
                autoCapitalize="none"
              />
            </View>

            <Input
              label="كلمة المرور الحالية"
              value={password}
              onChangeText={setPassword}
              error={errors.password}
              secureTextEntry
              leftIcon={<Lock size={20} color={colors.mutedIcon} />}
            />

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setAgreed(!agreed)}
              style={styles.checkboxWrapper}
            >
              <View style={[
                styles.checkbox,
                agreed && styles.checkboxChecked,
              ]}>
                {agreed && <CheckCircle size={18} color={colors.white} />}
              </View>
              <Text style={styles.checkboxLabel}>
                أوافق على حذف حسابي نهائياً وأتفهم أن هذا الإجراء لا يمكن التراجع عنه
              </Text>
            </TouchableOpacity>

            {errors.agreed && <Text style={styles.errorText}>{errors.agreed}</Text>}
          </Card>

          <Button
            title={isDeleting ? 'جاري الحذف...' : 'حذف الحساب نهائياً'}
            onPress={handleDelete}
            variant="danger"
            size="lg"
            icon={<AlertTriangle size={20} color={colors.white} />}
            iconPosition="left"
            disabled={isDeleting}
            loading={isDeleting}
            style={styles.deleteBtn}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  keyboardAvoiding: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.md,
    paddingBottom: spacing.navHeight + 40,
    gap: spacing.md,
  },
  warningCard: {
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: '#FDE8E8',
  },
  warningHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  warningIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  warningText: {
    flex: 1,
    gap: spacing.xs,
  },
  warningTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.danger,
  },
  warningDescription: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  warningList: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  warningItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  warningItemText: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  formCard: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.navy,
    marginBottom: spacing.xs,
  },
  confirmRow: {
    gap: spacing.xs,
  },
  confirmLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.navy,
    marginBottom: spacing.xs,
  },
  checkboxWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.line,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
  checkboxLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.navy,
    lineHeight: 20,
    flex: 1,
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.danger,
    marginTop: spacing.xs,
  },
  deleteBtn: {
    marginTop: spacing.xs,
  },
});