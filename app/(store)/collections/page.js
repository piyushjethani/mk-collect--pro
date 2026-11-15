import ProductListingView from '@/components/store/ProductListingView';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'All Collections | Muskan Collection',
  description: 'Explore our complete bridal, ethnic wear, and western wear collections.',
};

export default async function CollectionsPage({ searchParams }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const query = new URLSearchParams(searchParams).toString();

  const [productsRes, facetsRes] = await Promise.all([
    fetch(`${apiUrl}/products?${query}`),
    fetch(`${apiUrl}/products/facets`),
  ]);

  const productsData = await productsRes.json();
  const facetsData = await facetsRes.json();

  return (
    <ProductListingView
      title="All Collections"
      breadcrumbs={[{ label: 'Collections' }]}
      products={productsData?.data || []}
      facets={facetsData?.data || {}}
      meta={productsData?.meta}
    />
  );
}
