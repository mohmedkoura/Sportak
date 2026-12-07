import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { User, Award, CheckCircle } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

type Props = NativeStackScreenProps<RootStackParamList, 'AccountType'>;

export const AccountTypeScreen: React.FC<Props> = ({ navigation }) => {
  const [selectedRole, setSelectedRole] = useState<'trainee' | 'captain'>('trainee');

  const handleContinue = () => {
    // Navigate to Phone Login screen passing the selected role
    navigation.navigate('PhoneLogin', { role: selectedRole });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.headerGroup}>
          <Image
            source={require('../../assets/logo.jpg')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>كيف ترغب في استخدام سبورتاك؟</Text>
          <Text style={styles.subtitle}>اختر نوع الحساب لبدء رحلتك الرياضية معنا</Text>
        </View>

        <View style={styles.cardsContainer}>
          {/* Trainee Card */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setSelectedRole('trainee')}
            style={styles.cardWrapper}
          >
            <Card
              variant={selectedRole === 'trainee' ? 'orangeSoft' : 'white'}
              style={[
                styles.roleCard,
                selectedRole === 'trainee' && styles.selectedRoleCard,
              ]}
            >
              <View style={styles.cardHeader}>
                <View
                  style={[
                    styles.iconCircle,
                    selectedRole === 'trainee' && styles.selectedIconCircle,
                  ]}
                >
                  <User
                    size={32}
                    color={selectedRole === 'trainee' ? colors.white : colors.navy}
                  />
                </View>

                {selectedRole === 'trainee' && (
                  <CheckCircle size={24} color={colors.orange} />
                )}
              </View>

              <Text style={styles.roleTitle}>أنا متدرب</Text>
              <Text style={styles.roleDesc}>
                أبحث عن كابتن متخصص، خطة تدريبية وتغذية مخصصة للوصول لهدفي الرياضي.
              </Text>
            </Card>
          </TouchableOpacity>

          {/* Captain Card */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setSelectedRole('captain')}
            style={styles.cardWrapper}
          >
            <Card
              variant={selectedRole === 'captain' ? 'orangeSoft' : 'white'}
              style={[
                styles.roleCard,
                selectedRole === 'captain' && styles.selectedRoleCard,
              ]}
            >
              <View style={styles.cardHeader}>
                <View
                  style={[
                    styles.iconCircle,
                    selectedRole === 'captain' && styles.selectedIconCircle,
                  ]}
                >
                  <Award
                    size={32}
                    color={selectedRole === 'captain' ? colors.white : colors.navy}
                  />
                </View>

                {selectedRole === 'captain' && (
                  <CheckCircle size={24} color={colors.orange} />
                )}
              </View>

              <Text style={styles.roleTitle}>أنا كابتن / مدرب</Text>
              <Text style={styles.roleDesc}>
                أريد تقديم خدمات التدريب أونلاين، بناء بروفايل احترافي، وإدارة مشتركيّ.
              </Text>
            </Card>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Button title="متابعة" onPress={handleContinue} variant="primary" />
        </View>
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
    paddingVertical: spacing.lg,
    justifyContent: 'space-between',
  },
  headerGroup: {
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 16,
    marginBottom: 8,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h1,
    color: colors.navy,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.muted,
    textAlign: 'center',
  },
  cardsContainer: {
    gap: spacing.md,
    marginVertical: spacing.lg,
  },
  cardWrapper: {
    width: '100%',
  },
  roleCard: {
    borderWidth: 2,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  selectedRoleCard: {
    borderColor: colors.orange,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedIconCircle: {
    backgroundColor: colors.orange,
  },
  roleTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h2,
    color: colors.navy,
    textAlign: 'right',
  },
  roleDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'right',
    lineHeight: 20,
  },
  footer: {
    marginBottom: spacing.md,
  },
});
