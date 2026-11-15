import { notFound } from 'next/navigation';
import ProductDetailView from '@/components/store/ProductDetailView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  try {
    const res = await fetch(`${apiUrl}/products/${params.slug}`);
    if (!res.ok) return { title: 'Product | Muskan Collection' };
    const data = await res.json();
    const product = data?.data;

    return {
      title: `${product?.name || 'Design'} | Muskan Collection`,
      description:
        product?.shortDescription ||
        `Shop ${product?.name} handcrafted in pure luxury fabric at Muskan Collection.`,
      openGraph: {
        title: product?.name,
        description: product?.shortDescription,
        images: product?.images?.[0]?.url ? [product.images[0].url] : [],
      },
    };
  } catch (e) {
    return { title: 'Product | Muskan Collection' };
  }
}

export default async function ProductPage({ params }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  const { slug } = params;

  const res = await fetch(`${apiUrl}/products/${slug}`);
  if (!res.ok) {
    notFound();
  }

  const data = await res.json();
  const product = data?.data;

  if (!product) {
    notFound();
  }

  return <ProductDetailView product={product} />;
}
