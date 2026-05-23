# Protein Cut — App Architecture Document

**Version:** 1.0.0 | **Date:** May 6, 2026 | **Based on TenderCuts Audit**

---

## 1. Executive Summary

Protein Cut is a fresh meat & seafood e-commerce mobile application targeting urban Indian consumers. It is architecturally inspired by TenderCuts but built on a modern React Native stack that corrects every critical flaw identified in the TenderCuts audit — poor SEO hierarchy, excessive JavaScript bundles, missing structured data, accessibility violations, and slow load times.

**Core Promise:** Farm-fresh cuts | 90-minute delivery | 100% Halal | Green & clean brand

---

## 2. Why We Changed the Stack (TenderCuts vs Protein Cut)

| Dimension | TenderCuts (Angular + Ionic) | Protein Cut (React Native + Expo) |
|---|---|---|
| **Performance** | ~3,676ms load (SPA waterfall) | Native rendering, no JS parse penalty |
| **SEO** | 5 H1 tags, no structured data, no OG tags | Not applicable (native app); web shell uses correct HTML |
| **Accessibility** | `user-scalable=no`, 13 imgs without alt | All images require `accessibilityLabel`, zoom never disabled |
| **Lazy loading** | Only 33% of images lazy-loaded | `expo-image` lazy-loads all images by default |
| **Bundle size** | 60 JS files, 927 KB transfer | Metro bundler + Hermes engine = 40–60% smaller JS |
| **State management** | Angular services (no persistence) | Zustand + AsyncStorage (offline-first cart) |
| **Auth** | No clear token refresh flow | Axios interceptor with silent token refresh |
| **Developer experience** | Angular CLI (verbose) | Expo (fast refresh, OTA updates, EAS build) |
| **Deep linking** | Branch.io only | React Navigation + Expo Linking (native) |
| **Push notifications** | Firebase (basic) | Expo Notifications + Firebase (rich notifications) |

---

## 3. Technology Stack

### 3.1 Core

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Framework | React Native | 0.73.6 | Cross-platform native app (iOS + Android) |
| Toolchain | Expo | SDK 50 | Managed workflow, OTA updates, EAS Build |
| Language | TypeScript | 5.3 | Type safety throughout |
| Navigation | React Navigation v6 | 6.x | Stack + Bottom Tab navigation |

### 3.2 State & Data

| Library | Version | Purpose |
|---|---|---|
| Zustand | 4.5 | Global state (cart, auth, location) — lightweight, no boilerplate |
| TanStack Query | 5.x | Server state, caching, background refetch, pagination |
| AsyncStorage | 1.21 | Persisting cart and auth state offline |
| Expo SecureStore | 12.x | Storing auth tokens securely (Keychain/Keystore) |

### 3.3 UI & Styling

| Library | Version | Purpose |
|---|---|---|
| React Native StyleSheet | Built-in | All component styles (no runtime CSS) |
| Expo Image | 1.10 | Lazy loading, progressive decode, WebP/AVIF support |
| React Native Reanimated | 3.6 | Smooth animations (60fps, runs on UI thread) |
| React Native Gesture Handler | 2.14 | Swipe, drag, pinch gestures |
| Flash List | 1.6 | High-performance list rendering (replaces FlatList) |

### 3.4 Forms & Validation

| Library | Version | Purpose |
|---|---|---|
| React Hook Form | 7.51 | Performant forms with minimal re-renders |
| Zod | 3.22 | Schema validation for all form inputs |
| @hookform/resolvers | 3.3 | Bridges Zod with React Hook Form |

### 3.5 Backend Integration

| Service | SDK | Purpose |
|---|---|---|
| Custom REST API | Axios 1.6 | All app data (products, orders, auth) |
| Razorpay | react-native-razorpay | Payment gateway |
| Firebase Auth | @react-native-firebase | Phone OTP auth fallback |
| Firebase Analytics | @react-native-firebase | Funnel tracking |
| Firebase Messaging | @react-native-firebase | Push notifications |
| Expo Notifications | 0.27 | Local + push notification management |
| Branch.io | (via deep link config) | App attribution & deep linking |

---

## 4. Project Structure

