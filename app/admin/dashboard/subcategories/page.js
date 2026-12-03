'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SubcategoriesRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/admin/dashboard/categories');
  }, [router]);
  return <div className="p-8 text-center text-xs text-[var(--text-muted)]">Redirecting to Categories...</div>;
}
