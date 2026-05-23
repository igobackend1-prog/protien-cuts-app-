import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, TextStyles, Spacing, BorderRadius } from '../../theme';
import { Button } from '../../components/common/Button';
import { useAuthStore } from '../../store/authStore';

const { width: W } = Dimensions.get('window');

const SLIDES = [
  {
    emoji: '🥩',
    title: 'Farm-Fresh Meat',
    subtitle: 'Sourced directly from trusted farms. No preservatives, no frozen stock — always fresh.',
    bg: ['#1B7A48', '#2ECC71'] as [string, string],
  },
  {
    emoji: '🛵',
    title: '90-Minute Delivery',
    subtitle: 'Order by 5 PM and get your meat delivered hot and fresh to your doorstep.',
    bg: ['#145C36', '#1B7A48'] as [string, string],
  },
  {
    emoji: '✅',
    title: '100% Halal Certified',
    subtitle: 'Every cut is Halal-certified and hygienically packaged with vacuum-sealed freshness.',
    bg: ['#0F4428', '#1B7A48'] as [string, string],
  },
  {
    emoji: '⭐',
    title: 'Protein Cut Elite',
    subtitle: 'Join Elite for unlimited free deliveries and exclusive prices on premium cuts.',
    bg: ['#F0A500', '#F59E0B'] as [string, string],
  },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { setHasOnboarded } = useAuthStore();

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      const next = activeIndex + 1;
      scrollRef.current?.scrollTo({ x: next * W, animated: true });
      setActiveIndex(next);
    } else {
      setHasOnboarded();
    }
  };

  const handleSkip = () => setHasOnboarded();

  const onScroll = (e: any) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / W);
    setActiveIndex(idx);
  };

  const slide = SLIDES[activeIndex];

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScroll}
        scrollEventThrottle={16}
        style={StyleSheet.absoluteFill}
      >
        {SLIDES.map((s, i) => (
          <LinearGradient key={i} colors={s.bg} style={[styles.slide, { width: W }]}>
            <View style={styles.slideContent}>
              <Text style={styles.slideEmoji}>{s.emoji}</Text>
              <Text style={styles.slideTitle}>{s.title}</Text>
              <Text style={styles.slideSubtitle}>{s.subtitle}</Text>
            </View>
          </LinearGradient>
        ))}
      </ScrollView>

      {/* Overlay controls */}
      <View style={[styles.controls, { paddingBottom: insets.bottom + Spacing[4] }]}>
        {/* Skip */}
        <TouchableOpacity onPress={handleSkip} style={styles.skipBtn}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        {/* Dots */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[styles.dot, i === activeIndex && styles.dotActive]} />
          ))}
        </View>

        {/* Next / Get Started */}
        <Button
          label={activeIndex === SLIDES.length - 1 ? 'Get Started 🚀' : 'Next →'}
          onPress={handleNext}
          variant="ghost"
          size="lg"
          style={styles.nextBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.primary },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing[8] },
  slideContent: { alignItems: 'center' },
  slideEmoji: { fontSize: 100, marginBottom: Spacing[8] },
  slideTitle: {
    ...TextStyles.displayMedium,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: Spacing[5],
  },
  slideSubtitle: {
    ...TextStyles.bodyLarge,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    lineHeight: 26,
  },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: Spacing[5],
    paddingHorizontal: Spacing[6],
  },
  skipBtn: { alignSelf: 'flex-end' },
  skipText: {
    ...TextStyles.label,
    color: 'rgba(255,255,255,0.7)',
  },
  dots: { flexDirection: 'row', gap: Spacing[2] },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { width: 24, backgroundColor: Colors.white },
  nextBtn: { width: '100%' },
});
