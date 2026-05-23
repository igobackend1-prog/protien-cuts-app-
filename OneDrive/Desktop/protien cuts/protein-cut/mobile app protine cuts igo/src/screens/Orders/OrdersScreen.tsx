import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Colors, TextStyles, Spacing, BorderRadius, Shadow, Layout } from '../../theme';
import { AppHeader } from '../../components/common/AppHeader';
import { Button } from '../../components/common/Button';
import { getOrders } from '../../api/orders';
import { formatPrice } from '../../utils/formatPrice';
import { Order, OrderStatus } from '../../types';

const STATUS_COLOR: Record<OrderStatus, { color: string; bg: string }> = {
  pending: { color: Colors.warning, bg: Colors.warningLight },
  confirmed: { color: Colors.info, bg: Colors.infoLight },
  processing: { color: Colors.primary, bg: Colors.primarySurface },
  out_for_delivery: { color: Colors.primaryLight, bg: Colors.primarySurface },
  delivered: { color: Colors.success, bg: Colors.successLight },
  cancelled: { color: Colors.error, bg: Colors.errorLight },
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Preparing',
  out_for_delivery: 'Out for Delivery 🛵',
  delivered: 'Delivered ✅',
  cancelled: 'Cancelled',
};

const MOCK_ORDERS: Order[] = [
  {
    id: 'ord1', orderNumber: 'PC-483920', status: 'out_for_delivery',
    items: [], subtotal: 498, deliveryCharge: 0, discount: 0, total: 498,
    deliveryAddress: { id: 'a1', label: 'Home', line1: '42, Green Park', city: 'Chennai', state: 'TN', pincode: '600028', isDefault: true },
    paymentMethod: 'razorpay', paymentStatus: 'paid',
    placedAt: new Date(Date.now() - 40 * 60000).toISOString(),
    estimatedDelivery: new Date(Date.now() + 50 * 60000).toISOString(),
    trackingSteps: [],
  },
  {
    id: 'ord2', orderNumber: 'PC-483891', status: 'delivered',
    items: [], subtotal: 899, deliveryCharge: 0, discount: 50, total: 849,
    deliveryAddress: { id: 'a1', label: 'Home', line1: '42, Green Park', city: 'Chennai', state: 'TN', pincode: '600028', isDefault: true },
    paymentMethod: 'cod', paymentStatus: 'paid',
    placedAt: new Date(Date.now() - 2 * 24 * 3600000).toISOString(),
    estimatedDelivery: new Date(Date.now() - 2 * 24 * 3600000 + 90 * 60000).toISOString(),
    deliveredAt: new Date(Date.now() - 2 * 24 * 3600000 + 80 * 60000).toISOString(),
    trackingSteps: [],
  },
  {
    id: 'ord3', orderNumber: 'PC-483722', status: 'delivered',
    items: [], subtotal: 349, deliveryCharge: 40, discount: 0, total: 389,
    deliveryAddress: { id: 'a2', label: 'Work', line1: '15, Teynampet', city: 'Chennai', state: 'TN', pincode: '600018', isDefault: false },
    paymentMethod: 'razorpay', paymentStatus: 'paid',
    placedAt: new Date(Date.now() - 5 * 24 * 3600000).toISOString(),
    estimatedDelivery: new Date(Date.now() - 5 * 24 * 3600000 + 90 * 60000).toISOString(),
    deliveredAt: new Date(Date.now() - 5 * 24 * 3600000 + 75 * 60000).toISOString(),
    trackingSteps: [],
  },
];

