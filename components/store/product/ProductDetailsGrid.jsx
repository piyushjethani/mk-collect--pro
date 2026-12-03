'use client';

export default function ProductDetailsGrid({ product, activeTab }) {
  if (activeTab === 'details') {
    const specs = [
      {
        label: 'Fabric',
        value: product.fabric || 'Pure Heritage Silk & Georgette',
      },
      {
        label: 'Category',
        value: product.category?.name || 'Couture',
      },
      {
        label: 'Work / Embroidery',
        value: product.embroidery || 'Artisanal Hand Needlework & Zari',
      },
      {
        label: 'Occasion',
        value:
          product.occasions && product.occasions.length > 0
            ? product.occasions.map((o) => o.occasion.name).join(', ')
            : 'Bridal, Festive & Evening Soirées',
      },
      {
        label: 'SKU Code',
        value: product.sku,
      },
    ];

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 pb-6 border-b border-[var(--border)]">
          {specs.map((spec) => (
            <div
              key={spec.label}
              className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 py-2 border-b border-[var(--border)] md:border-b-0"
            >
              <span className="text-[var(--text-heading-sub)] font-semibold text-sm shrink-0">
                {spec.label}:
              </span>
              <span className="text-[var(--text-secondary)] font-normal text-[15px] leading-[1.6]">
                {spec.value}
              </span>
            </div>
          ))}
        </div>

        {product.description && (
          <div className="space-y-2">
            <h3 className="font-serif text-[18px] font-semibold text-[var(--text-heading-sub)]">
              Description
            </h3>
            <p className="text-[var(--text-body)] text-[15px] leading-[1.7] font-normal">
              {product.description}
            </p>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'care') {
    return (
      <div className="space-y-4">
        <h3 className="font-serif text-[18px] font-semibold text-[var(--text-heading-sub)]">
          Preservation &amp; Care
        </h3>
        <p className="text-[var(--text-body)] text-[15px] leading-[1.7]">
          {product.careInstructions ||
            'Dry clean only. Store wrapped in a breathable muslin or cotton cloth away from moisture and direct sunlight. Iron gently on reverse at low temperature.'}
        </p>
        <ul className="list-disc pl-5 space-y-2 text-[var(--text-secondary)] text-[15px] leading-[1.7] pt-2 border-t border-[var(--border)]">
          <li>Do not spray perfumes or deodorants directly onto embroidery.</li>
          <li>Hang on a padded hanger to preserve shoulder structure.</li>
          <li>Professional dry cleaning recommended for metallic zari threads.</li>
        </ul>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2 pb-5 border-b border-[var(--border)]">
        <h3 className="font-serif text-[18px] font-semibold text-[var(--text-heading-sub)]">
          Pan-India Delivery
        </h3>
        <p className="text-[var(--text-body)] text-[15px] leading-[1.7]">
          All orders are insured and dispatched through premium courier partners (BlueDart Air /
          Delhivery Express). Orders are typically dispatched within 48 hours following telephone
          confirmation.
        </p>
      </div>
      <div className="space-y-2">
        <h3 className="font-serif text-[18px] font-semibold text-[var(--text-heading-sub)]">
          Exchange Policy
        </h3>
        <p className="text-[var(--text-body)] text-[15px] leading-[1.7]">
          We accept size exchanges within 7 days of delivery for unworn items with tags intact.
          Since each bridal piece is custom-inspected, please contact our support team via WhatsApp
          for easy doorstep exchange assistance.
        </p>
      </div>
    </div>
  );
}
