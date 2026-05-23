import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, TextStyles, Spacing, BorderRadius } from '../../theme';

interface Props {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  variant?: 'compact' | 'full';
  maxQuantity?: number;
}

export const QuantityControl: React.FC<Props> = ({
  quantity,
  onIncrease,
  onDecrease,
  variant = 'compact',
  maxQuantity = 20,
}) => {
  if (variant === 'full') {
    return (
      <View style={styles.fullRow}>
        <TouchableOpacity
          onPress={onDecrease}
          style={[styles.fullBtn, styles.fullBtnOutline]}
          accessibilityLabel="Decrease quantity"
        >
          <Text style={styles.fullBtnTextOutline}>−</Text>
        </TouchableOpacity>
        <Text style={styles.fullQty}>{quantity}</Text>
        <TouchableOpacity
          onPress={onIncrease}
          disabled={quantity >= maxQuantity}
          style={[styles.fullBtn, styles.fullBtnFill]}
          accessibilityLabel="Increase quantity"
        >
          <Text style={styles.fullBtnTextFill}>+</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.compactRow}>
      <TouchableOpacity onPress={onDecrease} style={styles.compactBtn} accessibilityLabel="Decrease quantity">
        <Text style={styles.compactBtnText}>−</Text>
      </TouchableOpacity>
      <Text style={styles.compactQty}>{quantity}</Text>
      <TouchableOpacity
        onPress={onIncrease}
        disabled={quantity >= maxQuantity}
        style={styles.compactBtn}
        accessibilityLabel="Increase quantity"
      >
        <Text style={styles.compactBtnText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  compactBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactBtnText: {
    ...TextStyles.labelLarge,
    color: Colors.white,
    lineHeight: 20,
  },
  compactQty: {
    ...TextStyles.label,
    color: Colors.white,
    minWidth: 20,
    textAlign: 'center',
  },

  fullRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[4],
  },
  fullBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullBtnOutline: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  fullBtnFill: {
    backgroundColor: Colors.primary,
  },
  fullBtnTextOutline: {
    ...TextStyles.h3,
    color: Colors.primary,
    lineHeight: 22,
  },
  fullBtnTextFill: {
    ...TextStyles.h3,
    color: Colors.white,
    lineHeight: 22,
  },
  fullQty: {
    ...TextStyles.h3,
    color: Colors.gray800,
    minWidth: 28,
    textAlign: 'center',
  },
});
