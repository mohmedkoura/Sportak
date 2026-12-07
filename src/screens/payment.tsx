import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { Copy, UploadCloud, CheckCircle2, ShieldAlert, AlertTriangle, Smartphone, CreditCard } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  captainsRepo,
  MAX_IMAGE_BYTES,
  paymentsRepo,
  resolveImageMimeAndExt,
  subscriptionsRepo,
} from '../data/repository';
import { supabase } from '../data/supabase';

type Props = NativeStackScreenProps<RootStackParamList, 'Payment'>;

export const PaymentScreen: React.FC<Props> = ({ navigation, route }) => {
  const planId = route.params?.planId || '';
  const initialCaptainId = route.params?.captainId || '';
  const initialMethod = route.params?.paymentMethod ?? 'vodafone';

  const [selectedMethod, setSelectedMethod] = useState<'vodafone' | 'instapay'>(initialMethod);
  const [captainId, setCaptainId] = useState<string>(initialCaptainId);
  const [receiptPath, setReceiptPath] = useState<string | null>(null);
  const [receiptPreviewUri, setReceiptPreviewUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [amountLabel, setAmountLabel] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const { vodafoneCashNumber: transferNumber, instapayAccount } = paymentsRepo.getConfig();
  const hasVodafone = Boolean(transferNumber);
  const hasInstapay = Boolean(instapayAccount);
  const hasAnyPaymentConfig = hasVodafone || hasInstapay;
  const isSelectedMethodConfigured =
    selectedMethod === 'vodafone' ? hasVodafone : hasInstapay;

  useEffect(() => {
    let active = true;
    if (planId) {
      captainsRepo
        .getPlanById(planId)
        .then((plan) => {
          if (active && plan) {
            setAmountLabel(`(${plan.price.toLocaleString('en-US')} ج.م) `);
            if (plan.captainId) {
              setCaptainId(plan.captainId);
            }
          }
        })
        .catch((err) => {
          if (active) {
            Alert.alert(
              'خطأ',
              err instanceof Error ? err.message : 'تعذر تحميل بيانات الباقة.'
            );
          }
        });
    }
    return () => {
      active = false;
    };
  }, [planId]);

  const handleCopy = (text: string) => {
    Alert.alert('تم النسخ', `تم نسخ ${text} لليحافظة بنجاح.`);
  };

  const handlePickAndUploadReceipt = async () => {
    if (uploading || submitting) return;

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'الإذن مطلوب',
          'يرجى السماح للتطبيق بالوصول إلى الصور لاختيار إيصال التحويل.'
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
        Alert.alert('حجم الصورة كبير', 'الحد الأقصى لحجم صورة الإيصال هو 5 ميجابايت.');
        return;
      }

      const { contentType } = resolveImageMimeAndExt(
        asset.fileName || asset.uri,
        asset.mimeType
      );

      setUploading(true);
      setReceiptPath(null);
      setReceiptPreviewUri(null);

      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        throw new Error('يجب تسجيل الدخول أولاً لرفع صورة الإيصال.');
      }

      const response = await fetch(asset.uri);
      const arrayBuffer = await response.arrayBuffer();
      if (!arrayBuffer || arrayBuffer.byteLength === 0) {
        throw new Error('تعذر قراءة ملف الصورة المحدد.');
      }
      if (arrayBuffer.byteLength > MAX_IMAGE_BYTES) {
        throw new Error('الحد الأقصى لحجم صورة الإيصال هو 5 ميجابايت.');
      }

      const storagePath = `${authData.user.id}/${Date.now()}.jpg`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('payment-receipts')
        .upload(storagePath, arrayBuffer, {
          contentType,
          upsert: false,
        });

      if (uploadError || !uploadData?.path) {
        throw new Error(uploadError?.message || 'فشل رفع صورة الإيصال إلى الخادم.');
      }

      setReceiptPath(uploadData.path);
      setReceiptPreviewUri(asset.uri);
    } catch (err) {
      setReceiptPath(null);
      setReceiptPreviewUri(null);
      Alert.alert(
        'خطأ في رفع الإيصال',
        err instanceof Error ? err.message : 'تعذر رفع صورة الإيصال. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmReceipt = async () => {
    if (!receiptPath || uploading || submitting || !isSelectedMethodConfigured) return;
    if (!planId || !captainId) {
      Alert.alert('بيانات غير مكتملة', 'تعذر تحديد الباقة أو الكابتن. يرجى المحاولة مرة أخرى.');
      return;
    }

    setSubmitting(true);
    try {
      const subscription = await subscriptionsRepo.createSubscription({
        captainId,
        planId,
        paymentMethod: selectedMethod,
      });

      await paymentsRepo.submitPaymentReceipt({
        subscriptionId: subscription.id,
        receiptUrl: receiptPath,
        method: selectedMethod,
      });

      navigation.navigate('PaymentPending');
    } catch (err) {
      Alert.alert(
        'خطأ في إرسال الإيصال',
        err instanceof Error ? err.message : 'حدث خطأ أثناء تأكيد الدفع. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="تحويل المبلغ وإرسال الإيصال" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Payment Method Selector */}
        <Text style={styles.sectionTitle}>طريقة الدفع المختارة</Text>
        <View style={styles.methodsRow}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.methodPill,
              selectedMethod === 'vodafone' && styles.methodPillSelected,
            ]}
            onPress={() => setSelectedMethod('vodafone')}
          >
            <Smartphone
              size={18}
              color={selectedMethod === 'vodafone' ? colors.orange : colors.navy}
            />
            <Text
              style={[
                styles.methodPillText,
                selectedMethod === 'vodafone' && styles.methodPillTextSelected,
              ]}
            >
              فودافون كاش
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.methodPill,
              selectedMethod === 'instapay' && styles.methodPillSelected,
            ]}
            onPress={() => setSelectedMethod('instapay')}
          >
            <CreditCard
              size={18}
              color={selectedMethod === 'instapay' ? colors.orange : colors.navy}
            />
            <Text
              style={[
                styles.methodPillText,
                selectedMethod === 'instapay' && styles.methodPillTextSelected,
              ]}
            >
              إنستاباي (InstaPay)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Payment Details Card or Missing Config Error State */}
        {!hasAnyPaymentConfig ? (
          <Card variant="white" style={styles.errorStateCard}>
            <View style={styles.errorHeader}>
              <AlertTriangle size={22} color={colors.danger} />
              <Text style={styles.errorStateTitle}>بيانات التحويل غير متوفرة</Text>
            </View>
            <Text style={styles.errorStateDesc}>
              لم يتم إعداد أرقام فودافون كاش أو حساب إنستاباي في إعدادات التطبيق. يرجى التواصل مع الدعم الفني قبل إتمام التحويل.
            </Text>
          </Card>
        ) : (
          <Card variant="navy" style={styles.accountCard}>
            <Text style={styles.cardHeaderTitle}>بيانات التحويل المعتمدة</Text>

            {hasVodafone ? (
              <View style={styles.numberBox}>
                <View style={styles.numTextGroup}>
                  <Text style={styles.numLabel}>رقم فودافون كاش:</Text>
                  <Text style={styles.numValue}>{transferNumber}</Text>
                </View>
                <TouchableOpacity style={styles.copyBtn} onPress={() => handleCopy(transferNumber)}>
                  <Copy size={18} color={colors.navy} />
                  <Text style={styles.copyBtnText}>نسخ</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.missingMethodBox}>
                <AlertTriangle size={18} color={colors.danger} />
                <Text style={styles.missingMethodText}>رقم فودافون كاش غير مُعد حالياً.</Text>
              </View>
            )}

            {hasInstapay ? (
              <View style={styles.numberBox}>
                <View style={styles.numTextGroup}>
                  <Text style={styles.numLabel}>أو عنوان InstaPay:</Text>
                  <Text style={styles.numValue}>{instapayAccount}</Text>
                </View>
                <TouchableOpacity style={styles.copyBtn} onPress={() => handleCopy(instapayAccount)}>
                  <Copy size={18} color={colors.navy} />
                  <Text style={styles.copyBtnText}>نسخ</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.missingMethodBox}>
                <AlertTriangle size={18} color={colors.danger} />
                <Text style={styles.missingMethodText}>حساب InstaPay غير مُعد حالياً.</Text>
              </View>
            )}
          </Card>
        )}

        {/* Instructions Card */}
        <Card variant="orangeSoft" style={styles.instructionCard}>
          <View style={styles.instHeader}>
            <ShieldAlert size={22} color={colors.orange} />
            <Text style={styles.instTitle}>خطوات إتمام الدفع:</Text>
          </View>
          <Text style={styles.instText}>1. قم بتحويل المبلغ المطلوب {amountLabel}إلى الحساب أعلاه.</Text>
          <Text style={styles.instText}>2. التقط صورة أو اسكرين شوت لإيصال/رسالة التحويل.</Text>
          <Text style={styles.instText}>3. ارفع الصورة أسفله واضغط على تأكيد وإرسال.</Text>
        </Card>

        {/* Receipt Upload Box */}
        <Text style={styles.sectionTitle}>رفع إيصال التحويل</Text>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handlePickAndUploadReceipt}
          disabled={uploading || submitting}
          style={styles.uploadBox}
        >
          {uploading ? (
            <View style={styles.uploadedState}>
              <ActivityIndicator size="large" color={colors.orange} />
              <Text style={styles.uploadTitle}>جاري رفع صورة الإيصال...</Text>
              <Text style={styles.uploadSub}>يرجى الانتظار حتى يكتمل الرفع</Text>
            </View>
          ) : receiptPath ? (
            <View style={styles.uploadedState}>
              {receiptPreviewUri ? (
                <Image source={{ uri: receiptPreviewUri }} style={styles.previewImage} />
              ) : (
                <CheckCircle2 size={44} color={colors.green} />
              )}
              <Text style={styles.uploadedTitle}>تم رفع صورة الإيصال بنجاح ✓</Text>
              <Text style={styles.uploadedSub}>اضغط لتغيير الصورة</Text>
            </View>
          ) : (
            <View style={styles.uploadedState}>
              <UploadCloud size={44} color={colors.orange} />
              <Text style={styles.uploadTitle}>اضغط هنا لاختيار ورفع صورة الإيصال</Text>
              <Text style={styles.uploadSub}>صيغة JPG أو PNG أو WEBP (بحد أقصى 5 ميجابايت)</Text>
            </View>
          )}
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="تأكيد وإرسال الإيصال"
          onPress={handleConfirmReceipt}
          variant="primary"
          loading={submitting}
          disabled={!receiptPath || uploading || submitting || !isSelectedMethodConfigured}
        />
      </View>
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
    paddingTop: spacing.xs,
    paddingBottom: 100,
    gap: spacing.md,
  },
  methodsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  methodPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: radius.button,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  methodPillSelected: {
    borderColor: colors.orange,
    backgroundColor: colors.orangeSoft,
  },
  methodPillText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.sm,
    color: colors.navy,
  },
  methodPillTextSelected: {
    color: colors.orange,
  },
  errorStateCard: {
    borderWidth: 1.5,
    borderColor: colors.danger,
    gap: spacing.xs,
  },
  errorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorStateTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.danger,
  },
  errorStateDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.navy,
    lineHeight: 20,
    textAlign: 'right',
  },
  missingMethodBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: radius.input,
    padding: spacing.md,
  },
  missingMethodText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
    color: colors.danger,
  },
  accountCard: {
    gap: spacing.sm,
  },
  cardHeaderTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.orangeSoft,
  },
  numberBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.input,
    padding: spacing.md,
  },
  numTextGroup: {
    gap: 2,
  },
  numLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  numValue: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.orangeSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.chip,
  },
  copyBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
    color: colors.navy,
  },
  instructionCard: {
    gap: 6,
  },
  instHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  instTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  instText: {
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
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: spacing.screenX,
    paddingVertical: spacing.md,
  },
});
