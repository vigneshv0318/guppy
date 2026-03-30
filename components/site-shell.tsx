"use client";

import { useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "motion/react";
import {
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  ShoppingBag,
  SunMedium,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/auth-context";
import { siteConfig } from "@/lib/constants";
import { useCartStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Catalog" },
  { href: "/about", label: "About" },
];

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const currentTheme = resolvedTheme === "light" ? "light" : "dark";

  return (
    <button
      type="button"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
    >
      {currentTheme === "dark" ? <SunMedium className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

function NavLink({ href, label, mobile = false }: { href: string; label: string; mobile?: boolean }) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <Link
      href={href}
      className={cn(
        "rounded-full transition-all duration-200",
        active
          ? "bg-slate-900 text-white shadow-[0_10px_24px_rgba(15,23,42,0.14)]"
          : "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
        mobile ? "px-4 py-3 text-lg font-medium" : "px-4 py-2 text-sm font-semibold"
      )}
    >
      {label}
    </Link>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const cartCount = useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));

  const navLinks = useMemo(
    () => (isAdmin ? [...links, { href: "/admin/dashboard", label: "Admin" }] : links),
    [isAdmin]
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f7f7f3] text-slate-900 transition-colors">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.95),transparent_28%),linear-gradient(180deg,#ffffff_0%,#f8fafc_55%,#f1f5f9_100%)]" />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-56 bg-[linear-gradient(180deg,rgba(15,23,42,0.03),transparent)]" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-3 sm:px-5 lg:px-6">
        <header className="sticky top-4 z-40 mt-4">
          <div className="tank-shell flex items-center justify-between gap-4 rounded-[30px] border border-slate-200 px-4 py-3">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-[18px] border border-slate-200">
                <Image src="/images/brand/guppy.jpeg" alt="PY Guppy Farm logo" fill className="object-cover" sizes="48px" priority />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.45em] text-cyan/70">Live stock • hobby picks</p>
                <p className="text-lg font-semibold text-slate-900">{siteConfig.name}</p>
              </div>
            </Link>

            <nav className="hidden items-center gap-2 md:flex">
              {navLinks.map((link) => (
                <NavLink key={link.href} href={link.href} label={link.label} />
              ))}
            </nav>

            <div className="hidden items-center gap-3 md:flex">
              <ThemeToggle />
              <Link
                href="/cart"
                className="relative inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
              >
                <ShoppingBag className="mr-2 h-4 w-4" />
                Cart
                {cartCount > 0 ? (
                  <span className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-cyan px-2 text-xs font-semibold text-slate-950">
                    {cartCount}
                  </span>
                ) : null}
              </Link>

              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    void logout().then(() => toast.success("Signed out successfully."));
                  }}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </button>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <UserRound className="mr-2 h-4 w-4" />
                  Login
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={() => setOpen((current) => !current)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 md:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          <AnimatePresence>
            {open ? (
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="tank-shell mt-3 rounded-[28px] border border-slate-200 p-5 md:hidden"
              >
                <div className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <div key={link.href} onClick={() => setOpen(false)}>
                      <NavLink href={link.href} label={link.label} mobile />
                    </div>
                  ))}
                  <div className="flex items-center gap-3 pt-2">
                    <ThemeToggle />
                    <Link
                      href="/cart"
                      onClick={() => setOpen(false)}
                      className="inline-flex flex-1 items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700"
                    >
                      <ShoppingBag className="mr-2 h-4 w-4" />
                      Cart {cartCount > 0 ? `(${cartCount})` : ""}
                    </Link>
                  </div>
                  {user ? (
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        void logout().then(() => toast.success("Signed out successfully."));
                      }}
                      className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign out
                    </button>
                  ) : (
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-3 font-semibold text-white"
                    >
                      <UserRound className="mr-2 h-4 w-4" />
                      Login
                    </Link>
                  )}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </header>

        <main className="flex-1 py-8">{children}</main>

        <footer className="tank-shell mb-6 mt-12 overflow-hidden rounded-[32px] border border-slate-200 px-6 py-8 text-slate-600">
          <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <p className="text-xs uppercase tracking-[0.45em] text-slate-400">For hobby tanks and resellers</p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-900">Clean, simple fish shopping with real stock and fast browsing.</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600">
                Built for teenagers, hobby keepers, and serious fish sellers who want direct farm stock, quick browsing, and easy WhatsApp follow-up after checkout.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-sm">
                <span className="market-chip rounded-full border border-slate-200 px-4 py-2 text-slate-700">Colorful guppy lines</span>
                <span className="market-chip rounded-full border border-slate-200 px-4 py-2 text-slate-700">Betta showcase picks</span>
                <span className="market-chip rounded-full border border-slate-200 px-4 py-2 text-slate-700">Safe packing support</span>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">Contact</h3>
              <div className="mt-4 space-y-3 text-sm">
                <p>{siteConfig.phone}</p>
                <p>{siteConfig.email}</p>
                <p>{siteConfig.location}</p>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">Follow</h3>
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <Link href={siteConfig.whatsapp} className="rounded-full border border-slate-200 px-4 py-2 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900">
                  WhatsApp
                </Link>
                <Link href={siteConfig.instagram} className="rounded-full border border-slate-200 px-4 py-2 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900">
                  Instagram
                </Link>
                {isAdmin ? (
                  <Link
                    href="/admin/dashboard"
                    className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                  >
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
