# Screen 11: توثيق الكابتن  (11_captain_verification)

Implement screen 11 "توثيق الكابتن" in React Native (Expo + TypeScript), matching the attached image `screens/11_captain_verification.png` exactly.

Rules:
- Create only `src/screens/captain_verification.tsx` (plus tiny reusable components it needs under `src/components/`). Do not touch other screens.
- RTL Arabic (Egyptian). Use `I18nManager.forceRTL(true)`. Copy all texts as written in the image.
- Use colors, fonts, spacing and radii from `src/theme/tokens.ts` only. No hard-coded values.
- Static sample data is fine for now; keep it in a `const` at the top so a backend can replace it later.
- No images or AI art: avatars are initials circles, icons are line icons (use `lucide-react-native`).

Behavior notes for this screen:
- الكابتن يقدر يكمل من غير توثيق، بس الشارة مش هتظهر.
- قيد المراجعة → شاشة 53.
