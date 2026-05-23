export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  OTPVerification: { phone: string; sessionId: string };
  Register: { phone: string; accessToken: string; refreshToken: string };
  Main: undefined;
  ProductDetail: { productId: string };
  Cart: undefined;
  Checkout: undefined;
  OrderSuccess: { orderId: string };
  OrderTracking: { orderId: string };
  Search: undefined;
  Notifications: undefined;
  AddressManager: undefined;
  EditProfile: undefined;
  CategoryProducts: { categoryId: string; categoryName: string };
};

export type BottomTabParamList = {
  HomeTab: undefined;
  CategoriesTab: undefined;
  OrdersTab: undefined;
  ProfileTab: undefined;
};
