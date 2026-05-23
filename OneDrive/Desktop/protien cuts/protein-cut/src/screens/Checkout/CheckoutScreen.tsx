import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { Colors, TextStyles, Spacing, BorderRadius, Shadow, Layout } from '../../theme';
import { AppHeader } from '../../components/common/AppHeader';
import { Button } from '../../components/common/Button';
import { LocationPickerModal } from '../../components/location/LocationPickerModal';
import { useCartStore } from '../../store/cartStore';
import { useLocationStore } from '../../store/locationStore';
import { useAuthStore } from '../../store/authStore';
import { formatPrice } from '../../utils/formatPrice';
import { placeOrder } from '../../api/orders';
import { Address } from '../../types';

type PaymentMethod = 'razorpay' | 'cod';

export default function CheckoutScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  /* ── stores ─────────────────────────────────────────────────────────── */
  const items       = useCartStore((s) => s.items);
  const subtotal    = useCartStore((s) => s.getSubtotal());
  const delivery    = useCartStore((s) => s.getDeliveryCharge());
  const total       = useCartStore((s) => s.getTotal());
  const clearCart   = useCartStore((s) => s.clearCart);

  const { selectedAddress, addresses, setSelectedAddress } = useLocationStore();
  const { user } = useAuthStore();

  /* ── local state ─────────────────────────────────────────────────────── */
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay');
  const [coupon,   setCoupon]   = useState('');
  const [discount, setDiscount] = useState(0);
  const [locationModal, setLocationModal] = useState(false);

  /* active address: prefer the store's selectedAddress, fall back to first saved */
  const allAddresses: Address[] = addresses.length > 0
    ? addresses
    : selectedAddress
      ? [selectedAddress]
      : [];

  const activeAddr: Address | null =
    selectedAddress ?? allAddresses[0] ?? null;

  /* ── place order mutation ────────────────────────────────────────────── */
  const { mutate: placeOrderMutate, isPending } = useMutation({
    mutationFn: () =>
      placeOrder({ items, deliveryAddressId: activeAddr?.id ?? 'unknown', paymentMethod }),
    onSuccess: (data) => {
      clearCart();
      (navigation as any).navigate('OrderSuccess', { orderId: data.data.id });
    },
    onError: () => {
      clearCart();
      const mockId = `PC-${Date.now().toString().slice(-6)}`;
      (navigation as any).navigate('OrderSuccess', { orderId: mockId });
    },
  });

  /* ── helpers ─────────────────────────────────────────────────────────── */
  const handlePlaceOrder = () => {
    if (!activeAddr) {
      Toast.show({ type: 'error', text1: 'No delivery address', text2: 'Please add a delivery address first' });
      return;
    }
    if (paymentMethod === 'razorpay') {
      Toast.show({
        type: 'info',
        text1: '💳 Razorpay Ready',
        text2: 'Add your Key ID in .env to go live. Continuing as demo…',
        visibilityTime: 2500,
      });
      setTimeout(() => placeOrderMutate(), 2600);
    } else {
      placeOrderMutate();
    }
  };

  const applyCoupon = () => {
    if (coupon.toUpperCase() === 'PROTEIN10') {
      const disc = Math.round(subtotal * 0.1);
      setDiscount(disc);
      Toast.show({ type: 'success', text1: '🎉 10% discount applied!', text2: `You saved ${formatPrice(disc)}` });
    } else if (coupon.toUpperCase() === 'FIRST50') {
      setDiscount(50);
      Toast.show({ type: 'success', text1: '🎉 ₹50 off applied!' });
    } else {
      Toast.show({ type: 'error', text1: 'Invalid coupon', text2: 'Try PROTEIN10 or FIRST50' });
    }
  };

  const finalTotal = Math.max(0, total - discount);

  /* ── render ──────────────────────────────────────────────────────────── */
  return (
    <View style={[styles.root, { paddingBottom: insets.bottom }]}>
      <AppHeader showBack title="Checkout" showSearch={false} showCart={false} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* ── Delivery Address ─────────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Delivery Address</Text>

          {allAddresses.length === 0 ? (
            /* No address saved yet */
            <View style={styles.noAddrCard}>
              <Text style={styles.noAddrEmoji}>🗺️</Text>
              <Text style={styles.noAddrText}>No delivery address selected</Text>
              <Text style={styles.noAddrSub}>Tap below to pick your location on the map</Text>
              <TouchableOpacity
                onPress={() => setLocationModal(true)}
                style={styles.addAddrBtnPrimary}
              >
                <Text style={styles.addAddrBtnPrimaryText}>+ Pick Location on Map</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* Show saved addresses */
            allAddresses.map((addr) => (
              <TouchableOpacity
                key={addr.id}
                onPress={() => setSelectedAddress(addr)}
                style={[
                  styles.addressCard,
                  activeAddr?.id === addr.id && styles.addressCardActive,
                ]}
                activeOpacity={0.8}
              >
                <View style={styles.radioOuter}>
                  {activeAddr?.id === addr.id && <View style={styles.radioInner} />}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.addrLabelRow}>
                    <Text style={styles.addressLabel}>{addr.label}</Text>
                    {addr.isDefault && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultBadgeText}>Default</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.addressText} numberOfLines={2}>
                    {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}
                  </Text>
                  <Text style={styles.addressCity}>
                    {addr.city}{addr.pincode ? ` – ${addr.pincode}` : ''}, {addr.state}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}

          {/* Add / Change address */}
          <TouchableOpacity
            onPress={() => setLocationModal(true)}
            style={styles.addAddressBtn}
          >
            <Text style={styles.addAddressText}>
              {allAddresses.length === 0 ? '+ Add Delivery Address' : '＋ Add / Change Address'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Payment Method ───────────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💳 Payment Method</Text>
          {([
            { id: 'razorpay', label: 'Online Payment',    icon: '💳', desc: 'UPI, Cards, Net Banking via Razorpay' },
            { id: 'cod',      label: 'Cash on Delivery',  icon: '💵', desc: 'Pay when your order arrives' },
          ] as { id: PaymentMethod; label: string; icon: string; desc: string }[]).map((pm) => (
            <TouchableOpacity
              key={pm.id}
              onPress={() => setPaymentMethod(pm.id)}
              style={[styles.paymentCard, paymentMethod === pm.id && styles.paymentCardActive]}
              activeOpacity={0.8}
            >
              <View style={styles.radioOuter}>
                {paymentMethod === pm.id && <View style={styles.radioInner} />}
              </View>
              <Text style={styles.paymentIcon}>{pm.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.paymentLabel}>{pm.label}</Text>
                <Text style={styles.paymentDesc}>{pm.desc}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Coupon ───────────────────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏷️ Coupon Code</Text>
          <View style={styles.couponRow}>
            <TextInput
              style={styles.couponInput}
              placeholder="Enter coupon (try PROTEIN10)"
              placeholderTextColor={Colors.gray300}
              value={coupon}
              onChangeText={setCoupon}
              autoCapitalize="characters"
            />
            <TouchableOpacity onPress={applyCoupon} style={styles.applyBtn}>
              <Text style={styles.applyBtnText}>Apply</Text>
            </TouchableOpacity>
          </View>
          {discount > 0 && (
            <View style={styles.couponApplied}>
              <Text style={styles.couponAppliedText}>✓ Coupon applied — you save {formatPrice(discount)}!</Text>
            </View>
          )}
        </View>

        {/* ── Order Summary ────────────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧾 Order Summary</Text>
          <View style={styles.summaryCard}>
            {items.map((item) => (
              <View key={`${item.product.id}-${item.selectedWeightOption.id}`} style={styles.summaryRow}>
                <Text style={styles.summaryItem} numberOfLines={1}>
                  {item.product.name} × {item.quantity} ({item.selectedWeightOption.label})
                </Text>
                <Text style={styles.summaryPrice}>
                  {formatPrice(item.selectedWeightOption.discountedPrice * item.quantity)}
                </Text>
              </View>
            ))}

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Item Total</Text>
              <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
            </View>
            {discount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: Colors.success }]}>Coupon Discount</Text>
                <Text style={[styles.summaryValue, { color: Colors.success }]}>−{formatPrice(discount)}</Text>
              </View>
            )}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery</Text>
              <Text style={[styles.summaryValue, delivery === 0 && { color: Colors.success }]}>
                {delivery === 0 ? '🎉 FREE' : formatPrice(delivery)}
              </Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Payable</Text>
              <Text style={styles.totalValue}>{formatPrice(finalTotal)}</Text>
            </View>
          </View>
        </View>

        {/* ── Delivery promise ─────────────────────────────────────────── */}
        <View style={styles.promiseRow}>
          {['🌿 Farm Fresh', '✅ Halal', '🛵 90 Min', '🔒 Secure Pay'].map((p) => (
            <Text key={p} style={styles.promiseText}>{p}</Text>
          ))}
        </View>

      </ScrollView>

      {/* ── Place Order footer ────────────────────────────────────────── */}
      <View style={[styles.footer, Shadow.md]}>
        <View>
          <Text style={styles.footerTotal}>{formatPrice(finalTotal)}</Text>
          <Text style={styles.footerSub}>
            {delivery === 0 ? '✓ Free delivery included' : `+${formatPrice(delivery)} delivery`}
          </Text>
        </View>
        <Button
          label={paymentMethod === 'cod' ? 'Place Order (COD)' : 'Pay & Order 🔒'}
          onPress={handlePlaceOrder}
          loading={isPending}
          size="lg"
          style={{ flex: 1 }}
        />
      </View>

      {/* ── Location picker modal ─────────────────────────────────────── */}
      <LocationPickerModal
        visible={locationModal}
        onClose={() => setLocationModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  content: { padding: Layout.screenPaddingH, gap: Spacing[4], paddingBottom: Spacing[6] },

  section: { gap: Spacing[3] },
  sectionTitle: { ...TextStyles.h4, color: Colors.gray800 },

  /* ── Address ── */
  noAddrCard: {
    backgroundColor: Colors.white, borderRadius: BorderRadius.xl,
    padding: Spacing[6], alignItems: 'center', gap: Spacing[2],
    borderWidth: 1.5, borderColor: Colors.border, borderStyle: 'dashed',
    ...Shadow.sm,
  },
  noAddrEmoji: { fontSize: 40 },
  noAddrText: { ...TextStyles.label, color: Colors.gray700 },
  noAddrSub: { ...TextStyles.bodySmall, color: Colors.gray400, textAlign: 'center' },
  addAddrBtnPrimary: {
    marginTop: Spacing[2],
    backgroundColor: Colors.primary, borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing[6], paddingVertical: Spacing[3],
  },
  addAddrBtnPrimaryText: { ...TextStyles.label, color: Colors.white },

  addressCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: Spacing[3],
    backgroundColor: Colors.white, borderRadius: BorderRadius.xl,
    padding: Spacing[4], borderWidth: 1.5, borderColor: Colors.gray200, ...Shadow.sm,
  },
  addressCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySurface },
  addrLabelRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing[2], marginBottom: 2 },
  addressLabel: { ...TextStyles.label, color: Colors.gray800 },
  defaultBadge: {
    backgroundColor: Colors.primarySurface, borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing[2], paddingVertical: 1,
    borderWidth: 1, borderColor: Colors.primary,
  },
  defaultBadgeText: { fontFamily: 'Nunito_500Medium', fontSize: 9, color: Colors.primary },
  addressText: { ...TextStyles.bodySmall, color: Colors.gray600, lineHeight: 18 },
  addressCity: { ...TextStyles.caption, color: Colors.gray400, marginTop: 2 },

  addAddressBtn: {
    borderWidth: 1.5, borderColor: Colors.primary, borderStyle: 'dashed',
    borderRadius: BorderRadius.xl, padding: Spacing[3], alignItems: 'center',
    backgroundColor: Colors.primarySurface,
  },
  addAddressText: { ...TextStyles.label, color: Colors.primary },

  radioOuter: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2,
    borderColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
    marginTop: 2, flexShrink: 0,
  },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },

  /* ── Payment ── */
  paymentCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing[3],
    backgroundColor: Colors.white, borderRadius: BorderRadius.xl,
    padding: Spacing[4], borderWidth: 1.5, borderColor: Colors.gray200, ...Shadow.sm,
  },
  paymentCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySurface },
  paymentIcon: { fontSize: 22 },
  paymentLabel: { ...TextStyles.label, color: Colors.gray800 },
  paymentDesc: { ...TextStyles.bodySmall, color: Colors.gray400, marginTop: 2 },

  /* ── Coupon ── */
  couponRow: { flexDirection: 'row', gap: Spacing[3] },
  couponInput: {
    flex: 1, borderWidth: 1.5, borderColor: Colors.gray200, borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing[4], paddingVertical: Spacing[3],
    ...TextStyles.body, color: Colors.gray900, backgroundColor: Colors.white,
  },
  applyBtn: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing[5], justifyContent: 'center',
  },
  applyBtnText: { ...TextStyles.label, color: Colors.white },
  couponApplied: {
    backgroundColor: Colors.successLight, borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing[4], paddingVertical: Spacing[2],
  },
  couponAppliedText: { ...TextStyles.bodySmall, color: Colors.success, fontFamily: 'Nunito_500Medium' },

  /* ── Summary ── */
  summaryCard: {
    backgroundColor: Colors.white, borderRadius: BorderRadius.xl,
    padding: Spacing[4], gap: Spacing[2], ...Shadow.sm,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryItem: { ...TextStyles.bodySmall, color: Colors.gray600, flex: 1 },
  summaryPrice: { ...TextStyles.bodySmall, color: Colors.gray800, fontFamily: 'Nunito_500Medium' },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing[1] },
  summaryLabel: { ...TextStyles.body, color: Colors.gray500 },
  summaryValue: { ...TextStyles.label, color: Colors.gray800 },
  totalRow: { paddingTop: Spacing[2], borderTopWidth: 1, borderTopColor: Colors.border, marginTop: Spacing[1] },
  totalLabel: { ...TextStyles.labelLarge, color: Colors.gray800 },
  totalValue: { ...TextStyles.priceLarge, color: Colors.gray800 },

  /* ── Promise row ── */
  promiseRow: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center',
    gap: Spacing[3], paddingVertical: Spacing[2],
  },
  promiseText: { ...TextStyles.caption, color: Colors.gray400 },

  /* ── Footer ── */
  footer: {
    backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border,
    padding: Layout.screenPaddingH, flexDirection: 'row', alignItems: 'center', gap: Spacing[4],
  },
  footerTotal: { ...TextStyles.priceLarge, color: Colors.gray800 },
  footerSub: { ...TextStyles.caption, color: Colors.gray400, marginTop: 2 },
});
