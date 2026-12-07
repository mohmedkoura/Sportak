import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Camera } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Avatar } from '../components/Avatar';
import { ScreenHeader } from '../components/ScreenHeader';
import { authRepo, captainAccountRepo } from '../data/repository';

type Props = NativeStackScreenProps<RootStackParamList, 'CaptainSignupProfile'>;

export const CaptainSignupProfileScreen: React.FC<Props> = ({ navigation }) => {
  const [bio, setBio] = useState('');
  const [achievements, setAchievements] = useState('');
  const [captainName, setCaptainName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    captainAccountRepo.getProfile().then((profile) => {
      if (active && profile.name) {
        setCaptainName(profile.name);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleNext = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await authRepo.completeCaptainProfile({ bio, achievements });
      navigation.navigate('CaptainVerification');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="بروفايل الكابتن" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Avatar Selection Box */}
        <View style={styles.avatarSection}>
          <TouchableOpacity style={styles.avatarWrapper} activeOpacity={0.8}>
            <Avatar name={captainName} size={90} bg={colors.navy} />
            <View style={styles.cameraIconBtn}>
              <Camera size={18} color={colors.white} />
            </View>
          </TouchableOpacity>
          <Text style={styles.avatarHint}>اضغط لتغيير الصورة (اختياري)</Text>
        </View>

        <Text style={styles.sectionTitle}>النبذة التعريفية (Bio)</Text>
        <Input
          placeholder="مدرب معتمد بخبرة 6 سنوات، تخصصت في تجهيز الأبطال وتصميم خطط التغذية..."
          multiline
          numberOfLines={4}
          value={bio}
          onChangeText={setBio}
          style={styles.multilineInput}
        />

        <Text style={styles.sectionTitle}>الإنجازات والبطولات</Text>
        <Input
          placeholder="مثال: المركز الأول بطولة الجمهوريات 2022"
          value={achievements}
          onChangeText={setAchievements}
        />

        <View style={styles.buttonWrapper}>
          <Button title="التالي: توثيق الحساب" onPress={handleNext} variant="primary" />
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
  avatarSection: {
    alignItems: 'center',
    marginVertical: spacing.md,
    gap: 8,
  },
  avatarWrapper: {
    position: 'relative',
  },
  cameraIconBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.orange,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  avatarHint: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.navy,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    textAlign: 'right',
  },
  multilineInput: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  buttonWrapper: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
});
