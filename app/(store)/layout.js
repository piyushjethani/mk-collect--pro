import SplashScreen from '@/components/store/SplashScreen';
import AnnouncementBar from '@/components/store/AnnouncementBar';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import MobileBottomNav from '@/components/store/MobileBottomNav';
import CartDrawer from '@/components/store/CartDrawer';
import RevealObserver from '@/components/store/RevealObserver';
import CustomerSessionProvider from '@/components/store/CustomerSessionProvider';

export const dynamic = 'force-dynamic';

// Dynamic server-side fetch with fallback for store layout data
async function getLayoutData() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  try {
    const [settingsRes, categoriesRes, festivalsRes, occasionsRes] = await Promise.allSettled([
      fetch(`${apiUrl}/settings`, { next: { revalidate: 60 } }),
      fetch(`${apiUrl}/categories`, { next: { revalidate: 60 } }),
      fetch(`${apiUrl}/festivals`, { next: { revalidate: 60 } }),
      fetch(`${apiUrl}/occasions`, { next: { revalidate: 60 } }),
    ]);

    const settingsData = settingsRes.status === 'fulfilled' && settingsRes.value.ok
      ? (await settingsRes.value.json()).data
      : null;

    const categoriesData = categoriesRes.status === 'fulfilled' && categoriesRes.value.ok
      ? (await categoriesRes.value.json()).data
      : [];

    const festivalsData = festivalsRes.status === 'fulfilled' && festivalsRes.value.ok
      ? (await festivalsRes.value.json()).data
      : [];

    const occasionsData = occasionsRes.status === 'fulfilled' && occasionsRes.value.ok
      ? (await occasionsRes.value.json()).data
      : [];

    return {
      settings: settingsData,
      categories: categoriesData,
      festivals: festivalsData,
      occasions: occasionsData,
    };
  } catch (error) {
    console.error('[Layout] Failed to fetch store layout data:', error);
    return {
      settings: null,
      categories: [],
      festivals: [],
      occasions: [],
    };
  }
}

export default async function StoreLayout({ children }) {
  const { settings, categories, festivals, occasions } = await getLayoutData();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Session Splash Screen */}
      <SplashScreen />

      {/* Top Announcement Bar */}
      <AnnouncementBar text={settings?.announcementText} />

      {/* Luxury Sticky Header & Navigation */}
      <Header
        categories={categories}
        festivals={festivals}
        occasions={occasions}
      />

      {/* Main Page View */}
      <main className="flex-1">{children}</main>

      {/* Burgundy Boutique Footer */}
      <Footer settings={settings} />

      {/* Mobile Sticky Tab Navigation */}
      <MobileBottomNav />

      {/* Hydrate customer session & scroll reveal animations */}
      <CustomerSessionProvider />
      <RevealObserver />

      {/* Slide-over Mini Cart */}
      <CartDrawer />
    </div>
  );
}
