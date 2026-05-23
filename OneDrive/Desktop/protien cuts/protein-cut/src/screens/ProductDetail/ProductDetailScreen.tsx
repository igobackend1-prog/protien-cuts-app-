import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { Colors, TextStyles, Spacing, BorderRadius, Shadow, Layout } from '../../theme';
import { Button } from '../../components/common/Button';
import { QuantityControl } from '../../components/common/QuantityControl';
import { useCartStore } from '../../store/cartStore';
import { formatPrice, formatDiscount } from '../../utils/formatPrice';
import { getProduct } from '../../api/products';
import { RootStackParamList } from '../../navigation/types';
import { Product, WeightOption, Category } from '../../types';

type Route = RouteProp<RootStackParamList, 'ProductDetail'>;

const MOCK_PRODUCT: Product = {
  id: 'p1', name: 'Farm Fresh Chicken Breast', slug: 'chicken-breast',
  description: 'Premium boneless chicken breast, sourced daily from our partner farms. Antibiotic-free, vacuum-sealed for maximum freshness. Perfect for grilling, stir-fry, or curries.',
  category: { id: '1', name: 'Chicken', slug: 'chicken', icon: '🍗', productCount: 42, sortOrder: 1 },
  images: [
    'https://placehold.co/400x300/E8F5EE/1B7A48?text=🍗+Chicken+Breast',
    'https://placehold.co/400x300/D1FAE5/145C36?text=🌿+Farm+Fresh',
    'https://placehold.co/400x300/FEF3C7/F0A500?text=✅+Halal+Certified',
  ],
  weightOptions: [
    { id: 'w1', label: '250g', grams: 250, originalPrice: 159, discountedPrice: 129, discountPercent: 19 },
    { id: 'w2', label: '500g', grams: 500, originalPrice: 299, discountedPrice: 249, discountPercent: 17 },
    { id: 'w3', label: '1 kg', grams: 1000, originalPrice: 549, discountedPrice: 469, discountPercent: 15 },
    { id: 'w4', label: '2 kg', grams: 2000, originalPrice: 999, discountedPrice: 879, discountPercent: 12 },
  ],
  originalPrice: 299, discountedPrice: 249, discountPercent: 17,
  unit: 'grams', tags: ['fresh', 'boneless', 'halal'],
  badges: ['Halal Certified', 'Farm Fresh', 'Antibiotic Free'],
  nutritionInfo: { calories: 165, protein: 31, fat: 3.6, carbs: 0, sodium: 74 },
  rating: 4.7, reviewCount: 1243,
  inStock: true, isNew: false, isBestSeller: true,
};

