import { create } from 'zustand';
import { getCustomerMe, logoutCustomer as logoutCustomerApi } from '@/services/customer-auth.service';

export const useCustomerStore = create((set, get) => ({
  customer: null,
  orders: [],
  isAuthenticated: false,
  initialized: false,
  isLoading: false,

  setCustomerSession: (customer, orders = null) => {
    set((state) => ({
      customer,
      orders: orders !== null ? orders : state.orders,
      isAuthenticated: Boolean(customer),
      initialized: true,
      isLoading: false,
    }));
  },

  clearCustomerSession: () => {
    set({
      customer: null,
      orders: [],
      isAuthenticated: false,
      initialized: true,
      isLoading: false,
    });
  },

  hydrateSession: async () => {
    if (get().isLoading) return;
    set({ isLoading: true });
    try {
      const data = await getCustomerMe();
      set({
        customer: data?.customer || null,
        orders: data?.orders || [],
        isAuthenticated: Boolean(data?.customer),
        initialized: true,
        isLoading: false,
      });
    } catch {
      if (typeof document !== 'undefined') {
        document.cookie = 'mc_customer_session=; path=/; max-age=0; SameSite=Lax';
      }
      set({
        customer: null,
        orders: [],
        isAuthenticated: false,
        initialized: true,
        isLoading: false,
      });
    }
  },

  logout: async () => {
    await logoutCustomerApi();
    set({
      customer: null,
      orders: [],
      isAuthenticated: false,
      initialized: true,
      isLoading: false,
    });
  },
}));
