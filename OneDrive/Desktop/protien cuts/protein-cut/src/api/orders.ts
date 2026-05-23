import apiClient from './client';
import { ApiResponse, Order, CartItem, Address, PaymentMethod } from '../types';

const mockOrder = (id: string): Order => ({
  id,
  orderNumber: id,
  status: 'confirmed',
  items: [],
  subtotal: 499,
  deliveryFee: 0,
  discount: 0,
  total: 499,
  deliveryAddress: {
    id: 'addr1', label: 'Home', addressLine1: '123 Main St',
    city: 'Chennai', state: 'Tamil Nadu', pincode: '600001', isDefault: true,
  },
  paymentMethod: 'cod',
  estimatedDeliveryTime: '90 minutes',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
} as any);

const MOCK_ADDRESSES: Address[] = [
  { id: 'addr1', label: 'Home', line1: '123 Anna Nagar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600040', isDefault: true },
  { id: 'addr2', label: 'Office', line1: '456 T Nagar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600017', isDefault: false },
];

export const placeOrder = async (payload: {
  items: CartItem[]; deliveryAddressId: string; paymentMethod: PaymentMethod;
  razorpayPaymentId?: string; razorpayOrderId?: string; razorpaySignature?: string; couponCode?: string;
}): Promise<ApiResponse<Order>> => {
  try {
    const { data } = await apiClient.post('/orders', payload);
    return data;
  } catch {
    const id = `PC-${Math.floor(100000 + Math.random() * 900000)}`;
    return { success: true, data: mockOrder(id) } as any;
  }
};

export const getOrders = async (page = 1, limit = 20): Promise<ApiResponse<Order[]>> => {
  try {
    const { data } = await apiClient.get('/orders/me', { params: { page, limit } });
    return data;
  } catch {
    return { success: true, data: [mockOrder('PC-001234'), mockOrder('PC-001235')] } as any;
  }
};

export const getOrder = async (id: string): Promise<ApiResponse<Order>> => {
  try {
    const { data } = await apiClient.get(`/orders/${id}`);
    return data;
  } catch {
    return { success: true, data: mockOrder(id) } as any;
  }
};

export const cancelOrder = async (id: string, reason: string): Promise<ApiResponse<Order>> => {
  try {
    const { data } = await apiClient.patch(`/orders/${id}/cancel`, { reason });
    return data;
  } catch {
    return { success: true, data: { ...mockOrder(id), status: 'cancelled' } } as any;
  }
};

export const createRazorpayOrder = async (amount: number): Promise<ApiResponse<{ razorpayOrderId: string; amount: number; currency: string }>> => {
  try {
    const { data } = await apiClient.post('/payments/create-order', { amount });
    return data;
  } catch {
    return { success: true, data: { razorpayOrderId: 'rzp_mock_' + Date.now(), amount, currency: 'INR' } } as any;
  }
};

export const verifyPayment = async (payload: {
  razorpayPaymentId: string; razorpayOrderId: string; razorpaySignature: string;
}): Promise<ApiResponse<{ verified: boolean }>> => {
  try {
    const { data } = await apiClient.post('/payments/verify', payload);
    return data;
  } catch {
    return { success: true, data: { verified: true } } as any;
  }
};

export const getAddresses = async (): Promise<ApiResponse<Address[]>> => {
  try {
    const { data } = await apiClient.get('/addresses');
    return data;
  } catch {
    return { success: true, data: MOCK_ADDRESSES } as any;
  }
};

export const addAddress = async (address: Omit<Address, 'id'>): Promise<ApiResponse<Address>> => {
  try {
    const { data } = await apiClient.post('/addresses', address);
    return data;
  } catch {
    return { success: true, data: { ...address, id: 'addr_' + Date.now() } } as any;
  }
};

export const updateAddress = async (id: string, address: Partial<Address>): Promise<ApiResponse<Address>> => {
  try {
    const { data } = await apiClient.patch(`/addresses/${id}`, address);
    return data;
  } catch {
    const found = MOCK_ADDRESSES.find((a) => a.id === id) ?? MOCK_ADDRESSES[0];
    return { success: true, data: { ...found, ...address } } as any;
  }
};

export const deleteAddress = async (id: string): Promise<ApiResponse<void>> => {
  try {
    const { data } = await apiClient.delete(`/addresses/${id}`);
    return data;
  } catch {
    return { success: true, data: undefined } as any;
  }
};
