/**
 * CategoryStrip — STICKY view
 * Swiggy-style rounded-rectangle cards sitting on a continuous SVG mountain-wave bar.
 * Active card rises to a higher peak with lighter-green fill.
 * Real food photos inside circular clips within each card.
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
import Svg, { Path } from 'react-native-svg';
import { Colors } from '../../theme';
import { Category } from '../../types';

// ── Local food-photography assets keyed by slug ───────────────────────────────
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

// ── Geometry tokens ───────────────────────────────────────────────────────────
const TAB_W           = 82;   // width allocated per category slot
const BAR_H           = 116;  // total component height
const VALLEY_Y        = 30;   // y-coord of valleys between tab peaks
const PEAK_INACTIVE_Y = 10;   // y-coord of inactive tab peaks
const PEAK_ACTIVE_Y   = 0;    // y-coord of active tab peak (highest)
const FLAT_FRAC       = 0.46; // fraction of TAB_W that is the flat top of each peak
const CURVE_FRAC      = 0.27; // fraction of TAB_W for the rising/falling curve
const CTRL            = 0.09; // bezier control offset (fraction of TAB_W)

// Card visual tokens
const CARD_W   = 70;  // card width (a bit less than TAB_W to show the green bar either side)
const CARD_R   = 14;  // border-radius — gives the dome/rounded look on all 4 corners
const PHOTO_D  = 46;  // diameter of the circular food photo
const CARD_PAD = 6;   // vertical padding inside card

// ── SVG path helpers ──────────────────────────────────────────────────────────

/** Full wavy bar: one connected path for all tabs */
function buildBarPath(count: number, activeIdx: number): string {
  let d = `M 0 ${VALLEY_Y}`;
  for (let i = 0; i < count; i++) {
    const x         = i * TAB_W;
    const peakY     = i === activeIdx ? PEAK_ACTIVE_Y : PEAK_INACTIVE_Y;
    const peakStart = x + TAB_W * CURVE_FRAC;
    const peakEnd   = x + TAB_W * (CURVE_FRAC + FLAT_FRAC);
    const tabEnd    = x + TAB_W;
    // rise
    d += ` C ${x + TAB_W * CTRL} ${VALLEY_Y}, ${peakStart - TAB_W * CTRL} ${peakY}, ${peakStart} ${peakY}`;
    // flat top
    d += ` L ${peakEnd} ${peakY}`;
    // fall
    d += ` C ${peakEnd + TAB_W * CTRL} ${peakY}, ${tabEnd - TAB_W * CTRL} ${VALLEY_Y}, ${tabEnd} ${VALLEY_Y}`;
  }
  d += ` L ${count * TAB_W} ${BAR_H} L 0 ${BAR_H} Z`;
  return d;
}

/** Bright-green fill for just the active tab peak */
function buildActivePeakPath(activeIdx: number): string {
  const x         = activeIdx * TAB_W;
  const peakY     = PEAK_ACTIVE_Y;
  const peakStart = x + TAB_W * CURVE_FRAC;
  const peakEnd   = x + TAB_W * (CURVE_FRAC + FLAT_FRAC);
  const tabEnd    = x + TAB_W;
  let d = `M ${x} ${VALLEY_Y}`;
  d += ` C ${x + TAB_W * CTRL} ${VALLEY_Y}, ${peakStart - TAB_W * CTRL} ${peakY}, ${peakStart} ${peakY}`;
  d += ` L ${peakEnd} ${peakY}`;
  d += ` C ${peakEnd + TAB_W * CTRL} ${peakY}, ${tabEnd - TAB_W * CTRL} ${VALLEY_Y}, ${tabEnd} ${VALLEY_Y}`;
  d += ` L ${tabEnd} ${BAR_H} L ${x} ${BAR_H} Z`;
  return d;
}

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  categories: Category[];
  selectedId: string | null;
  onSelect: (cat: Category) => void;
}

