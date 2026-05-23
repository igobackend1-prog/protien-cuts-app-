import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image as RNImage } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Colors, BorderRadius } from '../../theme';
import { useCartStore } from '../../store/cartStore';
import { useLocationStore } from '../../store/locationStore';
import { useAuthStore } from '../../store/authStore';
import { LocationPickerModal } from '../location/LocationPickerModal';

const LOGO         = require('../../../assets/images/LOGO/updated logo .png');
const ICO_CART     = require('../../../assets/images/emoji and icons/cart icon .png');
const ICO_SEARCH   = require('../../../assets/images/emoji and icons/search icon .png');
const ICO_LOCATION = require('../../../assets/images/emoji and icons/location icon .png');

/* ── colour tokens ────────────────────────────────────────────────────
   White header — logo JPEG blends perfectly, green accent on elements
──────────────────────────────────────────────────────────────────────── */
const GRAD: [string, string] = ['#FFFFFF', '#C8EDD8'];   // white → soft mint-green
const GREEN   = '#1B7A48';
const GREEN_S = '#2a9b5e';
const SOFTBDR = 'rgba(27,122,72,0.22)';
const SEARCHBG= 'rgba(255,255,255,0.82)';   // translucent white pill on gradient

interface Props {
  title?:        string;
  showBack?:     boolean;
  showCart?:     boolean;
  showLocation?: boolean;
  searchBar?:    boolean;
  compact?:      boolean;
  showSearch?:   boolean;   // legacy compat
}

