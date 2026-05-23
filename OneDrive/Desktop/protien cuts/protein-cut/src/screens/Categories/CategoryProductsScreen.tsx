import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Colors, TextStyles, Spacing, Layout, BorderRadius } from '../../theme';
import { AppHeader } from '../../components/common/AppHeader';
import { ProductCard } from '../../components/common/ProductCard';
import { getProducts } from '../../api/products';
import { RootStackParamList } from '../../navigation/types';
import { Product, Category, WeightOption } from '../../types';

type Route = RouteProp<RootStackParamList, 'CategoryProducts'>;

const MOCK_CAT_CATEGORIES: Category[] = [
  { id: '1', name: 'Chicken', slug: 'chicken', icon: '🍗', productCount: 42, sortOrder: 1 },
  { id: '2', name: 'Mutton', slug: 'mutton', icon: '🐑', productCount: 28, sortOrder: 2 },
  { id: '3', name: 'Seafood', slug: 'seafood', icon: '🐟', productCount: 36, sortOrder: 3 },
];

const makeMockProducts = (categoryId: string, categoryName: string): Product[] => {
  const items = [
    [`${categoryName} Breast`, 249, 299],
    [`${categoryName} Keema`, 319, 369],
    [`${categoryName} Curry Cut`, 219, 269],
    [`${categoryName} Boneless`, 349, 399],
    [`${categoryName} Legs`, 199, 239],
    [`${categoryName} Whole`, 449, 499],
    [`${categoryName} Wings`, 179, 219],
    [`${categoryName} Liver`, 159, 189],
    [`${categoryName} Ribs`, 369, 419],
    [`${categoryName} Mince`, 299, 349],
    [`${categoryName} Drumsticks`, 229, 269],
    [`${categoryName} Tikka Cut`, 279, 319],
  ];
  const cat = MOCK_CAT_CATEGORIES.find((c) => c.id === categoryId) ?? MOCK_CAT_CATEGORIES[0];
  return items.map(([name, price, originalPrice], idx) => ({
    id: `${categoryId}-prod-${idx}`,
    name: name as string,
    slug: (name as string).toLowerCase().replace(/ /g, '-'),
    description: `Fresh premium ${name}`,
    category: cat,
    images: [`https://placehold.co/320x240/E8F5EE/1B7A48?text=${encodeURIComponent(String(name))}`],
    weightOptions: [
      { id: `${categoryId}-${idx}-500g`, label: '500g', grams: 500, originalPrice: originalPrice as number, discountedPrice: price as number, discountPercent: Math.round((1 - (price as number) / (originalPrice as number)) * 100) },
      { id: `${categoryId}-${idx}-1kg`, label: '1 kg', grams: 1000, originalPrice: (originalPrice as number) * 2, discountedPrice: (price as number) * 2 - 20, discountPercent: 10 },
    ],
    originalPrice: originalPrice as number,
    discountedPrice: price as number,
    discountPercent: Math.round((1 - (price as number) / (originalPrice as number)) * 100),
    unit: 'grams', tags: ['fresh'], badges: ['Halal'],
    nutritionInfo: { calories: 165, protein: 31, fat: 3.6, carbs: 0, sodium: 74 },
    rating: 4.2 + Math.random() * 0.7,
    reviewCount: 50 + Math.floor(Math.random() * 200),
    inStock: true,
    isNew: idx < 2,
    isBestSeller: idx % 3 === 0,
  }));
};

const SORT_OPTIONS = ['Relevance', 'Price: Low to High', 'Price: High to Low', 'Rating'];

export default function CategoryProductsScreen() {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const { categoryId, categoryName } = route.params;
  const [sort, setSort] = useState('Relevance');

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isRefetching } = useInfiniteQuery({
    queryKey: ['categoryProducts', categoryId],
    queryFn: ({ pageParam = 1 }) => getProducts({ categoryId, page: pageParam, limit: 12 }),
    initialPageParam: 1,
    getNextPageParam: (last, all) => {
      if (!last.pagination) return undefined;
      return all.length < last.pagination.totalPages ? all.length + 1 : undefined;
    },
  });

  const mockProducts = makeMockProducts(categoryId, categoryName);
  const products = data?.pages.flatMap((p) => p.data) ?? mockProducts;

  const sortedProducts = [...products].sort((a, b) => {
    if (sort === 'Price: Low to High') return a.discountedPrice - b.discountedPrice;
    if (sort === 'Price: High to Low') return b.discountedPrice - a.discountedPrice;
    if (sort === 'Rating') return b.rating - a.rating;
    return 0;
  });

  return (
    <View style={styles.root}>
      <AppHeader showBack title={categoryName} />

      {/* Sort chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.sortBar}
        contentContainerStyle={styles.sortBarContent}
      >
        {SORT_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt}
            onPress={() => setSort(opt)}
            style={[styles.sortChip, sort === opt && styles.sortChipActive]}
          >
            <Text style={[styles.sortChipText, sort === opt && styles.sortChipTextActive]}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.listContainer}>
      <FlashList
        data={sortedProducts}
        numColumns={2}
        estimatedItemSize={260}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        onEndReached={() => { if (hasNextPage && !isFetchingNextPage) fetchNextPage(); }}
        onEndReachedThreshold={0.5}
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <ProductCard product={item} fluid />
          </View>
        )}
        ListHeaderComponent={
          <Text style={styles.count}>{sortedProducts.length} products</Text>
        }
        ListFooterComponent={
          isFetchingNextPage ? <Text style={styles.loading}>Loading more…</Text> : null
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={styles.emptyText}>No products found in this category</Text>
            </View>
          ) : null
        }
      />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  sortBar: {
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    maxHeight: 52,
  },
  sortBarContent: {
    flexDirection: 'row',
    paddingHorizontal: Layout.screenPaddingH,
    paddingVertical: Spacing[3],
    gap: Spacing[2],
    alignItems: 'center',
  },
  listContainer: { flex: 1 },
  sortChip: {
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[1.5],
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.gray200,
    backgroundColor: Colors.white,
  },
  sortChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  sortChipText: { ...TextStyles.caption, color: Colors.gray600, fontFamily: 'Nunito_500Medium' },
  sortChipTextActive: { color: Colors.white },
  grid: { padding: Layout.screenPaddingH },
  cardWrapper: { flex: 1, margin: Spacing[1.5] },
  count: { ...TextStyles.caption, color: Colors.gray400, marginBottom: Spacing[3] },
  loading: { ...TextStyles.caption, color: Colors.gray400, textAlign: 'center', padding: Spacing[4] },
  empty: { alignItems: 'center', paddingTop: Spacing[16] },
  emptyEmoji: { fontSize: 48, marginBottom: Spacing[4] },
  emptyText: { ...TextStyles.body, color: Colors.gray400 },
});
