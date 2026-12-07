import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SearchX } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

type Props = NativeStackScreenProps<RootStackParamList, 'NoResults'>;

export const NoResultsScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="نتائج البحث" onBack={() => navigation.goBack()} />

      <View style={styles.container}>
        <Card variant="white" style={styles.card}>
          <View style={styles.iconBox}>
            <SearchX size={48} color={colors.orange} />
          </View>
          <Text style={styles.title}>عذراً، لم نجد نتائج مطابقة</Text>
          <Text style={styles.desc}>
            جرب البحث بكلمات أخرى أو تغيير الفلاتر المطبقة للعثور على الكابتن المناسب لبحثك.
          </Text>
          <Button
            title="تعديل الفلاتر والبحث"
            variant="primary"
            onPress={() => navigation.goBack()}
            style={styles.btn}
          />
        </Card>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.screenX,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  iconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.orangeSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h1,
    color: colors.navy,
    textAlign: 'center',
  },
  desc: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 22,
  },
  btn: {
    width: '100%',
    marginTop: spacing.sm,
  },
});
