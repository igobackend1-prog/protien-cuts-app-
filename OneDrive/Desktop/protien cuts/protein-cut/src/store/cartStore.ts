import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartItem, Product, WeightOption } from '../types';

interface CartState {
  items: CartItem[];
  addItem: (product: Product, weightOption: WeightOption) => void;
  removeItem: (productId: string, weightOptionId: string) => void;
  updateQuantity: (productId: string, weightOptionId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalQuantity: () => number;
  getSubtotal: () => number;
  getDeliveryCharge: () => number;
  getTotal: () => number;
  getItemQuantity: (productId: string, weightOptionId: string) => number;
}

const FREE_DELIVERY_THRESHOLD = 499;
const DELIVERY_CHARGE = 40;

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, weightOption) => {
        const items = get().items;
        const existing = items.find(
          (i) => i.product.id === product.id && i.selectedWeightOption.id === weightOption.id
        );
        if (existing) {
          set({
            items: items.map((i) =>
              i.product.id === product.id && i.selectedWeightOption.id === weightOption.id
                ? { ...i, quantity: i.quantity + 1 }
                : i
            ),
          });
        } else {
          set({ items: [...items, { product, selectedWeightOption: weightOption, quantity: 1 }] });
        }
      },

      removeItem: (productId, weightOptionId) => {
        set({ items: get().items.filter((i) => !(i.product.id === productId && i.selectedWeightOption.id === weightOptionId)) });
      },

      updateQuantity: (productId, weightOptionId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId, weightOptionId);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.product.id === productId && i.selectedWeightOption.id === weightOptionId
              ? { ...i, quantity }
              : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      getTotalQuantity: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      getSubtotal: () =>
        get().items.reduce((sum, i) => sum + i.selectedWeightOption.discountedPrice * i.quantity, 0),

      getDeliveryCharge: () => {
        const subtotal = get().getSubtotal();
        return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
      },

      getTotal: () => get().getSubtotal() + get().getDeliveryCharge(),

      getItemQuantity: (productId, weightOptionId) => {
        const item = get().items.find(
          (i) => i.product.id === productId && i.selectedWeightOption.id === weightOptionId
        );
        return item?.quantity ?? 0;
      },
    }),
    {
      name: 'protein-cut-cart',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
