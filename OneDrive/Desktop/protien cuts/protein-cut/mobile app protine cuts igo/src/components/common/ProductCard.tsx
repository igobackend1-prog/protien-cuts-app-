import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useNavigation } from '@react-navigation/native';
import { Colors, Spacing, BorderRadius, Shadow } from '../../theme';
import { QuantityControl } from './QuantityControl';
import { useCartStore } from '../../store/cartStore';
import { formatPrice } from '../../utils/formatPrice';
import { Product } from '../../types';

interface Props {
  product: Product;
  fluid?: boolean;
}

export const ProductCard: React.FC<Props> = ({ product, fluid = false }) => {
  const navigation = useNavigation();
  const addItem = useCartStore((s) => s.addItem);
  const getItemQuantity = useCartStore((s) => s.getItemQuantity);
  const updateQuantity = useCartStore((s) => s.updateQuantity);

  const defaultWeight = product.weightOptions[0];
  const qty = defaultWeight ? getItemQuantity(product.id, defaultWeight.id) : 0;

  const handleAdd = () => { if (defaultWeight) addItem(product, defaultWeight); };
  const handleIncrease = () => { if (defaultWeight) addItem(product, defaultWeight); };
  const handleDecrease = () => { if (defaultWeight) updateQuantity(product.id, defaultWeight.id, qty - 1); };

  const discount = defaultWeight?.discountPercent ?? product.discountPercent;
  const price = defaultWeight?.discountedPrice ?? product.discountedPrice;
  const origPrice = defaultWeight?.originalPrice ?? product.originalPrice;

  return (
    <TouchableOpacity
      style={[styles.card, fluid && styles.cardFluid]}
      activeOpacity={0.92}
      onPress={() => (navigation as any).navigate('ProductDetail', { productId: product.id })}
      accessibilityLabel={product.name}
    >
      {/* Image block */}
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: product.images[0] ?? 'https://placehold.co/160x130/E8F5EE/1B7A48?text=meat' }}
          style={styles.image}
          contentFit="cover"
          accessibilityLabel={product.name}
        />

        {/* Discount badge — top right */}
        {discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{Math.round(discount)}% OFF</Text>
          </View>
        )}

        {/* BEST SELLER ribbon — top left */}
        {product.isBestSeller && (
          <View style={styles.bestSellerBadge}>
            <Text style={styles.bestSellerText}>🔥 Best</Text>
          </View>
        )}

        {/* Halal badge — bottom left */}
        <View style={styles.halalBadge}>
          <Text style={styles.halalText}>✓ Halal</Text>
        </View>
      </View>

      {/* Info block */}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>

        {defaultWeight && (
          <View style={styles.weightRow}>
            <Text style={styles.weightText}>{defaultWeight.label}</Text>
            {product.weightOptions.length > 1 && (
              <Text style={styles.moreWeights}>+{product.weightOptions.length - 1} more</Text>
            )}
          </View>
        )}

        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(price)}</Text>
          {discount > 0 && (
            <Text style={styles.originalPrice}>{formatPrice(origPrice)}</Text>
          )}
        </View>

        {qty === 0 ? (
          <TouchableOpacity
            onPress={handleAdd}
            style={styles.addBtn}
            activeOpacity={0.85}
            accessibilityLabel={`Add ${product.name} to cart`}
          >
            <Text style={styles.addBtnText}>ADD  +</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.qtyWrap}>
            <QuantityControl quantity={qty} onIncrease={handleIncrease} onDecrease={handleDecrease} />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 162,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    marginRight: 12,
    overflow: 'hidden',
    ...Shadow.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardFluid: { width: '100%', marginRight: 0 },

  imageWrap: { position: 'relative' },
  image: { width: '100%', height: 130, backgroundColor: Colors.primarySurface },

  discountBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  discountText: {
    color: Colors.white,
    fontFamily: 'CormorantGaramond_700Bold',
    fontSize: 8,
    letterSpacing: 0.3,
  },

  bestSellerBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Colors.accentLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  bestSellerText: {
    color: Colors.accent,
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 8,
  },

  halalBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(27,122,72,0.88)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  halalText: {
    color: Colors.white,
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 8,
  },

  info: { padding: 10 },
  name: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    color: Colors.gray800,
    lineHeight: 16,
    marginBottom: 4,
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  weightText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 10,
    color: Colors.gray500,
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  moreWeights: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 10,
    color: Colors.primary,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 8,
  },
  price: {
    fontFamily: 'CormorantGaramond_700Bold',
    fontSize: 15,
    color: Colors.gray800,
  },
  originalPrice: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    color: Colors.gray400,
    textDecorationLine: 'line-through',
  },

  addBtn: {
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: 5,
    alignItems: 'center',
  },
  addBtnText: {
    fontFamily: 'CormorantGaramond_700Bold',
    fontSize: 11,
    color: Colors.primary,
    letterSpacing: 0.5,
  },

  qtyWrap: { alignItems: 'center' },
});
