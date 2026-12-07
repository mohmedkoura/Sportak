import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Chip } from '../components/Chip';
import { ScreenHeader } from '../components/ScreenHeader';
import { authRepo } from '../data/repository';

type Props = NativeStackScreenProps<RootStackParamList, 'TraineeSignup'>;

export const TraineeSignupScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [selectedSport, setSelectedSport] = useState('كمال أجسام');
  const [selectedLevel, setSelectedLevel] = useState('مبتدئ');
  const [selectedGoal, setSelectedGoal] = useState('بناء عضلات');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const sports = ['كمال أجسام', 'فتنس', 'تخسيس', 'كاليستنكس', 'كروسفت'];
  const levels = ['مبتدئ', 'متوسط', 'متقدم'];
  const goals = ['بناء عضلات', 'خسارة وزن', 'لياقة عامة', 'زيادة مرونة'];

  const handleSave = async () => {
    const newErrors: Record<string, string> = {};
    const cleanedEmail = email.trim().toLowerCase();

    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      newErrors.email = 'البريد الإلكتروني غير صالح';
    }
    if (!password || password.length < 8) {
      newErrors.password = 'كلمة المرور يجب ألا تقل عن 8 أحرف';
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'كلمات المرور غير متطابقة';
    }
    if (!name.trim()) newErrors.name = 'الاسم بالكامل مطلوب';
    if (!age.trim()) newErrors.age = 'العمر مطلوب';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0 || saving) return;

    setSaving(true);
    try {
      await authRepo.signUp(cleanedEmail, password, {
        role: 'trainee',
        name,
        age,
        sport: selectedSport,
        level: selectedLevel,
        goal: selectedGoal,
      });

      await authRepo.completeTraineeSignup({
        name,
        age,
        sport: selectedSport,
        level: selectedLevel,
        goal: selectedGoal,
      });
      navigation.navigate('Welcome', { role: 'trainee' });
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        email: err instanceof Error ? err.message : 'حدث خطأ أثناء إنشاء الحساب',
      }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="بيانات المتدرب" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>معلومات الحساب</Text>
        <Input
          label="البريد الإلكتروني"
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
          }}
          error={errors.email}
          rightIcon={<Mail size={20} color={colors.mutedIcon} />}
        />
        <Input
          label="كلمة المرور"
          placeholder="••••••••"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
          }}
          error={errors.password}
          rightIcon={
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={20} color={colors.mutedIcon} /> : <Eye size={20} color={colors.mutedIcon} />}
            </TouchableOpacity>
          }
        />
        <Input
          label="تأكيد كلمة المرور"
          placeholder="••••••••"
          secureTextEntry={!showConfirmPassword}
          value={confirmPassword}
          onChangeText={(text) => {
            setConfirmPassword(text);
            if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: '' }));
          }}
          error={errors.confirmPassword}
          rightIcon={
            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
              {showConfirmPassword ? <EyeOff size={20} color={colors.mutedIcon} /> : <Eye size={20} color={colors.mutedIcon} />}
            </TouchableOpacity>
          }
        />

        <Text style={styles.sectionTitle}>البيانات الشخصية</Text>
        <Input
          label="الاسم بالكامل"
          placeholder="أحمد محمد"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
          }}
          error={errors.name}
        />
        <Input
          label="العمر"
          placeholder="24"
          keyboardType="numeric"
          value={age}
          onChangeText={(text) => {
            setAge(text);
            if (errors.age) setErrors((prev) => ({ ...prev, age: '' }));
          }}
          error={errors.age}
        />

        <Text style={styles.sectionTitle}>الرياضة المفضلة</Text>
        <View style={styles.chipsRow}>
          {sports.map((item) => (
            <Chip
              key={item}
              label={item}
              selected={selectedSport === item}
              onPress={() => setSelectedSport(item)}
            />
          ))}
        </View>

        <Text style={styles.sectionTitle}>المستوى الحالي</Text>
        <View style={styles.chipsRow}>
          {levels.map((item) => (
            <Chip
              key={item}
              label={item}
              selected={selectedLevel === item}
              onPress={() => setSelectedLevel(item)}
            />
          ))}
        </View>

        <Text style={styles.sectionTitle}>الهدف الرئيسي</Text>
        <View style={styles.chipsRow}>
          {goals.map((item) => (
            <Chip
              key={item}
              label={item}
              selected={selectedGoal === item}
              onPress={() => setSelectedGoal(item)}
            />
          ))}
        </View>

        <View style={styles.buttonWrapper}>
          <Button title="إنشاء الحساب" onPress={handleSave} variant="primary" loading={saving} disabled={saving} />
        </View>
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
    paddingVertical: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.navy,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    textAlign: 'right',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.md,
  },
  buttonWrapper: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
});
