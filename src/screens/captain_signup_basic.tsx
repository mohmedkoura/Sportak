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

type Props = NativeStackScreenProps<RootStackParamList, 'CaptainSignupBasic'>;

export const CaptainSignupBasicScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState('');
  const [experience, setExperience] = useState('');
  const [selectedSports, setSelectedSports] = useState<string[]>(['كمال أجسام', 'تغذية']);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const availableSports = [
    'كمال أجسام',
    'فتنس',
    'تخسيس',
    'كاليستنكس',
    'تغذية رياضية',
    'تأهيل إصابات',
  ];

  const toggleSport = (sport: string) => {
    if (selectedSports.includes(sport)) {
      if (selectedSports.length > 1) {
        setSelectedSports(selectedSports.filter((s) => s !== sport));
      }
    } else {
      setSelectedSports([...selectedSports, sport]);
    }
  };

  const handleNext = async () => {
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
    if (!name.trim()) newErrors.name = 'اسم الكابتن مطلوب';
    if (!experience.trim()) newErrors.experience = 'عدد سنوات الخبرة مطلوب';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0 || saving) return;

    setSaving(true);
    try {
      await authRepo.signUp(cleanedEmail, password, {
        role: 'captain',
        name,
        experienceYears: experience,
        sports: selectedSports,
      });

      await authRepo.completeCaptainBasic({
        name,
        experienceYears: experience,
        sports: selectedSports,
      });
      navigation.navigate('CaptainSignupProfile');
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
      <ScreenHeader title="بيانات الكابتن (الأساسي)" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>معلومات الحساب</Text>
        <Input
          label="البريد الإلكتروني"
          placeholder="captain@example.com"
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

        <Text style={styles.sectionTitle}>البيانات الأساسية</Text>
        <Input
          label="اسم الكابتن الثلاثي"
          placeholder="كابتن عمرو علي"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
          }}
          error={errors.name}
        />
        <Input
          label="عدد سنوات الخبرة"
          placeholder="6 سنوات"
          keyboardType="numeric"
          value={experience}
          onChangeText={(text) => {
            setExperience(text);
            if (errors.experience) setErrors((prev) => ({ ...prev, experience: '' }));
          }}
          error={errors.experience}
        />

        <Text style={styles.sectionTitle}>التخصصات والرياضات (يمكن اختيار أكثر من تخصص)</Text>
        <View style={styles.chipsRow}>
          {availableSports.map((sport) => {
            const isSelected = selectedSports.includes(sport);
            return (
              <Chip
                key={sport}
                label={sport}
                selected={isSelected}
                onPress={() => toggleSport(sport)}
              />
            );
          })}
        </View>

        <View style={styles.buttonWrapper}>
          <Button
            title="التالي: البروفايل والـ CV"
            onPress={handleNext}
            variant="primary"
            loading={saving}
            disabled={saving}
          />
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