export const AppHeader: React.FC<Props> = ({
  title,
  showBack     = false,
  showCart     = true,
  showLocation = false,
  searchBar    = false,
  compact      = false,
}) => {
  const navigation = useNavigation();
  const insets     = useSafeAreaInsets();
  const totalQty   = useCartStore((s) => s.getTotalQuantity());
  const { selectedAddress } = useLocationStore();
  const { user, isAuthenticated } = useAuthStore();
  const [locationModal, setLocationModal] = useState(false);

  const goHome = () => (navigation as any).navigate('Main', { screen: 'HomeTab' });

  /* ── Cart circle (shared across all header variants) ─────────────── */
  const CartIcon = () => (
    <TouchableOpacity
      onPress={() => navigation.navigate('Cart' as never)}
      style={s.greenCircle}
      accessibilityLabel={`Cart, ${totalQty} items`}
    >
      <RNImage source={ICO_CART} style={s.cartIco} resizeMode="contain" />
      {totalQty > 0 && (
        <View style={s.badge}>
          <Text style={s.badgeTxt}>{totalQty > 9 ? '9+' : totalQty}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  /* ══════════════════════════════════════════════════════════════════
     BACK HEADER
  ══════════════════════════════════════════════════════════════════ */
  if (showBack) {
    return (
      <LinearGradient
        colors={GRAD}
        start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
        style={[s.container, { paddingTop: insets.top + 6 }]}
      >
        <View style={s.row}>
          {/* ← */}
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.outlineCircle}>
            <Text style={s.backArrow}>←</Text>
          </TouchableOpacity>

          {/* logo */}
          <TouchableOpacity onPress={goHome} activeOpacity={0.8}>
            <Image source={LOGO} style={s.logoSm} contentFit="contain" />
          </TouchableOpacity>

          {/* title */}
          {title ? <Text style={s.backTitle} numberOfLines={1}>{title}</Text> : null}

          {/* cart */}
          {showCart && <CartIcon />}
        </View>
      </LinearGradient>
    );
  }

  /* ══════════════════════════════════════════════════════════════════
     COMPACT HEADER  (scrolled down)
     Logo | Search pill (flex) | Cart
  ══════════════════════════════════════════════════════════════════ */
  if (compact) {
    return (
      <>
        <LinearGradient
          colors={GRAD}
          start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
          style={[s.container, s.containerCompact, { paddingTop: insets.top + 4 }]}
        >
          <View style={s.row}>
            <TouchableOpacity onPress={goHome} activeOpacity={0.8}>
              <Image source={LOGO} style={s.logoSm} contentFit="contain" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate('Search' as never)}
              style={s.searchPill}
              activeOpacity={0.88}
            >
              <RNImage source={ICO_SEARCH} style={s.searchIcoImg} resizeMode="contain" />
              <Text style={s.searchHint} numberOfLines={1}>Search chicken, mutton, seafood…</Text>
            </TouchableOpacity>

            {showCart && <CartIcon />}
          </View>
        </LinearGradient>

        <LocationPickerModal visible={locationModal} onClose={() => setLocationModal(false)} />
      </>
    );
  }

  /* ══════════════════════════════════════════════════════════════════
     FULL HEADER
     Row 1 : Logo | Location (flex) | Account pill | Cart circle
     Row 2 : Search bar (full width)
  ══════════════════════════════════════════════════════════════════ */
  return (
    <>
      <LinearGradient
        colors={GRAD}
        start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
        style={[s.container, { paddingTop: insets.top + 4 }]}
      >
        {/* ── Row 1 ── */}
        <View style={s.row}>

          {/* Logo */}
          <TouchableOpacity onPress={goHome} activeOpacity={0.8}>
            <Image source={LOGO} style={s.logo} contentFit="contain" />
          </TouchableOpacity>

          {/* Location */}
          {showLocation && (
            <TouchableOpacity
              style={s.locBlock}
              onPress={() => setLocationModal(true)}
              activeOpacity={0.75}
              accessibilityLabel="Change delivery location"
            >
              <RNImage source={ICO_LOCATION} style={s.locPinIco} resizeMode="contain" />
              <View style={s.locTexts}>
                <Text style={s.locLabel} numberOfLines={1}>
                  {selectedAddress?.label ?? 'Select location'}
                </Text>
                <Text style={s.locValue} numberOfLines={1}>
                  {selectedAddress
                    ? `${selectedAddress.city}${selectedAddress.pincode ? ` - ${selectedAddress.pincode}` : ''}  ▾`
                    : 'Tap to choose  ▾'}
                </Text>
              </View>
            </TouchableOpacity>
          )}

          <View style={s.spacer} />

          {/* Account — green circle + first name */}
          <TouchableOpacity
            style={s.accountPill}
            onPress={() =>
              isAuthenticated
                ? navigation.navigate('ProfileTab' as never)
                : navigation.navigate('Auth' as never)
            }
            accessibilityLabel={isAuthenticated ? 'Profile' : 'Login'}
          >
            <View style={s.greenCircleSmall}>
              {isAuthenticated && user ? (
                <Text style={s.avatarLetter}>
                  {user.name?.charAt(0).toUpperCase() ?? '?'}
                </Text>
              ) : (
                <Text style={s.circleEmoji}>👤</Text>
              )}
            </View>
            <Text style={s.accountName} numberOfLines={1}>
              {isAuthenticated && user ? user.name?.split(' ')[0] : 'Login'}
            </Text>
          </TouchableOpacity>

          {/* Cart */}
          {showCart && <CartIcon />}
        </View>

        {/* ── Row 2: Search bar ── */}
        {searchBar && (
          <TouchableOpacity
            onPress={() => navigation.navigate('Search' as never)}
            style={s.searchBar}
            activeOpacity={0.88}
            accessibilityLabel="Search products"
          >
            <Text style={s.searchIco}>🔍</Text>
            <Text style={s.searchHint} numberOfLines={1}>
              Search chicken, mutton, seafood…
            </Text>
          </TouchableOpacity>
        )}
      </LinearGradient>

      <LocationPickerModal visible={locationModal} onClose={() => setLocationModal(false)} />
    </>
  );
};

/* ── styles ─────────────────────────────────────────────────────────── */
const s = StyleSheet.create({

  /* container — used as LinearGradient style prop */
  container: {
    paddingHorizontal: 14,
    paddingBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 6,
    elevation: 5,
    zIndex: 100,
  },
  containerCompact: { paddingBottom: 8 },

  /* shared row */
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    gap: 8,
  },

  /* ── back header ── */
  outlineCircle: {
    width: 34, height: 34, borderRadius: 17,
    borderWidth: 1.5, borderColor: SOFTBDR,
    backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center',
  },
  backArrow: {
    fontSize: 18, color: GREEN,
    fontFamily: 'Nunito_600SemiBold', lineHeight: 20,
  },
  backTitle: {
    flex: 1,
    fontFamily: 'CormorantGaramond_700Bold', fontSize: 15,
    color: GREEN, letterSpacing: 0.2,
  },

  /* logos */
  logo: {
    width: 52, height: 52,
  },
  logoSm: {
    width: 36, height: 36,
  },

  /* location */
  locBlock: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    maxWidth: 160, flexShrink: 1,
  },
  locPin: { fontSize: 16 },
  locTexts: { flexShrink: 1 },
  locLabel: {
    fontFamily: 'CormorantGaramond_700Bold', fontSize: 15,
    color: GREEN, lineHeight: 19,
  },
  locValue: {
    fontFamily: 'Nunito_400Regular', fontSize: 12,
    color: GREEN_S, lineHeight: 15,
  },

  spacer: { flex: 1 },

  /* account pill: white bg, green circle + first name */
  accountPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.full,
    paddingLeft: 3, paddingRight: 10, paddingVertical: 3,
    borderWidth: 1, borderColor: SOFTBDR,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12, shadowRadius: 2,
    elevation: 2,
  },
  /* green circle inside account pill */
  greenCircleSmall: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: GREEN,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarLetter: {
    fontFamily: 'CormorantGaramond_700Bold', fontSize: 13,
    color: '#FFFFFF', lineHeight: 16,
  },
  accountName: {
    fontFamily: 'Nunito_600SemiBold', fontSize: 12,
    color: GREEN, maxWidth: 58,
  },

  /* green circle used for cart (and shared icons) */
  greenCircle: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: GREEN,
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25, shadowRadius: 3,
    elevation: 3,
  },
  circleEmoji: { fontSize: 15 },
  cartIco: { width: 22, height: 22 },
  locPinIco: { width: 22, height: 22 },
  searchIcoImg: { width: 20, height: 20 },

  /* badge */
  badge: {
    position: 'absolute', top: -3, right: -3,
    backgroundColor: Colors.error,
    borderRadius: 8, minWidth: 15, height: 15,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 2,
    borderWidth: 1.5, borderColor: '#FFFFFF',
  },
  badgeTxt: {
    color: '#FFFFFF', fontSize: 8,
    fontFamily: 'CormorantGaramond_700Bold', lineHeight: 10,
  },

  /* search bar (row 2 full width) */
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: SEARCHBG,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 14, paddingVertical: 9,
    marginTop: 8,
    borderWidth: 1, borderColor: SOFTBDR,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 3,
    elevation: 1,
  },

  /* search pill (compact mode inline) */
  searchPill: {
    flex: 1,
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: SEARCHBG,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1, borderColor: SOFTBDR,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 3,
    elevation: 1,
  },

  searchIco: { fontSize: 13, color: GREEN_S },
  searchHint: {
    flex: 1,
    fontFamily: 'Nunito_400Regular', fontSize: 13,
    color: Colors.gray400,
  },
});
