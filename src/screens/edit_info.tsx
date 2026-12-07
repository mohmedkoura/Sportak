import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { User, Mail, Lock, Phone, ChevronRight, Save } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { ScreenHeader } from '../components/ScreenHeader';
import { traineeRepo } from '../data/repository';

type Props = NativeStackScreenProps<RootStackParamList, 'EditInfo'>;

export const EditInfoScreen: React.FC<Props> = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    traineeRepo.getProfile().then((profile) => {
      if (active) {
        setFormData((prev) => ({
          ...prev,
          name: profile.name,
          phone: profile.phone,
          email: profile.email,
        }));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'الاسم مطلوب';
    if (formData.phone.trim() && !/^01[0-9]{9}$/.test(formData.phone)) {
      newErrors.phone = 'رقم موبايل غير صحيح';
    }
    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'بريد إلكتروني غير صحيح';
    }
    if (formData.password && formData.password.length < 6) newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'كلمة المرور غير متطابقة';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm() || saving) return;
    setSaving(true);
    try {
      await traineeRepo.updateProfile({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        ...(formData.password ? { password: formData.password } : {}),
      });
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="تعديل البيانات"
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoiding}
        keyboardVerticalOffset={90}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.avatarSection}>
            <Avatar name={formData.name} size={80} isVerified />
            <TouchableOpacity style={styles.avatarEditBtn}>
              <ChevronRight size={18} color={colors.white} />
            </TouchableOpacity>
          </View>

          <Card variant="white" style={styles.formCard}>
            <Text style={styles.sectionTitle}>معلومات الحساب</Text>

            <Input
              label="الاسم الكامل"
              value={formData.name}
              onChangeText={(v) => setFormData({ ...formData, name: v })}
              error={errors.name}
              leftIcon={<User size={20} color={colors.mutedIcon} />}
              autoCapitalize="words"
            />

            <Input
              label="رقم الموبايل"
              value={formData.phone}
              onChangeText={(v) => setFormData({ ...formData, phone: v })}
              error={errors.phone}
              leftIcon={<Phone size={20} color={colors.mutedIcon} />}
              keyboardType="phone-pad"
              editable={false}
              placeholder="لا يمكن تغيير رقم الموبايل"
            />

            <Input
              label="البريد الإلكتروني"
              value={formData.email}
              onChangeText={(v) => setFormData({ ...formData, email: v })}
              error={errors.email}
              leftIcon={<Mail size={20} color={colors.mutedIcon} />}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.sectionTitle}>تغيير كلمة المرور</Text>
            <Text style={styles.hintText}>اترك الحقل فارغاً إذا لا تريد تغيير كلمة المرور</Text>

            <Input
              label="كلمة المرور الجديدة"
              value={formData.password}
              onChangeText={(v) => setFormData({ ...formData, password: v })}
              error={errors.password}
              leftIcon={<Lock size={20} color={colors.mutedIcon} />}
              secureTextEntry
              placeholder="اختياري"
            />

            <Input
              label="تأكيد كلمة المرور"
              value={formData.confirmPassword}
              onChangeText={(v) => setFormData({ ...formData, confirmPassword: v })}
              error={errors.confirmPassword}
              leftIcon={<Lock size={20} color={colors.mutedIcon} />}
              secureTextEntry
              placeholder="اختياري"
            />
          </Card>

          <Button
            title="حفظ التغييرات"
            onPress={handleSave}
            variant="primary"
            size="lg"
            icon={<Save size={20} color={colors.white} />}
            iconPosition="left"
            style={styles.saveBtn}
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
  avatarSection: {
    alignItems: 'center',
    position: 'relative',
  },
  avatarEditBtn: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.orange,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.card,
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
  hintText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
    marginBottom: spacing.md,
  },
  saveBtn: {
    marginTop: spacing.xs,
  },
});