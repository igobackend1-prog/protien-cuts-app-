import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity, FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Colors, TextStyles, Spacing, BorderRadius, Shadow, Layout } from '../../theme';
import { ProductCard } from '../../components/common/ProductCard';
import { useDebounce } from '../../hooks/useDebounce';
import { searchProducts } from '../../api/products';
import { Product, WeightOption, Category } from '../../types';

const TRENDING = ['Chicken Breast', 'Mutton Keema', 'Prawns', 'Rohu Fish', 'Eggs', 'Lamb Chops'];

const buildMockResult = (query: string): Product[] => {
  const cat: Category = { id: '1', name: 'Chicken', slug: 'chicken', icon: '🍗', productCount: 42, sortOrder: 1 };
  const names = [
    `${query} (500g)`, `${query} Curry Cut`, `${query} Boneless`, `${query} Special Cut`,
  ];
  return names.map((name, i) => ({
    id: `search-${i}`, name, slug: name.toLowerCase().replace(/ /g, '-'),
    description: `Fresh ${name}`, category: cat,
    images: [`https://placehold.co/320x240/E8F5EE/1B7A48?text=${encodeURIComponent(name)}`],
    weightOptions: [{ id: `sw-${i}`, label: '500g', grams: 500, originalPrice: 299, discountedPrice: 249, discountPercent: 17 }] as WeightOption[],
    originalPrice: 299, discountedPrice: 249, discountPercent: 17,
    unit: 'grams', tags: [], badges: [],
    nutritionInfo: { calories: 165, protein: 31, fat: 3.6, carbs: 0, sodium: 74 },
    rating: 4.5, reviewCount: 100, inStock: true, isNew: i === 0, isBestSeller: i === 1,
  }));
};

export default function SearchScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 400);

  const { data, isLoading } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => searchProducts(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
  });

  const results = data?.data ?? (debouncedQuery.length >= 2 ? buildMockResult(debouncedQuery) : []);
  const showResults = debouncedQuery.length >= 2;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Search bar */}
      <View style={styles.searchBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Search for chicken, mutton, seafood…"
          placeholderTextColor={Colors.gray300}
          value={query}
          onChangeText={setQuery}
          autoFocus
          returnKeyType="search"
          accessibilityLabel="Search products"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {!showResults ? (
        /* Trending searches */
        <View style={styles.trendingSection}>
          <Text style={styles.trendingTitle}>🔥 Trending Searches</Text>
          <View style={styles.chipsRow}>
            {TRENDING.map((t) => (
              <TouchableOpacity key={t} onPress={() => setQuery(t)} style={styles.chip}>
                <Text style={styles.chipText}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={{ marginTop: Spacing[6], ...TextStyles.labelLarge, color: Colors.gray700 }}>
            Popular Categories
          </Text>
          <View style={styles.chipsRow}>
            {['🍗 Chicken', '🐑 Mutton', '🐟 Seafood', '🥚 Eggs', '🍱 Ready to Cook'].map((c) => (
              <TouchableOpacity key={c} onPress={() => setQuery(c.split(' ')[1])} style={[styles.chip, styles.chipCategory]}>
                <Text style={[styles.chipText, { color: Colors.primary }]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : (
        /* Results grid */
        <FlatList
          data={results}
          numColumns={2}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            isLoading ? (
              <Text style={styles.loadingText}>Searching…</Text>
            ) : (
              <Text style={styles.resultCount}>{results.length} results for "{debouncedQuery}"</Text>
            )
          }
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <ProductCard product={item} fluid />
            </View>
          )}
          ListEmptyComponent={
            !isLoading ? (
              <View style={styles.noResults}>
                <Text style={styles.noResultsEmoji}>🔍</Text>
                <Text style={styles.noResultsTitle}>No results found</Text>
                <Text style={styles.noResultsDesc}>Try "chicken", "mutton", or "prawns"</Text>
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing[3],
    backgroundColor: Colors.white, paddingHorizontal: Layout.screenPaddingH,
    paddingVertical: Spacing[3], borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { padding: Spacing[1] },
  backBtnText: { ...TextStyles.h3, color: Colors.gray800 },
  input: {
    flex: 1, ...TextStyles.body, color: Colors.gray900,
    paddingVertical: Spacing[3], paddingHorizontal: Spacing[3],
    backgroundColor: Colors.gray50, borderRadius: BorderRadius.full,
  },
  clearBtn: { padding: Spacing[2] },
  clearBtnText: { ...TextStyles.label, color: Colors.gray400 },
  trendingSection: { padding: Layout.screenPaddingH, paddingTop: Spacing[5] },
  trendingTitle: { ...TextStyles.labelLarge, color: Colors.gray700, marginBottom: Spacing[4] },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing[2] },
  chip: {
    backgroundColor: Colors.white, borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing[4], paddingVertical: Spacing[2],
    borderWidth: 1, borderColor: Colors.gray200, ...Shadow.sm,
  },
  chipCategory: { backgroundColor: Colors.primarySurface, borderColor: Colors.primarySurface },
  chipText: { ...TextStyles.label, color: Colors.gray700 },
  grid: { padding: Layout.screenPaddingH, paddingBottom: Spacing[12] },
  cardWrapper: { flex: 1, margin: Spacing[1.5] },
  resultCount: { ...TextStyles.caption, color: Colors.gray400, marginBottom: Spacing[3] },
  loadingText: { ...TextStyles.body, color: Colors.gray400, textAlign: 'center', padding: Spacing[6] },
  noResults: { alignItems: 'center', paddingTop: Spacing[16] },
  noResultsEmoji: { fontSize: 48, marginBottom: Spacing[4] },
  noResultsTitle: { ...TextStyles.h3, color: Colors.gray700, marginBottom: Spacing[2] },
  noResultsDesc: { ...TextStyles.body, color: Colors.gray400 },
});
