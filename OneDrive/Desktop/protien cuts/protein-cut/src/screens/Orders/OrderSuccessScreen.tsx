import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Colors, TextStyles, Spacing, BorderRadius } from '../../theme';
import { Button } from '../../components/common/Button';
import { RootStackParamList } from '../../navigation/types';

type Route = RouteProp<RootStackParamList, 'OrderSuccess'>;

export default function OrderSuccessScreen() {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();
  const { orderId } = route.params;

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const nativeDriver = Platform.OS !== 'web';
  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: nativeDriver, tension: 80, friction: 5 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: nativeDriver, delay: 200 }),
    ]).start();
  }, []);

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.content}>
        <Animated.View style={[styles.iconCircle, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.icon}>✅</Text>
        </Animated.View>

        <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
          <Text style={styles.title}>Order Placed!</Text>
          <Text style={styles.orderNumber}>Order #{orderId}</Text>
          <Text style={styles.subtitle}>
            Your fresh cuts are being prepared.{'\n'}Estimated delivery in 90 minutes.
          </Text>

          <View style={styles.stepsRow}>
            {['✅ Confirmed', '👨‍🍳 Preparing', '🛵 On the way', '📦 Delivered'].map((step, i) => (
              <View key={i} style={styles.stepItem}>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <Button
              label="Track Order"
              onPress={() => (navigation as any).navigate('OrderTracking', { orderId })}
              size="lg"
              fullWidth
            />
            <Button
              label="Continue Shopping"
              onPress={() => (navigation as any).navigate('Main')}
              variant="outline"
              size="lg"
              fullWidth
            />
          </View>

          <View style={styles.promisesRow}>
            {['🌿 Farm Fresh', '✅ Halal', '🛵 90 Min'].map((p) => (
              <Text key={p} style={styles.promiseText}>{p}</Text>
            ))}
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.white },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing[8] },
  iconCircle: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: Colors.successLight,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing[6],
  },
  icon: { fontSize: 60 },
  title: { ...TextStyles.h1, color: Colors.gray800, marginBottom: Spacing[2] },
  orderNumber: { ...TextStyles.label, color: Colors.gray500, marginBottom: Spacing[4] },
  subtitle: { ...TextStyles.body, color: Colors.gray500, textAlign: 'center', lineHeight: 22, marginBottom: Spacing[6] },
  stepsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: Spacing[2], marginBottom: Spacing[8] },
  stepItem: { backgroundColor: Colors.primarySurface, borderRadius: BorderRadius.full, paddingHorizontal: Spacing[3], paddingVertical: Spacing[1.5] },
  stepText: { ...TextStyles.caption, color: Colors.primaryDark, fontFamily: 'Nunito_500Medium' },
  actions: { width: '100%', gap: Spacing[3], marginBottom: Spacing[6] },
  promisesRow: { flexDirection: 'row', gap: Spacing[4] },
  promiseText: { ...TextStyles.caption, color: Colors.gray400 },
});
