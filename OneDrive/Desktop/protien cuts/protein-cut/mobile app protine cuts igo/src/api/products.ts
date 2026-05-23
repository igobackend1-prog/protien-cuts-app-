import apiClient from './client';
import { ApiResponse, Product, Category, WeightOption } from '../types';

const CAT: Category = { id: '1', name: 'Chicken', slug: 'chicken', icon: '🍗', productCount: 42, sortOrder: 1 };

const p = (id: string, name: string, price: number, orig: number, catId = '1', catName = 'Chicken'): Product => {
  const cat: Category = { id: catId, name: catName, slug: catName.toLowerCase(), icon: '🍗', productCount: 20, sortOrder: 1 };
  return {
    id, name, slug: name.toLowerCase().replace(/ /g, '-'), description: `Fresh ${name}`,
    category: cat,
    images: [`https://placehold.co/320x240/E8F5EE/1B7A48?text=${encodeURIComponent(name)}`],
    weightOptions: [
      { id: `${id}-500g`, label: '500g', grams: 500, originalPrice: orig, discountedPrice: price, discountPercent: Math.round((1 - price / orig) * 100) },
      { id: `${id}-1kg`, label: '1 kg', grams: 1000, originalPrice: orig * 2, discountedPrice: price * 2 - 20, discountPercent: 10 },
    ],
    originalPrice: orig, discountedPrice: price, discountPercent: Math.round((1 - price / orig) * 100),
    unit: 'grams', tags: ['fresh'], badges: ['Halal'],
    nutritionInfo: { calories: 165, protein: 31, fat: 3.6, carbs: 0, sodium: 74 },
    rating: 4.3 + Math.random() * 0.6, reviewCount: 80 + Math.floor(Math.random() * 200),
    inStock: true, isNew: Math.random() > 0.7, isBestSeller: Math.random() > 0.5,
  };
};

const MOCK_PRODUCTS: Product[] = [
  p('p1', 'Chicken Breast', 249, 299, '1', 'Chicken'),
  p('p2', 'Mutton Keema', 399, 449, '2', 'Mutton'),
  p('p3', 'Prawns Medium', 349, 399, '3', 'Seafood'),
  p('p4', 'Eggs Farm Fresh', 89, 99, '4', 'Eggs'),
  p('p5', 'Chicken Wings', 199, 249, '1', 'Chicken'),
  p('p6', 'Rohu Fish', 299, 349, '3', 'Seafood'),
  p('p7', 'Lamb Chops', 549, 599, '2', 'Mutton'),
  p('p8', 'Chicken Curry Cut', 219, 269, '1', 'Chicken'),
  p('p9', 'Boneless Chicken', 349, 399, '1', 'Chicken'),
  p('p10', 'Fish Fillet', 399, 449, '3', 'Seafood'),
  p('p11', 'Mutton Chops', 479, 529, '2', 'Mutton'),
  p('p12', 'Chicken Drumsticks', 229, 269, '1', 'Chicken'),
];

const mockResponse = <T>(data: T): ApiResponse<T> => ({
  success: true, data,
  pagination: { page: 1, limit: 12, total: 12, totalPages: 1 },
} as any);

export const getProducts = async (params?: {
  categoryId?: string; page?: number; limit?: number; sort?: string;
}): Promise<ApiResponse<Product[]>> => {
  try {
    const { data } = await apiClient.get('/products', { params });
    return data;
  } catch {
    const filtered = params?.categoryId
      ? MOCK_PRODUCTS.filter((p) => p.category.id === params.categoryId)
      : MOCK_PRODUCTS;
    return mockResponse(filtered);
  }
};

export const getProduct = async (id: string): Promise<ApiResponse<Product>> => {
  try {
    const { data } = await apiClient.get(`/products/${id}`);
    return data;
  } catch {
    return mockResponse(MOCK_PRODUCTS.find((p) => p.id === id) ?? MOCK_PRODUCTS[0]);
  }
};

export const getTopPicks = async (limit = 12): Promise<ApiResponse<Product[]>> => {
  try {
    const { data } = await apiClient.get('/products/top-picks', { params: { limit } });
    return data;
  } catch {
    return mockResponse(MOCK_PRODUCTS.slice(0, limit));
  }
};

export const searchProducts = async (query: string, page = 1, limit = 20): Promise<ApiResponse<Product[]>> => {
  try {
    const { data } = await apiClient.get('/products/search', { params: { q: query, page, limit } });
    return data;
  } catch {
    const q = query.toLowerCase();
    const results = MOCK_PRODUCTS.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.name.toLowerCase().includes(q)
    );
    return mockResponse(results.length ? results : MOCK_PRODUCTS.slice(0, 4));
  }
};

export const getEliteProducts = async (limit = 8): Promise<ApiResponse<Product[]>> => {
  try {
    const { data } = await apiClient.get('/products', { params: { tags: 'elite', limit } });
    return data;
  } catch {
    return mockResponse(MOCK_PRODUCTS.slice(0, limit));
  }
};
