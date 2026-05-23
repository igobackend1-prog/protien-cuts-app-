# 🥩 Protein Cut — React Native App Scaffold

Fresh meat & seafood e-commerce app. Built with Expo SDK 50 + React Native 0.73.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
# → Fill in API_BASE_URL, RAZORPAY_KEY_ID, Firebase keys

# 3. Start Expo dev server
npx expo start

# 4. Run on device
#    Press 'a' for Android emulator
#    Press 'i' for iOS simulator
#    Scan QR code with Expo Go app for physical device
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native 0.73 + Expo SDK 50 |
| Language | TypeScript |
| Navigation | React Navigation v6 (Stack + Bottom Tabs) |
| State | Zustand 4.5 + AsyncStorage |
| Server State | TanStack Query v5 (React Query) |
| HTTP | Axios with silent token refresh |
| Auth Storage | expo-secure-store (hardware-backed) |
| Images | expo-image (lazy by default) |
| Lists | @shopify/flash-list |
| Forms | React Hook Form + Zod |
| Payments | react-native-razorpay |
| Analytics | Firebase |
| Font | Poppins |

---

## Project Structure

```
protein-cut/
├── App.tsx                          # Root entry point
├── app.json                         # Expo config
├── package.json
├── tsconfig.json                    # Path aliases (@components, @theme, etc.)
├── babel.config.js
├── .env.example
├── ARCHITECTURE.md                  # Full technical architecture document
│
├── src/
│   ├── theme/                       # Design tokens
│   │   ├── colors.ts                # Brand green #1B7A48 + full palette
│   │   ├── typography.ts            # Poppins + TextStyle presets
│   │   ├── spacing.ts               # 4px grid, BorderRadius, Shadow, Layout
│   │   └── index.ts
│   │
│   ├── navigation/
│   │   ├── types.ts                 # Typed param lists for all navigators
│   │   ├── AppNavigator.tsx         # Root navigator + deep linking
│   │   └── BottomTabNavigator.tsx   # 4 tabs: Home / Categories / Orders / Profile
│   │
│   ├── store/
│   │   ├── cartStore.ts             # Cart (Zustand + AsyncStorage)
│   │   ├── authStore.ts             # Auth (tokens in SecureStore)
│   │   └── locationStore.ts         # Selected address + serviceability
│   │
│   ├── api/
│   │   ├── client.ts                # Axios + interceptors + 401 refresh queue
│   │   ├── auth.ts                  # OTP / register / profile
│   │   ├── products.ts              # Products / search / top picks
│   │   ├── orders.ts                # Place order / Razorpay / history
│   │   └── categories.ts            # Categories / banners / pincodes
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── AppHeader.tsx        # Logo/back + cart badge
│   │   │   ├── ProductCard.tsx      # Lazy image + discount badge + qty control
│   │   │   ├── QuantityControl.tsx  # −/+ stepper (compact + full variants)
│   │   │   ├── CategoryCard.tsx     # Grid or horizontal variant
│   │   │   └── Button.tsx           # 4 variants × 3 sizes + loading state
│   │   └── home/
│   │       └── HeroBanner.tsx       # Auto-scrolling banner carousel
│   │
│   ├── screens/
│   │   ├── Onboarding/OnboardingScreen.tsx
│   │   ├── Auth/
│   │   │   ├── LoginScreen.tsx      # Phone input + Zod validation
│   │   │   ├── OTPScreen.tsx        # 6-box OTP + auto-verify + resend
│   │   │   └── RegisterScreen.tsx
│   │   ├── Home/HomeScreen.tsx      # Banners + categories + carousels
│   │   ├── Categories/
│   │   │   ├── CategoriesScreen.tsx
│   │   │   └── CategoryProductsScreen.tsx  # Infinite scroll grid
│   │   ├── ProductDetail/ProductDetailScreen.tsx
│   │   ├── Search/SearchScreen.tsx  # Debounced search
│   │   ├── Cart/CartScreen.tsx      # Free delivery progress bar
│   │   ├── Checkout/CheckoutScreen.tsx
│   │   ├── Orders/
│   │   │   ├── OrdersScreen.tsx
│   │   │   ├── OrderTrackingScreen.tsx  # 30s polling + step tracker
│   │   │   └── OrderSuccessScreen.tsx   # Spring animation
│   │   ├── Profile/
│   │   │   ├── ProfileScreen.tsx
│   │   │   └── EditProfileScreen.tsx
│   │   ├── Address/AddressManagerScreen.tsx
│   │   └── Notifications/NotificationsScreen.tsx
│   │
│   ├── hooks/
│   │   └── useDebounce.ts
│   │
│   ├── utils/
│   │   ├── formatPrice.ts           # Intl.NumberFormat INR
│   │   └── toastConfig.tsx          # Custom toast styles
│   │
│   └── types/
│       └── index.ts                 # All TypeScript interfaces
│
└── assets/
    ├── fonts/                       # ← Add Poppins .ttf files here
    └── images/                      # ← Add icon.png, splash.png here
```

---

## Missing Assets (add before first build)

### Fonts
Download Poppins from [Google Fonts](https://fonts.google.com/specimen/Poppins) and place these files in `assets/fonts/`:
- `Poppins-Light.ttf`
- `Poppins-Regular.ttf`
- `Poppins-Medium.ttf`
- `Poppins-SemiBold.ttf`
- `Poppins-Bold.ttf`

### Images
Place in `assets/images/`:
- `icon.png` (1024×1024)
- `splash.png` (1284×2778, green background `#1B7A48`)
- `adaptive-icon.png` (1024×1024, Android)
- `favicon.png` (48×48, for web)

---

## Environment Variables

Copy `.env.example` → `.env` and fill in:

```env
EXPO_PUBLIC_API_BASE_URL=https://api.proteincut.in/v1
EXPO_PUBLIC_RAZORPAY_KEY_ID=rzp_live_XXXXXXXXXXXX
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=proteincut
EXPO_PUBLIC_GOOGLE_MAPS_KEY=...
```

---

## What's Next

1. **Backend API** — Build REST endpoints per the spec in `ARCHITECTURE.md` (Node.js/Express or any backend)
2. **Razorpay** — Wire up `CheckoutScreen.tsx` (search for `TODO: Integrate Razorpay`)
3. **Firebase** — Add your `google-services.json` (Android) and `GoogleService-Info.plist` (iOS)
4. **EAS Build** — Run `eas build --platform all` for production APK/IPA

---

## Generate Architecture DOCX

```bash
npm install -g docx
node generate-architecture-docx.js
# → Creates PROTEIN_CUT_ARCHITECTURE.docx in this folder
```

---

## Brand

| | |
|---|---|
| Primary Green | `#1B7A48` |
| Light Green | `#2ECC71` |
| Dark Green | `#145C36` |
| Surface Green | `#E8F5EE` |
| Accent (Gold) | `#F0A500` |
| Font | Poppins |
| Grid | 4px base |
