/**
 * CurvedStickyBar.tsx — Rewritten with React Native built-in Animated
 * (react-native-reanimated removed for Expo Go compatibility)
 */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  ImageSourcePropType,
  useWindowDimensions,
  Text,
  Animated,
} from 'react-native';
import { Colors } from '../../theme';

const ITEM_W   = 92;
const COMP_H   = 125;
const CIRCLE_D = 74;
const BORDER_W = 3.5;

const ACTIVE_GREEN = '#107A48';
const IDLE_TEXT    = '#757575';
const BG_WHITE     = '#FFFFFF';

export interface CurvedStickyBarItem {
  id: string;
  label: string;
  image: ImageSourcePropType;
}

interface Props {
  items: CurvedStickyBarItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export const CurvedStickyBar: React.FC<Props> = ({ items, selectedId, onSelect }) => {
  const { width: screenW } = useWindowDimensions();
  const totalW   = items.length * ITEM_W;
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const i = items.findIndex(it => it.id === selectedId);
    if (i < 0) return;
    const centreX = i * ITEM_W - (screenW - ITEM_W) / 2;
    scrollRef.current?.scrollTo({ x: Math.max(0, centreX), animated: true });
  }, [selectedId, screenW]);

  return (
    <View style={[styles.outer, { width: screenW }]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        contentContainerStyle={{ width: totalW, height: COMP_H }}
        style={styles.scroll}
      >
        <View style={styles.row}>
          {items.map((item) => (
            <BarItem
              key={item.id}
              item={item}
              onSelect={onSelect}
              isSelected={item.id === selectedId}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

interface BarItemProps {
  item: CurvedStickyBarItem;
  onSelect: (id: string) => void;
  isSelected: boolean;
}

const BarItem: React.FC<BarItemProps> = ({ item, onSelect, isSelected }) => {
  const anim = useRef(new Animated.Value(isSelected ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: isSelected ? 1 : 0,
      damping: 22,
      stiffness: 180,
      useNativeDriver: false,
    }).start();
  }, [isSelected]);

  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  const borderWidth = anim.interpolate({ inputRange: [0, 1], outputRange: [0, BORDER_W] });
  const ringOpacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const labelColor  = anim.interpolate({ inputRange: [0, 1], outputRange: [IDLE_TEXT, ACTIVE_GREEN] });
  const labelScale  = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] });

  return (
    <Pressable style={styles.slot} onPress={() => onSelect(item.id)}>
      <Animated.View style={[styles.imageWrapper, { transform: [{ scale }] }]}>
        <View style={styles.circleBg}>
          <Image source={item.image} style={styles.image} resizeMode="cover" />
        </View>
        <Animated.View
          style={[
            styles.activeRing,
            { borderWidth, borderColor: ACTIVE_GREEN, opacity: ringOpacity },
          ]}
        />
      </Animated.View>

      <Animated.Text
        style={[styles.label, { color: labelColor, transform: [{ scale: labelScale }] }]}
        numberOfLines={1}
      >
        {item.label}
      </Animated.Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  outer: {
    height: COMP_H,
    backgroundColor: BG_WHITE,
    borderBottomWidth: 1,
    borderBottomColor: '#EDEDED',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 3,
  },
  scroll: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: COMP_H,
  },
  slot: {
    width: ITEM_W,
    height: COMP_H,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
  },
  imageWrapper: {
    width: CIRCLE_D,
    height: CIRCLE_D,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  circleBg: {
    width: CIRCLE_D,
    height: CIRCLE_D,
    borderRadius: CIRCLE_D / 2,
    backgroundColor: '#F7F7F7',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  image: {
    width: '94%',
    height: '94%',
    borderRadius: 100,
  },
  activeRing: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 100,
    borderStyle: 'solid',
  },
  label: {
    fontSize: 12.5,
    fontFamily: 'Nunito_700Bold',
    textAlign: 'center',
    letterSpacing: -0.2,
  },
});
