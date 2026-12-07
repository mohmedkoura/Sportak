import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Home, Compass, Dumbbell, MessageSquare, User, LayoutDashboard, Users, FileText } from 'lucide-react-native';
import { colors, fonts, fontSize, radius, shadow, spacing } from '../theme/tokens';

export const BottomNav: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
  const getTabIcon = (routeName: string, isFocused: boolean) => {
    const color = isFocused ? colors.orange : colors.mutedIcon;
    const size = 22;

    switch (routeName) {
      case 'TraineeHome':
        return <Home size={size} color={color} />;
      case 'Explore':
        return <Compass size={size} color={color} />;
      case 'MyProgram':
        return <Dumbbell size={size} color={color} />;
      case 'ChatList':
        return <MessageSquare size={size} color={color} />;
      case 'Account':
        return <User size={size} color={color} />;
      case 'CaptainDashboard':
        return <LayoutDashboard size={size} color={color} />;
      case 'CaptainTrainees':
        return <Users size={size} color={color} />;
      case 'BuildProgram':
        return <FileText size={size} color={color} />;
      default:
        return <Home size={size} color={color} />;
    }
  };

  return (
    <View style={styles.outerContainer}>
      <View style={[styles.bar, shadow.card]}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? (options.tabBarLabel as string)
              : options.title !== undefined
              ? options.title
              : route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              activeOpacity={0.8}
              onPress={onPress}
              style={[
                styles.tabItem,
                isFocused && styles.tabItemActive,
              ]}
            >
              {getTabIcon(route.name, isFocused)}
              <Text
                style={[
                  styles.label,
                  isFocused ? styles.labelActive : styles.labelInactive,
                ]}
                numberOfLines={1}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.screenX,
    paddingBottom: 16,
    paddingTop: 4,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  bar: {
    height: spacing.navHeight - 16,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.line,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 2,
    borderRadius: radius.button,
    gap: 2,
    minWidth: 0,
  },
  tabItemActive: {
    backgroundColor: colors.orangeSoft,
  },
  label: {
    fontSize: 10,
    fontFamily: fonts.bodySemi,
    textAlign: 'center',
    lineHeight: 12,
    includeFontPadding: false,
  },
  labelActive: {
    color: colors.orange,
    fontFamily: fonts.bodyBold,
  },
  labelInactive: {
    color: colors.muted,
  },
});
