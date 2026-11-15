import { notFound } from 'next/navigation';
import ProductListingView from '@/components/store/ProductListingView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  try {
    const res = await fetch(`${apiUrl}/festivals/${params.slug}`);
    const data = await res.json();
    if (data.data) {
      return {
        title: `${data.data.name} | Muskan Collection`,
        description: data.data.description || `Explore ${data.data.name} festive collection.`,
      };
    }
  } catch (err) {}
  return { title: 'Festival Collection | Muskan Collection' };
}

export default async function SingleFestivalPage({ params, searchParams }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const query = new URLSearchParams(searchParams).toString();

  const [festRes, facetsRes, productsRes] = await Promise.all([
    fetch(`${apiUrl}/festivals/${params.slug}`, { cache: 'no-store' }),
    fetch(`${apiUrl}/products/facets`),
    fetch(`${apiUrl}/products?festival=${params.slug}&${query}`, { cache: 'no-store' }),
  ]);

  const festData = await festRes.json();
  if (!festData.data) {
    notFound();
  }

  const festival = festData.data;
  const facetsData = await facetsRes.json();
  const productsData = await productsRes.json();

  // If query returned products, use those; otherwise use festival.products if direct
  const products = productsData?.data?.length > 0
    ? productsData.data
    : (festival.products || []).map((p) => p.product).filter(Boolean);

  return (
    <ProductListingView
      title={festival.name}
      subtitle={festival.description || 'Curated royal festive ensembles for your special moments.'}
      bannerImage={festival.banner}
      breadcrumbs={[
        { label: 'Festivals', href: '/festival' },
        { label: festival.name },
      ]}
      products={products}
      facets={facetsData?.data || {}}
      meta={productsData?.meta || { total: products.length }}
    />
  );
}
