import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Address } from '../types';

interface LocationState {
  selectedAddress: Address | null;
  addresses: Address[];
  setSelectedAddress: (address: Address) => void;
  addAddress: (address: Address) => void;
  updateAddress: (id: string, address: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set, get) => ({
      selectedAddress: null,
      addresses: [],

      setSelectedAddress: (address) => set({ selectedAddress: address }),

      addAddress: (address) => {
        const addresses = get().addresses;
        const newAddresses = address.isDefault
          ? [...addresses.map((a) => ({ ...a, isDefault: false })), address]
          : [...addresses, address];
        set({ addresses: newAddresses, selectedAddress: address });
      },

      updateAddress: (id, partial) => {
        const updated = get().addresses.map((a) => (a.id === id ? { ...a, ...partial } : a));
        set({ addresses: updated });
        if (get().selectedAddress?.id === id) {
          const found = updated.find((a) => a.id === id);
          if (found) set({ selectedAddress: found });
        }
      },

      deleteAddress: (id) => {
        const remaining = get().addresses.filter((a) => a.id !== id);
        set({ addresses: remaining });
        if (get().selectedAddress?.id === id) {
          set({ selectedAddress: remaining[0] ?? null });
        }
      },

      setDefaultAddress: (id) => {
        set({
          addresses: get().addresses.map((a) => ({ ...a, isDefault: a.id === id })),
        });
      },
    }),
    {
      name: 'protein-cut-location',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