export default function ProductDetailScreen() {
  const { width: W } = useWindowDimensions();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();
  const { productId } = route.params;

  const [activeImage, setActiveImage] = useState(0);
  const [selectedWeight, setSelectedWeight] = useState<WeightOption | null>(null);

  const { data } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => getProduct(productId),
  });

  const product = data?.data ?? MOCK_PRODUCT;
  const weight = selectedWeight ?? product.weightOptions[1] ?? product.weightOptions[0];

  const addItem = useCartStore((s) => s.addItem);
  const getItemQuantity = useCartStore((s) => s.getItemQuantity);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const qty = getItemQuantity(product.id, weight.id);

  const handleAddToCart = () => {
    addItem(product, weight);
    Toast.show({ type: 'success', text1: 'Added to cart 🛒', text2: `${product.name} — ${weight.label}` });
  };

  const stars = '★'.repeat(Math.round(product.rating)) + '☆'.repeat(5 - Math.round(product.rating));

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom }]}>
      {/* Back button */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={[styles.backBtn, { top: insets.top + Spacing[2] }]}
        accessibilityLabel="Go back"
      >
        <Text style={styles.backBtnText}>←</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image carousel */}
        <ScrollView
          horizontal pagingEnabled showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setActiveImage(Math.round(e.nativeEvent.contentOffset.x / W))}
        >
          {product.images.map((img, i) => (
            <Image key={i} source={{ uri: img }} style={[styles.image, { width: W }]} contentFit="cover" accessibilityLabel={product.name} />
          ))}
        </ScrollView>
        <View style={styles.imageDots}>
          {product.images.map((_, i) => (
            <View key={i} style={[styles.dot, i === activeImage && styles.dotActive]} />
          ))}
        </View>

        <View style={styles.body}>
          {/* Category + badges */}
          <View style={styles.badgeRow}>
            <View style={styles.categoryTag}>
              <Text style={styles.categoryText}>{product.category.icon} {product.category.name}</Text>
            </View>
            {product.badges.map((b) => (
              <View key={b} style={styles.productBadge}>
                <Text style={styles.productBadgeText}>{b}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.name}>{product.name}</Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <Text style={styles.stars}>{stars}</Text>
            <Text style={styles.ratingNum}>{product.rating.toFixed(1)}</Text>
            <Text style={styles.reviewCount}>({product.reviewCount.toLocaleString()} reviews)</Text>
          </View>

          {/* Weight options */}
          <Text style={styles.fieldLabel}>Select Weight</Text>
          <View style={styles.weightRow}>
            {product.weightOptions.map((w) => (
              <TouchableOpacity
                key={w.id}
                onPress={() => setSelectedWeight(w)}
                style={[styles.weightChip, weight.id === w.id && styles.weightChipActive]}
                accessibilityLabel={`Weight option ${w.label}`}
              >
                <Text style={[styles.weightLabel, weight.id === w.id && styles.weightLabelActive]}>{w.label}</Text>
                <Text style={[styles.weightPrice, weight.id === w.id && styles.weightPriceActive]}>
                  {formatPrice(w.discountedPrice)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(weight.discountedPrice)}</Text>
            {weight.discountPercent > 0 && (
              <>
                <Text style={styles.originalPrice}>{formatPrice(weight.originalPrice)}</Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>{formatDiscount(weight.discountPercent)}</Text>
                </View>
              </>
            )}
          </View>

          {/* Description */}
          <Text style={styles.fieldLabel}>About this product</Text>
          <Text style={styles.description}>{product.description}</Text>

          {/* Nutrition */}
          <Text style={styles.fieldLabel}>Nutrition (per 100g)</Text>
          <View style={styles.nutritionGrid}>
            {[
              { label: 'Calories', value: `${product.nutritionInfo.calories} kcal` },
              { label: 'Protein', value: `${product.nutritionInfo.protein}g` },
              { label: 'Fat', value: `${product.nutritionInfo.fat}g` },
              { label: 'Carbs', value: `${product.nutritionInfo.carbs}g` },
            ].map((n) => (
              <View key={n.label} style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>{n.value}</Text>
                <Text style={styles.nutritionLabel}>{n.label}</Text>
              </View>
            ))}
          </View>

          {/* USPs */}
          <View style={styles.uspRow}>
            {['🌿 Farm Fresh', '✅ Halal', '🔒 Vacuum Sealed', '🛵 90 Min Delivery'].map((u) => (
              <View key={u} style={styles.uspChip}>
                <Text style={styles.uspText}>{u}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.footer, Shadow.sm]}>
        <View style={styles.footerPrice}>
          <Text style={styles.footerPriceLabel}>Total</Text>
          <Text style={styles.footerPriceValue}>{formatPrice(weight.discountedPrice * Math.max(qty, 1))}</Text>
        </View>
        {qty === 0 ? (
          <Button label="Add to Cart 🛒" onPress={handleAddToCart} size="lg" style={{ flex: 1 }} />
        ) : (
          <View style={styles.qtyRow}>
            <QuantityControl
              quantity={qty}
              onIncrease={() => addItem(product, weight)}
              onDecrease={() => updateQuantity(product.id, weight.id, qty - 1)}
              variant="full"
            />
            <Button label="Go to Cart →" onPress={() => navigation.navigate('Cart' as never)} size="lg" style={{ flex: 1 }} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.white },
  backBtn: {
    position: 'absolute', left: Spacing[4], zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.9)',
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.md,
  },
  backBtnText: { ...TextStyles.h3, color: Colors.gray800 },
  image: { height: 300, backgroundColor: Colors.primarySurface },
  imageDots: { flexDirection: 'row', justifyContent: 'center', gap: Spacing[1.5], marginTop: Spacing[3] },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.gray200 },
  dotActive: { width: 18, backgroundColor: Colors.primary },
  body: { padding: Layout.screenPaddingH, paddingTop: Spacing[4] },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing[2], marginBottom: Spacing[3] },
  categoryTag: { backgroundColor: Colors.primarySurface, borderRadius: BorderRadius.full, paddingHorizontal: Spacing[3], paddingVertical: Spacing[1] },
  categoryText: { ...TextStyles.caption, color: Colors.primary, fontFamily: 'Nunito_600SemiBold' },
  productBadge: { backgroundColor: Colors.accentLight, borderRadius: BorderRadius.full, paddingHorizontal: Spacing[3], paddingVertical: Spacing[1] },
  productBadgeText: { ...TextStyles.caption, color: Colors.accent, fontFamily: 'Nunito_500Medium' },
  name: { ...TextStyles.h2, color: Colors.gray800, marginBottom: Spacing[3] },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing[2], marginBottom: Spacing[5] },
  stars: { color: Colors.accent, fontSize: 14 },
  ratingNum: { ...TextStyles.label, color: Colors.gray800 },
  reviewCount: { ...TextStyles.caption, color: Colors.gray400 },
  fieldLabel: { ...TextStyles.labelLarge, color: Colors.gray700, marginBottom: Spacing[3], marginTop: Spacing[5] },
  weightRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing[3] },
  weightChip: {
    borderWidth: 1.5, borderColor: Colors.gray200,
    borderRadius: BorderRadius.lg, padding: Spacing[3],
    alignItems: 'center', minWidth: 72,
  },
  weightChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySurface },
  weightLabel: { ...TextStyles.label, color: Colors.gray700 },
  weightLabelActive: { color: Colors.primary },
  weightPrice: { ...TextStyles.caption, color: Colors.gray500, marginTop: 2 },
  weightPriceActive: { color: Colors.primaryDark },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing[3], marginTop: Spacing[5] },
  price: { ...TextStyles.priceLarge, color: Colors.gray800 },
  originalPrice: { ...TextStyles.bodyLarge, color: Colors.gray400, textDecorationLine: 'line-through' },
  discountBadge: { backgroundColor: Colors.errorLight, borderRadius: BorderRadius.full, paddingHorizontal: Spacing[3], paddingVertical: 2 },
  discountText: { ...TextStyles.captionMedium, color: Colors.error },
  description: { ...TextStyles.body, color: Colors.gray600, lineHeight: 22 },
  nutritionGrid: { flexDirection: 'row', gap: Spacing[3] },
  nutritionItem: {
    flex: 1, backgroundColor: Colors.gray50, borderRadius: BorderRadius.lg,
    padding: Spacing[3], alignItems: 'center',
  },
  nutritionValue: { ...TextStyles.labelLarge, color: Colors.gray800 },
  nutritionLabel: { ...TextStyles.caption, color: Colors.gray400, marginTop: 2 },
  uspRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing[2], marginTop: Spacing[4] },
  uspChip: { backgroundColor: Colors.primarySurface, borderRadius: BorderRadius.full, paddingHorizontal: Spacing[3], paddingVertical: Spacing[1.5] },
  uspText: { ...TextStyles.caption, color: Colors.primaryDark, fontFamily: 'Nunito_500Medium' },
  footer: {
    backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border,
    padding: Layout.screenPaddingH, flexDirection: 'row', alignItems: 'center', gap: Spacing[4],
  },
  footerPrice: {},
  footerPriceLabel: { ...TextStyles.caption, color: Colors.gray400 },
  footerPriceValue: { ...TextStyles.priceLarge, color: Colors.gray800 },
  qtyRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing[3] },
});
