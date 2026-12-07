# Screen 07: كود التحقق  (07_otp_code)

Implement screen 07 "كود التحقق" in React Native (Expo + TypeScript), matching the attached image `screens/07_otp_code.png` exactly.

Rules:
- Create only `src/screens/otp_code.tsx` (plus tiny reusable components it needs under `src/components/`). Do not touch other screens.
- RTL Arabic (Egyptian). Use `I18nManager.forceRTL(true)`. Copy all texts as written in the image.
- Use colors, fonts, spacing and radii from `src/theme/tokens.ts` only. No hard-coded values.
- Static sample data is fine for now; keep it in a `const` at the top so a backend can replace it later.
- No images or AI art: avatars are initials circles, icons are line icons (use `lucide-react-native`).

Behavior notes for this screen:
- كود غلط → "الكود مش صح، جرّب تاني".
- بعد 3 محاولات، الكود بيتقفل 10 دقايق.
