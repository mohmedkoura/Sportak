import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Bell, Shield, Moon, Globe, ChevronRight, LogOut } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { ScreenHeader } from '../components/ScreenHeader';
import { authRepo, settingsRepo } from '../data/repository';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

interface SettingItem {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  type: 'toggle' | 'navigation' | 'danger';
  value?: boolean;
  onToggle?: (value: boolean) => void;
  screen?: keyof RootStackParamList;
}

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    let active = true;
    settingsRepo.get().then((s) => {
      if (active) {
        setPushNotifications(s.pushNotifications);
        setEmailNotifications(s.emailNotifications);
        setDarkMode(s.darkMode);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleTogglePush = (val: boolean) => {
    setPushNotifications(val);
    settingsRepo.update({ pushNotifications: val });
  };

  const handleToggleEmail = (val: boolean) => {
    setEmailNotifications(val);
    settingsRepo.update({ emailNotifications: val });
  };

  const handleToggleDark = (val: boolean) => {
    setDarkMode(val);
    settingsRepo.update({ darkMode: val });
  };

  const handleLogout = async () => {
    await authRepo.logout();
    navigation.replace('AccountType');
  };

  const settings: SettingItem[] = [
    {
      id: 'push',
      title: 'إشعارات الدفع',
      subtitle: 'استقبال الإشعارات على الجهاز',
      icon: <Bell size={22} color={colors.navy} />,
      type: 'toggle',
      value: pushNotifications,
      onToggle: handleTogglePush,
    },
    {
      id: 'email',
      title: 'إشعارات البريد الإلكتروني',
      subtitle: 'استقبال التحديثات عبر الإيميل',
      icon: <Bell size={22} color={colors.orange} />,
      type: 'toggle',
      value: emailNotifications,
      onToggle: handleToggleEmail,
    },
    {
      id: 'dark',
      title: 'الوضع الداكن',
      subtitle: 'تبديل مظهر التطبيق',
      icon: <Moon size={22} color={colors.muted} />,
      type: 'toggle',
      value: darkMode,
      onToggle: handleToggleDark,
    },
    {
      id: 'lang',
      title: 'اللغة',
      subtitle: 'العربية',
      icon: <Globe size={22} color={colors.navy} />,
      type: 'navigation',
      screen: 'Settings',
    },
    {
      id: 'privacy',
      title: 'الخصوصية والأمان',
      subtitle: 'إعدادات الحساب والخصوصية',
      icon: <Shield size={22} color={colors.navy} />,
      type: 'navigation',
      screen: 'Settings',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="الإعدادات"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>الإشعارات</Text>

        <View style={styles.list}>
          {settings.slice(0, 3).map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              onPress={() => item.onToggle?.(!item.value)}
              style={styles.itemWrapper}
            >
              <Card variant="white" style={styles.itemCard}>
                <View style={styles.itemRow}>
                  <View style={styles.iconWrapper}>{item.icon}</View>
                  <View style={styles.itemText}>
                    <Text style={styles.itemTitle}>{item.title}</Text>
                    <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
                  </View>
                  {item.type === 'toggle' && (
                    <View
                      style={[
                        styles.toggleTrack,
                        item.value && styles.toggleTrackActive,
                      ]}
                    >
                      <View
                        style={[
                          styles.toggleThumb,
                          item.value && styles.toggleThumbActive,
                        ]}
                      />
                    </View>
                  )}
                  {item.type === 'navigation' && <ChevronRight size={22} color={colors.mutedIcon} />}
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>عام</Text>

        <View style={styles.list}>
          {settings.slice(3).map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              onPress={() => item.screen && navigation.navigate(item.screen as never)}
              style={styles.itemWrapper}
            >
              <Card variant="white" style={styles.itemCard}>
                <View style={styles.itemRow}>
                  <View style={styles.iconWrapper}>{item.icon}</View>
                  <View style={styles.itemText}>
                    <Text style={styles.itemTitle}>{item.title}</Text>
                    <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
                  </View>
                  <ChevronRight size={22} color={colors.mutedIcon} />
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity activeOpacity={0.85} style={styles.logoutWrapper} onPress={handleLogout}>
          <Card variant="white" style={styles.logoutCard}>
            <View style={styles.logoutRow}>
              <View style={styles.logoutIconWrapper}>
                <LogOut size={22} color={colors.danger} />
              </View>
              <Text style={styles.logoutText}>تسجيل الخروج</Text>
            </View>
          </Card>
        </TouchableOpacity>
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
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.h3,
    color: colors.navy,
    marginBottom: spacing.xs,
    marginTop: spacing.xs,
  },
  list: {
    gap: spacing.sm,
  },
  itemWrapper: {},
  itemCard: {
    padding: spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemText: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  itemSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  toggleTrack: {
    width: 52,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.line,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleTrackActive: {
    backgroundColor: colors.orange,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleThumbActive: {
    marginLeft: 24,
  },
  logoutWrapper: {
    marginTop: spacing.md,
  },
  logoutCard: {
    padding: spacing.md,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  logoutIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FDE8E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.danger,
  },
});