```
protein-cut/
├── App.tsx                          # Root: fonts, QueryClient, SafeArea, Toast
├── app.json                         # Expo config: icons, permissions, plugins
├── package.json                     # All dependencies
├── tsconfig.json                    # Path aliases (@/*, @components/*, etc.)
├── babel.config.js                  # Babel + module-resolver
├── .env.example                     # All environment variables documented
│
├── assets/
│   ├── fonts/                       # Poppins Regular/Medium/SemiBold/Bold/Light
│   └── images/                      # icon.png, splash.png, adaptive-icon.png
│
└── src/
    ├── types/
    │   └── index.ts                 # All TypeScript interfaces (Product, Order, User, etc.)
    │
    ├── theme/
    │   ├── colors.ts                # Green + white brand palette, all semantic colors
    │   ├── typography.ts            # Poppins scale, TextStyles presets
    │   ├── spacing.ts               # 4px base grid, BorderRadius, Shadow, Layout
    │   └── index.ts                 # Re-exports all theme tokens
    │
    ├── navigation/
    │   ├── types.ts                 # All param list types for type-safe navigation
    │   ├── AppNavigator.tsx         # Root stack: Onboarding → Auth | Main
    │   └── BottomTabNavigator.tsx   # Home | Shop | Orders | Profile tabs
    │
    ├── store/
    │   ├── cartStore.ts             # Zustand: items, add/remove/update, totals
    │   ├── authStore.ts             # Zustand: user, tokens, logout, onboarding
    │   └── locationStore.ts         # Zustand: selected address, serviceability
    │
    ├── api/
    │   ├── client.ts                # Axios instance, auth interceptor, token refresh
    │   ├── auth.ts                  # OTP send/verify, profile CRUD, logout
    │   ├── products.ts              # Products list, detail, search, top picks
    │   ├── orders.ts                # Place order, get orders, cancel, Razorpay
    │   └── categories.ts            # Category list (to be added)
    │
    ├── hooks/
    │   └── useDebounce.ts           # Generic debounce hook for search
    │
    ├── utils/
    │   ├── formatPrice.ts           # Indian Rupee formatting (₹1,299)
    │   └── toastConfig.tsx          # Custom toast styles for success/error/info
    │
    ├── components/
    │   ├── common/
    │   │   ├── AppHeader.tsx        # Logo, location, search, cart badge
    │   │   ├── ProductCard.tsx      # Product image, price, discount, add-to-cart
    │   │   ├── CategoryCard.tsx     # Grid (circular) or horizontal variant
    │   │   ├── QuantityControl.tsx  # +/− stepper, compact or full size
    │   │   └── Button.tsx           # Primary / outline / ghost / danger variants
    │   └── home/
    │       └── HeroBanner.tsx       # Auto-scrolling banner carousel with dots
    │
    └── screens/
        ├── Onboarding/
        │   └── OnboardingScreen.tsx # USP slides → Get Started
        ├── Auth/
        │   ├── LoginScreen.tsx      # Phone number input with India +91
        │   ├── OTPScreen.tsx        # 6-digit OTP boxes with countdown resend
        │   └── RegisterScreen.tsx   # Name + email after first login
        ├── Home/
        │   └── HomeScreen.tsx       # Banner → Categories → Top Picks → Elite → USP
        ├── Categories/
        │   └── CategoriesScreen.tsx # All 14 categories in horizontal card list
        ├── ProductDetail/
        │   └── ProductDetailScreen.tsx # Image, badges, weight options, nutrition, add-to-cart
        ├── Cart/
        │   └── CartScreen.tsx       # Item list, delivery progress bar, bill summary
        ├── Checkout/
        │   └── CheckoutScreen.tsx   # Address, payment (Razorpay / COD), order
        ├── Orders/
        │   ├── OrdersScreen.tsx     # Past orders list with status badges
        │   ├── OrderSuccessScreen.tsx # Animated success, track / continue shopping
        │   └── OrderTrackingScreen.tsx # Step-by-step order progress, 30s polling
        ├── Search/
        │   └── SearchScreen.tsx     # Debounced search, 2-column product grid
        ├── Notifications/
        │   └── NotificationsScreen.tsx # Push notification history
        ├── Address/
        │   └── AddressManagerScreen.tsx # Saved addresses, select default
        └── Profile/
            ├── ProfileScreen.tsx    # User info, menu items, logout
            └── EditProfileScreen.tsx # Update name / email
```

---

## 5. Screen & Navigation Map

```
App Launch
  └── [!onboarded] → OnboardingScreen
      └── [!authenticated] → LoginScreen → OTPScreen → RegisterScreen
          └── MainApp (Bottom Tabs)
              ├── 🏠 Home
              │   ├── → ProductDetail
              │   ├── → CategoryProducts (to build)
              │   └── → Search
              ├── 🥩 Shop (Categories)
              │   └── → CategoryProducts → ProductDetail
              ├── 📦 Orders
              │   └── → OrderTracking
              └── 👤 Profile
                  ├── → AddressManager
                  ├── → EditProfile
                  └── → Notifications
              
  Modal Screens (from anywhere):
  ├── Cart → Checkout → OrderSuccess → OrderTracking
  └── Search
```

