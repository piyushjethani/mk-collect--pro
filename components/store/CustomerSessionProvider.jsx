'use client';

import { useEffect } from 'react';
import { useCustomerStore } from '@/store/customerStore';

export default function CustomerSessionProvider() {
  const initialized = useCustomerStore((state) => state.initialized);
  const hydrateSession = useCustomerStore((state) => state.hydrateSession);

  useEffect(() => {
    if (!initialized) {
      hydrateSession();
    }
  }, [initialized, hydrateSession]);

  return null;
}
