import React from 'react';
import { View, Text, Image, StyleSheet, FlatList, TouchableOpacity, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors, Spacing, BorderRadius, Shadow } from '../../theme';
import { AppHeader } from '../../components/common/AppHeader';
import { Category } from '../../types';

const CATEGORY_IMAGES: Record<string, any> = {
  chicken:         require('../../../assets/images/CATEGORIES/chicken .png'),
  mutton:          require('../../../assets/images/CATEGORIES/mutton .png'),
  fish:            require('../../../assets/images/CATEGORIES/fish .png'),
  seafood:         require('../../../assets/images/CATEGORIES/sea foods  (2).png'),
  eggs:            require('../../../assets/images/CATEGORIES/eggs .png'),
  combo:           require('../../../assets/images/CATEGORIES/combo .png'),
  'ready-to-cook': require('../../../assets/images/CATEGORIES/ready to cook .png'),
  'cold-cuts':     require('../../../assets/images/CATEGORIES/cold cuts .png'),
  'dry-fish':      require('../../../assets/images/CATEGORIES/dry fish.png'),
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

const CATEGORIES: Category[] = [
  { id: '1', name: 'Chicken',       slug: 'chicken',       icon: '🍗', productCount: 42, sortOrder: 1 },
  { id: '2', name: 'Mutton',        slug: 'mutton',        icon: '🐑', productCount: 28, sortOrder: 2 },
  { id: '3', name: 'Fish',          slug: 'fish',          icon: '🐟', productCount: 20, sortOrder: 3 },
  { id: '4', name: 'Seafood',       slug: 'seafood',       icon: '🦐', productCount: 36, sortOrder: 4 },
  { id: '5', name: 'Eggs',          slug: 'eggs',          icon: '🥚', productCount: 8,  sortOrder: 5 },
  { id: '6', name: 'Combos',        slug: 'combo',         icon: '📦', productCount: 14, sortOrder: 6 },
  { id: '7', name: 'Ready to Cook', slug: 'ready-to-cook', icon: '🍱', productCount: 15, sortOrder: 7 },
  { id: '8', name: 'Cold Cuts',     slug: 'cold-cuts',     icon: '🥩', productCount: 18, sortOrder: 8 },
  { id: '9', name: 'Dry Fish',      slug: 'dry-fish',      icon: '🐠', productCount: 9,  sortOrder: 9 },
];

const NUM_COLUMNS = 4;

export default function CategoriesScreen() {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const itemSize = (width - 32 - (NUM_COLUMNS - 1) * 10) / NUM_COLUMNS;

  const handleCategoryPress = (category: Category) => {
    (navigation as any).navigate('CategoryProducts', { categoryId: category.id, categoryName: category.name });
  };

  return (
    <View style={styles.root}>
      <AppHeader showSearch showCart title="All Categories" />
      <FlatList
        data={CATEGORIES}
        keyExtractor={(item) => item.id}
        numColumns={NUM_COLUMNS}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.heading}>Shop by Category</Text>
            <Text style={styles.subheading}>Farm Fresh Meats & Seafood</Text>
          </View>
        }
        renderItem={({ item }) => {
          const color = CATEGORY_COLORS[item.slug] ?? Colors.primary;
          const img   = CATEGORY_IMAGES[item.slug];
          const circleSize = itemSize - 16;
          return (
            <TouchableOpacity
              style={[styles.cell, { width: itemSize }]}
              onPress={() => handleCategoryPress(item)}
              activeOpacity={0.8}
              accessibilityLabel={`${item.name} category`}
            >
              <View style={[styles.circle, {
                backgroundColor: color + '18',
                borderColor: color + '35',
                width: circleSize,
                height: circleSize,
                borderRadius: circleSize / 2,
              }]}>
                {img ? (
                  <Image
                    source={img}
                    style={{ width: circleSize * 0.82, height: circleSize * 0.82 }}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={[styles.icon, { fontSize: itemSize * 0.28 }]}>{item.icon}</Text>
                )}
              </View>
              <Text style={styles.cellName} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.cellCount}>{item.productCount} items</Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  list: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 100,
  },
  row: { gap: 10, marginBottom: 10 },
  header: { paddingVertical: 14 },
  heading: {
    fontFamily: 'CormorantGaramond_700Bold',
    fontSize: 18,
    color: Colors.gray800,
    lineHeight: 24,
  },
  subheading: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: Colors.gray400,
    marginTop: 2,
  },
  cell: {
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    paddingVertical: 12,
    paddingHorizontal: 4,
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  icon: {},
  cellName: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 10,
    color: Colors.gray800,
    textAlign: 'center',
    lineHeight: 13,
    paddingHorizontal: 2,
  },
  cellCount: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 9,
    color: Colors.gray400,
    marginTop: 2,
  },
});
