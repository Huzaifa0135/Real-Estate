export function Footer() {
  return (
    <footer className="bg-[#0F172A] text-gray-400 py-8 mt-auto border-t border-teal-900/50">
      <div className="max-w-7xl mx-auto px-4 flex flex-col items-center justify-center text-center gap-4">
        <p className="font-bold tracking-widest text-sm text-teal-400">
          — FIND • EXPLORE • OWN —
        </p>
        <p className="text-sm text-gray-500">
          © {new Date().getFullYear()} EasyProperty. All rights reserved.
        </p>
      </div>
    </footer>
  );
}