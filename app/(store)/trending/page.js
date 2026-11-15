import ProductListingView from '@/components/store/ProductListingView';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Trending Couture | Muskan Collection',
  description: 'Trending ethnic couture and most-loved celebrity boutique designs.',
};

export default async function TrendingPage({ searchParams }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const queryParams = new URLSearchParams(searchParams);
  queryParams.set('isTrending', 'true');

  const [productsRes, facetsRes] = await Promise.all([
    fetch(`${apiUrl}/products?${queryParams.toString()}`),
    fetch(`${apiUrl}/products/facets`),
  ]);

  const productsData = await productsRes.json();
  const facetsData = await facetsRes.json();

  return (
    <ProductListingView
      title="Trending Designs"
      breadcrumbs={[{ label: 'Trending' }]}
      products={productsData?.data || []}
      facets={facetsData?.data || {}}
      meta={productsData?.meta}
    />
  );
}
