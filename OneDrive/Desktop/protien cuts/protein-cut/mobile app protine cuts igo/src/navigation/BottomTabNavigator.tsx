import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Colors, TextStyles, Spacing } from '../theme';
import { BottomTabParamList } from './types';
import { useCartStore } from '../store/cartStore';

import HomeScreen from '../screens/Home/HomeScreen';
import CategoriesScreen from '../screens/Categories/CategoriesScreen';
import OrdersScreen from '../screens/Orders/OrdersScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';

const Tab = createBottomTabNavigator<BottomTabParamList>();

const ICO_HOME  = require('../../assets/images/emoji and icons/home icaon .png');
const ICO_SHOP  = require('../../assets/images/emoji and icons/shop icon .png');
const ICO_ORDER = require('../../assets/images/emoji and icons/order icon .png');

const TAB_ICONS: Record<string, { img?: any; icon?: string; label: string }> = {
  HomeTab:       { img: ICO_HOME,  label: 'Home' },
  CategoriesTab: { img: ICO_SHOP,  label: 'Shop' },
  OrdersTab:     { img: ICO_ORDER, label: 'Orders' },
  ProfileTab:    { icon: '👤',     label: 'Profile' },
};

export default function BottomTabNavigator() {
  const totalQty = useCartStore((s) => s.getTotalQuantity());

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarIcon: ({ focused }) => {
          const tab = TAB_ICONS[route.name];
          return (
            <View style={styles.tabItem}>
              <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
                {tab.img ? (
                  <Image
                    source={tab.img}
                    style={[styles.tabImg, focused && styles.tabImgActive]}
                    resizeMode="contain"
                  />
                ) : (
                  <Text style={styles.icon}>{tab.icon}</Text>
                )}
                {route.name === 'CategoriesTab' && totalQty > 0 && (
                  <View style={styles.cartBadge}>
                    <Text style={styles.cartBadgeText}>{totalQty > 9 ? '9+' : totalQty}</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{tab.label}</Text>
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} />
      <Tab.Screen name="CategoriesTab" component={CategoriesScreen} />
      <Tab.Screen name="OrdersTab" component={OrdersScreen} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 68,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 8,
    paddingTop: 4,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconWrap: {
    width: 40,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    position: 'relative',
  },
  iconWrapActive: {
    backgroundColor: Colors.primarySurface,
  },
  icon: { fontSize: 20 },
  tabImg: { width: 34, height: 34 },
  tabImgActive: {},
  tabLabel: {
    ...TextStyles.caption,
    color: Colors.gray400,
    fontFamily: 'Nunito_500Medium',
  },
  tabLabelActive: {
    color: Colors.primary,
    fontFamily: 'Nunito_600SemiBold',
  },
  cartBadge: {
    position: 'absolute',
    top: -2,
    right: 0,
    backgroundColor: Colors.error,
    borderRadius: 999,
    minWidth: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  cartBadgeText: {
    color: Colors.white,
    fontSize: 8,
    fontFamily: 'CormorantGaramond_700Bold',
  },
});
