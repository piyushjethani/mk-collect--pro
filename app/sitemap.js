export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://muskancollection.com';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const staticRoutes = [
    '',
    '/collections',
    '/new-arrivals',
    '/trending',
    '/sale',
    '/festival',
    '/videos',
    '/contact',
    '/about',
    '/track-order',
    '/privacy-policy',
    '/terms',
    '/return-policy',
    '/shipping-policy',
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: 'daily',
    priority: route === '' ? 1.0 : 0.8,
  }));

  let dynamicRoutes = [];

  try {
    const [productsRes, categoriesRes, festivalsRes, occasionsRes] = await Promise.all([
      fetch(`${apiUrl}/products?limit=100`, { cache: 'no-store' }),
      fetch(`${apiUrl}/categories`, { cache: 'no-store' }),
      fetch(`${apiUrl}/festivals`, { cache: 'no-store' }),
      fetch(`${apiUrl}/occasions`, { cache: 'no-store' }),
    ]);

    const [productsData, categoriesData, festivalsData, occasionsData] = await Promise.all([
      productsRes.json(),
      categoriesRes.json(),
      festivalsRes.json(),
      occasionsRes.json(),
    ]);

    const productUrls = (productsData?.data?.products || productsData?.data || []).map((p) => ({
      url: `${siteUrl}/product/${p.slug}`,
      lastModified: p.updatedAt || new Date().toISOString(),
      changeFrequency: 'weekly',
      priority: 0.9,
    }));

    const categoryUrls = (categoriesData?.data || []).map((c) => ({
      url: `${siteUrl}/category/${c.slug}`,
      lastModified: c.updatedAt || new Date().toISOString(),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    const festivalUrls = (festivalsData?.data || []).map((f) => ({
      url: `${siteUrl}/festival/${f.slug}`,
      lastModified: f.updatedAt || new Date().toISOString(),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    const occasionUrls = (occasionsData?.data || []).map((o) => ({
      url: `${siteUrl}/occasion/${o.slug}`,
      lastModified: o.updatedAt || new Date().toISOString(),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

    dynamicRoutes = [...productUrls, ...categoryUrls, ...festivalUrls, ...occasionUrls];
  } catch (err) {
    console.warn('[Sitemap] Dynamic fetch failed, falling back to static routes:', err.message);
  }

  return [...staticRoutes, ...dynamicRoutes];
}
