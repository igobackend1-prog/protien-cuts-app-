import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { Colors } from '../../theme';

const AUTO_SCROLL_INTERVAL = 4000;

// ─── Real Protein Cut promotional banners ────────────────────────────────────
const BANNERS = [
  require('../../../assets/images/BANNERS FOR ADS/Gemini_Generated_Image_mzazeymzazeymzaz.png'),
  require('../../../assets/images/BANNERS FOR ADS/Gemini_Generated_Image_he9gk1he9gk1he9g.png'),
  require('../../../assets/images/BANNERS FOR ADS/Gemini_Generated_Image_xlw9u6xlw9u6xlw9.png'),
  require('../../../assets/images/BANNERS FOR ADS/Gemini_Generated_Image_xp0vpwxp0vpwxp0v.png'),
  require('../../../assets/images/BANNERS FOR ADS/NEW UPDATED IMAGE .png'),
];

export const HeroBanner: React.FC = () => {
  const { width: SCREEN_W } = useWindowDimensions();

  // Responsive banner height:
  //   Phone portrait : ~45% of screen width  (e.g. 360px wide → 162px tall)
  //   Tablet         : capped at 300px so it doesn't go huge
  //   Very small     : minimum 150px
  const BANNER_H = Math.min(Math.max(Math.round(SCREEN_W * 0.46), 150), 300);

  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const scrollTo = useCallback(
    (index: number) => {
      scrollRef.current?.scrollTo({ x: index * SCREEN_W, animated: true });
      setActiveIndex(index);
    },
    [SCREEN_W],
  );

  const startAutoScroll = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % BANNERS.length;
        scrollRef.current?.scrollTo({ x: next * SCREEN_W, animated: true });
        return next;
      });
    }, AUTO_SCROLL_INTERVAL);
  }, [SCREEN_W]);

  useEffect(() => {
    startAutoScroll();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [startAutoScroll]);

  const onScrollEnd = (e: any) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_W);
    setActiveIndex(idx);
    startAutoScroll();
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        decelerationRate="fast"
        scrollEventThrottle={16}
      >
        {BANNERS.map((src, i) => (
          <TouchableOpacity
            key={i}
            activeOpacity={0.96}
            style={{ width: SCREEN_W, height: BANNER_H }}
          >
            <Image
              source={src}
              style={{ width: SCREEN_W, height: BANNER_H }}
              contentFit="cover"
              contentPosition="center"
              accessibilityLabel={`Promotion banner ${i + 1}`}
              priority={i === 0 ? 'high' : 'normal'}
            />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Dot indicators */}
      <View style={styles.dotsRow}>
        {BANNERS.map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => scrollTo(i)}
            hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
          >
            <View style={[styles.dot, i === activeIndex && styles.dotActive]} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Colors.white,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    backgroundColor: Colors.white,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.gray300,
  },
  dotActive: {
    width: 22,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
});
