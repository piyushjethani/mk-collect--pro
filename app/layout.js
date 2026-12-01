import './globals.css';
import { Toaster } from 'sonner';

export const metadata = {
  title: 'MUSKAN COLLECTION | Premium Ethnic & Western Wear',
  description:
    'Elegance in Every Thread - Luxury Indian lehengas, sarees, kurta sets, suits, gowns, and couture wear by Piyush Jethani since 2015.',
  keywords: [
    'Muskan Collection',
    'Ethnic Wear',
    'Lehengas',
    'Sarees',
    'Kurta Sets',
    'Bridal Wear',
    'Indian Couture',
  ],
  icons: {
    icon: '/logo/logo.png',
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('mc_theme');
    var theme = (saved === 'dark' || saved === 'light')
      ? saved
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = theme;
  } catch (e) {}
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans font-light min-h-screen bg-[var(--bg)] text-[var(--ink)] antialiased transition-colors duration-300">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