export default function OrdersScreen() {
  const navigation = useNavigation();
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['orders'],
    queryFn: () => getOrders(),
  });

  const orders = data?.data ?? MOCK_ORDERS;

  if (orders.length === 0 && !isLoading) {
    return (
      <View style={styles.root}>
        <AppHeader showSearch={false} showCart={false} />
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📦</Text>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptyDesc}>Place your first order and enjoy farm-fresh meat in 90 minutes!</Text>
          <Button label="Shop Now 🥩" onPress={() => (navigation as any).navigate('HomeTab')} style={{ marginTop: Spacing[6] }} />
        </View>
      </View>
    );
  }

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <View style={styles.root}>
      <AppHeader showSearch={false} showCart />
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={styles.list}
        refreshing={isRefetching}
        onRefresh={refetch}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<Text style={styles.heading}>My Orders</Text>}
        renderItem={({ item: order }) => {
          const sc = STATUS_COLOR[order.status];
          return (
            <TouchableOpacity
              onPress={() => (navigation as any).navigate('OrderTracking', { orderId: order.id })}
              style={styles.orderCard}
              activeOpacity={0.8}
            >
              <View style={styles.orderTop}>
                <View>
                  <Text style={styles.orderNumber}>#{order.orderNumber}</Text>
                  <Text style={styles.orderDate}>{formatDate(order.placedAt)}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                  <Text style={[styles.statusText, { color: sc.color }]}>{STATUS_LABEL[order.status]}</Text>
                </View>
              </View>

              <View style={styles.orderMeta}>
                <Text style={styles.orderTotal}>{formatPrice(order.total)}</Text>
                <Text style={styles.orderPayment}>
                  {order.paymentMethod === 'cod' ? '💵 Cash on Delivery' : '💳 Online Payment'}
                </Text>
              </View>

              <View style={styles.orderAddress}>
                <Text style={styles.addressIcon}>📍</Text>
                <Text style={styles.addressText} numberOfLines={1}>
                  {order.deliveryAddress.label} – {order.deliveryAddress.city}
                </Text>
              </View>

              <View style={styles.orderActions}>
                <View style={styles.trackBtn}>
                  <Text style={styles.trackBtnText}>Track Order →</Text>
                </View>
                {order.status === 'delivered' && (
                  <View style={styles.reorderBtn}>
                    <Text style={styles.reorderBtnText}>Reorder</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing[8] },
  emptyEmoji: { fontSize: 72, marginBottom: Spacing[5] },
  emptyTitle: { ...TextStyles.h2, color: Colors.gray800, marginBottom: Spacing[2] },
  emptyDesc: { ...TextStyles.body, color: Colors.gray400, textAlign: 'center' },
  heading: { ...TextStyles.h2, color: Colors.gray800, marginBottom: Spacing[4] },
  list: { padding: Layout.screenPaddingH, gap: Spacing[4], paddingBottom: Spacing[12] },
  orderCard: {
    backgroundColor: Colors.white, borderRadius: BorderRadius.xl,
    padding: Spacing[4], gap: Spacing[3], ...Shadow.md,
  },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderNumber: { ...TextStyles.labelLarge, color: Colors.gray800 },
  orderDate: { ...TextStyles.caption, color: Colors.gray400, marginTop: 2 },
  statusBadge: { borderRadius: BorderRadius.full, paddingHorizontal: Spacing[3], paddingVertical: Spacing[1] },
  statusText: { ...TextStyles.captionMedium },
  orderMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderTotal: { ...TextStyles.price, color: Colors.gray800 },
  orderPayment: { ...TextStyles.caption, color: Colors.gray400 },
  orderAddress: { flexDirection: 'row', alignItems: 'center', gap: Spacing[2] },
  addressIcon: { fontSize: 12 },
  addressText: { ...TextStyles.caption, color: Colors.gray500, flex: 1 },
  orderActions: { flexDirection: 'row', gap: Spacing[3] },
  trackBtn: { flex: 1, backgroundColor: Colors.primarySurface, borderRadius: BorderRadius.lg, padding: Spacing[2], alignItems: 'center' },
  trackBtnText: { ...TextStyles.label, color: Colors.primary },
  reorderBtn: { backgroundColor: Colors.primary, borderRadius: BorderRadius.lg, padding: Spacing[2], paddingHorizontal: Spacing[4], alignItems: 'center' },
  reorderBtnText: { ...TextStyles.label, color: Colors.white },
});
