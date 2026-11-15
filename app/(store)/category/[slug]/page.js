import { notFound } from 'next/navigation';
import ProductListingView from '@/components/store/ProductListingView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  try {
    const res = await fetch(`${apiUrl}/categories/${params.slug}`);
    if (!res.ok) return { title: 'Category | Muskan Collection' };
    const data = await res.json();
    const cat = data?.data;
    return {
      title: `${cat?.name || 'Category'} | Muskan Collection`,
      description: cat?.description || `Browse luxury ${cat?.name} at Muskan Collection boutique.`,
    };
  } catch (e) {
    return { title: 'Category | Muskan Collection' };
  }
}

export default async function CategoryPage({ params, searchParams }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  const { slug } = params;

  // Add category slug to search parameters
  const queryParams = new URLSearchParams(searchParams);
  queryParams.set('category', slug);

  const [categoryRes, productsRes, facetsRes] = await Promise.all([
    fetch(`${apiUrl}/categories/${slug}`),
    fetch(`${apiUrl}/products?${queryParams.toString()}`),
    fetch(`${apiUrl}/products/facets?category=${slug}`),
  ]);

  if (!categoryRes.ok) {
    notFound();
  }

  const categoryData = await categoryRes.json();
  const productsData = await productsRes.json();
  const facetsData = await facetsRes.json();

  const category = categoryData?.data;

  return (
    <ProductListingView
      title={category?.name || 'Category'}
      breadcrumbs={[
        { label: 'Collections', href: '/collections' },
        { label: category?.name },
      ]}
      products={productsData?.data || []}
      facets={facetsData?.data || {}}
      meta={productsData?.meta}
    />
  );
}
