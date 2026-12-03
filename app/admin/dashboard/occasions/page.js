'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function OccasionsRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/admin/dashboard/festivals');
  }, [router]);
  return <div className="p-8 text-center text-xs text-[var(--text-muted)]">Redirecting to Festivals & Occasions...</div>;
}
