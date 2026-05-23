/**
 * Protein Cut — Architecture Document Generator
 * Run: node generate-architecture-docx.js
 * Requires: npm install -g docx
 * Output: PROTEIN_CUT_ARCHITECTURE.docx (in current directory)
 */

const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, WidthType, BorderStyle, ShadingType,
  Header, Footer, PageNumber, LevelFormat, TableOfContents,
} = require('docx');
const fs = require('fs');

// ─── Colors ──────────────────────────────────────────────────────────────────
const GREEN       = '1B7A48';
const GREEN_LIGHT = 'E8F5EE';
const GRAY_DARK   = '243530';
const GRAY_MID    = '637C74';
const WHITE       = 'FFFFFF';
const AMBER       = 'F0A500';
const AMBER_LIGHT = 'FFF3CD';
const RED_LIGHT   = 'FDECEA';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const border = { style: BorderStyle.SINGLE, size: 1, color: 'D0D9D4' };
const borders = { top: border, bottom: border, left: border, right: border };
const cellMargins = { top: 100, bottom: 100, left: 140, right: 140 };

const h1 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  spacing: { before: 400, after: 200 },
  children: [new TextRun({ text, font: 'Arial', size: 32, bold: true, color: GREEN })],
});

const h2 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  spacing: { before: 300, after: 160 },
  children: [new TextRun({ text, font: 'Arial', size: 26, bold: true, color: GRAY_DARK })],
});

const h3 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_3,
  spacing: { before: 200, after: 120 },
  children: [new TextRun({ text, font: 'Arial', size: 22, bold: true, color: GRAY_DARK })],
});

const body = (text, opts = {}) => new Paragraph({
  spacing: { after: 120 },
  children: [new TextRun({ text, font: 'Arial', size: 22, color: GRAY_DARK, ...opts })],
});

const bullet = (text) => new Paragraph({
  numbering: { reference: 'bullets', level: 0 },
  spacing: { after: 80 },
  children: [new TextRun({ text, font: 'Arial', size: 22, color: GRAY_DARK })],
});

const gap = (n = 1) => Array.from({ length: n }, () => new Paragraph({ children: [] }));

const makeTable = (headers, rows, colWidths) => {
  const totalWidth = colWidths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: totalWidth, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
      // Header row
      new TableRow({
        tableHeader: true,
        children: headers.map((h, i) => new TableCell({
          borders,
          width: { size: colWidths[i], type: WidthType.DXA },
          shading: { fill: GREEN, type: ShadingType.CLEAR },
          margins: cellMargins,
          children: [new Paragraph({
            children: [new TextRun({ text: h, font: 'Arial', size: 20, bold: true, color: WHITE })],
          })],
        })),
      }),
      // Data rows
      ...rows.map((row, ri) => new TableRow({
        children: row.map((cell, ci) => new TableCell({
          borders,
          width: { size: colWidths[ci], type: WidthType.DXA },
          shading: { fill: ri % 2 === 0 ? WHITE : 'F8FAF9', type: ShadingType.CLEAR },
          margins: cellMargins,
          children: [new Paragraph({
            children: [new TextRun({ text: String(cell), font: 'Arial', size: 20, color: GRAY_DARK })],
          })],
        })),
      })),
    ],
  });
};

const highlightBox = (title, items, color = GREEN_LIGHT) => [
  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [
      new TableRow({
        children: [new TableCell({
          borders,
          width: { size: 9360, type: WidthType.DXA },
          shading: { fill: color, type: ShadingType.CLEAR },
          margins: { top: 160, bottom: 160, left: 200, right: 200 },
          children: [
            new Paragraph({
              children: [new TextRun({ text: title, font: 'Arial', size: 22, bold: true, color: GREEN })],
              spacing: { after: 100 },
            }),
            ...items.map(item => new Paragraph({
              numbering: { reference: 'bullets', level: 0 },
              children: [new TextRun({ text: item, font: 'Arial', size: 20, color: GRAY_DARK })],
              spacing: { after: 60 },
            })),
          ],
        })],
      }),
    ],
  }),
  ...gap(1),
];

