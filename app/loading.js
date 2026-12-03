export default function GlobalLoading() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-12 h-12 rounded-full border-2 border-rose-light border-t-burgundy animate-spin mb-4" />
      <p className="font-serif italic text-[var(--text-secondary)] text-sm">Loading Muskan Collection...</p>
    </div>
  );
}
