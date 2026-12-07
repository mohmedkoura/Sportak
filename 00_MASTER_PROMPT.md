# Master prompt (paste once at the start of the Copilot chat)

I'm building "Sportak" (سبورتاك), an Arabic (Egyptian) RTL sports-coaching marketplace app in React Native (Expo, TypeScript, React Navigation).
Two roles: trainee (متدرب) and captain/coach (كابتن). Captains have a CV-style profile, plans, programs. Trainees subscribe and can rate only after subscribing.
Design is already done: see `screens/` (62 PNGs, numbered). Shared design tokens are in `src_theme/tokens.ts` (copy to `src/theme/tokens.ts`). Logo is `assets/logo.jpg`.
No AI-generated images. Initials avatars and line icons only.

Setup steps, in order:
1. Create the Expo TypeScript project, install react-navigation (stack + bottom tabs), lucide-react-native, expo-font and the two Google fonts (Noto Kufi Arabic, Noto Sans Arabic).
2. Add `src/theme/tokens.ts` and reusable components: Button, Chip, Card, Input, Tag, Avatar, StatBox, ScreenHeader, BottomNav, Stars.
3. Navigation: Auth stack (01-12), Trainee tabs (home 13, explore 14, my program 25, chat 31, account 54), Captain tabs (dashboard 37, trainees 38, programs 41, chat 31, account 54), plus stack screens.
4. Then implement screens one by one using the files in `prompts/`.

Payment in v1 is manual: Vodafone Cash / InstaPay transfer, trainee uploads a receipt, captain confirms. Login is phone number + WhatsApp code, no password.