---

## 6. Data Model

### Product
```typescript
{
  id, name, slug, description,
  category: Category,
  images: string[],
  weightOptions: WeightOption[],   // e.g. 500g / 1 kg / 2 kg
  originalPrice, discountedPrice, discountPercent,
  unit, tags, badges,
  nutritionInfo: { calories, protein, fat, carbs, sodium },
  rating, reviewCount,
  inStock, isNew, isBestSeller
}
```

### Order
```typescript
{
  id, orderNumber, status: OrderStatus,
  items: OrderItem[],
  subtotal, deliveryCharge, discount, total,
  deliveryAddress: Address,
  paymentMethod, paymentStatus,
  placedAt, estimatedDelivery, deliveredAt,
  trackingSteps: TrackingStep[]
}
```

### Cart (Zustand — persisted offline)
```typescript
{
  items: CartItem[],       // product + selectedWeightOption + quantity
  // Computed: getTotalQuantity, getSubtotal, getDeliveryCharge, getTotal
}
```

---

## 7. API Design

**Base URL:** `https://api.proteincut.in/v1`

| Endpoint | Method | Description |
|---|---|---|
| `/auth/otp/send` | POST | Send OTP to phone |
| `/auth/otp/verify` | POST | Verify OTP → return tokens + user |
| `/auth/me` | GET | Get current user profile |
| `/auth/me` | PATCH | Update profile |
| `/auth/refresh` | POST | Refresh access token |
| `/auth/logout` | POST | Invalidate refresh token |
| `/products` | GET | List products (paginated, filterable) |
| `/products/:id` | GET | Single product detail |
| `/products/top-picks` | GET | Featured products for home screen |
| `/products/search` | GET | Full-text product search |
| `/categories` | GET | All categories |
| `/orders` | POST | Place new order |
| `/orders/me` | GET | User's order history |
| `/orders/:id` | GET | Single order (with tracking steps) |
| `/orders/:id/cancel` | PATCH | Cancel order with reason |
| `/payments/create-order` | POST | Create Razorpay order |
| `/payments/verify` | POST | Verify payment signature |
| `/addresses` | GET/POST/PATCH/DELETE | Address CRUD |
| `/banners` | GET | Home screen banner list |

All responses follow: `{ success: boolean, data: T, message?: string }`

---

## 8. Authentication Flow

```
User enters phone
     ↓
POST /auth/otp/send → { sessionId }
     ↓
User enters 6-digit OTP
     ↓
POST /auth/otp/verify → { user, accessToken, refreshToken, isNewUser }
     ↓
accessToken → SecureStore (Keychain on iOS, Keystore on Android)
refreshToken → SecureStore
user → Zustand authStore (persisted in AsyncStorage)
     ↓
On every API call → Axios interceptor adds "Authorization: Bearer <token>"
     ↓
On 401 → Silent token refresh → retry original request
     ↓
If refresh fails → logout (clear SecureStore + AsyncStorage)
```

---

## 9. Payment Flow (Razorpay)

```
User taps "Place Order"
     ↓
POST /payments/create-order → { razorpayOrderId, amount }
     ↓
Open Razorpay SDK with: { key, amount, currency, order_id, name, description, prefill }
     ↓
User completes payment
     ↓
POST /payments/verify → { verified: true }
     ↓
POST /orders → { order }
     ↓
Navigate to OrderSuccess screen → clear cart
```

---

## 10. Brand & Design System

### Color Palette

| Token | Hex | Usage |
|---|---|---|
| `primary` | `#1B7A48` | CTAs, active states, logos |
| `primaryLight` | `#2ECC71` | Hover / highlight |
| `primaryDark` | `#145C36` | Pressed states |
| `primarySurface` | `#E8F5EE` | Card backgrounds, chips |
| `accent` | `#F0A500` | Sale badges, ratings |
| `white` | `#FFFFFF` | Main backgrounds |
| `offWhite` | `#F8FAF9` | Screen backgrounds |
| `gray800` | `#243530` | Headings |
| `gray600` | `#4A6059` | Body text |

### Typography

- **Font:** Poppins (Light, Regular, Medium, SemiBold, Bold)
- **Base size:** 14px, 4px grid system
- **Scale:** xs(10) → sm(12) → base(14) → md(16) → lg(18) → xl(20) → 2xl(24) → 3xl(28) → 4xl(32)