// ─── Document Content ─────────────────────────────────────────────────────────
const doc = new Document({
  numbering: {
    config: [{
      reference: 'bullets',
      levels: [{
        level: 0,
        format: LevelFormat.BULLET,
        text: '•',
        alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 600, hanging: 300 } } },
      }],
    }],
  },
  styles: {
    default: {
      document: { run: { font: 'Arial', size: 22 } },
    },
    paragraphStyles: [
      {
        id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 32, bold: true, font: 'Arial', color: GREEN },
        paragraph: { spacing: { before: 400, after: 200 }, outlineLevel: 0 },
      },
      {
        id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 26, bold: true, font: 'Arial', color: GRAY_DARK },
        paragraph: { spacing: { before: 300, after: 160 }, outlineLevel: 1 },
      },
      {
        id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 22, bold: true, font: 'Arial', color: GRAY_DARK },
        paragraph: { spacing: { before: 200, after: 120 }, outlineLevel: 2 },
      },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1260, bottom: 1440, left: 1260 },
      },
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: GREEN, space: 4 } },
          children: [
            new TextRun({ text: 'Protein Cut', font: 'Arial', size: 18, bold: true, color: GREEN }),
            new TextRun({ text: '  |  Architecture Document  |  v1.0.0', font: 'Arial', size: 18, color: GRAY_MID }),
          ],
        })],
      }),
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          border: { top: { style: BorderStyle.SINGLE, size: 4, color: GREEN_LIGHT, space: 4 } },
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: 'Page ', font: 'Arial', size: 18, color: GRAY_MID }),
            new TextRun({ children: [PageNumber.CURRENT], font: 'Arial', size: 18, color: GRAY_MID }),
            new TextRun({ text: ' of ', font: 'Arial', size: 18, color: GRAY_MID }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], font: 'Arial', size: 18, color: GRAY_MID }),
          ],
        })],
      }),
    },
    children: [

      // ── Cover ──────────────────────────────────────────────────────────────
      new Paragraph({
        spacing: { before: 1440, after: 200 },
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: '🥩 Protein Cut', font: 'Arial', size: 56, bold: true, color: GREEN })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [new TextRun({ text: 'App Architecture Document', font: 'Arial', size: 36, color: GRAY_DARK })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 600 },
        children: [new TextRun({ text: 'Version 1.0.0  |  May 2026  |  React Native + Expo', font: 'Arial', size: 22, color: GRAY_MID })],
      }),

      // USP strip table
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2340, 2340, 2340, 2340],
        rows: [new TableRow({
          children: [
            ['🌿 Farm Fresh', GREEN_LIGHT],
            ['✅ 100% Halal', GREEN_LIGHT],
            ['🛵 90-Min Delivery', GREEN_LIGHT],
            ['🔒 Vacuum Sealed', GREEN_LIGHT],
          ].map(([text, fill]) => new TableCell({
            borders,
            width: { size: 2340, type: WidthType.DXA },
            shading: { fill, type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 100, right: 100 },
            children: [new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text, font: 'Arial', size: 20, bold: true, color: GREEN })],
            })],
          })),
        })],
      }),

      ...gap(3),
      new Paragraph({ children: [new PageNumber()], pageBreakBefore: true, children: [] }),

      // ── TOC ────────────────────────────────────────────────────────────────
      new TableOfContents('Table of Contents', { hyperlink: true, headingStyleRange: '1-3' }),
      new Paragraph({ children: [], pageBreakBefore: true }),

      // ══════════════════════════════════════════════════════════════════════
      // 1. Executive Summary
      // ══════════════════════════════════════════════════════════════════════
      h1('1. Executive Summary'),
      body('Protein Cut is a farm-fresh meat & seafood e-commerce mobile application targeting urban Indian consumers. It is architecturally based on a thorough audit of TenderCuts (tendercuts.in, May 2026) but built on a modern React Native stack that corrects every critical flaw found — poor SEO hierarchy, excessive JS bundles, missing structured data, accessibility violations, and slow 3.7-second load times.'),
      ...gap(1),
      body('Core Promise:', { bold: true }),
      bullet('Farm-fresh cuts, locally sourced from trusted farms'),
      bullet('90-minute delivery to your door'),
      bullet('100% Halal certified, hygienically packed'),
      bullet('Green & clean brand identity (Primary: #1B7A48)'),
      ...gap(1),

      // ══════════════════════════════════════════════════════════════════════
      // 2. Why We Changed the Stack
      // ══════════════════════════════════════════════════════════════════════
      h1('2. Why We Changed the Stack'),
      body('Every architectural decision was driven by fixing a specific TenderCuts audit finding:'),
      ...gap(1),
      makeTable(
        ['Dimension', 'TenderCuts (Angular + Ionic)', 'Protein Cut (React Native + Expo)'],
        [
          ['Performance', '~3,676ms page load (SPA waterfall)', 'Native rendering — no JS parse penalty'],
          ['SEO', '5 H1 tags, no structured data, no OG tags', 'Correct accessibility roles; web shell uses proper HTML'],
          ['Accessibility', 'user-scalable=no, 13 imgs without alt', 'All images require accessibilityLabel; zoom always enabled'],
          ['Lazy Loading', 'Only 33% of images lazy-loaded', 'expo-image lazy-loads ALL images by default'],
          ['Bundle Size', '60 JS files, 927 KB transfer', 'Metro + Hermes = 40–60% smaller JS'],
          ['State Management', 'Angular services (no offline persistence)', 'Zustand + AsyncStorage (offline-first cart)'],
          ['Auth Security', 'No clear token refresh flow', 'Axios interceptor with queued silent token refresh'],
          ['Token Storage', 'Stored in browser storage', 'expo-secure-store (Keychain / Keystore)'],
          ['Dev Experience', 'Angular CLI (verbose, slow)', 'Expo (fast refresh, OTA updates, EAS Build)'],
        ],
        [2200, 3580, 3580]
      ),
      ...gap(1),

      // ══════════════════════════════════════════════════════════════════════
      // 3. Technology Stack
      // ══════════════════════════════════════════════════════════════════════
      h1('3. Technology Stack'),
      h3('3.1 Core Framework'),
      makeTable(
        ['Layer', 'Technology', 'Version', 'Purpose'],
        [
          ['Framework', 'React Native', '0.73.6', 'Cross-platform native app (iOS + Android)'],
          ['Toolchain', 'Expo', 'SDK 50', 'Managed workflow, OTA updates, EAS Build'],
          ['Language', 'TypeScript', '5.3', 'Type safety throughout the codebase'],
          ['Navigation', 'React Navigation v6', '6.x', 'Stack + Bottom Tab navigator'],
        ],
        [1800, 2200, 1400, 3960]
      ),
      ...gap(1),
      h3('3.2 State & Data'),
      makeTable(
        ['Library', 'Version', 'Purpose'],
        [
          ['Zustand', '4.5', 'Global state for cart, auth, location — zero boilerplate'],
          ['TanStack Query', '5.x', 'Server state, caching, background refetch, infinite pagination'],
          ['AsyncStorage', '1.21', 'Offline persistence for cart and auth state'],
          ['Expo SecureStore', '12.x', 'JWT tokens stored in iOS Keychain / Android Keystore'],
        ],
        [2400, 1200, 5760]
      ),
      ...gap(1),
      h3('3.3 UI & Styling'),
      makeTable(
        ['Library', 'Version', 'Purpose'],
        [
          ['React Native StyleSheet', 'Built-in', 'All component styles — zero runtime overhead'],
          ['expo-image', '1.10', 'Lazy loading, progressive decode, WebP / AVIF support'],
          ['React Native Reanimated', '3.6', '60fps animations running on the UI thread'],
          ['Flash List', '1.6', 'High-performance list rendering (10× faster than FlatList)'],
          ['React Native Gesture Handler', '2.14', 'Swipe, drag, and pinch gestures'],
        ],
        [2800, 1400, 5160]
      ),
      ...gap(1),
      h3('3.4 Forms & Validation'),
      makeTable(
        ['Library', 'Version', 'Purpose'],
        [
          ['React Hook Form', '7.51', 'Performant forms with minimal re-renders'],
          ['Zod', '3.22', 'Schema validation for every user input'],
          ['@hookform/resolvers', '3.3', 'Bridge between Zod and React Hook Form'],
        ],
        [2800, 1400, 5160]
      ),
      ...gap(1),
      h3('3.5 Backend & Integrations'),
      makeTable(
        ['Service', 'SDK / Library', 'Purpose'],
        [
          ['Custom REST API', 'Axios 1.6', 'All product, order, and user data'],
          ['Razorpay', 'react-native-razorpay', 'Payment gateway — UPI, cards, net banking'],
          ['Firebase Auth', '@react-native-firebase/auth', 'Phone OTP authentication'],
          ['Firebase Analytics', '@react-native-firebase/analytics', 'Funnel & event tracking'],
          ['Firebase Messaging', '@react-native-firebase/messaging', 'Push notifications for orders'],
          ['Expo Notifications', '0.27', 'Local notification management'],
          ['Branch.io', 'Deep link config', 'App attribution and share links'],
          ['Sentry', 'sentry-expo', 'Crash reporting and performance monitoring'],
        ],
        [2400, 2600, 4360]
      ),
      ...gap(1),

      // ══════════════════════════════════════════════════════════════════════
      // 4. Project Structure
      // ══════════════════════════════════════════════════════════════════════
      h1('4. Project Structure'),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [9360],
        rows: [new TableRow({
          children: [new TableCell({
            borders,
            width: { size: 9360, type: WidthType.DXA },
            shading: { fill: 'F5F7F6', type: ShadingType.CLEAR },
            margins: { top: 160, bottom: 160, left: 240, right: 240 },
            children: [
              'protein-cut/',
              '├── App.tsx                    # Root: fonts, QueryClient, SafeArea, Toast',
              '├── app.json                   # Expo config: icons, permissions, plugins',
              '├── package.json               # All 30+ dependencies',
              '├── tsconfig.json              # Path aliases (@components/*, @screens/*, ...)',
              '├── babel.config.js            # Babel + module-resolver',
              '├── .env.example               # All env vars documented',
              '├── .gitignore',
              '├── ARCHITECTURE.md            # This document (markdown version)',
              '├── generate-architecture-docx.js  # DOCX generator script',
              '│',
              '├── assets/fonts/              # Poppins Light/Regular/Medium/SemiBold/Bold',
              '│',
              '└── src/',
              '    ├── types/index.ts         # Product, Order, User, Cart, Address types',
              '    ├── theme/                 # Colors, Typography, Spacing tokens',
              '    ├── navigation/            # AppNavigator, BottomTabNavigator, types',
              '    ├── store/                 # cartStore, authStore, locationStore (Zustand)',
              '    ├── api/                   # Axios client + auth/products/orders/categories',
              '    ├── hooks/                 # useDebounce',
              '    ├── utils/                 # formatPrice, toastConfig',
              '    ├── components/            # AppHeader, ProductCard, Button, HeroBanner...',
              '    └── screens/               # 16 screens across 9 feature folders',
            ].map(line => new Paragraph({
              spacing: { after: 40 },
              children: [new TextRun({ text: line, font: 'Courier New', size: 18, color: GRAY_DARK })],
            })),
          })],
        })],
      }),
      ...gap(1),

      // ══════════════════════════════════════════════════════════════════════
      // 5. Screen Map
      // ══════════════════════════════════════════════════════════════════════
      h1('5. Screen & Navigation Map'),
      makeTable(
        ['Screen', 'Route', 'Description'],
        [
          ['OnboardingScreen', 'Onboarding', 'USP slides → Get Started (shown once)'],
          ['LoginScreen', 'Auth', 'India +91 phone number entry with Zod validation'],
          ['OTPScreen', 'OTPVerification', '6-box OTP entry with 30s countdown resend'],
          ['RegisterScreen', 'Register', 'Name + email after first successful OTP'],
          ['HomeScreen', 'Main → HomeTab', 'Banner carousel, categories, top picks, elite banner, USPs'],
          ['CategoriesScreen', 'Main → CategoriesTab', 'All 14 categories in horizontal card list'],
          ['CategoryProductsScreen', 'CategoryProducts', 'Infinite-scroll product grid per category'],
          ['ProductDetailScreen', 'ProductDetail', 'Image, badges, weight options, nutrition, add-to-cart'],
          ['CartScreen', 'Cart', 'Item list, free-delivery progress, bill summary'],
          ['CheckoutScreen', 'Checkout', 'Address picker, Razorpay / COD, place order'],
          ['OrderSuccessScreen', 'OrderSuccess', 'Animated confirm, track / continue shopping'],
          ['OrderTrackingScreen', 'OrderTracking', 'Step tracker with 30s auto-refresh polling'],
          ['OrdersScreen', 'Main → OrdersTab', 'Full order history with status badges'],
          ['SearchScreen', 'Search', 'Debounced full-text search, 2-column product grid'],
          ['ProfileScreen', 'Main → ProfileTab', 'User info, menu, Elite badge, logout'],
          ['EditProfileScreen', 'EditProfile', 'Update name and email'],
          ['AddressManagerScreen', 'AddressManager', 'Saved addresses, select / add new'],
          ['NotificationsScreen', 'Notifications', 'Push notification history'],
        ],
        [2600, 2200, 4560]
      ),
      ...gap(1),

      // ══════════════════════════════════════════════════════════════════════
      // 6. Data Model
      // ══════════════════════════════════════════════════════════════════════
      h1('6. Data Model'),
      h3('Product'),
      makeTable(
        ['Field', 'Type', 'Notes'],
        [
          ['id, name, slug', 'string', 'Unique identifiers'],
          ['category', 'Category', 'Nested category object'],
          ['images', 'string[]', 'CDN URLs — all lazy-loaded by expo-image'],
          ['weightOptions', 'WeightOption[]', 'e.g. 500g / 1 kg / 2 kg with individual prices'],
          ['originalPrice, discountedPrice', 'number', 'INR, used to compute discount %'],
          ['badges', 'ProductBadge[]', '"halal" | "farm-fresh" | "boneless" | "skinless"...'],
          ['nutritionInfo', 'NutritionInfo', 'Calories, protein, fat, carbs per 100g'],
          ['inStock, isNew, isBestSeller', 'boolean', 'Display and filter flags'],
        ],
        [2800, 1800, 4760]
      ),
      ...gap(1),
      h3('Order'),
      makeTable(
        ['Field', 'Type', 'Notes'],
        [
          ['id, orderNumber', 'string', 'e.g. "PC-00142"'],
          ['status', 'OrderStatus', 'pending | confirmed | processing | packed | out_for_delivery | delivered | cancelled'],
          ['items', 'OrderItem[]', 'Snapshot of products at time of order'],
          ['subtotal, deliveryCharge, total', 'number', 'INR'],
          ['paymentMethod', 'razorpay | cod', ''],
          ['trackingSteps', 'TrackingStep[]', 'Each step has completed + active flags'],
        ],
        [2800, 1800, 4760]
      ),
      ...gap(1),

      // ══════════════════════════════════════════════════════════════════════
      // 7. API Endpoints
      // ══════════════════════════════════════════════════════════════════════
      h1('7. API Design'),
      body('Base URL: https://api.proteincut.in/v1', { bold: true }),
      body('All responses follow the envelope: { success: boolean, data: T, message?: string }'),
      ...gap(1),
      makeTable(
        ['Endpoint', 'Method', 'Description'],
        [
          ['/auth/otp/send', 'POST', 'Send OTP to phone number'],
          ['/auth/otp/verify', 'POST', 'Verify OTP → return accessToken + refreshToken + user'],
          ['/auth/me', 'GET / PATCH', 'Get or update current user profile'],
          ['/auth/refresh', 'POST', 'Silent token refresh (called by Axios interceptor)'],
          ['/auth/logout', 'POST', 'Invalidate refresh token server-side'],
          ['/products', 'GET', 'Paginated product list with category / price / tag filters'],
          ['/products/:id', 'GET', 'Full product detail including nutrition and weight options'],
          ['/products/top-picks', 'GET', 'Featured products for home screen carousel'],
          ['/products/search', 'GET', 'Full-text search across name, tags, category'],
          ['/categories', 'GET', 'All 14 product categories'],
          ['/orders', 'POST', 'Place new order'],
          ['/orders/me', 'GET', 'Paginated user order history'],
          ['/orders/:id', 'GET', 'Single order with real-time tracking steps'],
          ['/orders/:id/cancel', 'PATCH', 'Cancel order with reason string'],
          ['/payments/create-order', 'POST', 'Create Razorpay order → return razorpayOrderId'],
          ['/payments/verify', 'POST', 'Verify Razorpay HMAC signature'],
          ['/banners', 'GET', 'Home screen promotional banners'],
          ['/delivery/pincodes', 'GET', 'List of serviceable pincodes'],
        ],
        [3000, 1400, 4960]
      ),
      ...gap(1),

      // ══════════════════════════════════════════════════════════════════════
      // 8. Auth & Payment Flows
      // ══════════════════════════════════════════════════════════════════════
      h1('8. Authentication Flow'),
      ...highlightBox('OTP Authentication Steps', [
        '1. User enters 10-digit Indian mobile number with Zod validation',
        '2. POST /auth/otp/send → server returns sessionId',
        '3. User enters 6-digit OTP (30-second countdown, resend available)',
        '4. POST /auth/otp/verify → returns { user, accessToken, refreshToken, isNewUser }',
        '5. accessToken and refreshToken stored in expo-secure-store (Keychain / Keystore)',
        '6. user object stored in Zustand authStore (AsyncStorage persisted)',
        '7. If isNewUser → navigate to RegisterScreen for name + email',
        '8. Axios interceptor attaches "Authorization: Bearer <token>" to every request',
        '9. On 401 → silent refresh → retry original request → if refresh fails → force logout',
      ]),

      h1('9. Payment Flow (Razorpay)'),
      ...highlightBox('Razorpay Integration Steps', [
        '1. User reviews cart and taps "Place Order"',
        '2. POST /payments/create-order → { razorpayOrderId, amount, currency }',
        '3. Open Razorpay SDK with { key_id, amount, currency, order_id, prefill: { contact, email } }',
        '4. User completes payment via UPI / Card / Net Banking inside Razorpay sheet',
        '5. POST /payments/verify → { verified: true } (HMAC signature check on backend)',
        '6. POST /orders → { order } — order is now confirmed',
        '7. Navigate to OrderSuccessScreen → clearCart() called → confetti animation',
        '8. Polling every 30s on OrderTrackingScreen via TanStack Query refetchInterval',
      ]),

      // ══════════════════════════════════════════════════════════════════════
      // 10. Brand & Design System
      // ══════════════════════════════════════════════════════════════════════
      h1('10. Brand & Design System'),
      h3('Color Palette'),
      makeTable(
        ['Token', 'Hex', 'Usage'],
        [
          ['primary', '#1B7A48', 'CTAs, active states, logo text'],
          ['primaryLight', '#2ECC71', 'Hover / highlight states'],
          ['primaryDark', '#145C36', 'Pressed states'],
          ['primarySurface', '#E8F5EE', 'Card backgrounds, badge fills'],
          ['accent', '#F0A500', 'Sale badges, star ratings'],
          ['white', '#FFFFFF', 'Main backgrounds'],
          ['offWhite', '#F8FAF9', 'Screen backgrounds'],
          ['gray800', '#243530', 'Headings'],
          ['gray600', '#4A6059', 'Body text'],
          ['gray400', '#8A9E97', 'Secondary / placeholder text'],
          ['error', '#E74C3C', 'Error states (used sparingly)'],
        ],
        [2200, 1800, 5360]
      ),
      ...gap(1),
      h3('Typography'),
      makeTable(
        ['Style', 'Font', 'Size', 'Usage'],
        [
          ['displayLarge', 'Poppins Bold', '32pt', 'Hero headings'],
          ['h1', 'Poppins Bold', '24pt', 'Screen titles (one per screen)'],
          ['h2', 'Poppins SemiBold', '20pt', 'Section titles'],
          ['h3', 'Poppins SemiBold', '18pt', 'Card headings'],
          ['body', 'Poppins Regular', '14pt', 'All body copy'],
          ['label', 'Poppins Medium', '12pt', 'UI labels, tags'],
          ['priceRegular', 'Poppins Bold', '16pt', 'Current price display'],
          ['caption', 'Poppins Regular', '10pt', 'Timestamps, helper text'],
        ],
        [2200, 2000, 1400, 3760]
      ),
      ...gap(1),

      // ══════════════════════════════════════════════════════════════════════
      // 11. Improvements Over TenderCuts
      // ══════════════════════════════════════════════════════════════════════
      h1('11. All TenderCuts Issues — Fixed'),
      makeTable(
        ['TenderCuts Issue (Severity)', 'Protein Cut Solution'],
        [
          ['🔴 5 H1 tags per page', 'accessibilityRole="header" on exactly one element per screen'],
          ['🔴 No Open Graph meta tags', 'Companion web shell includes og:title, og:image, og:description per route'],
          ['🔴 No JSON-LD structured data', 'Web shell includes Product, Organization, BreadcrumbList schema'],
          ['🔴 3,676ms page load time', 'Native React Native — instant render, no HTML parse cycle'],
          ['🔴 user-scalable=no (accessibility violation)', 'Native apps never use this meta tag; pinch-zoom always enabled'],
          ['🟡 25% images missing alt text', 'accessibilityLabel is required on every <Image> component'],
          ['🟡 33% lazy loading', 'expo-image lazy-loads 100% of images by default, with blurhash'],
          ['🟡 60 JavaScript files', 'Metro bundler outputs 2–3 optimised chunks with Hermes'],
          ['🟡 No auth token refresh', 'Axios response interceptor silently refreshes tokens on 401'],
          ['🟡 No offline cart', 'Zustand cartStore persisted to AsyncStorage — survives app restarts'],
          ['🟡 Tokens in browser storage', 'expo-secure-store (hardware-backed encryption on both platforms)'],
          ['🟡 No form validation', 'React Hook Form + Zod on every input across all auth screens'],
        ],
        [3600, 5760]
      ),
      ...gap(1),

      // ══════════════════════════════════════════════════════════════════════
      // 12. Development Roadmap
      // ══════════════════════════════════════════════════════════════════════
      h1('12. Development Roadmap'),
      makeTable(
        ['Sprint', 'Duration', 'Deliverables'],
        [
          ['Sprint 1 — Foundation', 'Weeks 1–2', 'Project scaffold, design system, Onboarding, Login/OTP/Register, Home, Categories, backend Auth + Products API'],
          ['Sprint 2 — Commerce', 'Weeks 3–4', 'ProductDetail, Cart, Checkout, Razorpay integration, Orders, Order Tracking, backend Orders + Payments API'],
          ['Sprint 3 — Launch', 'Weeks 5–6', 'Search, Profile, Address Manager, Elite membership, push notifications, Sentry, App Store + Play Store submission via EAS'],
        ],
        [2400, 1600, 5360]
      ),
      ...gap(1),

      // ══════════════════════════════════════════════════════════════════════
      // 13. Setup & Run
      // ══════════════════════════════════════════════════════════════════════
      h1('13. How to Run the Project'),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [9360],
        rows: [new TableRow({
          children: [new TableCell({
            borders,
            width: { size: 9360, type: WidthType.DXA },
            shading: { fill: 'F5F7F6', type: ShadingType.CLEAR },
            margins: { top: 160, bottom: 160, left: 240, right: 240 },
            children: [
              '# 1. Install dependencies',
              'npm install',
              '',
              '# 2. Copy env and fill in your keys',
              'cp .env.example .env',
              '',
              '# 3. Start Expo dev server',
              'npm start',
              '',
              '# 4. Run on Android emulator',
              'npm run android',
              '',
              '# 5. Run on iOS simulator (Mac only)',
              'npm run ios',
              '',
              '# 6. Build production APK',
              'eas build --platform android',
              '',
              '# 7. Build production IPA',
              'eas build --platform ios',
              '',
              '# 8. Push OTA update (no store review)',
              'eas update --channel production',
            ].map(line => new Paragraph({
              spacing: { after: 40 },
              children: [new TextRun({
                text: line,
                font: 'Courier New',
                size: 18,
                color: line.startsWith('#') ? GREEN : GRAY_DARK,
              })],
            })),
          })],
        })],
      }),
      ...gap(2),

      // closing
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 400 },
        border: { top: { style: BorderStyle.SINGLE, size: 4, color: GREEN_LIGHT, space: 4 } },
        children: [
          new TextRun({ text: 'Protein Cut Architecture Document  •  v1.0.0  •  May 2026', font: 'Arial', size: 18, color: GRAY_MID }),
        ],
      }),

    ], // end section children
  }],
});

// ─── Write File ───────────────────────────────────────────────────────────────
Packer.toBuffer(doc).then(buffer => {
  const out = 'PROTEIN_CUT_ARCHITECTURE.docx';
  fs.writeFileSync(out, buffer);
  console.log(`✅ Created: ${out}`);
}).catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
