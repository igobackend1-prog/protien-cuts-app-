import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, TextStyles, Spacing, BorderRadius, Shadow } from '../../theme';
import { Category } from '../../types';

const CATEGORY_IMAGES: Record<string, any> = {
  chicken:        require('../../../assets/images/CATEGORIES/chicken .png'),
  mutton:         require('../../../assets/images/CATEGORIES/mutton .png'),
  fish:           require('../../../assets/images/CATEGORIES/fish .png'),
  seafood:        require('../../../assets/images/CATEGORIES/sea foods  (2).png'),
  eggs:           require('../../../assets/images/CATEGORIES/eggs .png'),
  combo:          require('../../../assets/images/CATEGORIES/combo .png'),
  'ready-to-cook':require('../../../assets/images/CATEGORIES/ready to cook .png'),
  'cold-cuts':    require('../../../assets/images/CATEGORIES/cold cuts .png'),
  'dry-fish':     require('../../../assets/images/CATEGORIES/dry fish.png'),
};

const CATEGORY_COLORS: Record<string, string> = {
  chicken:         '#FF6B35',
  mutton:          '#C0392B',
  fish:            '#1565C0',
  seafood:         '#0277BD',
  eggs:            '#F0A500',
  combo:           '#3949AB',
  'ready-to-cook': '#00897B',
  'cold-cuts':     '#D81B60',
  'dry-fish':      '#6D4C41',
};

function getCategoryColor(slug: string) {
  return CATEGORY_COLORS[slug] ?? Colors.primary;
}

interface Props {
  category: Category;
  onPress: (category: Category) => void;
  variant?: 'grid' | 'horizontal';
}

export const CategoryCard: React.FC<Props> = ({ category, onPress, variant = 'grid' }) => {
  const color = getCategoryColor(category.slug);
  const img = CATEGORY_IMAGES[category.slug];

  if (variant === 'horizontal') {
    return (
      <TouchableOpacity
        onPress={() => onPress(category)}
        style={styles.horizontal}
        activeOpacity={0.75}
        accessibilityLabel={`${category.name} category`}
      >
        <View style={[styles.hIconCircle, { backgroundColor: color + '18' }]}>
          {img
            ? <Image source={img} style={styles.hImg} resizeMode="contain" />
            : <Text style={styles.hIcon}>{category.icon}</Text>
          }
        </View>
        <View style={styles.hInfo}>
          <Text style={styles.hName}>{category.name}</Text>
          <Text style={styles.hCount}>{category.productCount} products</Text>
        </View>
        <View style={[styles.hArrowCircle, { backgroundColor: color + '15' }]}>
          <Text style={[styles.hArrow, { color }]}>›</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={() => onPress(category)}
      style={styles.grid}
      activeOpacity={0.8}
      accessibilityLabel={`${category.name} category`}
    >
      <View style={[styles.gridCircle, { backgroundColor: color + '18', borderColor: color + '30' }]}>
        {img
          ? <Image source={img} style={styles.gridImg} resizeMode="cover" />
          : <Text style={styles.gridIcon}>{category.icon}</Text>
        }
      </View>
      <Text style={styles.gridName} numberOfLines={2}>{category.name}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  grid: {
    alignItems: 'center',
    width: 80,
    marginRight: 12,
  },
  gridCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
    borderWidth: 1.5,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  gridImg:  { width: 58, height: 58 },
  gridIcon: { fontSize: 30 },
  gridName: {
    fontFamily: 'Nunito_500Medium',
    fontSize: 10,
    color: Colors.gray700,
    textAlign: 'center',
    lineHeight: 13,
  },

  horizontal: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: 14,
    marginBottom: 10,
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  hIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  hImg:  { width: 34, height: 34 },
  hIcon: { fontSize: 24 },
  hInfo: { flex: 1 },
  hName: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: Colors.gray800,
    lineHeight: 18,
  },
  hCount: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    color: Colors.gray400,
    lineHeight: 15,
    marginTop: 1,
  },
  hArrowCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hArrow: {
    fontSize: 22,
    lineHeight: 24,
    fontFamily: 'Nunito_600SemiBold',
  },
});
