/**
 * CategoryGrid — INLINE view (TenderCuts reference)
 * Large white circles with real food photos, subtle shadow, dark text below.
 * Used at the top of the home screen before sticky kicks in.
 */
import React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { Colors } from '../../theme';
import { Category } from '../../types';

const CATEGORY_IMAGES: Record<string, any> = {
  'chicken':       require('../../../assets/images/CATEGORIES/chicken.png'),
  'mutton':        require('../../../assets/images/CATEGORIES/mutton.png'),
  'fish':          require('../../../assets/images/CATEGORIES/fish.png'),
  'seafood':       require('../../../assets/images/CATEGORIES/seafood.png'),
  'eggs':          require('../../../assets/images/CATEGORIES/eggs.png'),
  'combo':         require('../../../assets/images/CATEGORIES/combo.png'),
  'ready-to-cook': require('../../../assets/images/CATEGORIES/ready-to-cook.png'),
  'cold-cuts':     require('../../../assets/images/CATEGORIES/cold-cuts.png'),
  'dry-fish':      require('../../../assets/images/CATEGORIES/dry-fish.png'),
  'elite-offers':  require('../../../assets/images/CATEGORIES/elite.png'),
};

interface Props {
  categories: Category[];
  selectedId: string | null;
  onSelect: (cat: Category) => void;
}

export const CategoryGrid: React.FC<Props> = ({ categories, selectedId, onSelect }) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.track}
    >
      {categories.map((cat) => {
        const isActive = cat.id === selectedId;
        const localImg = CATEGORY_IMAGES[cat.slug];

        return (
          <TouchableOpacity
            key={cat.id}
            style={styles.item}
            onPress={() => onSelect(cat)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={`${cat.name} category`}
            accessibilityState={{ selected: isActive }}
          >
            <View style={[styles.circle, isActive && styles.circleActive]}>
              {localImg ? (
                <Image source={localImg} style={styles.photo} resizeMode="cover" />
              ) : (
                <Text style={styles.emoji}>{cat.icon}</Text>
              )}
            </View>
            <Text
              style={[styles.label, isActive && styles.labelActive]}
              numberOfLines={2}
            >
              {cat.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const CIRCLE = 90;

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
    gap: 18,
  },
  item: {
    alignItems: 'center',
    width: CIRCLE + 8,
  },
  /* White circle with subtle drop shadow */
  circle: {
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: CIRCLE / 2,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  /* Active: green ring + slightly stronger shadow */
  circleActive: {
    borderWidth: 2.5,
    borderColor: Colors.primary,
    shadowOpacity: 0.20,
    elevation: 7,
  },
  photo: {
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: CIRCLE / 2,
  },
  emoji: {
    fontSize: 36,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#2D2D2D',
    textAlign: 'center',
    lineHeight: 16,
  },
  labelActive: {
    fontWeight: '700',
    color: Colors.primary,
  },
});