export const CategoryStrip: React.FC<Props> = ({ categories, selectedId, onSelect }) => {
  const activeIdx = categories.findIndex(c => c.id === selectedId);
  const totalW    = categories.length * TAB_W;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.track}
    >
      <View style={{ width: totalW, height: BAR_H, position: 'relative' }}>

        {/* ── Continuous SVG mountain-wave bar ── */}
        <Svg
          width={totalW}
          height={BAR_H}
          style={StyleSheet.absoluteFill}
          // @ts-ignore — viewBox accepted by react-native-svg
          viewBox={`0 0 ${totalW} ${BAR_H}`}
        >
          {/* Dark green base bar */}
          <Path d={buildBarPath(categories.length, activeIdx)} fill={Colors.primaryDark} />
          {/* Bright green highlight for active peak */}
          {activeIdx >= 0 && (
            <Path d={buildActivePeakPath(activeIdx)} fill={Colors.primary} />
          )}
        </Svg>

        {/* ── Swiggy-style rounded-rect cards overlaid on peaks ── */}
        {categories.map((cat, i) => {
          const isActive  = cat.id === selectedId;
          const peakY     = isActive ? PEAK_ACTIVE_Y : PEAK_INACTIVE_Y;
          const cardTop   = peakY + 3;                    // 3 px breathing room from the peak
          const cardH     = BAR_H - cardTop - 2;          // card fills from peak to near bottom
          const cardLeft  = i * TAB_W + (TAB_W - CARD_W) / 2;
          const localImg  = CATEGORY_IMAGES[cat.slug];

          return (
            <TouchableOpacity
              key={cat.id}
              onPress={() => onSelect(cat)}
              activeOpacity={0.78}
              accessibilityRole="button"
              accessibilityLabel={`${cat.name} category`}
              accessibilityState={{ selected: isActive }}
              style={[
                styles.card,
                {
                  left:            cardLeft,
                  top:             cardTop,
                  width:           CARD_W,
                  height:          cardH,
                  borderRadius:    CARD_R,
                  // Active = lighter semi-transparent green tint; inactive = dark tint
                  backgroundColor: isActive
                    ? 'rgba(46,204,113,0.28)'
                    : 'rgba(0,0,0,0.20)',
                  // Active gets a subtle white border for definition
                  borderWidth:     isActive ? 1.5 : 0,
                  borderColor:     'rgba(255,255,255,0.22)',
                },
              ]}
            >
              {/* Circular food photo */}
              <View style={styles.photoWrap}>
                {localImg ? (
                  <Image source={localImg} style={styles.photo} resizeMode="cover" />
                ) : (
                  <Text style={styles.emoji}>{cat.icon}</Text>
                )}
              </View>

              {/* Category name */}
              <Text
                style={[styles.label, isActive && styles.labelActive]}
                numberOfLines={1}
              >
                {cat.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
};

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  track: {
    paddingHorizontal: 0,
  },

  /* Absolutely-positioned rounded-rect card on each SVG peak */
  card: {
    position:       'absolute',
    alignItems:     'center',
    justifyContent: 'center',
    paddingVertical: CARD_PAD,
    gap:            4,
  },

  /* Circular clip for the food photo */
  photoWrap: {
    width:           PHOTO_D,
    height:          PHOTO_D,
    borderRadius:    PHOTO_D / 2,
    overflow:        'hidden',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  photo: {
    width:  PHOTO_D,
    height: PHOTO_D,
  },
  emoji: {
    fontSize:   26,
    textAlign:  'center',
    lineHeight: PHOTO_D,
  },

  /* Labels */
  label: {
    fontSize:      10,
    fontWeight:    '600',
    color:         'rgba(255,255,255,0.65)',
    textAlign:     'center',
    letterSpacing: 0.15,
  },
  labelActive: {
    color:      '#FFFFFF',
    fontWeight: '800',
  },
});
