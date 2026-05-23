import { Platform } from 'react-native';

const BASE = 4;

export const Spacing: Record<number, number> = {
  0: 0,
  0.5: BASE * 0.5,
  1: BASE,
  1.5: BASE * 1.5,
  2: BASE * 2,
  2.5: BASE * 2.5,
  3: BASE * 3,
  3.5: BASE * 3.5,
  4: BASE * 4,
  5: BASE * 5,
  6: BASE * 6,
  7: BASE * 7,
  8: BASE * 8,
  9: BASE * 9,
  10: BASE * 10,
  12: BASE * 12,
  14: BASE * 14,
  16: BASE * 16,
  20: BASE * 20,
  24: BASE * 24,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
  full: 999,
} as const;

const nativeShadow = (h: number, opacity: number, radius: number, elevation: number) =>
  Platform.select({
    web: { boxShadow: `0 ${h}px ${radius}px rgba(0,0,0,${opacity})` } as any,
    default: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: h },
      shadowOpacity: opacity,
      shadowRadius: radius,
      elevation,
    },
  }) as object;

export const Shadow = {
  sm: nativeShadow(1, 0.05, 2, 2),
  md: nativeShadow(2, 0.08, 8, 4),
  lg: nativeShadow(4, 0.12, 16, 8),
} as const;

export const Layout = {
  screenPaddingH: 16,
  screenPaddingV: 20,
  sectionSpacing: 24,
  cardRadius: 12,
  tabBarHeight: 64,
} as const;
