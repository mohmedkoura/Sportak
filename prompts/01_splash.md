# Screen 01: البداية (سبليش)  (01_splash)

Implement screen 01 "البداية (سبليش)" in React Native (Expo + TypeScript), matching the attached image `screens/01_splash.png` exactly.

Rules:
- Create only `src/screens/splash.tsx` (plus tiny reusable components it needs under `src/components/`). Do not touch other screens.
- RTL Arabic (Egyptian). Use `I18nManager.forceRTL(true)`. Copy all texts as written in the image.
- Use colors, fonts, spacing and radii from `src/theme/tokens.ts` only. No hard-coded values.
- Static sample data is fine for now; keep it in a `const` at the top so a backend can replace it later.
- No images or AI art: avatars are initials circles, icons are line icons (use `lucide-react-native`).

Behavior notes for this screen:
- بتقعد ثانية ونص وتتحول لوحدها.
- لو المستخدم مسجل دخول، بتتحول على الرئيسية على طول.
