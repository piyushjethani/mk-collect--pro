import { create } from 'zustand';
import { getCustomerMe, logoutCustomer as logoutCustomerApi, setSessionFlagCookie } from '@/services/customer-auth.service';

export const useCustomerStore = create((set, get) => ({
  customer: null,
  orders: [],
  isAuthenticated: false,
  initialized: false,
  loading: false,

  hydrateSession: async () => {
    set({ loading: true });
    try {
      const res = await getCustomerMe();
      set({
        customer: res?.customer || null,
        orders: res?.orders || [],
        isAuthenticated: Boolean(res?.customer),
        initialized: true,
        loading: false,
      });
    } catch {
      setSessionFlagCookie(false);
      set({
        customer: null,
        orders: [],
        isAuthenticated: false,
        initialized: true,
        loading: false,
      });
    }
  },

  setCustomerSession: (customer) => {
    set({
      customer,
      isAuthenticated: Boolean(customer),
      initialized: true,
    });
  },

  updateCustomerState: (partialCustomer) => {
    set((state) => ({
      customer: state.customer ? { ...state.customer, ...partialCustomer } : partialCustomer,
    }));
  },

  setOrders: (orders) => {
    set({ orders: Array.isArray(orders) ? orders : [] });
  },

  clearCustomerSession: () => {
    setSessionFlagCookie(false);
    set({
      customer: null,
      orders: [],
      isAuthenticated: false,
      initialized: true,
    });
  },

  logout: async () => {
    try {
      await logoutCustomerApi();
    } catch {
      // ignore error on logout cleanup
    }
    get().clearCustomerSession();
  },
}));
