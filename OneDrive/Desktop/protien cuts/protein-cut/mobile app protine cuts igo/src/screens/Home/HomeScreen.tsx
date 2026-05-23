import React, { useCallback, useRef, useState } from 'react';
import { ScrollView, View, Text, Image, Animated, StyleSheet, RefreshControl, TouchableOpacity, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { Colors, TextStyles, Spacing, Layout, BorderRadius, Shadow } from '../../theme';
import { AppHeader } from '../../components/common/AppHeader';
import { HeroBanner } from '../../components/home/HeroBanner';
import { CategoryCard } from '../../components/common/CategoryCard';
import { ProductCard } from '../../components/common/ProductCard';
import { getTopPicks } from '../../api/products';
import { Category, Product } from '../../types';

const STICKY_IMAGES: Record<string, any> = {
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

const ICO_FARM     = require('../../../assets/images/emoji and icons/farm fresh icon .png');
const ICO_HALAL    = require('../../../assets/images/emoji and icons/halal icon.png');
const ICO_DELIVERY = require('../../../assets/images/emoji and icons/90 mins delivery icon .png');
const ICO_COLD     = require('../../../assets/images/emoji and icons/cold chain icon .png');

const MOCK_CATEGORIES: Category[] = [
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

const mockProduct = (id: string, name: string, emoji: string, price: number, orig: number, catId: string): Product => ({
  id, name, slug: name.toLowerCase().replace(/ /g, '-'), description: `Fresh ${name}`,
  category: MOCK_CATEGORIES.find((c) => c.id === catId) ?? MOCK_CATEGORIES[0],
  images: [`https://placehold.co/320x240/E8F5EE/1B7A48?text=${encodeURIComponent(emoji + ' ' + name)}`],
  weightOptions: [
    { id: `${id}-500g`, label: '500g', grams: 500, originalPrice: orig, discountedPrice: price, discountPercent: Math.round((1 - price / orig) * 100) },
    { id: `${id}-1kg`, label: '1 kg', grams: 1000, originalPrice: orig * 2, discountedPrice: price * 2 - 20, discountPercent: 10 },
  ],
  originalPrice: orig, discountedPrice: price, discountPercent: Math.round((1 - price / orig) * 100),
  unit: 'grams', tags: ['fresh'], badges: ['Halal'],
  nutritionInfo: { calories: 165, protein: 31, fat: 3.6, carbs: 0, sodium: 74 },
  rating: 4.5, reviewCount: 128, inStock: true,
  isNew: Math.random() > 0.7, isBestSeller: Math.random() > 0.5,
});

const MOCK_PRODUCTS: Product[] = [
  mockProduct('p1', 'Chicken Breast', '🍗', 249, 299, '1'),
  mockProduct('p2', 'Mutton Keema', '🐑', 399, 449, '2'),
  mockProduct('p3', 'Prawns Medium', '🦐', 349, 399, '3'),
  mockProduct('p4', 'Eggs Farm Fresh', '🥚', 89, 99, '4'),
  mockProduct('p5', 'Chicken Wings', '🍗', 199, 249, '1'),
  mockProduct('p6', 'Rohu Fish', '🐟', 299, 349, '3'),
  mockProduct('p7', 'Lamb Chops', '🐑', 549, 599, '2'),
  mockProduct('p8', 'Chicken Curry Cut', '🍗', 219, 269, '1'),
];

/* Scroll threshold before header collapses */
const COMPACT_THRESHOLD = 60;

export default function HomeScreen() {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const [headerCompact, setHeaderCompact]     = useState(false);
  const [headerH, setHeaderH]                 = useState(0);
  const [categoryOffsetY, setCategoryOffsetY] = useState(0);
  const [isSticky, setIsSticky]               = useState(false);
  const [activeCatId, setActiveCatId]         = useState<string | null>(null);

  // Animated value for sticky bar fade-in/out — avoids setState on every scroll frame
  const stickyAnim   = useRef(new Animated.Value(0)).current;
  const isStickyRef  = useRef(false);   // shadow of isSticky as ref to compare without closure issues

  const { data: topPicksData, isRefetching, refetch } = useQuery({
    queryKey: ['topPicks'],
    queryFn: () => getTopPicks(12),
    staleTime: 5 * 60 * 1000,
  });

  const products = topPicksData?.data ?? MOCK_PRODUCTS;

  const handleCategoryPress = useCallback((category: Category) => {
    (navigation as any).navigate('CategoryProducts', { categoryId: category.id, categoryName: category.name });
  }, [navigation]);

  const handleScroll = useCallback((e: any) => {
    const y = e.nativeEvent.contentOffset.y;

    // Compact header threshold
    setHeaderCompact(y > COMPACT_THRESHOLD);

    // Sticky category bar: activate when category section top scrolls above header bottom
    if (categoryOffsetY > 0 && headerH > 0) {
      const threshold   = categoryOffsetY - headerH;
      const shouldStick = y >= threshold;
      if (shouldStick !== isStickyRef.current) {
        isStickyRef.current = shouldStick;
        setIsSticky(shouldStick);
        Animated.timing(stickyAnim, {
          toValue:         shouldStick ? 1 : 0,
          duration:        200,
          useNativeDriver: true,
        }).start();
      }
    }
  }, [categoryOffsetY, headerH, stickyAnim]);

  return (
    <View style={styles.root}>
      {/* Measure header height so sticky bar can sit exactly below it */}
      <View onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)}>
        <AppHeader showLocation showCart searchBar compact={headerCompact} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.primary} colors={[Colors.primary]} />
        }
      >
        {/* Hero Banner */}
        <HeroBanner />

        {/* Elite Membership Banner */}
        <TouchableOpacity activeOpacity={0.9} style={styles.eliteWrapper}>
          <LinearGradient
            colors={['#022F2F', '#014D4E', '#022F2F']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.eliteBanner}
          >
            <View style={styles.eliteLeft}>
              <View style={styles.eliteBadge}>
                <Text style={styles.eliteBadgeText}>♛ ELITE</Text>
              </View>
              <Text style={styles.eliteTitle}>Protein Cut Elite</Text>
              <Text style={styles.eliteDesc}>Special discounts & unlimited{'\n'}free deliveries always</Text>
            </View>
            <View style={styles.eliteRight}>
              <View style={styles.eliteKnowMore}>
                <Text style={styles.eliteKnowMoreText}>KNOW MORE</Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Delivery promise strip */}
        <View style={styles.promiseStrip}>
          {([
            { img: ICO_FARM,     text: 'Farm\nFresh' },
            { img: ICO_HALAL,    text: '100%\nHalal' },
            { img: ICO_DELIVERY, text: '90 Min\nDelivery' },
            { img: null,         text: 'Vacuum\nSealed', emoji: '🔒' },
            { img: ICO_COLD,     text: 'Cold\nChain' },
          ] as { img: any; text: string; emoji?: string }[]).map((item) => (
            <View key={item.text} style={styles.promiseItem}>
              {item.img ? (
                <Image source={item.img} style={styles.promiseIcoImg} resizeMode="contain" />
              ) : (
                <Text style={styles.promiseIcon}>{item.emoji}</Text>
              )}
              <Text style={styles.promiseText}>{item.text}</Text>
            </View>
          ))}
        </View>

        {/* Explore Categories — onLayout captures Y offset within scroll content */}
        <View
          style={styles.section}
          onLayout={(e) => setCategoryOffsetY(e.nativeEvent.layout.y)}
        >
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Explore by Category</Text>
              <Text style={styles.sectionSub}>Farm Fresh Meats and Seafood!</Text>
            </View>
            <TouchableOpacity onPress={() => (navigation as any).navigate('CategoriesTab')} style={styles.seeAllBtn}>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {MOCK_CATEGORIES.map((cat) => (
              <CategoryCard key={cat.id} category={cat} onPress={handleCategoryPress} />
            ))}
          </ScrollView>
        </View>

        {/* Filtered products — shown when a category is active in sticky bar */}
        {activeCatId && (() => {
          const cat = MOCK_CATEGORIES.find(c => c.id === activeCatId);
          const filtered = products.filter(p => p.category.id === activeCatId);
          return cat ? (
            <View style={styles.filteredSection}>
              <View style={styles.sectionHeader}>
                <View>
                  <Text style={styles.sectionTitle}>{cat.name}</Text>
                  <Text style={styles.sectionSub}>
                    {filtered.length > 0 ? `${filtered.length} products available` : 'Coming soon'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => (navigation as any).navigate('CategoryProducts', { categoryId: cat.id, categoryName: cat.name })}
                  style={styles.seeAllBtn}
                >
                  <Text style={styles.seeAllText}>See all</Text>
                </TouchableOpacity>
              </View>
              {filtered.length > 0 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
                  {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
                </ScrollView>
              ) : (
                <View style={styles.emptyFilter}>
                  <Text style={styles.emptyFilterText}>No products yet in this category</Text>
                </View>
              )}
            </View>
          ) : null;
        })()}

        {/* Top Picks */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>🔥 Top Picks For You</Text>
              <Text style={styles.sectionSub}>Our most loved cuts</Text>
            </View>
            <TouchableOpacity onPress={() => (navigation as any).navigate('CategoriesTab')} style={styles.seeAllBtn}>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ScrollView>
        </View>

        {/* Chicken Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>🍗 Fresh Chicken</Text>
              <Text style={styles.sectionSub}>Daily fresh from farms</Text>
            </View>
            <TouchableOpacity onPress={() => handleCategoryPress(MOCK_CATEGORIES[0])} style={styles.seeAllBtn}>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {products.filter((p) => p.category.id === '1').map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ScrollView>
        </View>

        {/* Seafood Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>🐟 Fresh Seafood</Text>
              <Text style={styles.sectionSub}>Sourced daily, cleaned & ready</Text>
            </View>
            <TouchableOpacity onPress={() => handleCategoryPress(MOCK_CATEGORIES[2])} style={styles.seeAllBtn}>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {products.filter((p) => p.category.id === '3').map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ScrollView>
        </View>

        {/* Bottom padding */}
        <View style={{ height: Spacing[12] }} />
      </ScrollView>

      {/* Sticky category bar — Swiggy arch style */}
      {isSticky && (
        <Animated.View
          style={[styles.stickyBar, { top: headerH, opacity: stickyAnim }]}
          pointerEvents={isSticky ? 'auto' : 'none'}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.stickyScroll}
          >
            {MOCK_CATEGORIES.map((cat) => {
              const active = activeCatId === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.stickyBox, active && styles.stickyBoxActive]}
                  onPress={() => setActiveCatId(active ? null : cat.id)}
                  activeOpacity={0.85}
                >
                  <View style={[styles.stickyImgWrap, active && styles.stickyImgWrapActive]}>
                    {STICKY_IMAGES[cat.slug] ? (
                      <Image source={STICKY_IMAGES[cat.slug]} style={styles.stickyImg} resizeMode="contain" />
                    ) : (
                      <Text style={styles.stickyEmoji}>{cat.icon}</Text>
                    )}
                  </View>
                  <Text style={[styles.stickyLabel, active && styles.stickyLabelActive]} numberOfLines={1}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </Animated.View>
      )}

      {/* Floating delivery badge */}
      <View style={styles.deliveryBadge}>
        <Text style={styles.deliveryBadgeIcon}>🛵</Text>
        <View>
          <Text style={styles.deliveryBadgeLabel}>Delivery in</Text>
          <Text style={styles.deliveryBadgeTime}>90 Minutes</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  scroll: { flex: 1 },
  content: { paddingBottom: Spacing[4] },

  /* Elite banner */
  eliteWrapper: {
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(212,175,55,0.65)',
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 25,
    elevation: 6,
  },
  eliteBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    minHeight: 80,
  },
  eliteLeft: { flex: 1 },
  eliteBadge: {
    backgroundColor: 'rgba(2,47,47,0.80)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: 10,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    marginBottom: 5,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.70)',
  },
  eliteBadgeText: { color: '#E5C76B', fontFamily: 'CormorantGaramond_700Bold', fontSize: 9, letterSpacing: 1 },
  eliteTitle: { color: '#D4AF37', fontFamily: 'CormorantGaramond_700Bold', fontSize: 16, lineHeight: 20 },
  eliteDesc: { color: 'rgba(248,248,248,0.75)', fontFamily: 'Nunito_400Regular', fontSize: 11, lineHeight: 15, marginTop: 2 },
  eliteRight: { alignItems: 'center', justifyContent: 'center' },
  eliteKnowMore: {
    backgroundColor: '#F5F0E0',
    borderRadius: BorderRadius.full,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  eliteKnowMoreText: { color: '#C9A54C', fontFamily: 'CormorantGaramond_700Bold', fontSize: 11, letterSpacing: 0.5 },

  /* Promise strip */
  promiseStrip: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: Colors.white,
    marginTop: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  promiseItem: { alignItems: 'center', gap: 4 },
  promiseIcon: { fontSize: 22 },
  promiseIcoImg: { width: 32, height: 32 },
  promiseText: {
    fontFamily: 'Nunito_500Medium',
    fontSize: 9,
    color: Colors.gray600,
    textAlign: 'center',
    lineHeight: 13,
  },

  /* Filtered section — white card directly below sticky bar */
  filteredSection: {
    marginTop: 0,
    backgroundColor: Colors.white,
    paddingTop: 14,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  emptyFilter: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyFilterText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    color: Colors.gray400,
  },

  /* Sections */
  section: { marginTop: 20 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: { fontFamily: 'CormorantGaramond_700Bold', fontSize: 15, color: Colors.gray800, lineHeight: 20 },
  sectionSub: { fontFamily: 'Nunito_400Regular', fontSize: 11, color: Colors.gray400, lineHeight: 15, marginTop: 1 },
  seeAllBtn: {
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 2,
  },
  seeAllText: { fontFamily: 'Nunito_600SemiBold', fontSize: 11, color: Colors.primary },
  hScroll: { paddingHorizontal: 16, paddingBottom: 4 },

  /* ── Sticky bar wrapper ─────────────────────────────────── */
  stickyBar: {
    position:        'absolute',
    left:            0,
    right:           0,
    zIndex:          50,
    backgroundColor: '#1B7A48',
    paddingTop:      10,
    paddingBottom:   10,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 4 },
    shadowOpacity:   0.25,
    shadowRadius:    8,
    elevation:       14,
  },
  stickyScroll: {
    paddingHorizontal: 8,
    alignItems:        'center',
    gap:               8,
  },

  /* ── Every box — SAME size, active just changes colour ───── */
  stickyBox: {
    alignItems:        'center',
    width:             74,
    paddingTop:        8,
    paddingBottom:     8,
    paddingHorizontal: 6,
    borderRadius:      16,
    backgroundColor:   'rgba(0,0,0,0.28)',
  },
  stickyBoxActive: {
    backgroundColor: '#2ECC71',   // lighter green — colour change only, same size
  },

  /* ── Icon wrap ──────────────────────────────────────────── */
  stickyImgWrap: {
    width:           52,
    height:          52,
    borderRadius:    13,
    overflow:        'hidden',
    alignItems:      'center',
    justifyContent:  'center',
    marginBottom:    6,
  },
  stickyImgWrapActive: {},        // no extra style needed
  stickyImg:   { width: 46, height: 46 },
  stickyEmoji: { fontSize: 26 },

  /* ── Labels — below icon, inside box ────────────────────── */
  stickyLabel: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize:   10,
    color:      'rgba(255,255,255,0.65)',
    textAlign:  'center',
    lineHeight: 13,
  },
  stickyLabelActive: {
    color:      '#FFFFFF',
    fontFamily: 'Nunito_700Bold',
  },

  /* Floating delivery badge */
  deliveryBadge: {
    position: 'absolute',
    bottom: 80,
    right: 12,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    paddingVertical: 7,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    ...Shadow.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  deliveryBadgeIcon: { fontSize: 20 },
  deliveryBadgeLabel: { fontFamily: 'Nunito_400Regular', fontSize: 9, color: Colors.gray500, lineHeight: 12 },
  deliveryBadgeTime: { fontFamily: 'CormorantGaramond_700Bold', fontSize: 12, color: Colors.primary, lineHeight: 16 },
});
