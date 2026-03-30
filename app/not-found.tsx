import Link from "next/link";

export default function NotFound() {
  return (
    <div className="glass-panel rounded-[28px] border border-white/10 bg-slate-950/55 p-8 text-center shadow-glow">
      <h1 className="text-4xl font-semibold text-white">Page not found</h1>
      <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-300">
        The page you were trying to reach drifted away. Use the catalog or homepage to get back into the storefront.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-cyan to-sky-500 px-5 text-sm font-semibold text-slate-950">
          Home
        </Link>
        <Link href="/products" className="inline-flex h-11 items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 text-sm font-semibold text-white">
          Catalog
        </Link>
      </div>
    </div>
  );
}
