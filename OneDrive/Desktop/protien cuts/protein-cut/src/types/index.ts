export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  isElite: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  image?: string;
  productCount: number;
  sortOrder: number;
}

export interface WeightOption {
  id: string;
  label: string;
  grams: number;
  originalPrice: number;
  discountedPrice: number;
  discountPercent: number;
}

export interface NutritionInfo {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  sodium: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: Category;
  images: string[];
  weightOptions: WeightOption[];
  originalPrice: number;
  discountedPrice: number;
  discountPercent: number;
  unit: string;
  tags: string[];
  badges: string[];
  nutritionInfo: NutritionInfo;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isNew: boolean;
  isBestSeller: boolean;
}

export interface Banner {
  id: string;
  image: string;
  title?: string;
  subtitle?: string;
  actionUrl?: string;
  sortOrder: number;
}

export interface Address {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  isDefault: boolean;
  lat?: number;
  lng?: number;
}

export interface CartItem {
  product: Product;
  selectedWeightOption: WeightOption;
  quantity: number;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type PaymentMethod = 'razorpay' | 'cod';

export interface OrderItem {
  product: Product;
  weightOption: WeightOption;
  quantity: number;
  price: number;
}

export interface TrackingStep {
  id: string;
  label: string;
  description: string;
  completedAt?: string;
  isCompleted: boolean;
  isCurrent: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  total: number;
  deliveryAddress: Address;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  placedAt: string;
  estimatedDelivery: string;
  deliveredAt?: string;
  trackingSteps: TrackingStep[];
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'order' | 'promotion' | 'system';
  orderId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
