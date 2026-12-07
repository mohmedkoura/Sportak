import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Copy, UploadCloud, CheckCircle2, ShieldAlert } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { ScreenHeader } from '../components/ScreenHeader';
import { captainsRepo, paymentsRepo } from '../data/repository';

type Props = NativeStackScreenProps<RootStackParamList, 'Payment'>;

export const PaymentScreen: React.FC<Props> = ({ navigation, route }) => {
  const planId = route.params?.planId || '';
  const [receiptUploaded, setReceiptUploaded] = useState(false);
  const [amountLabel, setAmountLabel] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const { vodafoneCashNumber: transferNumber, instapayAccount } = paymentsRepo.getConfig();

  useEffect(() => {
    let active = true;
    if (planId) {
      captainsRepo.getPlanById(planId).then((plan) => {
        if (active && plan) {
          setAmountLabel(`(${plan.price.toLocaleString('en-US')} ج.م) `);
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

  const handleConfirmReceipt = async () => {
    if (!receiptUploaded || submitting) return;
    setSubmitting(true);
    try {
      await paymentsRepo.submitReceipt({
        planId,
        method: 'vodafone',
        receiptUrl: 'receipt://uploaded',
      });
      navigation.navigate('PaymentPending');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="تحويل المبلغ وإرسال الإيصال" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Vodafone Cash Details Card */}
        <Card variant="navy" style={styles.accountCard}>
          <Text style={styles.cardHeaderTitle}>بيانات محفظة التحويل (Vodafone Cash)</Text>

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
        </Card>

        {/* Instructions Card */}
        <Card variant="orangeSoft" style={styles.instructionCard}>
          <View style={styles.instHeader}>
            <ShieldAlert size={22} color={colors.orange} />
            <Text style={styles.instTitle}>خطوات إتمام الدفع:</Text>
          </View>
          <Text style={styles.instText}>1. قم بتحويل المبلغ المطلوب {amountLabel}إلى الرقم أعلاه.</Text>
          <Text style={styles.instText}>2. التقط صورة أو اسكرين شوت لإيصال/رسالة التحويل.</Text>
          <Text style={styles.instText}>3. ارفع الصورة أسفله واضغط على تأكيد وإرسال.</Text>
        </Card>

        {/* Receipt Upload Box */}
        <Text style={styles.sectionTitle}>رفع إيصال التحويل</Text>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setReceiptUploaded(!receiptUploaded)}
          style={styles.uploadBox}
        >
          {receiptUploaded ? (
            <View style={styles.uploadedState}>
              <CheckCircle2 size={44} color={colors.green} />
              <Text style={styles.uploadedTitle}>تم اختيار صورة الإيصال بنجاح ✓</Text>
              <Text style={styles.uploadedSub}>اضغط لتغيير الصورة</Text>
            </View>
          ) : (
            <View style={styles.uploadedState}>
              <UploadCloud size={44} color={colors.orange} />
              <Text style={styles.uploadTitle}>اضغط هنا لرفع صورة الإيصال</Text>
              <Text style={styles.uploadSub}>صيغة PNG أو JPG أو لقطة شاشة</Text>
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
          disabled={!receiptUploaded || submitting}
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
    height: 160,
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
