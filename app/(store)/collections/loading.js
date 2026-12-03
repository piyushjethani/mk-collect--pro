import { ProductGridSkeleton } from '@/components/store/product/ProductSkeleton';

export default function CollectionsLoading() {
  return (
    <div className="bg-[var(--bg)] min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="h-10 w-56 mx-auto rounded-lg bg-[var(--surface-raised)] animate-pulse" />
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}
