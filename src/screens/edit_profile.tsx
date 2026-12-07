import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle2 } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Avatar } from '../components/Avatar';

type Props = NativeStackScreenProps<RootStackParamList, 'EditProfile'>;

export const EditProfileScreen: React.FC<Props> = ({ navigation }) => {
  const [name, setName] = useState('كابتن أحمد');
  const [phone, setPhone] = useState('01012345678');
  const [experience, setExperience] = useState('5 سنوات');
  const [bio, setBio] = useState('مدرب معتمد لكمال الأجسام وتخطيط الأحمال والتغذية الرياضية.');

  const handleSave = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="تعديل البروفايل الشخصي" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.avatarContainer}>
          <Avatar name={name} size={88} isVerified={true} />
        </View>

        <Card variant="white" style={styles.formCard}>
          <Input
            label="الاسم الكامل"
            value={name}
            onChangeText={setName}
          />
          <Input
            label="رقم الموبايل"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <Input
            label="سنوات الخبرة"
            value={experience}
            onChangeText={setExperience}
          />
          <Input
            label="النبذة التعريفية (Bio)"
            value={bio}
            onChangeText={setBio}
            multiline
            style={{ height: 90, textAlignVertical: 'top' }}
          />

          <Button
            title="حفظ التعديلات"
            variant="primary"
            icon={<CheckCircle2 size={20} color={colors.white} />}
            onPress={handleSave}
            style={styles.submitBtn}
          />
        </Card>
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
    paddingTop: spacing.md,
    paddingBottom: spacing.navHeight + 20,
    gap: spacing.md,
  },
  avatarContainer: {
    alignItems: 'center',
  },
  formCard: {
    gap: spacing.sm,
  },
  submitBtn: {
    marginTop: spacing.md,
  },
});
