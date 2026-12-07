import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { ShieldCheck, UploadCloud } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScreenHeader } from '../components/ScreenHeader';
import { authRepo, MAX_IMAGE_BYTES, resolveImageMimeAndExt } from '../data/repository';

type Props = NativeStackScreenProps<RootStackParamList, 'CaptainVerification'>;

interface PickedCertificate {
  uri: string;
  mimeType?: string;
  fileSize?: number;
}

export const CaptainVerificationScreen: React.FC<Props> = ({ navigation }) => {
  const [pickedCert, setPickedCert] = useState<PickedCertificate | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handlePickCertificate = async () => {
    if (submitting) return;
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'الإذن مطلوب',
          'يرجى السماح للتطبيق بالوصول إلى الصور لاختيار شهادة الاعتماد.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.85,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) {
        Alert.alert('حجم الصورة كبير', 'الحد الأقصى لحجم الشهادة هو 5 ميجابايت.');
        return;
      }

      resolveImageMimeAndExt(asset.fileName || asset.uri, asset.mimeType);

      setPickedCert({
        uri: asset.uri,
        mimeType: asset.mimeType,
        fileSize: asset.fileSize,
      });
    } catch (err) {
      Alert.alert(
        'خطأ في اختيار الصورة',
        err instanceof Error ? err.message : 'تعذر اختيار صورة الشهادة.'
      );
    }
  };

  const handleVerify = async () => {
    if (!pickedCert || submitting) return;
    setSubmitting(true);
    try {
      await authRepo.submitCaptainVerification(pickedCert.uri, {
        title: 'شهادة اعتماد مهنية',
        mimeType: pickedCert.mimeType,
        fileSize: pickedCert.fileSize,
      });
      navigation.navigate('VerificationPending');
    } catch (err) {
      Alert.alert(
        'خطأ في إرسال طلب التوثيق',
        err instanceof Error ? err.message : 'تعذر رفع الشهادة. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkip = () => {
    // Navigate to Welcome (Screen 12)
    navigation.navigate('Welcome', { role: 'captain' });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="توثيق الكابتن" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card variant="greenSoft" style={styles.infoCard}>
          <View style={styles.badgeHeader}>
            <ShieldCheck size={32} color={colors.green} />
            <Text style={styles.infoTitle}>احصل على شارة التوثيق الخضراء</Text>
          </View>
          <Text style={styles.infoDesc}>
            توثيق حسابك يزيد من ثقة المتدربين بك ويظهر بروفايلك في مقدمة نتائج البحث.
          </Text>
        </Card>

        <Text style={styles.sectionTitle}>رفع الشهادات المعتمدة أو البطاقة الشخصية</Text>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handlePickCertificate}
          disabled={submitting}
          style={styles.uploadBox}
        >
          {pickedCert ? (
            <View style={styles.uploadedState}>
              <Image source={{ uri: pickedCert.uri }} style={styles.previewImage} />
              <Text style={styles.uploadedTitle}>تم اختيار الشهادة بنجاح ✓</Text>
              <Text style={styles.uploadedSub}>اضغط لتغيير الصورة</Text>
            </View>
          ) : (
            <View style={styles.uploadedState}>
              <UploadCloud size={40} color={colors.orange} />
              <Text style={styles.uploadTitle}>اضغط هنا لرفع صورة الشهادة التدريبية</Text>
              <Text style={styles.uploadSub}>صيغة JPG أو PNG أو WEBP (بحد أقصى 5 ميجابايت)</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.buttonsGroup}>
          <Button
            title="إرسال طلب التوثيق"
            onPress={handleVerify}
            variant="primary"
            loading={submitting}
            disabled={!pickedCert || submitting}
          />
          <Button
            title="التخطي الآن (بدون توثيق)"
            onPress={handleSkip}
            variant="outline"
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
    gap: spacing.md,
  },
  infoCard: {
    gap: 8,
  },
  badgeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.navy,
  },
  infoDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.navy,
    lineHeight: 20,
  },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.navy,
    textAlign: 'right',
  },
  uploadBox: {
    width: '100%',
    minHeight: 160,
    paddingVertical: spacing.md,
    borderRadius: radius.card,
    borderWidth: 2,
    borderColor: colors.line,
    borderStyle: 'dashed',
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  uploadedState: {
    alignItems: 'center',
    gap: 6,
  },
  previewImage: {
    width: 84,
    height: 84,
    borderRadius: radius.input,
    marginBottom: 4,
  },
  uploadTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  uploadSub: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  uploadedTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.green,
  },
  uploadedSub: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  buttonsGroup: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
});
