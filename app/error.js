'use client';

export default function GlobalError({ error, reset }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <h2 className="font-serif text-3xl text-burgundy mb-2">Something went wrong</h2>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mb-6">
        An unexpected error occurred while loading this page.
      </p>
      <button
        onClick={() => reset()}
        className="px-6 py-2.5 rounded-full bg-burgundy hover:bg-deep-rose text-white text-sm font-medium transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}
