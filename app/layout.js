import './globals.css';
import { Toaster } from 'sonner';

export const metadata = {
  title: 'MUSKAN COLLECTION | Premium Ethnic & Western Wear',
  description:
    'Elegance in Every Thread - Luxury Indian lehengas, sarees, kurta sets, suits, gowns, and couture wear since 2002.',
  keywords: [
    'Muskan Collection',
    'Muskan Collection Bhilwara',
    'Ethnic Wear',
    'Lehengas',
    'Sarees',
    'Kurta Sets',
    'Bridal Wear',
    'Indian Couture',
  ],
  icons: {
    icon: '/logo/splash-logo.jpg',
    shortcut: '/logo/splash-logo.jpg',
    apple: '/logo/splash-logo.jpg',
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('mc_theme');
    var theme = saved === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = theme === 'dark' ? 'dark' : 'light';
  } catch (e) {}
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans font-normal text-[15px] leading-[1.7] min-h-screen bg-[var(--bg)] text-[var(--text-body)] antialiased transition-colors duration-300">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
