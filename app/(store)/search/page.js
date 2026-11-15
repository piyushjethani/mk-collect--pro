import ProductListingView from '@/components/store/ProductListingView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }) {
  const q = searchParams?.q || '';
  return {
    title: q ? `Search results for "${q}" | Muskan Collection` : 'Search | Muskan Collection',
  };
}

export default async function SearchPage({ searchParams }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  const query = searchParams?.q || '';

  const queryParams = new URLSearchParams(searchParams);
  if (query) queryParams.set('search', query);

  const [productsRes, facetsRes] = await Promise.all([
    fetch(`${apiUrl}/products?${queryParams.toString()}`),
    fetch(`${apiUrl}/products/facets`),
  ]);

  const productsData = await productsRes.json();
  const facetsData = await facetsRes.json();

  return (
    <ProductListingView
      title={query ? `Search: "${query}"` : 'Search Our Collection'}
      breadcrumbs={[{ label: 'Search' }]}
      products={productsData?.data || []}
      facets={facetsData?.data || {}}
      meta={productsData?.meta}
    />
  );
}
