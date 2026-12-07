// src/theme/tokens.ts  (shared by all screens)
import { I18nManager } from 'react-native';

export const colors = {
  navy: '#07122B',        // logo background, hero cards, dark text
  navy2: '#12306A',       // gradient end for hero cards
  orange: '#FF7300',      // primary buttons, active tab, accents
  orangeSoft: '#FFEBD6',  // soft orange backgrounds, tags, active nav pill
  bg: '#F5F3EE',          // screen background
  card: '#FFFFFF',
  line: '#E6E2DA',
  muted: '#6B7587',
  mutedIcon: '#8A93A3',
  green: '#17A870',       // verified, done
  greenSoft: '#DDF4EA',
  gold: '#F5B323',        // stars
  danger: '#D23B3B',
  chipBg: '#E8ECF3',
  white: '#FFFFFF',
};

// Fonts: load with expo-font / @expo-google-fonts
//   Noto Kufi Arabic (700, 800, 900) for headings and numbers
//   Noto Sans Arabic (400, 600, 700) for body text
export const fonts = {
  heading: 'NotoKufiArabic_800ExtraBold',
  headingBold: 'NotoKufiArabic_700Bold',
  body: 'NotoSansArabic_400Regular',
  bodySemi: 'NotoSansArabic_600SemiBold',
  bodyBold: 'NotoSansArabic_700Bold',
};

export const fontSize = { xs: 11, sm: 12.5, md: 14, lg: 16, h3: 15, h2: 18, h1: 24, display: 32 };
export const spacing = { xs: 6, sm: 8, md: 12, lg: 14, xl: 20, screenX: 20, navHeight: 86 };
export const radius = { chip: 99, card: 20, button: 18, input: 16, hero: 26, iconBtn: 14 };
export const shadow = { card: { shadowColor: '#07122B', shadowOpacity: 0.06, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 2 } };
export const sizes = { button: 54, input: 52, avatar: 48, iconBtn: 42 };

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);
