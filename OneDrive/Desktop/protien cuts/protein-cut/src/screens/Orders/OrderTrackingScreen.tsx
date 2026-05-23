import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Colors, TextStyles, Spacing, BorderRadius, Shadow, Layout } from '../../theme';
import { AppHeader } from '../../components/common/AppHeader';
import { getOrder } from '../../api/orders';
import { formatPrice } from '../../utils/formatPrice';
import { RootStackParamList } from '../../navigation/types';
import { Order, OrderStatus, TrackingStep } from '../../types';

type Route = RouteProp<RootStackParamList, 'OrderTracking'>;

const MOCK_ORDER: Order = {
  id: 'mock-order',
  orderNumber: 'PC-483920',
  status: 'out_for_delivery',
  items: [],
  subtotal: 498,
  deliveryCharge: 0,
  discount: 0,
  total: 498,
  deliveryAddress: {
    id: 'a1', label: 'Home', line1: '42, Green Park Layout',
    city: 'Chennai', state: 'Tamil Nadu', pincode: '600028', isDefault: true,
  },
  paymentMethod: 'razorpay',
  paymentStatus: 'paid',
  placedAt: new Date(Date.now() - 30 * 60000).toISOString(),
  estimatedDelivery: new Date(Date.now() + 60 * 60000).toISOString(),
  trackingSteps: [
    { id: 's1', label: 'Order Confirmed', description: 'Your order has been confirmed', completedAt: new Date(Date.now() - 30 * 60000).toISOString(), isCompleted: true, isCurrent: false },
    { id: 's2', label: 'Being Prepared', description: 'Our butcher is preparing your cuts', completedAt: new Date(Date.now() - 20 * 60000).toISOString(), isCompleted: true, isCurrent: false },
    { id: 's3', label: 'Out for Delivery', description: 'Your order is on the way 🛵', completedAt: new Date(Date.now() - 5 * 60000).toISOString(), isCompleted: true, isCurrent: true },
    { id: 's4', label: 'Delivered', description: 'Order delivered successfully', isCompleted: false, isCurrent: false },
  ],
};

const STATUS_CONFIG: Record<OrderStatus, { color: string; bg: string; label: string; emoji: string }> = {
  pending: { color: Colors.warning, bg: Colors.warningLight, label: 'Pending', emoji: '⏳' },
  confirmed: { color: Colors.info, bg: Colors.infoLight, label: 'Confirmed', emoji: '✅' },
  processing: { color: Colors.primary, bg: Colors.primarySurface, label: 'Preparing', emoji: '👨‍🍳' },
  out_for_delivery: { color: Colors.primaryLight, bg: Colors.primarySurface, label: 'Out for Delivery', emoji: '🛵' },
  delivered: { color: Colors.success, bg: Colors.successLight, label: 'Delivered', emoji: '📦' },
  cancelled: { color: Colors.error, bg: Colors.errorLight, label: 'Cancelled', emoji: '❌' },
};

