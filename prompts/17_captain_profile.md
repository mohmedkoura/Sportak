# Screen 17: بروفايل الكابتن (الـ CV)  (17_captain_profile)

Implement screen 17 "بروفايل الكابتن (الـ CV)" in React Native (Expo + TypeScript), matching the attached image `screens/17_captain_profile.png` exactly.

Rules:
- Create only `src/screens/captain_profile.tsx` (plus tiny reusable components it needs under `src/components/`). Do not touch other screens.
- RTL Arabic (Egyptian). Use `I18nManager.forceRTL(true)`. Copy all texts as written in the image.
- Use colors, fonts, spacing and radii from `src/theme/tokens.ts` only. No hard-coded values.
- Static sample data is fine for now; keep it in a `const` at the top so a backend can replace it later.
- No images or AI art: avatars are initials circles, icons are line icons (use `lucide-react-native`).

Behavior notes for this screen:
- 4 تابات: نبذة، شهادات، نتايج، تقييمات.
- شارة موثّق بتظهر بس بعد مراجعة المستندات.
- التقييمات من متدربين اشتركوا فعلاً بس.
