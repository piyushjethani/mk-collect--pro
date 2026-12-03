'use client';

const TAB_ITEMS = [
  { id: 'details', label: 'Product Details' },
  { id: 'care', label: 'Fabric & Care' },
  { id: 'shipping', label: 'Shipping & Returns' },
];

export default function ProductTabs({ activeTab, onChangeTab, children }) {
  return (
    <section className="mb-20 bg-[var(--surface)] rounded-xl border border-[var(--border)] shadow-sm overflow-hidden">
      <div
        role="tablist"
        aria-label="Product specifications"
        className="flex border-b border-[var(--border)] bg-[var(--surface-raised)] overflow-x-auto no-scrollbar"
      >
        {TAB_ITEMS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChangeTab(tab.id)}
              className={`py-4 px-6 border-b-2 text-sm sm:text-[15px] whitespace-nowrap shrink-0 transition-colors duration-200 ${
                isActive
                  ? 'border-[var(--text-heading-sub)] text-[var(--text-heading)] bg-[var(--surface)] font-semibold'
                  : 'border-transparent text-[var(--text-secondary)] font-medium hover:text-[var(--text-heading)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-6 sm:p-8">{children}</div>
    </section>
  );
}