export default function OrderTrackingScreen() {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const { orderId } = route.params;

  const { data, refetch } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrder(orderId),
    refetchInterval: 30000,
  });

  const order = data?.data ?? MOCK_ORDER;
  const statusConfig = STATUS_CONFIG[order.status];
  const currentStepIdx = order.trackingSteps.findIndex((s) => s.isCurrent);

  const formatTime = (iso: string) => {
    return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={styles.root}>
      <AppHeader showBack title="Track Order" showSearch={false} showCart={false} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Status Card */}
        <View style={[styles.statusCard, { backgroundColor: statusConfig.bg }]}>
          <Text style={styles.statusEmoji}>{statusConfig.emoji}</Text>
          <View>
            <Text style={[styles.statusLabel, { color: statusConfig.color }]}>{statusConfig.label}</Text>
            <Text style={styles.orderNum}>Order #{order.orderNumber}</Text>
            <Text style={styles.eta}>Estimated delivery by {formatTime(order.estimatedDelivery)}</Text>
          </View>
        </View>

        {/* Tracking Steps */}
        <View style={styles.trackingCard}>
          <Text style={styles.cardTitle}>Order Progress</Text>
          {order.trackingSteps.map((step, i) => (
            <View key={step.id} style={styles.stepRow}>
              <View style={styles.stepLeft}>
                <View style={[
                  styles.stepDot,
                  step.isCompleted && styles.stepDotCompleted,
                  step.isCurrent && styles.stepDotCurrent,
                ]}>
                  {step.isCompleted && <Text style={styles.stepCheck}>✓</Text>}
                </View>
                {i < order.trackingSteps.length - 1 && (
                  <View style={[styles.stepLine, step.isCompleted && styles.stepLineCompleted]} />
                )}
              </View>
              <View style={styles.stepInfo}>
                <Text style={[styles.stepLabel, step.isCurrent && { color: Colors.primary }]}>
                  {step.label}
                </Text>
                <Text style={styles.stepDesc}>{step.description}</Text>
                {step.completedAt && (
                  <Text style={styles.stepTime}>{formatTime(step.completedAt)}</Text>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Delivery Address */}
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>📍 Delivery Address</Text>
          <Text style={styles.addressText}>{order.deliveryAddress.label}</Text>
          <Text style={styles.addressLine}>{order.deliveryAddress.line1}, {order.deliveryAddress.city} — {order.deliveryAddress.pincode}</Text>
        </View>

        {/* Payment */}
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>💳 Payment</Text>
          <View style={styles.payRow}>
            <Text style={styles.payLabel}>{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</Text>
            <View style={[styles.payStatus, { backgroundColor: order.paymentStatus === 'paid' ? Colors.successLight : Colors.warningLight }]}>
              <Text style={[styles.payStatusText, { color: order.paymentStatus === 'paid' ? Colors.success : Colors.warning }]}>
                {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
              </Text>
            </View>
          </View>
          <Text style={styles.payTotal}>Total: {formatPrice(order.total)}</Text>
        </View>

        {/* Help */}
        <TouchableOpacity style={styles.helpBtn}>
          <Text style={styles.helpText}>Need help with this order?</Text>
          <Text style={styles.helpLink}>Contact Support →</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  content: { padding: Layout.screenPaddingH, gap: Spacing[4], paddingBottom: Spacing[8] },
  statusCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing[4],
    borderRadius: BorderRadius['2xl'], padding: Spacing[5],
  },
  statusEmoji: { fontSize: 40 },
  statusLabel: { ...TextStyles.h3 },
  orderNum: { ...TextStyles.label, color: Colors.gray700, marginTop: 2 },
  eta: { ...TextStyles.bodySmall, color: Colors.gray500, marginTop: 2 },
  trackingCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.xl, padding: Spacing[5], ...Shadow.sm },
  cardTitle: { ...TextStyles.labelLarge, color: Colors.gray800, marginBottom: Spacing[4] },
  stepRow: { flexDirection: 'row', gap: Spacing[4], minHeight: 60 },
  stepLeft: { alignItems: 'center' },
  stepDot: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: Colors.gray200, alignItems: 'center', justifyContent: 'center',
  },
  stepDotCompleted: { backgroundColor: Colors.primary },
  stepDotCurrent: { backgroundColor: Colors.primaryLight, borderWidth: 3, borderColor: Colors.primary },
  stepCheck: { color: Colors.white, fontSize: 12, fontFamily: 'CormorantGaramond_700Bold' },
  stepLine: { width: 2, flex: 1, backgroundColor: Colors.gray200, marginVertical: 2 },
  stepLineCompleted: { backgroundColor: Colors.primary },
  stepInfo: { flex: 1, paddingBottom: Spacing[4] },
  stepLabel: { ...TextStyles.label, color: Colors.gray800 },
  stepDesc: { ...TextStyles.bodySmall, color: Colors.gray400, marginTop: 2 },
  stepTime: { ...TextStyles.caption, color: Colors.gray300, marginTop: 2 },
  infoCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.xl, padding: Spacing[4], ...Shadow.sm, gap: Spacing[2] },
  addressText: { ...TextStyles.label, color: Colors.gray800 },
  addressLine: { ...TextStyles.bodySmall, color: Colors.gray500 },
  payRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  payLabel: { ...TextStyles.body, color: Colors.gray600 },
  payStatus: { borderRadius: BorderRadius.full, paddingHorizontal: Spacing[3], paddingVertical: 3 },
  payStatusText: { ...TextStyles.captionMedium },
  payTotal: { ...TextStyles.labelLarge, color: Colors.gray800 },
  helpBtn: { backgroundColor: Colors.white, borderRadius: BorderRadius.xl, padding: Spacing[4], alignItems: 'center', gap: Spacing[1], ...Shadow.sm },
  helpText: { ...TextStyles.body, color: Colors.gray500 },
  helpLink: { ...TextStyles.label, color: Colors.primary },
});
