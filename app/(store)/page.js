import HeroSlider from '@/components/store/HeroSlider';
import InMCSection from '@/components/store/InMCSection';
import TrustStrip from '@/components/store/TrustStrip';
import ShopByCategory from '@/components/store/ShopByCategory';
import FestivalSpecial from '@/components/store/FestivalSpecial';
import NewArrivals from '@/components/store/NewArrivals';
import UpcomingVideoSection from '@/components/store/UpcomingVideoSection';
import VideoShowcase from '@/components/store/VideoShowcase';

export const dynamic = 'force-dynamic';

async function getHomeData() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  try {
    const [bannersRes, celebrityLooksRes, settingsRes, categoriesRes, festivalsRes, newArrivalsRes, upcomingVideosRes, videosRes] =
      await Promise.allSettled([
        fetch(`${apiUrl}/banners`, { cache: 'no-store' }),
        fetch(`${apiUrl}/celebrity-looks`, { cache: 'no-store' }),
        fetch(`${apiUrl}/settings`, { cache: 'no-store' }),
        fetch(`${apiUrl}/categories`, { cache: 'no-store' }),
        fetch(`${apiUrl}/festivals`, { cache: 'no-store' }),
        fetch(`${apiUrl}/products?isNew=true&limit=8`, { cache: 'no-store' }),
        fetch(`${apiUrl}/upcoming-videos`, { cache: 'no-store' }),
        fetch(`${apiUrl}/videos`, { cache: 'no-store' }),
      ]);

    const banners = bannersRes.status === 'fulfilled' && bannersRes.value.ok
      ? (await bannersRes.value.json()).data
      : [];

    const celebrityLooks = celebrityLooksRes.status === 'fulfilled' && celebrityLooksRes.value.ok
      ? (await celebrityLooksRes.value.json()).data
      : [];

    const settings = settingsRes.status === 'fulfilled' && settingsRes.value.ok
      ? (await settingsRes.value.json()).data
      : null;

    const categories = categoriesRes.status === 'fulfilled' && categoriesRes.value.ok
      ? (await categoriesRes.value.json()).data
      : [];

    const festivals = festivalsRes.status === 'fulfilled' && festivalsRes.value.ok
      ? (await festivalsRes.value.json()).data
      : [];

    const newArrivals = newArrivalsRes.status === 'fulfilled' && newArrivalsRes.value.ok
      ? (await newArrivalsRes.value.json()).data
      : [];

    const upcomingVideos = upcomingVideosRes.status === 'fulfilled' && upcomingVideosRes.value.ok
      ? (await upcomingVideosRes.value.json()).data
      : [];

    const videos = videosRes.status === 'fulfilled' && videosRes.value.ok
      ? (await videosRes.value.json()).data
      : [];

    return {
      banners,
      celebrityLooks,
      settings,
      categories,
      festivals,
      newArrivals,
      upcomingVideos,
      videos,
    };
  } catch (error) {
    console.error('[Home] Failed to fetch homepage data:', error);
    return {
      banners: [],
      celebrityLooks: [],
      settings: null,
      categories: [],
      festivals: [],
      newArrivals: [],
      upcomingVideos: [],
      videos: [],
    };
  }
}

export default async function HomePage() {
  const { banners, celebrityLooks, settings, categories, festivals, newArrivals, upcomingVideos, videos } = await getHomeData();

  return (
    <div className="flex flex-col w-full overflow-x-hidden">
      {/* 1. Hero Banner Slider */}
      <HeroSlider banners={banners} />

      {/* 2. Trust Strip */}
      <TrustStrip items={settings?.trustStrip} />

      {/* 3. In MC (Seen on Icons) Editorial Carousel */}
      <InMCSection looks={celebrityLooks} />

      {/* 4. Shop By Category (Arch Tiles) */}
      <ShopByCategory categories={categories} />

      {/* 4. Festival Special Edits */}
      <FestivalSpecial festivals={festivals} />

      {/* 5. New Arrivals (Product Grid) */}
      <NewArrivals products={newArrivals} />

      {/* 6. Upcoming Collection Runway Video */}
      <UpcomingVideoSection videos={upcomingVideos} />

      {/* 7. Video Showcase */}
      <VideoShowcase videos={videos} />
    </div>
  );
}
