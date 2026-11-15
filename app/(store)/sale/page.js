import ProductListingView from '@/components/store/ProductListingView';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Sale & Special Offers | Muskan Collection',
  description: 'Special festive pricing on luxury lehengas, suits, sarees, and gowns.',
};

export default async function SalePage({ searchParams }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const queryParams = new URLSearchParams(searchParams);
  queryParams.set('discount', 'true');

  const [productsRes, facetsRes] = await Promise.all([
    fetch(`${apiUrl}/products?${queryParams.toString()}`),
    fetch(`${apiUrl}/products/facets`),
  ]);

  const productsData = await productsRes.json();
  const facetsData = await facetsRes.json();

  return (
    <ProductListingView
      title="Sale & Festive Offers"
      breadcrumbs={[{ label: 'Sale' }]}
      products={productsData?.data || []}
      facets={facetsData?.data || {}}
      meta={productsData?.meta}
    />
  );
}
