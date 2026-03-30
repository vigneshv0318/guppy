"use client";

import { useEffect, useRef } from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

import { AuthProvider, useAuth } from "@/context/auth-context";
import { getUserCart, saveUserCart } from "@/lib/data";
import { useCartStore } from "@/lib/store";

function CartSync() {
  const { user, loading } = useAuth();
  const hydrated = useCartStore((state) => state.hydrated);
  const items = useCartStore((state) => state.items);
  const replaceCart = useCartStore((state) => state.replaceCart);
  const hasLoadedRemote = useRef(false);

  useEffect(() => {
    hasLoadedRemote.current = false;

    if (!hydrated || loading || !user) {
      return;
    }

    let cancelled = false;

    void (async () => {
      const remoteItems = await getUserCart(user.uid);
      if (!cancelled && remoteItems.length) {
        replaceCart(remoteItems);
      }
      hasLoadedRemote.current = true;
    })();

    return () => {
      cancelled = true;
    };
  }, [hydrated, loading, replaceCart, user]);

  useEffect(() => {
    if (!hydrated || loading || !user || !hasLoadedRemote.current) {
      return;
    }

    const timeout = window.setTimeout(() => {
      void saveUserCart(user.uid, items);
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [hydrated, items, loading, user]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <AuthProvider>
        <CartSync />
        {children}
        <Toaster
          richColors
          expand
          position="top-right"
          toastOptions={{
            classNames: {
              toast:
                "border border-white/10 bg-slate-950/90 text-slate-100 backdrop-blur-xl",
            },
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}
