import apiClient from './client';
import { ApiResponse, Category, Banner } from '../types';

const MOCK_CATEGORIES: Category[] = [
  { id: '1', name: 'Chicken', slug: 'chicken', icon: '🍗', productCount: 42, sortOrder: 1 },
  { id: '2', name: 'Mutton', slug: 'mutton', icon: '🐑', productCount: 28, sortOrder: 2 },
  { id: '3', name: 'Seafood', slug: 'seafood', icon: '🐟', productCount: 36, sortOrder: 3 },
  { id: '4', name: 'Eggs', slug: 'eggs', icon: '🥚', productCount: 8, sortOrder: 4 },
  { id: '5', name: 'Ready to Cook', slug: 'ready-to-cook', icon: '🍱', productCount: 15, sortOrder: 5 },
  { id: '6', name: 'Snacks', slug: 'snacks', icon: '🥨', productCount: 12, sortOrder: 6 },
  { id: '7', name: 'Biryani', slug: 'biryani', icon: '🍚', productCount: 10, sortOrder: 7 },
  { id: '8', name: 'Cold Cuts', slug: 'cold-cuts', icon: '🥩', productCount: 18, sortOrder: 8 },
  { id: '9', name: 'Combo', slug: 'combo', icon: '📦', productCount: 14, sortOrder: 9 },
  { id: '10', name: 'Dry Fish', slug: 'dry-fish', icon: '🐠', productCount: 9, sortOrder: 10 },
  { id: '11', name: 'Spices', slug: 'spices', icon: '🌶️', productCount: 11, sortOrder: 11 },
  { id: '12', name: 'Pickles', slug: 'pickles', icon: '🥒', productCount: 7, sortOrder: 12 },
  { id: '13', name: 'Elite Offers', slug: 'elite-offers', icon: '⭐', productCount: 25, sortOrder: 13 },
  { id: '14', name: 'Pre-Book', slug: 'pre-book', icon: '📅', productCount: 6, sortOrder: 14 },
];

const MOCK_BANNERS: Banner[] = [
  { id: '1', image: 'https://placehold.co/800x360/1B7A48/white?text=Farm+Fresh+Chicken', sortOrder: 1 },
  { id: '2', image: 'https://placehold.co/800x360/27AE60/white?text=90+Min+Delivery', sortOrder: 2 },
  { id: '3', image: 'https://placehold.co/800x360/145C36/white?text=100%25+Halal+Certified', sortOrder: 3 },
  { id: '4', image: 'https://placehold.co/800x360/F0A500/white?text=Elite+Members+Save+More', sortOrder: 4 },
];

export const getCategories = async (): Promise<ApiResponse<Category[]>> => {
  try {
    const { data } = await apiClient.get('/categories');
    return data;
  } catch {
    return { success: true, data: MOCK_CATEGORIES } as any;
  }
};

export const getBanners = async (): Promise<ApiResponse<Banner[]>> => {
  try {
    const { data } = await apiClient.get('/banners');
    return data;
  } catch {
    return { success: true, data: MOCK_BANNERS } as any;
  }
};

export const checkPincode = async (pincode: string): Promise<ApiResponse<{ serviceable: boolean; deliveryTime: string }>> => {
  try {
    const { data } = await apiClient.get(`/pincodes/${pincode}`);
    return data;
  } catch {
    return { success: true, data: { serviceable: true, deliveryTime: '90 minutes' } } as any;
  }
};
