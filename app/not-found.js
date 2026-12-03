'use client';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <h2 className="font-serif text-4xl text-burgundy mb-2">404</h2>
      <p className="font-serif italic text-lg text-[var(--text-secondary)] mb-4">Page Not Found</p>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mb-6">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="px-6 py-2.5 rounded-full bg-burgundy hover:bg-deep-rose text-white text-sm font-medium transition-colors"
      >
        Return to Home
      </Link>
    </div>
  );
}
