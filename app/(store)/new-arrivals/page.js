import ProductListingView from '@/components/store/ProductListingView';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'New Arrivals | Muskan Collection',
  description: 'Discover the latest handwoven ethnic couture and designer drops.',
};

export default async function NewArrivalsPage({ searchParams }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const queryParams = new URLSearchParams(searchParams);
  queryParams.set('isNew', 'true');

  const [productsRes, facetsRes] = await Promise.all([
    fetch(`${apiUrl}/products?${queryParams.toString()}`),
    fetch(`${apiUrl}/products/facets`),
  ]);

  const productsData = await productsRes.json();
  const facetsData = await facetsRes.json();

  return (
    <ProductListingView
      title="New Arrivals"
      breadcrumbs={[{ label: 'New Arrivals' }]}
      products={productsData?.data || []}
      facets={facetsData?.data || {}}
      meta={productsData?.meta}
    />
  );
}
