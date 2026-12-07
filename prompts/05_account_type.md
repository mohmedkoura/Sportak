# Screen 05: اختيار نوع الحساب  (05_account_type)

Implement screen 05 "اختيار نوع الحساب" in React Native (Expo + TypeScript), matching the attached image `screens/05_account_type.png` exactly.

Rules:
- Create only `src/screens/account_type.tsx` (plus tiny reusable components it needs under `src/components/`). Do not touch other screens.
- RTL Arabic (Egyptian). Use `I18nManager.forceRTL(true)`. Copy all texts as written in the image.
- Use colors, fonts, spacing and radii from `src/theme/tokens.ts` only. No hard-coded values.
- Static sample data is fine for now; keep it in a `const` at the top so a backend can replace it later.
- No images or AI art: avatars are initials circles, icons are line icons (use `lucide-react-native`).

Behavior notes for this screen:
- كابتن → 9، متدرب → 8.
- اختيار النوع بيحدد شكل التطبيق كله من هنا ورايح.
