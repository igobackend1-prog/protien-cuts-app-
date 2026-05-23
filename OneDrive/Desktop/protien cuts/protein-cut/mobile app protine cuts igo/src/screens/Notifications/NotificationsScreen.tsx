import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors, TextStyles, Spacing, BorderRadius, Shadow, Layout } from '../../theme';
import { AppHeader } from '../../components/common/AppHeader';
import { Notification } from '../../types';

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', title: '🛵 Your order is out for delivery!', body: 'Order #PC-483920 is on the way. Estimated arrival: 25 minutes.', type: 'order', orderId: 'ord1', isRead: false, createdAt: new Date(Date.now() - 20 * 60000).toISOString() },
  { id: 'n2', title: '✅ Order Confirmed', body: 'Your order #PC-483920 has been confirmed and is being prepared.', type: 'order', orderId: 'ord1', isRead: false, createdAt: new Date(Date.now() - 40 * 60000).toISOString() },
  { id: 'n3', title: '🎉 Weekend Special: 20% off Mutton!', body: 'This weekend only – get 20% off on all mutton cuts. Use code WEEKEND20.', type: 'promotion', isRead: true, createdAt: new Date(Date.now() - 24 * 3600000).toISOString() },
  { id: 'n4', title: '📦 Order Delivered!', body: 'Order #PC-483891 has been delivered. Enjoy your meal!', type: 'order', orderId: 'ord2', isRead: true, createdAt: new Date(Date.now() - 2 * 24 * 3600000).toISOString() },
  { id: 'n5', title: '🌿 New: Organic Chicken Range', body: "We've added 100% organic, cage-free chicken to our catalog. Shop now!", type: 'promotion', isRead: true, createdAt: new Date(Date.now() - 3 * 24 * 3600000).toISOString() },
  { id: 'n6', title: '⭐ Try Protein Cut Elite', body: 'Upgrade to Elite for unlimited free deliveries and exclusive member prices.', type: 'promotion', isRead: true, createdAt: new Date(Date.now() - 5 * 24 * 3600000).toISOString() },
];

const TYPE_CONFIG = {
  order: { icon: '📦', color: Colors.primary, bg: Colors.primarySurface },
  promotion: { icon: '🎁', color: Colors.accent, bg: Colors.accentLight },
  system: { icon: '🔔', color: Colors.gray500, bg: Colors.gray100 },
};

export default function NotificationsScreen() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllRead = () => setNotifications((ns) => ns.map((n) => ({ ...n, isRead: true })));

  const markRead = (id: string) => setNotifications((ns) => ns.map((n) => n.id === id ? { ...n, isRead: true } : n));

  const formatTime = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    const hrs = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 60) return `${mins}m ago`;
    if (hrs < 24) return `${hrs}h ago`;
    return `${days}d ago`;
  };

  return (
    <View style={styles.root}>
      <AppHeader showBack title="Notifications" showSearch={false} showCart={false} />

      <FlatList
        data={notifications}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          unreadCount > 0 ? (
            <View style={styles.header}>
              <Text style={styles.headerText}>{unreadCount} unread</Text>
              <TouchableOpacity onPress={markAllRead}>
                <Text style={styles.markAllText}>Mark all read</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔔</Text>
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptyDesc}>We'll notify you about orders and promotions</Text>
          </View>
        }
        renderItem={({ item: notif }) => {
          const tc = TYPE_CONFIG[notif.type];
          return (
            <TouchableOpacity
              onPress={() => {
                markRead(notif.id);
                if (notif.orderId) (navigation as any).navigate('OrderTracking', { orderId: notif.orderId });
              }}
              style={[styles.notifCard, !notif.isRead && styles.notifCardUnread]}
              activeOpacity={0.8}
            >
              <View style={[styles.iconCircle, { backgroundColor: tc.bg }]}>
                <Text style={styles.icon}>{tc.icon}</Text>
              </View>
              <View style={styles.notifBody}>
                <View style={styles.notifTop}>
                  <Text style={[styles.notifTitle, !notif.isRead && styles.notifTitleUnread]} numberOfLines={2}>
                    {notif.title}
                  </Text>
                  {!notif.isRead && <View style={styles.unreadDot} />}
                </View>
                <Text style={styles.notifText} numberOfLines={2}>{notif.body}</Text>
                <Text style={styles.notifTime}>{formatTime(notif.createdAt)}</Text>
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
  list: { padding: Layout.screenPaddingH, paddingBottom: Spacing[12], gap: Spacing[3] },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing[2] },
  headerText: { ...TextStyles.label, color: Colors.gray700 },
  markAllText: { ...TextStyles.label, color: Colors.primary, textDecorationLine: 'underline' },
  notifCard: {
    flexDirection: 'row', gap: Spacing[4],
    backgroundColor: Colors.white, borderRadius: BorderRadius.xl,
    padding: Spacing[4], ...Shadow.sm,
  },
  notifCardUnread: { backgroundColor: Colors.primarySurface, borderLeftWidth: 3, borderLeftColor: Colors.primary },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  icon: { fontSize: 20 },
  notifBody: { flex: 1, gap: Spacing[1] },
  notifTop: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing[2] },
  notifTitle: { ...TextStyles.label, color: Colors.gray700, flex: 1 },
  notifTitleUnread: { color: Colors.gray900, fontFamily: 'Nunito_600SemiBold' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary, marginTop: 4, flexShrink: 0 },
  notifText: { ...TextStyles.bodySmall, color: Colors.gray500, lineHeight: 18 },
  notifTime: { ...TextStyles.caption, color: Colors.gray400 },
  empty: { alignItems: 'center', paddingTop: Spacing[20] },
  emptyEmoji: { fontSize: 56, marginBottom: Spacing[4] },
  emptyTitle: { ...TextStyles.h3, color: Colors.gray700, marginBottom: Spacing[2] },
  emptyDesc: { ...TextStyles.body, color: Colors.gray400 },
});
