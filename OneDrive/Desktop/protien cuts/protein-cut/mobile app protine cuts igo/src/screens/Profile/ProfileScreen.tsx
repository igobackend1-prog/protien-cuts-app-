import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { Colors, TextStyles, Spacing, BorderRadius, Shadow, Layout } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { logoutUser } from '../../api/auth';

const MENU_ITEMS = [
  { icon: '📦', label: 'My Orders', screen: 'OrdersTab', desc: 'Track and manage your orders' },
  { icon: '📍', label: 'Saved Addresses', screen: 'AddressManager', desc: 'Manage delivery locations' },
  { icon: '🔔', label: 'Notifications', screen: 'Notifications', desc: 'Order updates and offers' },
  { icon: '⭐', label: 'Protein Cut Elite', screen: null, desc: 'Unlimited free deliveries' },
  { icon: '🎁', label: 'Refer & Earn', screen: null, desc: 'Invite friends, get rewards' },
  { icon: '💬', label: 'Help & Support', screen: null, desc: 'Chat with us 24/7' },
  { icon: '⚙️', label: 'Settings', screen: null, desc: 'App preferences' },
];

export default function ProfileScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuthStore();
  const clearCart = useCartStore((s) => s.clearCart);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try { await logoutUser(); } catch {}
          clearCart();
          await logout();
          Toast.show({ type: 'info', text1: 'Logged out successfully' });
        },
      },
    ]);
  };

  const handleMenuPress = (screen: string | null) => {
    if (screen) navigation.navigate(screen as never);
    else Toast.show({ type: 'info', text1: 'Coming soon!', text2: 'This feature is under development' });
  };

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase() ?? '👤'}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name ?? 'Guest User'}</Text>
            <Text style={styles.userPhone}>+91 {user?.phone ?? '—'}</Text>
            {user?.email && <Text style={styles.userEmail}>{user.email}</Text>}
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('EditProfile' as never)}
            style={styles.editBtn}
          >
            <Text style={styles.editBtnText}>✏️ Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Elite banner */}
        {!user?.isElite && (
          <TouchableOpacity style={styles.eliteBanner} activeOpacity={0.9}>
            <Text style={styles.eliteText}>⭐ Upgrade to Elite — Unlimited Free Deliveries!</Text>
            <Text style={styles.eliteLink}>Know more →</Text>
          </TouchableOpacity>
        )}

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>₹4,820</Text>
            <Text style={styles.statLabel}>Spent</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>2</Text>
            <Text style={styles.statLabel}>Addresses</Text>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menuCard}>
          {MENU_ITEMS.map((item, idx) => (
            <React.Fragment key={item.label}>
              <TouchableOpacity
                onPress={() => handleMenuPress(item.screen)}
                style={styles.menuItem}
                activeOpacity={0.7}
              >
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <View style={styles.menuInfo}>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuDesc}>{item.desc}</Text>
                </View>
                <Text style={styles.menuChevron}>›</Text>
              </TouchableOpacity>
              {idx < MENU_ITEMS.length - 1 && <View style={styles.menuDivider} />}
            </React.Fragment>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>🚪 Logout</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Protein Cut v1.0.0 · Made with ❤️ in India</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  content: { padding: Layout.screenPaddingH, paddingTop: Spacing[8], gap: Spacing[4], paddingBottom: Spacing[8] },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing[4],
    backgroundColor: Colors.white, borderRadius: BorderRadius['2xl'],
    padding: Spacing[5], ...Shadow.md,
  },
  avatarCircle: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { ...TextStyles.h2, color: Colors.white },
  userInfo: { flex: 1 },
  userName: { ...TextStyles.h4, color: Colors.gray800 },
  userPhone: { ...TextStyles.body, color: Colors.gray500, marginTop: 2 },
  userEmail: { ...TextStyles.caption, color: Colors.gray400, marginTop: 2 },
  editBtn: { backgroundColor: Colors.primarySurface, borderRadius: BorderRadius.full, paddingHorizontal: Spacing[3], paddingVertical: Spacing[1.5] },
  editBtnText: { ...TextStyles.label, color: Colors.primary },
  eliteBanner: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.xl,
    padding: Spacing[4], flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  eliteText: { ...TextStyles.label, color: Colors.white, flex: 1 },
  eliteLink: { ...TextStyles.label, color: Colors.accent },
  statsRow: {
    flexDirection: 'row', backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl, padding: Spacing[4], ...Shadow.sm,
  },
  statItem: { flex: 1, alignItems: 'center', gap: Spacing[1] },
  statDivider: { width: 1, backgroundColor: Colors.border },
  statValue: { ...TextStyles.h3, color: Colors.gray800 },
  statLabel: { ...TextStyles.caption, color: Colors.gray400 },
  menuCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.xl, overflow: 'hidden', ...Shadow.sm },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing[4], padding: Spacing[4] },
  menuIcon: { fontSize: 22, width: 32, textAlign: 'center' },
  menuInfo: { flex: 1 },
  menuLabel: { ...TextStyles.label, color: Colors.gray800 },
  menuDesc: { ...TextStyles.caption, color: Colors.gray400, marginTop: 2 },
  menuChevron: { ...TextStyles.h3, color: Colors.gray300 },
  menuDivider: { height: 1, backgroundColor: Colors.divider, marginLeft: Spacing[16] },
  logoutBtn: {
    backgroundColor: Colors.errorLight, borderRadius: BorderRadius.xl,
    padding: Spacing[4], alignItems: 'center',
  },
  logoutText: { ...TextStyles.label, color: Colors.error },
  version: { ...TextStyles.caption, color: Colors.gray300, textAlign: 'center' },
});
