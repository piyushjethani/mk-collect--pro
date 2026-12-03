'use client';

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col space-y-4">
      <div className="aspect-[3/4] w-full rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] animate-pulse" />
      <div className="space-y-2 px-2 flex flex-col items-center">
        <div className="h-3 w-20 rounded bg-[var(--surface-raised)] animate-pulse" />
        <div className="h-5 w-40 rounded bg-[var(--surface-raised)] animate-pulse" />
        <div className="h-4 w-24 rounded bg-[var(--surface-raised)] animate-pulse" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="bg-[var(--bg)] min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="h-4 w-48 rounded bg-[var(--surface-raised)] animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-7 aspect-[3/4] rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] animate-pulse" />
          <div className="lg:col-span-5 space-y-6">
            <div className="h-10 w-3/4 rounded-lg bg-[var(--surface-raised)] animate-pulse" />
            <div className="h-20 w-full rounded-xl bg-[var(--surface-raised)] animate-pulse" />
            <div className="h-12 w-full rounded-xl bg-[var(--surface-raised)] animate-pulse" />
            <div className="h-12 w-full rounded-xl bg-[var(--surface-raised)] animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
