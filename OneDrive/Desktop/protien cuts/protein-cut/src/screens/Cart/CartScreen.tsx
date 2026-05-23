import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Colors, TextStyles, Spacing, BorderRadius, Shadow, Layout } from '../../theme';
import { AppHeader } from '../../components/common/AppHeader';
import { QuantityControl } from '../../components/common/QuantityControl';
import { Button } from '../../components/common/Button';
import { useCartStore } from '../../store/cartStore';
import { formatPrice } from '../../utils/formatPrice';

const FREE_DELIVERY_THRESHOLD = 499;

export default function CartScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const subtotal = useCartStore((s) => s.getSubtotal());
  const deliveryCharge = useCartStore((s) => s.getDeliveryCharge());
  const total = useCartStore((s) => s.getTotal());

  const progressPercent = Math.min((subtotal / FREE_DELIVERY_THRESHOLD) * 100, 100);
  const remaining = FREE_DELIVERY_THRESHOLD - subtotal;

  if (items.length === 0) {
    return (
      <View style={styles.root}>
        <AppHeader showBack title="My Cart" showSearch={false} />
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyDesc}>Add fresh cuts and seafood to get started</Text>
          <Button label="Start Shopping 🥩" onPress={() => navigation.navigate('CategoriesTab' as never)} style={{ marginTop: Spacing[6] }} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom }]}>
      <AppHeader showBack title="My Cart" showSearch={false} showCart={false} />

      {/* Free delivery progress */}
      {remaining > 0 ? (
        <View style={styles.freeDeliveryBanner}>
          <Text style={styles.freeDeliveryText}>
            Add <Text style={styles.freeDeliveryAmt}>{formatPrice(remaining)}</Text> more for FREE delivery 🎉
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
          </View>
        </View>
      ) : (
        <View style={[styles.freeDeliveryBanner, { backgroundColor: Colors.successLight }]}>
          <Text style={[styles.freeDeliveryText, { color: Colors.success }]}>🎉 You've unlocked FREE delivery!</Text>
        </View>
      )}

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Items */}
        {items.map((item) => (
          <View key={`${item.product.id}-${item.selectedWeightOption.id}`} style={styles.itemCard}>
            <Image
              source={{ uri: item.product.images[0] ?? 'https://placehold.co/80x80/E8F5EE/1B7A48?text=🥩' }}
              style={styles.itemImage}
              contentFit="cover"
              accessibilityLabel={item.product.name}
            />
            <View style={styles.itemInfo}>
              <Text style={styles.itemName} numberOfLines={2}>{item.product.name}</Text>
              <Text style={styles.itemWeight}>{item.selectedWeightOption.label}</Text>
              <Text style={styles.itemPrice}>{formatPrice(item.selectedWeightOption.discountedPrice)}</Text>
            </View>
            <View style={styles.itemRight}>
              <TouchableOpacity onPress={() => removeItem(item.product.id, item.selectedWeightOption.id)} style={styles.removeBtn} accessibilityLabel="Remove item">
                <Text style={styles.removeBtnText}>✕</Text>
              </TouchableOpacity>
              <QuantityControl
                quantity={item.quantity}
                onIncrease={() => addItem(item.product, item.selectedWeightOption)}
                onDecrease={() => updateQuantity(item.product.id, item.selectedWeightOption.id, item.quantity - 1)}
              />
            </View>
          </View>
        ))}

        {/* Bill Summary */}
        <View style={styles.billCard}>
          <Text style={styles.billTitle}>Bill Summary</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item Total</Text>
            <Text style={styles.billValue}>{formatPrice(subtotal)}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Charge</Text>
            <Text style={[styles.billValue, deliveryCharge === 0 && { color: Colors.success }]}>
              {deliveryCharge === 0 ? 'FREE' : formatPrice(deliveryCharge)}
            </Text>
          </View>
          <View style={[styles.billRow, styles.billTotal]}>
            <Text style={styles.billTotalLabel}>Total</Text>
            <Text style={styles.billTotalValue}>{formatPrice(total)}</Text>
          </View>
        </View>

        {/* Coupon */}
        <View style={styles.couponCard}>
          <Text style={styles.couponIcon}>🏷️</Text>
          <Text style={styles.couponText}>Have a coupon code? Apply at checkout</Text>
          <Text style={styles.couponArrow}>›</Text>
        </View>
      </ScrollView>

      {/* Checkout button */}
      <View style={[styles.footer, Shadow.md]}>
        <View>
          <Text style={styles.footerTotal}>{formatPrice(total)}</Text>
          <Text style={styles.footerItems}>{items.length} items · {items.reduce((s, i) => s + i.quantity, 0)} qty</Text>
        </View>
        <Button
          label="Proceed to Checkout →"
          onPress={() => navigation.navigate('Checkout' as never)}
          size="lg"
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing[8] },
  emptyEmoji: { fontSize: 72, marginBottom: Spacing[5] },
  emptyTitle: { ...TextStyles.h2, color: Colors.gray800, marginBottom: Spacing[2] },
  emptyDesc: { ...TextStyles.body, color: Colors.gray400, textAlign: 'center' },
  freeDeliveryBanner: {
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Layout.screenPaddingH,
    paddingVertical: Spacing[3],
    gap: Spacing[2],
  },
  freeDeliveryText: { ...TextStyles.bodySmall, color: Colors.primaryDark },
  freeDeliveryAmt: { fontFamily: 'CormorantGaramond_700Bold' },
  progressBar: { height: 4, backgroundColor: Colors.gray200, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  scroll: { flex: 1 },
  scrollContent: { padding: Layout.screenPaddingH, gap: Spacing[3], paddingBottom: Spacing[4] },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing[3],
    alignItems: 'center',
    gap: Spacing[3],
    ...Shadow.sm,
  },
  itemImage: { width: 72, height: 72, borderRadius: BorderRadius.lg },
  itemInfo: { flex: 1 },
  itemName: { ...TextStyles.label, color: Colors.gray800 },
  itemWeight: { ...TextStyles.caption, color: Colors.gray400, marginTop: 2 },
  itemPrice: { ...TextStyles.price, color: Colors.gray800, marginTop: Spacing[2] },
  itemRight: { alignItems: 'flex-end', gap: Spacing[3] },
  removeBtn: { padding: Spacing[1] },
  removeBtnText: { ...TextStyles.caption, color: Colors.gray400 },
  billCard: {
    backgroundColor: Colors.white, borderRadius: BorderRadius.xl,
    padding: Spacing[4], gap: Spacing[3], ...Shadow.sm,
  },
  billTitle: { ...TextStyles.labelLarge, color: Colors.gray800, marginBottom: Spacing[1] },
  billRow: { flexDirection: 'row', justifyContent: 'space-between' },
  billLabel: { ...TextStyles.body, color: Colors.gray500 },
  billValue: { ...TextStyles.label, color: Colors.gray800 },
  billTotal: { paddingTop: Spacing[3], borderTopWidth: 1, borderTopColor: Colors.border },
  billTotalLabel: { ...TextStyles.labelLarge, color: Colors.gray800 },
  billTotalValue: { ...TextStyles.price, color: Colors.gray800 },
  couponCard: {
    backgroundColor: Colors.white, borderRadius: BorderRadius.xl,
    padding: Spacing[4], flexDirection: 'row', alignItems: 'center', gap: Spacing[3], ...Shadow.sm,
  },
  couponIcon: { fontSize: 20 },
  couponText: { ...TextStyles.body, color: Colors.gray600, flex: 1 },
  couponArrow: { ...TextStyles.h3, color: Colors.gray300 },
  footer: {
    backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border,
    padding: Layout.screenPaddingH, flexDirection: 'row', alignItems: 'center', gap: Spacing[4],
  },
  footerTotal: { ...TextStyles.priceLarge, color: Colors.gray800 },
  footerItems: { ...TextStyles.caption, color: Colors.gray400, marginTop: 2 },
});
