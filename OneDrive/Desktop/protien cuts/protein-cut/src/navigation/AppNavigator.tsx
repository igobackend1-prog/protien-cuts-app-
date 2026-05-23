import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Colors } from '../theme';
import { RootStackParamList } from './types';
import { useAuthStore } from '../store/authStore';

import BottomTabNavigator from './BottomTabNavigator';
import OnboardingScreen from '../screens/Onboarding/OnboardingScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import OTPScreen from '../screens/Auth/OTPScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import ProductDetailScreen from '../screens/ProductDetail/ProductDetailScreen';
import CartScreen from '../screens/Cart/CartScreen';
import CheckoutScreen from '../screens/Checkout/CheckoutScreen';
import OrderSuccessScreen from '../screens/Orders/OrderSuccessScreen';
import OrderTrackingScreen from '../screens/Orders/OrderTrackingScreen';
import SearchScreen from '../screens/Search/SearchScreen';
import NotificationsScreen from '../screens/Notifications/NotificationsScreen';
import AddressManagerScreen from '../screens/Address/AddressManagerScreen';
import EditProfileScreen from '../screens/Profile/EditProfileScreen';
import CategoryProductsScreen from '../screens/Categories/CategoryProductsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking = {
  prefixes: ['proteincut://', 'https://proteincut.in'],
  config: {
    screens: {
      Main: '',
      ProductDetail: 'product/:productId',
      Cart: 'cart',
      Checkout: 'checkout',
      OrderTracking: 'order/:orderId',
    },
  },
};

const __DEV_SKIP_AUTH__ = true; // ← set false to restore normal auth/onboarding flow

export default function AppNavigator() {
  const { isAuthenticated: _ia, hasOnboarded: _ho } = useAuthStore();
  const isAuthenticated = __DEV_SKIP_AUTH__ || _ia;
  const hasOnboarded    = __DEV_SKIP_AUTH__ || _ho;

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.offWhite },
          animation: 'slide_from_right',
        }}
      >
        {!hasOnboarded && (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        )}
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Auth" component={LoginScreen} />
            <Stack.Screen name="OTPVerification" component={OTPScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={BottomTabNavigator} />
            <Stack.Screen
              name="ProductDetail"
              component={ProductDetailScreen}
              options={{ animation: 'slide_from_bottom' }}
            />
            <Stack.Screen name="Cart" component={CartScreen} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />
            <Stack.Screen
              name="OrderSuccess"
              component={OrderSuccessScreen}
              options={{ animation: 'fade', gestureEnabled: false }}
            />
            <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} />
            <Stack.Screen name="Search" component={SearchScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="AddressManager" component={AddressManagerScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="CategoryProducts" component={CategoryProductsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