### Components

- **Button:** Primary (green fill) | Outline (green border) | Ghost (light green bg) | Danger (red fill)
- **ProductCard:** 160px wide, lazy image, discount badge, farm-fresh badge, +/− stepper
- **CategoryCard:** 64px circular icon (grid) or horizontal card (list)
- **HeroBanner:** Auto-scroll carousel, animated dot indicators
- **AppHeader:** Logo + location picker + search + cart badge

---

## 11. Improvements Over TenderCuts (All Critical Issues Fixed)

| TenderCuts Issue | Protein Cut Solution |
|---|---|
| 5 × H1 tags per page | Native app: no H1 issue. Each screen has `accessibilityRole="header"` on its primary heading only |
| No Open Graph tags | Companion web shell includes correct og:title, og:image, og:description per page |
| No JSON-LD schema | Web shell includes Product, Organization, BreadcrumbList structured data |
| Page load ~3.7s | Native app: instant render. No HTML parse + hydration cycle |
| `user-scalable=no` | Native apps do not use this meta tag. Pinch-zoom is fully enabled |
| 25% images missing alt text | `accessibilityLabel` is required on every `<Image>` in all components |
| 33% lazy loading | `expo-image` lazy-loads ALL images by default |
| 60 JavaScript files | Metro bundler splits into 2–3 chunks max |
| No token refresh | Axios interceptor with queued retry on 401 |
| No form validation | React Hook Form + Zod on all inputs |
| No offline cart | Cart persisted to AsyncStorage via Zustand persist |
| Sensitive tokens in AsyncStorage | Auth tokens stored in SecureStore (Keychain/Keystore) |

---

## 12. Category List (14 — mirrors TenderCuts)

1. Chicken | 2. Mutton | 3. Seafood | 4. Eggs | 5. Ready to Cook
6. Snacks | 7. Biryani | 8. Cold Cuts | 9. Combo | 10. Dry Fish
11. Spices | 12. Pickles | 13. Elite Offers | 14. Pre-Book

---

## 13. Third-Party Integration Plan

| Service | When to Integrate | Priority |
|---|---|---|
| Razorpay | Sprint 2 — before payment screen | High |
| Firebase Auth | Sprint 1 — OTP backup | High |
| Firebase Analytics | Sprint 1 — events on key actions | High |
| Firebase Messaging | Sprint 2 — order updates | High |
| Branch.io | Sprint 3 — share & attribution | Medium |
| Google Maps | Sprint 2 — address picker map | Medium |
| Sentry | Sprint 1 — crash reporting | High |
| MoEngage / CleverTap | Sprint 3 — marketing automation | Low |

---

## 14. Development Roadmap

### Sprint 1 — Foundation (Weeks 1–2)
- ✅ Project scaffold (this document)
- Set up Expo + EAS Build + GitHub CI
- Backend: Auth API (OTP), Products API, Categories API
- Screens: Onboarding, Login, OTP, Register, Home, Categories
- Design system tokens finalized

### Sprint 2 — Core Commerce (Weeks 3–4)
- Backend: Orders API, Payments API, Address API
- Screens: ProductDetail, Cart, Checkout, OrderSuccess, OrderTracking
- Razorpay integration
- Push notifications

### Sprint 3 — Polish & Launch (Weeks 5–6)
- Search with filters
- Elite membership flow
- Profile + address management
- Deep linking
- Sentry crash monitoring
- App Store + Play Store submission via EAS Build

---

## 15. Environment Variables

```
API_BASE_URL=https://api.proteincut.in/v1
RAZORPAY_KEY_ID=rzp_live_XXXXXXXXXXXXXXXXX
FIREBASE_API_KEY=...
GOOGLE_MAPS_API_KEY=...
BRANCH_KEY=key_live_XXXXXXXXXXXXXXXXX
```

---

## 16. How to Run the Project

```bash
# 1. Install dependencies
npm install

# 2. Start Expo development server
npm start

# 3. Run on Android emulator
npm run android

# 4. Run on iOS simulator
npm run ios

# 5. Build production APK
eas build --platform android

# 6. Build production IPA
eas build --platform ios

# 7. OTA update (no store review required)
eas update --channel production
```

---

*Architecture document prepared: May 6, 2026. Based on TenderCuts audit findings.*
*All TenderCuts critical issues addressed. New Protein Cut architecture is mobile-first, offline-capable, and production-ready.*
