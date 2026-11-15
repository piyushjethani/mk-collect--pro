import { notFound } from 'next/navigation';
import ProductListingView from '@/components/store/ProductListingView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  try {
    const res = await fetch(`${apiUrl}/occasions/${params.slug}`);
    const data = await res.json();
    if (data.data) {
      return {
        title: `${data.data.name} Wear | Muskan Collection`,
        description: data.data.description || `Explore ${data.data.name} couture outfits.`,
      };
    }
  } catch (err) {}
  return { title: 'Occasion Wear | Muskan Collection' };
}

export default async function SingleOccasionPage({ params, searchParams }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const query = new URLSearchParams(searchParams).toString();

  const [occRes, facetsRes, productsRes] = await Promise.all([
    fetch(`${apiUrl}/occasions/${params.slug}`, { cache: 'no-store' }),
    fetch(`${apiUrl}/products/facets`),
    fetch(`${apiUrl}/products?occasion=${params.slug}&${query}`, { cache: 'no-store' }),
  ]);

  const occData = await occRes.json();
  if (!occData.data) {
    notFound();
  }

  const occasion = occData.data;
  const facetsData = await facetsRes.json();
  const productsData = await productsRes.json();

  const products = productsData?.data?.length > 0
    ? productsData.data
    : (occasion.products || []).map((p) => p.product).filter(Boolean);

  return (
    <ProductListingView
      title={`${occasion.name} Wear`}
      subtitle={occasion.description || `Signature bridal and luxury attire for ${occasion.name}.`}
      bannerImage={occasion.image}
      breadcrumbs={[
        { label: 'Occasions', href: '/collections' },
        { label: occasion.name },
      ]}
      products={products}
      facets={facetsData?.data || {}}
      meta={productsData?.meta || { total: products.length }}
    />
  );
}
