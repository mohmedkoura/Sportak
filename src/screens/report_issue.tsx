import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Send, Camera, CheckCircle } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { ScreenHeader } from '../components/ScreenHeader';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { supportRepo } from '../data/repository';

type Props = NativeStackScreenProps<RootStackParamList, 'ReportIssue'>;

interface IssueForm {
  category: string;
  subject: string;
  description: string;
  images: string[];
}

export const ReportIssueScreen: React.FC<Props> = ({ navigation }) => {
  const [categories, setCategories] = useState<string[]>([]);
  const [formData, setFormData] = useState<IssueForm>({
    category: '',
    subject: '',
    description: '',
    images: [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    supportRepo.getReportCategories().then((list) => {
      if (active) setCategories(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.category) newErrors.category = 'اختر نوع المشكلة';
    if (!formData.subject.trim()) newErrors.subject = 'الموضوع مطلوب';
    if (!formData.description.trim()) newErrors.description = 'الوصف مطلوب';
    else if (formData.description.trim().length < 20) newErrors.description = 'الوصف يجب أن يكون 20 حرف على الأقل';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await supportRepo.submitIssueReport(formData);
      navigation.goBack();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="بلاغ"
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoiding}
        keyboardVerticalOffset={90}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Card variant="white" style={styles.formCard}>
            <Text style={styles.sectionTitle}>نوع المشكلة</Text>

            <View style={styles.categoryGrid}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  activeOpacity={0.85}
                  onPress={() => setFormData({ ...formData, category: cat })}
                  style={[
                    styles.categoryBtn,
                    formData.category === cat && styles.categoryBtnActive,
                  ]}
                >
                  <Text style={[
                    styles.categoryBtnText,
                    formData.category === cat && styles.categoryBtnTextActive,
                  ]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}

            <Input
              label="الموضوع"
              value={formData.subject}
              onChangeText={(v) => setFormData({ ...formData, subject: v })}
              error={errors.subject}
              placeholder="مثال: التطبيق لا يفتح بعد التحديث"
            />

            <Input
              label="الوصف التفصيلي"
              value={formData.description}
              onChangeText={(v) => setFormData({ ...formData, description: v })}
              error={errors.description}
              multiline
              numberOfLines={5}
              placeholder="صف المشكلة بالتفصيل..."
            />

            <Text style={styles.sectionTitle}>إرفاق صور (اختياري)</Text>

            <View style={styles.imagesRow}>
              {formData.images.map((img, index) => (
                <View key={index} style={styles.imageWrapper}>
                  <View style={styles.imagePreview}>
                    <Image source={{ uri: img }} style={styles.imagePreviewImg} />
                  </View>
                  <TouchableOpacity onPress={() => {
                    const newImages = [...formData.images];
                    newImages.splice(index, 1);
                    setFormData({ ...formData, images: newImages });
                  }} style={styles.removeImageBtn}>
                    <CheckCircle size={16} color={colors.white} />
                  </TouchableOpacity>
                </View>
              ))}

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  if (formData.images.length < 4) {
                    const newImg = `attachment://${Date.now()}`;
                    setFormData({ ...formData, images: [...formData.images, newImg] });
                  }
                }}
                style={[
                  styles.addImageBtn,
                  formData.images.length >= 4 && styles.addImageBtnDisabled,
                ]}
                disabled={formData.images.length >= 4}
              >
                <Camera size={24} color={formData.images.length >= 4 ? colors.mutedIcon : colors.navy} />
              </TouchableOpacity>
            </View>
          </Card>

          <Button
            title={isSubmitting ? 'جاري الإرسال...' : 'إرسال البلاغ'}
            onPress={handleSubmit}
            variant="primary"
            size="lg"
            icon={<Send size={20} color={colors.white} />}
            iconPosition="left"
            disabled={isSubmitting}
            loading={isSubmitting}
            style={styles.submitBtn}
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
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.chip,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  categoryBtnActive: {
    backgroundColor: colors.orangeSoft,
    borderColor: colors.orange,
  },
  categoryBtnText: {
    fontFamily: fonts.bodySemi,
    fontSize: fontSize.sm,
    color: colors.navy,
  },
  categoryBtnTextActive: {
    color: colors.orange,
    fontFamily: fonts.bodyBold,
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.danger,
    marginTop: spacing.xs,
  },
  imagesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  imageWrapper: {
    position: 'relative',
    width: 80,
    height: 80,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: radius.input,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
  },
  imagePreviewImg: {
    width: '100%',
    height: '100%',
  },
  removeImageBtn: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.card,
  },
  addImageBtn: {
    width: 80,
    height: 80,
    borderRadius: radius.input,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addImageBtnDisabled: {
    opacity: 0.5,
  },
  submitBtn: {
    marginTop: spacing.xs,
  },
});