import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  addWishlistItemApi,
  removeWishlistItemApi,
  syncWishlistApi,
} from '@/services/customer-account.service';

const hasSessionCookie = () =>
  typeof document !== 'undefined' && document.cookie.includes('mc_customer_session=1');

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],

      setItems: (items) => {
        set({ items: Array.isArray(items) ? items : [] });
      },

      addItem: (product) => {
        set((state) => {
          if (state.items.some((i) => i.id === product.id)) return state;
          return { items: [product, ...state.items] };
        });
        if (hasSessionCookie() && product?.id) {
          addWishlistItemApi(product.id).catch(() => {});
        }
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== productId),
        }));
        if (hasSessionCookie() && productId) {
          removeWishlistItemApi(productId).catch(() => {});
        }
      },

      toggleWishlist: (product) => {
        const exists = get().items.some((i) => i.id === product.id);
        if (exists) {
          get().removeItem(product.id);
        } else {
          get().addItem(product);
        }
      },

      syncWithBackend: async () => {
        if (!hasSessionCookie()) return get().items;
        try {
          const productIds = get().items.map((i) => i.id).filter(Boolean);
          const data = await syncWishlistApi(productIds);
          if (Array.isArray(data?.items)) {
            set({ items: data.items });
            return data.items;
          }
        } catch {
          // keep local wishlist if backend sync fails
        }
        return get().items;
      },

      isInWishlist: (productId) => {
        return get().items.some((i) => i.id === productId);
      },

      getTotalItems: () => get().items.length,
    }),
    {
      name: 'muskan-wishlist-storage',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined'
          ? localStorage
          : {
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            }
      ),
    }
  )
);
