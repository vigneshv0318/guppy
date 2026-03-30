"use client";

import {
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  LogIn,
  Minus,
  PackageCheck,
  Plus,
  RefreshCcw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Trash2,
  Truck,
  Upload,
  Waves,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/auth-context";
import { productCategories, sampleProducts } from "@/data/sample-products";
import {
  createOrUpdateProduct,
  getProductBySlug,
  listProducts,
  saveOrder,
} from "@/lib/data";
import { isFirebaseConfigured } from "@/lib/firebase/client";
import { useCartStore } from "@/lib/store";
import type { Order, Product } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const panelClass =
  "tank-shell rounded-[28px] border border-slate-200 p-4 shadow-[0_12px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl sm:p-5";
const fieldClass =
  "h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-300 focus:ring-2 focus:ring-slate-200";
const areaClass =
  "min-h-[128px] w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-300 focus:ring-2 focus:ring-slate-200";

const authSchema = z.object({
  name: z.string().optional(),
  email: z.string().email("Enter a valid email."),
  password: z.string().min(6, "Use at least 6 characters."),
});

const checkoutSchema = z.object({
  fullName: z.string().min(2, "Enter the receiver name."),
  phone: z.string().min(10, "Enter a valid phone number."),
  email: z.string().email("Enter a valid email."),
  line1: z.string().min(4, "House or street is required."),
  line2: z.string().optional(),
  city: z.string().min(2, "Enter city."),
  state: z.string().min(2, "Enter state."),
  pincode: z.string().min(5, "Enter pincode."),
  notes: z.string().optional(),
});

const adminProductSchema = z.object({
  name: z.string().min(3, "Name is required."),
  category: z.enum(["Guppy", "Betta", "Polar Parrot", "Others"]),
  price: z.coerce.number().min(1, "Price is required."),
  mrp: z.coerce.number().min(1, "MRP is required."),
  stock: z.coerce.number().min(0, "Stock cannot be negative."),
  badge: z.string().optional(),
  imageUrl: z.string().optional(),
  description: z.string().min(12, "Add a richer description."),
  highlights: z.string().min(3, "Provide comma-separated highlights."),
});

type AuthFormValues = z.infer<typeof authSchema>;
type CheckoutFormValues = z.infer<typeof checkoutSchema>;
type AdminProductValues = z.infer<typeof adminProductSchema>;

const categoryThemes: Record<
  Product["category"],
  {
    tint: string;
    soft: string;
    ring: string;
    accent: string;
    spotlight: string;
  }
> = {
  Guppy: {
    tint: "from-slate-100/90 via-white to-slate-50/90",
    soft: "bg-slate-100 text-slate-600 border-slate-200",
    ring: "border-slate-200",
    accent: "text-slate-500",
    spotlight: "from-slate-100 via-transparent to-transparent",
  },
  Betta: {
    tint: "from-slate-100/90 via-white to-slate-50/90",
    soft: "bg-slate-100 text-slate-600 border-slate-200",
    ring: "border-slate-200",
    accent: "text-slate-500",
    spotlight: "from-slate-100 via-transparent to-transparent",
  },
  "Polar Parrot": {
    tint: "from-slate-100/90 via-white to-slate-50/90",
    soft: "bg-slate-100 text-slate-600 border-slate-200",
    ring: "border-slate-200",
    accent: "text-slate-500",
    spotlight: "from-slate-100 via-transparent to-transparent",
  },
  Others: {
    tint: "from-slate-100/90 via-white to-slate-50/90",
    soft: "bg-slate-100 text-slate-600 border-slate-200",
    ring: "border-slate-200",
    accent: "text-slate-500",
    spotlight: "from-slate-100 via-transparent to-transparent",
  },
};

function getCategoryTheme(category: Product["category"]) {
  return categoryThemes[category] ?? categoryThemes.Others;
}

function getCategoryHook(category: Product["category"]) {
  if (category === "Guppy") return "Color pop for active tanks";
  if (category === "Betta") return "Bold solo stars with attitude";
  if (category === "Polar Parrot") return "Statement fish for standout tanks";
  return "Easy picks for mixed aquariums";
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-[11px] uppercase tracking-[0.38em] text-slate-500">
          {eyebrow}
        </p>
        <h2 className="mt-4 text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl">{title}</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
      </div>
      {action}
    </div>
  );
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="bubble-card rounded-[22px] border border-white/10 px-4 py-3">
      <p className="text-xs uppercase tracking-[0.28em] text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className={`${panelClass} overflow-hidden p-0`}>
          <div className="relative h-64 overflow-hidden bg-white/5">
            <div className="absolute inset-y-0 left-0 w-1/2 animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          </div>
          <div className="space-y-4 p-6">
            <div className="h-4 rounded-full bg-white/10" />
            <div className="h-4 w-2/3 rounded-full bg-white/10" />
            <div className="h-12 rounded-2xl bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyPanel({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className={`${panelClass} text-center`}>
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-slate-200 bg-slate-100">
        <AlertTriangle className="h-6 w-6 text-slate-600" />
      </div>
      <h3 className="mt-5 text-2xl font-semibold text-slate-900">{title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

function useProductsData() {
  const [products, setProducts] = useState<Product[]>(sampleProducts);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    try {
      const nextProducts = await listProducts();
      setProducts(nextProducts.length ? nextProducts : sampleProducts);
    } catch {
      toast.error("Could not load live products. Showing sample stock.");
      setProducts(sampleProducts);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  return { products, loading, refresh };
}

function getSafeProductImage(src?: string) {
  if (!src) return "/images/fish/mosaic-blue-guppy.svg";
  if (
    src.startsWith("/") ||
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("data:image/") ||
    src.startsWith("blob:")
  ) {
    return src;
  }
  return "/images/fish/mosaic-blue-guppy.svg";
}

function CommerceImage({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className: string;
}) {
  const [broken, setBroken] = useState(false);
  const safeSrc = broken ? "/images/fish/mosaic-blue-guppy.svg" : getSafeProductImage(src);

  return (
    // Using a raw img here avoids hard failures for user-provided external URLs
    // and lets us swap to a local placeholder when the source is invalid or unavailable.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={safeSrc}
      src={safeSrc}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setBroken(true)}
    />
  );
}

function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const theme = getCategoryTheme(product.category);

  return (
    <motion.article
      layout
      whileHover={{ y: -4 }}
      className={`bubble-card group overflow-hidden rounded-[24px] border ${theme.ring} p-0 transition duration-300 hover:border-slate-300`}
    >
      <div className="relative h-44 overflow-hidden sm:h-48">
        <div className={`absolute inset-0 bg-gradient-to-br ${theme.tint}`} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0),rgba(248,250,252,0.92))]" />
        <Link href={`/products/${product.slug}`} className="absolute inset-0">
          <CommerceImage
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] ${theme.soft}`}>
            {product.category}
          </span>
          {product.badge ? (
            <span className="rounded-full border border-slate-200 bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-slate-600">
              {product.badge}
            </span>
          ) : null}
          {product.stock === 0 ? (
            <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-red-600">
              Out of stock
            </span>
          ) : null}
        </div>
      </div>

      <div className="space-y-3 p-4 sm:p-4.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/products/${product.slug}`} className="block text-lg font-semibold leading-tight text-slate-900 transition hover:text-slate-700">
              {product.name}
            </Link>
            <p className={`mt-1.5 text-xs ${theme.accent}`}>{getCategoryHook(product.category)}</p>
          </div>
          <div className="market-chip shrink-0 rounded-[16px] border border-slate-200 px-2.5 py-1.5 text-right">
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Stock</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{product.stock}</p>
          </div>
        </div>

        <p className="line-clamp-2 text-xs leading-6 text-slate-600">{product.description}</p>

        <div className="flex flex-wrap gap-2">
          {product.highlights.slice(0, 2).map((item) => (
            <span key={item} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-600">
              {item}
            </span>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-[0.24em] text-slate-400">Price</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">{formatCurrency(product.price)}</p>
            <p className="mt-1 text-[11px] text-slate-500">MRP {formatCurrency(product.mrp)}</p>
          </div>
          <button
            type="button"
            disabled={product.stock === 0}
            onClick={() => {
              addItem(product);
              toast.success(`${product.name} added to cart.`);
            }}
            className="inline-flex h-10 items-center justify-center rounded-full bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to cart
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function loadRazorpayScript() {
  return new Promise<boolean>((resolve) => {
    if ((window as Window & { Razorpay?: unknown }).Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function HomeShowcase({ products }: { products: Product[] }) {
  const showcaseProducts = products.length ? products.slice(0, 5) : sampleProducts.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeProduct = showcaseProducts[activeIndex] ?? sampleProducts[0];
  const sideCards = showcaseProducts
    .filter((_, index) => index !== activeIndex)
    .slice(0, 2);

  const baseTags = showcaseProducts.flatMap((product) => [
    product.badge || `${product.category} pick`,
    ...product.highlights.slice(0, 1),
  ]);

  const tankTags = Array.from(
    new Set([
      "Fresh tank drops",
      "Beginner friendly picks",
      "Seller-ready stock",
      ...baseTags,
    ])
  ).slice(0, 8);

  const activeTheme = getCategoryTheme(activeProduct.category);

  useEffect(() => {
    if (showcaseProducts.length <= 1) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % showcaseProducts.length);
    }, 4200);

    return () => window.clearInterval(interval);
  }, [showcaseProducts.length]);

  return (
    <section className={`${panelClass} mx-auto max-w-6xl overflow-hidden p-2.5 sm:p-3`}>
      <div className="grid gap-3 xl:grid-cols-[1.35fr_0.62fr]">
        <motion.div
          key={activeProduct.id}
          initial={{ opacity: 0.4, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className={`relative min-h-[210px] overflow-hidden rounded-[24px] border ${activeTheme.ring} bg-white sm:min-h-[250px] lg:min-h-[290px] xl:min-h-[320px]`}
        >
          <CommerceImage
            src={activeProduct.imageUrl}
            alt={activeProduct.name}
            className="h-full w-full object-cover object-center"
          />
          <div className={`absolute inset-0 bg-gradient-to-br ${activeTheme.tint} opacity-20`} />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.58),rgba(255,255,255,0.12)_52%,rgba(255,255,255,0.44))]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,rgba(255,255,255,0.14),transparent_34%)]" />
          <div className="absolute inset-x-0 bottom-0 top-0 flex flex-col justify-between p-3.5 sm:p-4 lg:p-5">
            <div className="flex items-start justify-between gap-4">
              <div className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.35em] sm:px-4 sm:py-2 sm:text-xs ${activeTheme.soft}`}>
                {activeProduct.category} spotlight
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((current) =>
                      current === 0 ? showcaseProducts.length - 1 : current - 1
                    )
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 transition hover:border-slate-300 hover:text-slate-900 sm:h-11 sm:w-11"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((current) => (current + 1) % showcaseProducts.length)
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 transition hover:border-slate-300 hover:text-slate-900 sm:h-11 sm:w-11"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="max-w-lg">
              <p className="text-[11px] uppercase tracking-[0.36em] text-slate-500 sm:text-sm">Today in demand</p>
              <h1 className="mt-2.5 text-2xl font-semibold leading-tight text-slate-900 sm:text-3xl lg:text-[2.2rem]">{activeProduct.name}</h1>
              <p className="mt-2.5 max-w-lg text-sm leading-6 text-slate-600 sm:text-[15px]">
                {activeProduct.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 sm:mt-4 sm:gap-2.5">
                {activeProduct.highlights.slice(0, 3).map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-slate-200 bg-white/90 px-3 py-1.5 text-xs text-slate-600 sm:px-4 sm:py-2 sm:text-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-5 sm:gap-4">
                <Link
                  href="/products"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-slate-900 px-4.5 text-sm font-semibold text-white transition hover:bg-slate-800 sm:h-11 sm:px-5"
                >
                  Shop now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <div className="market-chip rounded-full border border-slate-200 px-4 py-2">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-slate-400">Live price</p>
                  <p className="mt-1 text-lg font-semibold text-slate-900 sm:text-xl">{formatCurrency(activeProduct.price)}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              {showcaseProducts.map((product, index) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`h-2.5 rounded-full transition ${
                    activeIndex === index ? "w-10 bg-slate-900" : "w-2.5 bg-slate-300"
                  }`}
                  aria-label={`Go to ${product.name}`}
                />
              ))}
            </div>
          </div>
        </motion.div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          {sideCards.map((product) => (
            <motion.div
              key={product.id}
              whileHover={{ y: -4 }}
              className={`group relative min-h-[140px] overflow-hidden rounded-[22px] border ${getCategoryTheme(product.category).ring} bg-white sm:min-h-[145px] xl:min-h-[152px]`}
            >
              <CommerceImage
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
              />
              <div className={`absolute inset-0 bg-gradient-to-br ${getCategoryTheme(product.category).tint} opacity-10`} />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.5))]" />
              <div className="absolute inset-0 flex flex-col justify-end p-3.5 sm:p-4">
                <p className="text-[11px] uppercase tracking-[0.35em] text-slate-500 sm:text-xs">{product.category}</p>
                <h3 className="mt-1.5 text-lg font-semibold text-slate-900 sm:text-xl">{product.name}</h3>
                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-900 sm:text-base">{formatCurrency(product.price)}</p>
                  <Link
                    href="/products"
                    className="inline-flex h-8 items-center justify-center rounded-full bg-slate-900 px-3.5 text-xs font-semibold text-white transition hover:bg-slate-800 sm:h-9 sm:text-sm"
                  >
                    Shop now
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-[22px] border border-slate-200 bg-white px-2 py-2.5 sm:mt-4 sm:px-3 sm:py-3">
        <div className="flex gap-2 overflow-x-auto pb-1 sm:gap-3">
          {tankTags.map((tag) => (
            <span
              key={tag}
              className="market-chip whitespace-nowrap rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 sm:px-4 sm:py-2 sm:text-sm"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomePageContent() {
  const { products, loading } = useProductsData();

  const featuredProducts = useMemo(() => {
    const livePicks = products.filter((product) => product.featured || product.stock > 0);
    return (livePicks.length ? livePicks : products).slice(0, 4);
  }, [products]);

  const categoryStats = useMemo(
    () =>
      productCategories
        .filter((category) => category !== "All")
        .map((category) => ({
          category,
          count: products.filter((product) => product.category === category).length,
          description: getCategoryHook(category),
          names: products
            .filter((product) => product.category === category)
            .slice(0, 2)
            .map((product) => product.name),
        })),
    [products]
  );

  return (
    <div className="space-y-12">
      <HomeShowcase products={products} />

      <section className={panelClass}>
        <SectionHeading
          eyebrow="Tank Zones"
          title="Pick fish by vibe, color, and tank style"
          description="Your current stock already tells the story, so each category block highlights what is live in Firestore right now instead of generic store copy."
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {categoryStats.map((item, index) => (
            <motion.div
              key={item.category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className={`bubble-card rounded-[24px] border ${getCategoryTheme(item.category).ring} p-5`}
            >
              <div className="market-chip inline-flex rounded-full border border-slate-200 p-3">
                <Waves className="h-5 w-5 text-slate-500" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-slate-900">{item.category}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {item.names.length ? (
                  item.names.map((name) => (
                    <span key={name} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600">
                      {name}
                    </span>
                  ))
                ) : (
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-400">
                    Waiting for new stock
                  </span>
                )}
              </div>
              <p className="mt-5 text-sm font-medium text-slate-500">{item.count} live items</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className={panelClass}>
        <SectionHeading
          eyebrow="Hot Right Now"
          title="Fish cards that feel like a real hobby shop, not a dashboard"
          description="These picks use your current product photos, stock, price, and category data, then present them in a more fun, collectible storefront style."
          action={<Link href="/products" className="inline-flex items-center text-sm font-semibold text-slate-700 transition hover:text-slate-900">View full catalog<ArrowRight className="ml-2 h-4 w-4" /></Link>}
        />
        {loading ? (
          <SkeletonGrid />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        {[
          { title: "Farm-selected fish", description: "Stock pages now feel more like collectible listings, while still staying clear and easy to buy from.", icon: ShieldCheck },
          { title: "Mobile-first browsing", description: "The hero, cards, and filters stay compact so teenagers and hobby buyers can scroll fast on phones.", icon: Truck },
          { title: "Live-data styling", description: "Category chips, fish names, images, and pricing all react to the current Firestore products you actually sell.", icon: Sparkles },
        ].map((item) => (
          <div key={item.title} className={`${panelClass} bubble-card`}>
            <div className="market-chip inline-flex rounded-full border border-slate-200 p-3">
              <item.icon className="h-5 w-5 text-slate-500" />
            </div>
            <h3 className="mt-5 text-xl font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

export function ProductsPageContent() {
  const { products, loading } = useProductsData();
  const [category, setCategory] = useState<(typeof productCategories)[number]>("All");
  const [sortBy, setSortBy] = useState("featured");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = deferredSearch.trim().toLowerCase();
    const nextProducts = products
      .filter((product) => category === "All" || product.category === category)
      .filter((product) => !normalizedSearch || product.name.toLowerCase().includes(normalizedSearch) || product.category.toLowerCase().includes(normalizedSearch) || product.description.toLowerCase().includes(normalizedSearch));

    if (sortBy === "price-low") return [...nextProducts].sort((left, right) => left.price - right.price);
    if (sortBy === "price-high") return [...nextProducts].sort((left, right) => right.price - left.price);
    if (sortBy === "name") return [...nextProducts].sort((left, right) => left.name.localeCompare(right.name));
    return [...nextProducts].sort((left, right) => Number(right.featured) - Number(left.featured));
  }, [category, deferredSearch, products, sortBy]);

  return (
    <div className="space-y-8">
      <section className={panelClass}>
        <SectionHeading
          eyebrow="Catalog"
          title="Scroll the fish wall and filter what matches your tank"
          description="The UX stays the same, but the visuals now feel closer to a hobby store feed with brighter chips, cleaner cards, and live category-driven browsing."
        />
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.5fr]">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search fish, category, or care style" className={`${fieldClass} pl-11`} />
          </label>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className={fieldClass}>
            <option value="featured">Featured first</option>
            <option value="price-low">Price: Low to high</option>
            <option value="price-high">Price: High to low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          {productCategories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                category === item
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-300">
            Showing <span className="font-semibold text-slate-900">{filteredProducts.length}</span> product{filteredProducts.length === 1 ? "" : "s"}
          </p>
          {!isFirebaseConfigured ? (
            <p className="market-chip rounded-full border border-slate-200 px-3 py-1 text-[11px] uppercase tracking-[0.25em] text-slate-500">
              Demo data until Firebase is connected
            </p>
          ) : null}
        </div>
        {loading ? (
          <SkeletonGrid />
        ) : filteredProducts.length ? (
          <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <EmptyPanel
            title="No fish matched that filter"
            description="Try another category, clear the search term, or switch the price sort to rediscover available stock."
            action={<button type="button" onClick={() => { setCategory("All"); setSearch(""); setSortBy("featured"); }} className="inline-flex h-11 items-center justify-center rounded-full bg-slate-900 px-5 text-sm font-semibold text-white">Reset filters</button>}
          />
        )}
      </section>
    </div>
  );
}

export function ProductDetailContent({ slug }: { slug: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState("");
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    void (async () => {
      const nextProduct = await getProductBySlug(slug);
      setProduct(nextProduct);
      setSelectedImage(nextProduct?.imageUrl ?? "");
      setLoading(false);
    })();
  }, [slug]);

  if (loading) return <SkeletonGrid />;

  if (!product) {
    return <EmptyPanel title="Fish not found" description="This listing may have been removed or the URL is incorrect. Head back to the catalog to continue shopping." action={<Link href="/products" className="inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-cyan via-sky-400 to-orange-300 px-5 text-sm font-semibold text-slate-950">Back to catalog</Link>} />;
  }

  const relatedProducts = sampleProducts.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3);

  return (
    <div className="space-y-8">
      <section className={`${panelClass} overflow-hidden`}>
        <div className="grid gap-8 lg:grid-cols-[1fr_0.95fr]">
          <div className="space-y-4">
            <div className="relative h-[340px] overflow-hidden rounded-[28px] border border-white/10 bg-white/5 sm:h-[420px]">
              <CommerceImage src={selectedImage || product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {product.gallery.map((image) => (
                <button key={image} type="button" onClick={() => setSelectedImage(image)} className={`relative h-24 overflow-hidden rounded-2xl border ${selectedImage === image ? "border-cyan shadow-neon" : "border-white/10"} bg-white/5`}>
                  <CommerceImage src={image} alt={product.name} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="inline-flex rounded-full border border-cyan/20 bg-cyan/10 px-3 py-1 text-xs uppercase tracking-[0.45em] text-cyan/70">{product.category}</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">{product.name}</h1>
            <p className="mt-5 text-base leading-8 text-slate-300">{product.description}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              {product.highlights.map((highlight) => (
                <span key={highlight} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">{highlight}</span>
              ))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <StatChip label="Selling price" value={formatCurrency(product.price)} />
              <StatChip label="Category" value={product.category} />
              <StatChip label="Stock" value={product.stock > 0 ? `${product.stock} available` : "Out of stock"} />
            </div>

            <div className="bubble-card mt-8 rounded-[24px] border border-white/10 p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-400">Availability</p>
                  <p className={`mt-2 text-lg font-semibold ${product.stock > 0 ? "text-emerald-300" : "text-coral"}`}>
                    {product.stock > 0 ? `${product.stock} fish ready to ship` : "Out of stock"}
                  </p>
                </div>
                <button type="button" disabled={product.stock === 0} onClick={() => { addItem(product); toast.success(`${product.name} added to cart.`); }} className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-cyan via-sky-400 to-orange-300 px-6 text-sm font-semibold text-slate-950 transition hover:shadow-neon disabled:cursor-not-allowed disabled:opacity-50">
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Add to cart
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={panelClass}>
        <SectionHeading eyebrow="Related Stock" title="More fish with the same tank energy" description="Customers can keep exploring similar fish lines without losing the playful, image-first browsing experience." />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}

export function CartPageContent() {
  const items = useCartStore((state) => state.items);
  const hydrated = useCartStore((state) => state.hydrated);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal > 1499 ? 0 : 99;
  const total = subtotal + deliveryFee;

  if (!hydrated) return <SkeletonGrid />;

  if (!items.length) {
    return <EmptyPanel title="Your aquarium cart is empty" description="Browse the live catalog, add a few premium fish, and come back here to finish checkout." action={<Link href="/products" className="inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-cyan via-sky-400 to-orange-300 px-5 text-sm font-semibold text-slate-950">Start shopping</Link>} />;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <section className={`${panelClass} space-y-4`}>
        <SectionHeading eyebrow="Cart" title="Your fish basket is ready to go" description="Adjust counts, remove picks, and head to checkout without losing the fast mobile flow." action={<button type="button" onClick={() => clearCart()} className="inline-flex h-11 items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 text-sm font-semibold text-white transition hover:border-coral/60 hover:bg-rose-400/10 hover:text-coral">Clear cart</button>} />

        {items.map((item) => (
          <motion.div key={item.id} layout className="bubble-card rounded-[24px] border border-white/10 p-4">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative h-32 w-full overflow-hidden rounded-2xl border border-white/10 sm:w-40">
                <CommerceImage src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-cyan/60">{item.category}</p>
                    <h3 className="mt-2 text-xl font-semibold text-white">{item.name}</h3>
                    <p className="mt-2 text-sm text-slate-300">{formatCurrency(item.price)} each</p>
                  </div>
                  <button type="button" onClick={() => removeItem(item.id)} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:border-coral/60 hover:bg-rose-400/10 hover:text-coral">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="inline-flex items-center rounded-full border border-white/10 bg-slate-950/60 p-1">
                    <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/10">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-10 text-center text-sm font-semibold text-white">{item.quantity}</span>
                    <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/10">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-lg font-semibold text-white">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </section>

      <aside className={`${panelClass} h-fit`}>
        <h2 className="text-2xl font-semibold text-white">Order summary</h2>
        <div className="mt-6 space-y-4 text-sm text-slate-300">
          <div className="flex items-center justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
          <div className="flex items-center justify-between"><span>Delivery</span><span>{deliveryFee === 0 ? "Free" : formatCurrency(deliveryFee)}</span></div>
          <div className="border-t border-white/10 pt-4 text-base font-semibold text-white">
            <div className="flex items-center justify-between"><span>Total</span><span>{formatCurrency(total)}</span></div>
          </div>
        </div>

        <Link href="/checkout" className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-cyan via-sky-400 to-orange-300 px-5 text-sm font-semibold text-slate-950 transition hover:shadow-neon">
          Proceed to checkout
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </aside>
    </div>
  );
}

export function CheckoutPageContent() {
  const router = useRouter();
  const { user, profile, enabled } = useAuth();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const [processing, setProcessing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal > 1499 ? 0 : 99;
  const total = subtotal + deliveryFee;

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: profile?.displayName || "",
      email: profile?.email || "",
      phone: profile?.phone || "",
      line1: "",
      line2: "",
      city: "",
      state: "",
      pincode: "",
      notes: "",
    },
  });

  useEffect(() => {
    form.reset((current) => ({
      ...current,
      fullName: profile?.displayName || current.fullName || "",
      email: profile?.email || current.email || "",
      phone: profile?.phone || current.phone || "",
    }));
  }, [form, profile]);

  if (confirmedOrder) {
    return (
      <div className={`${panelClass} max-w-3xl`}>
        <div className="inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 p-3">
          <CheckCircle2 className="h-6 w-6 text-emerald-300" />
        </div>
        <h1 className="mt-5 text-4xl font-semibold text-white">Order confirmed</h1>
        <p className="mt-3 text-sm leading-7 text-slate-300">Payment was completed and your order summary has been stored. If EmailJS is configured, the customer bill request has also been triggered.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <StatChip label="Order ID" value={confirmedOrder.id} />
          <StatChip label="Items" value={`${confirmedOrder.items.length}`} />
          <StatChip label="Total" value={formatCurrency(confirmedOrder.total)} />
        </div>
        <div className="bubble-card mt-8 rounded-[24px] border border-white/10 p-5">
          <h2 className="text-xl font-semibold text-white">Shipping summary</h2>
          <p className="mt-3 text-sm text-slate-300">{confirmedOrder.shippingAddress.fullName}</p>
          <p className="mt-1 text-sm text-slate-300">{confirmedOrder.shippingAddress.line1}</p>
          <p className="mt-1 text-sm text-slate-300">{confirmedOrder.shippingAddress.city}, {confirmedOrder.shippingAddress.state} {confirmedOrder.shippingAddress.pincode}</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/products" className="inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-cyan via-sky-400 to-orange-300 px-5 text-sm font-semibold text-slate-950">Continue shopping</Link>
          <Link href="/" className="inline-flex h-11 items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 text-sm font-semibold text-white transition hover:border-cyan/60 hover:bg-white/5">Back home</Link>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return <EmptyPanel title="Checkout needs items first" description="Add some fish to cart before moving into the address and payment flow." action={<Link href="/products" className="inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-cyan via-sky-400 to-orange-300 px-5 text-sm font-semibold text-slate-950">Browse products</Link>} />;
  }

  async function finalizeOrder(paymentPayload: { razorpayOrderId: string; razorpayPaymentId: string }, values: CheckoutFormValues) {
    if (!user) return;

    const order: Order = {
      id: `GF-${Date.now()}`,
      userId: user.uid,
      items,
      subtotal,
      deliveryFee,
      total,
      paymentStatus: "paid",
      paymentMethod: "razorpay",
      shippingAddress: values,
      createdAt: new Date().toISOString(),
      razorpayOrderId: paymentPayload.razorpayOrderId,
      razorpayPaymentId: paymentPayload.razorpayPaymentId,
    };

    await saveOrder(order);
    clearCart();
    setConfirmedOrder(order);
    void fetch("/api/email/order-confirmation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) }).catch(() => null);
    toast.success("Payment completed and order saved.");
  }

  const submitOrder = form.handleSubmit(async (values) => {
    if (!user) {
      router.push("/login?redirect=/checkout");
      return;
    }

    setProcessing(true);
    try {
      const createOrderResponse = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, shippingAddress: values, subtotal, deliveryFee, total }),
      });

      if (!createOrderResponse.ok) throw new Error("Unable to create Razorpay order.");

      const paymentOrder = (await createOrderResponse.json()) as { orderId: string; amount: number; currency: string; key: string; isMock?: boolean };

      if (paymentOrder.isMock) {
        await finalizeOrder({ razorpayOrderId: paymentOrder.orderId, razorpayPaymentId: `mock_${Date.now()}` }, values);
        return;
      }

      const razorpayLoaded = await loadRazorpayScript();
      if (!razorpayLoaded) throw new Error("Razorpay checkout script failed to load.");

      const RazorpayCheckout = (window as Window & { Razorpay?: new (options: Record<string, unknown>) => { open: () => void } }).Razorpay;
      if (!RazorpayCheckout) throw new Error("Razorpay checkout is unavailable.");

      const instance = new RazorpayCheckout({
        key: paymentOrder.key,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: "PY Guppy Farm",
        description: "Premium ornamental fish order",
        image: "/images/brand/guppy.jpeg",
        order_id: paymentOrder.orderId,
        prefill: { name: values.fullName, email: values.email, contact: values.phone },
        theme: { color: "#00d5ff" },
        handler: async (response: Record<string, string>) => {
          const verifyResponse = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });

          const verifyPayload = (await verifyResponse.json()) as { verified: boolean };
          if (!verifyPayload.verified) {
            toast.error("Payment verification failed.");
            return;
          }

          await finalizeOrder({ razorpayOrderId: response.razorpay_order_id, razorpayPaymentId: response.razorpay_payment_id }, values);
        },
      });

      instance.open();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Checkout failed.");
    } finally {
      setProcessing(false);
    }
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <section className={panelClass}>
        <SectionHeading eyebrow="Checkout" title="Address, phone, and payment in one fast flow" description="The buying journey stays clean, but the visuals now feel more like a modern fish store than a plain form page." />
        {!enabled ? <div className="mb-6 rounded-[24px] border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">Firebase isn&apos;t configured yet, so checkout will run in demo mode until you add your environment variables.</div> : null}
        {!user ? <div className="mb-6 rounded-[24px] border border-cyan/30 bg-cyan/10 p-4 text-sm text-cyan">Sign in before paying so orders can be saved under the correct customer profile.</div> : null}

        <form onSubmit={submitOrder} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">Full name</label>
              <input {...form.register("fullName")} className={fieldClass} />
              <p className="mt-2 text-xs text-coral">{form.formState.errors.fullName?.message}</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">Phone</label>
              <input {...form.register("phone")} className={fieldClass} />
              <p className="mt-2 text-xs text-coral">{form.formState.errors.phone?.message}</p>
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Email</label>
            <input {...form.register("email")} className={fieldClass} />
            <p className="mt-2 text-xs text-coral">{form.formState.errors.email?.message}</p>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Address line 1</label>
            <input {...form.register("line1")} className={fieldClass} />
            <p className="mt-2 text-xs text-coral">{form.formState.errors.line1?.message}</p>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Address line 2</label>
            <input {...form.register("line2")} className={fieldClass} />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">City</label>
              <input {...form.register("city")} className={fieldClass} />
              <p className="mt-2 text-xs text-coral">{form.formState.errors.city?.message}</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">State</label>
              <input {...form.register("state")} className={fieldClass} />
              <p className="mt-2 text-xs text-coral">{form.formState.errors.state?.message}</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">Pincode</label>
              <input {...form.register("pincode")} className={fieldClass} />
              <p className="mt-2 text-xs text-coral">{form.formState.errors.pincode?.message}</p>
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Delivery notes</label>
            <textarea {...form.register("notes")} className={areaClass} />
          </div>
          <button type="submit" disabled={processing} className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-cyan via-sky-400 to-orange-300 px-6 text-sm font-semibold text-slate-950 transition hover:shadow-neon disabled:cursor-not-allowed disabled:opacity-60">
            {processing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CreditCard className="mr-2 h-4 w-4" />}
            Pay with Razorpay
          </button>
        </form>
      </section>

      <aside className={`${panelClass} h-fit`}>
        <h2 className="text-2xl font-semibold text-white">Checkout summary</h2>
        <div className="mt-6 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="bubble-card flex items-center justify-between gap-4 rounded-2xl border border-white/10 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-white">{item.name}</p>
                <p className="text-xs text-slate-400">{item.quantity} x {formatCurrency(item.price)}</p>
              </div>
              <p className="text-sm font-semibold text-white">{formatCurrency(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 space-y-4 border-t border-white/10 pt-4 text-sm text-slate-300">
          <div className="flex items-center justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
          <div className="flex items-center justify-between"><span>Delivery</span><span>{deliveryFee === 0 ? "Free" : formatCurrency(deliveryFee)}</span></div>
          <div className="flex items-center justify-between text-base font-semibold text-white"><span>Total</span><span>{formatCurrency(total)}</span></div>
        </div>
      </aside>
    </div>
  );
}

export function AboutPageContent() {
  return (
    <div className="space-y-8">
      <section className={`${panelClass} overflow-hidden p-0`}>
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative min-h-[340px] overflow-hidden rounded-[28px] lg:m-6">
            <Image src="/images/brand/guppy.jpeg" alt="PY Guppy Farm" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 45vw" />
          </div>
          <div className="px-6 pb-8 pt-2 lg:px-0 lg:pr-8 lg:pt-8">
            <p className="text-xs uppercase tracking-[0.45em] text-cyan/70">About the farm</p>
            <h1 className="mt-4 text-4xl font-semibold text-white">A terrace fish farm built for people who actually get excited about colors, tails, and live stock drops.</h1>
            <p className="mt-5 text-base leading-8 text-slate-300">PY Guppy Farm started from hobby energy first: raising healthy fish, tracking color lines, and sharing standout picks with local fish lovers and repeat resellers.</p>
            <p className="mt-4 text-base leading-8 text-slate-300">The website now follows that same mood with bright cards, real images, live price visibility, and easier browsing for young hobbyists who shop on mobile.</p>
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {[
          "Healthy fish selection with careful observation before listing.",
          "Water quality, feeding routines, and farm-side handling tuned for consistency.",
          "Simple customer communication through WhatsApp, email, and order summaries.",
        ].map((item) => (
          <div key={item} className={`${panelClass} bubble-card`}>
            <div className="market-chip inline-flex rounded-full border border-cyan/20 p-3">
              <PackageCheck className="h-5 w-5 text-cyan" />
            </div>
            <p className="mt-5 text-sm leading-7 text-slate-300">{item}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

export function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";
  const { enabled, loading, user, login, loginWithGoogle, signup } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (!loading && user) {
      router.replace(redirectTo);
    }
  }, [loading, redirectTo, router, user]);

  const submitAuth = form.handleSubmit(async (values) => {
    try {
      if (mode === "login") {
        await login(values.email, values.password);
        toast.success("Logged in successfully.");
      } else {
        await signup(values.name || "Guppy Farm Customer", values.email, values.password);
        toast.success("Account created successfully.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Authentication failed.");
    }
  });

  return (
    <div className="mx-auto max-w-2xl">
      <div className={panelClass}>
        <p className="text-xs uppercase tracking-[0.45em] text-cyan/70">Authentication</p>
        <h1 className="mt-4 text-4xl font-semibold text-white">{mode === "login" ? "Jump back into the tank" : "Create your fish-buyer account"}</h1>
        <p className="mt-3 text-sm leading-7 text-slate-300">Login is still simple, but the page now fits the same playful storefront vibe as the rest of the site.</p>
        {!enabled ? <div className="mt-6 rounded-[24px] border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">Firebase Authentication isn&apos;t configured yet. Add your environment variables to enable real sign-in.</div> : null}

        <div className="mt-6 inline-flex rounded-full border border-white/10 bg-white/5 p-1">
          {(["login", "signup"] as const).map((item) => (
            <button key={item} type="button" onClick={() => setMode(item)} className={`rounded-full px-5 py-2 text-sm font-semibold transition ${mode === item ? "bg-gradient-to-r from-cyan via-sky-400 to-orange-300 text-slate-950" : "text-slate-300 hover:text-white"}`}>
              {item === "login" ? "Login" : "Signup"}
            </button>
          ))}
        </div>

        <form onSubmit={submitAuth} className="mt-6 space-y-5">
          {mode === "signup" ? (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">Full name</label>
              <input {...form.register("name")} className={fieldClass} />
            </div>
          ) : null}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Email</label>
            <input {...form.register("email")} className={fieldClass} />
            <p className="mt-2 text-xs text-coral">{form.formState.errors.email?.message}</p>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Password</label>
            <input type="password" {...form.register("password")} className={fieldClass} />
            <p className="mt-2 text-xs text-coral">{form.formState.errors.password?.message}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="submit" disabled={form.formState.isSubmitting || !enabled} className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-cyan via-sky-400 to-orange-300 px-6 text-sm font-semibold text-slate-950 transition hover:shadow-neon disabled:cursor-not-allowed disabled:opacity-60">
              {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
              {mode === "login" ? "Login" : "Create account"}
            </button>
            <button type="button" disabled={!enabled} onClick={() => { void loginWithGoogle().then(() => toast.success("Signed in with Google.")).catch((error) => toast.error(error instanceof Error ? error.message : "Google sign-in failed.")); }} className="inline-flex h-12 items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 text-sm font-semibold text-white transition hover:border-cyan/60 hover:bg-white/5 hover:text-cyan disabled:cursor-not-allowed disabled:opacity-60">
              Continue with Google
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminDashboardContent() {
  const { user, isAdmin } = useAuth();
  const { products, loading, refresh } = useProductsData();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isRefreshing, startRefresh] = useTransition();

  const form = useForm<AdminProductValues>({
    resolver: zodResolver(adminProductSchema),
    defaultValues: {
      name: "",
      category: "Guppy",
      price: 0,
      mrp: 0,
      stock: 0,
      badge: "",
      imageUrl: "",
      description: "",
      highlights: "Healthy stock, Farm packed",
    },
  });

  if (!user) {
    return <EmptyPanel title="Admin login required" description="Sign in with your farm owner account first, then promote that user document to role: admin in Firestore." action={<Link href="/login?redirect=/admin/dashboard" className="inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-cyan via-sky-400 to-orange-300 px-5 text-sm font-semibold text-slate-950">Go to login</Link>} />;
  }

  if (!isAdmin) {
    return <EmptyPanel title="Admin role not enabled yet" description="After your first sign-in, open the users/{uid} document in Firestore and set role to admin. The dashboard is already wired to unlock automatically after that." />;
  }

  const submitProduct = form.handleSubmit(async (values) => {
    try {
      await createOrUpdateProduct({ ...values, id: editingId || undefined, file: selectedFile });
      toast.success(editingId ? "Product updated." : "Product added.");
      form.reset({ name: "", category: "Guppy", price: 0, mrp: 0, stock: 0, badge: "", imageUrl: "", description: "", highlights: "Healthy stock, Farm packed" });
      setEditingId(null);
      setSelectedFile(null);
      startRefresh(() => {
        void refresh();
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save product.");
    }
  });

  return (
    <div className="grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
      <section className={panelClass}>
        <SectionHeading eyebrow="Admin" title={editingId ? "Update product" : "Add new product"} description="Use a Firebase-friendly form for product data, price updates, stock control, and optional image uploads." />
        {!isFirebaseConfigured ? <div className="mb-6 rounded-[24px] border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">Firebase is not configured yet. You can still preview the form structure, but live saves need environment variables.</div> : null}

        <form onSubmit={submitProduct} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">Fish name</label>
              <input {...form.register("name")} className={fieldClass} />
              <p className="mt-2 text-xs text-coral">{form.formState.errors.name?.message}</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">Category</label>
              <select {...form.register("category")} className={fieldClass}>
                {productCategories.filter((item) => item !== "All").map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">Price</label>
              <input type="number" {...form.register("price")} className={fieldClass} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">MRP</label>
              <input type="number" {...form.register("mrp")} className={fieldClass} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">Stock</label>
              <input type="number" {...form.register("stock")} className={fieldClass} />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Badge</label>
            <input {...form.register("badge")} className={fieldClass} placeholder="Best Seller, Rare Shade, Weekend Offer" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Image URL</label>
            <input {...form.register("imageUrl")} className={fieldClass} placeholder="https:// or /images/fish/..." />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Upload image</label>
            <label className="flex h-24 cursor-pointer items-center justify-center rounded-[24px] border border-dashed border-white/15 bg-white/5 text-sm text-slate-300 transition hover:border-cyan/60 hover:bg-white/5 hover:text-cyan">
              <input type="file" accept="image/*" className="hidden" onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)} />
              <Upload className="mr-2 h-4 w-4" />
              {selectedFile ? selectedFile.name : "Choose product image"}
            </label>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Description</label>
            <textarea {...form.register("description")} className={areaClass} />
            <p className="mt-2 text-xs text-coral">{form.formState.errors.description?.message}</p>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Highlights</label>
            <input {...form.register("highlights")} className={fieldClass} placeholder="Comma separated values" />
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={form.formState.isSubmitting} className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-cyan via-sky-400 to-orange-300 px-6 text-sm font-semibold text-slate-950 transition hover:shadow-neon disabled:cursor-not-allowed disabled:opacity-60">
              {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PackageCheck className="mr-2 h-4 w-4" />}
              {editingId ? "Update fish" : "Add fish"}
            </button>
            <button type="button" onClick={() => { setEditingId(null); setSelectedFile(null); form.reset({ name: "", category: "Guppy", price: 0, mrp: 0, stock: 0, badge: "", imageUrl: "", description: "", highlights: "Healthy stock, Farm packed" }); }} className="inline-flex h-12 items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 text-sm font-semibold text-white transition hover:border-cyan/60 hover:bg-white/5 hover:text-cyan">
              Reset
            </button>
          </div>
        </form>
      </section>

      <section className={panelClass}>
        <SectionHeading eyebrow="Inventory" title="Current live products" description="Select any product to load it into the edit form and push price or stock changes." action={<button type="button" onClick={() => startRefresh(() => void refresh())} className="inline-flex h-11 items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 text-sm font-semibold text-white transition hover:border-cyan/60 hover:bg-white/5 hover:text-cyan">{isRefreshing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-2 h-4 w-4" />}Refresh</button>} />

        {loading ? (
          <SkeletonGrid />
        ) : (
          <div className="space-y-4">
            {products.map((product) => (
              <div key={product.id} className="bubble-card rounded-[24px] border border-white/10 p-4">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="relative h-24 w-full overflow-hidden rounded-2xl border border-white/10 sm:w-28">
                    <CommerceImage src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-cyan/60">{product.category}</p>
                        <h3 className="mt-2 text-lg font-semibold text-white">{product.name}</h3>
                        <p className="mt-1 text-sm text-slate-300">{formatCurrency(product.price)} | Stock {product.stock}</p>
                      </div>
                      <button type="button" onClick={() => { setEditingId(product.id); form.reset({ name: product.name, category: product.category, price: product.price, mrp: product.mrp, stock: product.stock, badge: product.badge || "", imageUrl: product.imageUrl, description: product.description, highlights: product.highlights.join(", ") }); }} className="inline-flex h-10 items-center justify-center rounded-full border border-white/10 bg-white/5 px-4 text-sm font-semibold text-white transition hover:border-cyan/60 hover:bg-white/5 hover:text-cyan">
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
