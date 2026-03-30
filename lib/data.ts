import type { User } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";

import { sampleProducts } from "@/data/sample-products";
import { db, isFirebaseConfigured, storage } from "@/lib/firebase/client";
import type { CartItem, Order, Product, Product as ProductType, UserProfile } from "@/lib/types";
import { formatDiscount, slugify, wait } from "@/lib/utils";

type ProductFormInput = {
  id?: string;
  name: string;
  category: Product["category"];
  price: number;
  mrp: number;
  stock: number;
  description: string;
  badge?: string;
  imageUrl?: string;
  highlights: string;
  file?: File | null;
};

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .map((item) => stripUndefinedDeep(item))
      .filter((item) => item !== undefined) as T;
  }

  if (value && typeof value === "object") {
    const nextObject = Object.entries(value as Record<string, unknown>).reduce<Record<string, unknown>>(
      (accumulator, [key, entryValue]) => {
        if (entryValue === undefined) {
          return accumulator;
        }

        accumulator[key] = stripUndefinedDeep(entryValue);
        return accumulator;
      },
      {}
    );

    return nextObject as T;
  }

  return value;
}

function sanitizeImageUrl(value?: string) {
  const trimmed = value?.trim();

  if (!trimmed) {
    return "/images/fish/mosaic-blue-guppy.svg";
  }

  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  return "/images/fish/mosaic-blue-guppy.svg";
}

function normalizePricing(priceValue?: number, mrpValue?: number) {
  const rawPrice = Number(priceValue ?? 0);
  const rawMrp = Number(mrpValue ?? 0);

  const safeMrp = rawMrp > 0 ? rawMrp : rawPrice > 0 ? rawPrice : 0;
  const safePrice =
    rawPrice > 0
      ? safeMrp > 0
        ? Math.min(rawPrice, safeMrp)
        : rawPrice
      : safeMrp;

  return {
    price: safePrice,
    mrp: safeMrp || safePrice,
    discount: formatDiscount(safePrice, safeMrp || safePrice),
  };
}

function normalizeCategory(value?: string): Product["category"] {
  const normalized = value?.trim().toLowerCase() ?? "";

  if (normalized.includes("guppy")) {
    return "Guppy";
  }

  if (normalized.includes("betta")) {
    return "Betta";
  }

  if (normalized.includes("polar") || normalized.includes("parrot")) {
    return "Polar Parrot";
  }

  return "Others";
}

function normalizeProduct(id: string, raw: Partial<ProductType>): ProductType {
  const source = raw as Partial<ProductType> & {
    imageurl?: string;
    image?: string;
    image_url?: string;
    galleryUrls?: string[];
    categoryName?: string;
    Category?: string;
  };
  const name = raw.name ?? "Farm Fresh Fish";
  const slug = raw.slug ?? slugify(name);
  const pricing = normalizePricing(raw.price, raw.mrp);
  const imageUrl = sanitizeImageUrl(
    raw.imageUrl ?? source.imageurl ?? source.image ?? source.image_url
  );
  const gallerySource =
    (Array.isArray(raw.gallery) && raw.gallery.length ? raw.gallery : undefined) ??
    (Array.isArray(source.galleryUrls) && source.galleryUrls.length ? source.galleryUrls : undefined) ??
    [imageUrl];

  return {
    id,
    slug,
    name,
    category: normalizeCategory(
      raw.category ?? source.categoryName ?? source.Category
    ),
    price: pricing.price,
    mrp: pricing.mrp,
    discount: pricing.discount,
    stock: Number(raw.stock ?? 0),
    imageUrl,
    gallery: gallerySource.map((item) => sanitizeImageUrl(item)),
    description: raw.description ?? "Healthy ornamental fish from a carefully managed terrace farm.",
    highlights: raw.highlights ?? ["Live fish", "Healthy stock", "Farm packed"],
    badge: raw.badge,
    featured: Boolean(raw.featured),
  };
}

export async function listProducts(): Promise<Product[]> {
  if (!isFirebaseConfigured || !db) {
    await wait(180);
    return sampleProducts;
  }

  const snapshot = await getDocs(collection(db, "products"));

  if (snapshot.empty) {
    return sampleProducts;
  }

  return snapshot.docs.map((item) => normalizeProduct(item.id, item.data() as Product));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isFirebaseConfigured || !db) {
    await wait(120);
    return sampleProducts.find((product) => product.slug === slug) ?? null;
  }

  const snapshot = await getDocs(
    query(collection(db, "products"), where("slug", "==", slug), limit(1))
  );

  if (snapshot.empty) {
    return sampleProducts.find((product) => product.slug === slug) ?? null;
  }

  const match = snapshot.docs[0];
  return normalizeProduct(match.id, match.data() as Product);
}

export async function upsertUserProfile(user: User): Promise<UserProfile> {
  const profile: UserProfile = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    role: "customer",
    createdAt: new Date().toISOString(),
  };

  if (!isFirebaseConfigured || !db) {
    return profile;
  }

  await setDoc(
    doc(db, "users", user.uid),
    stripUndefinedDeep({
      ...profile,
      updatedAt: new Date().toISOString(),
    }),
    { merge: true }
  );

  const snapshot = await getDoc(doc(db, "users", user.uid));
  return snapshot.exists() ? (snapshot.data() as UserProfile) : profile;
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (!isFirebaseConfigured || !db) {
    return null;
  }

  const snapshot = await getDoc(doc(db, "users", uid));
  return snapshot.exists() ? (snapshot.data() as UserProfile) : null;
}

export async function saveUserCart(userId: string, items: CartItem[]) {
  if (!isFirebaseConfigured || !db) {
    return;
  }

  await setDoc(
    doc(db, "cart", userId),
    stripUndefinedDeep({
      userId,
      items,
      updatedAt: new Date().toISOString(),
    }),
    { merge: true }
  );
}

export async function getUserCart(userId: string): Promise<CartItem[]> {
  if (!isFirebaseConfigured || !db) {
    return [];
  }

  const snapshot = await getDoc(doc(db, "cart", userId));
  return snapshot.exists() ? ((snapshot.data().items ?? []) as CartItem[]) : [];
}

export async function saveOrder(order: Order) {
  if (!isFirebaseConfigured || !db) {
    return order;
  }

  await setDoc(doc(db, "orders", order.id), stripUndefinedDeep(order), { merge: true });
  return order;
}

export async function uploadProductImage(file: File, slug: string) {
  if (!storage) {
    throw new Error("Firebase Storage is not configured yet.");
  }

  const assetRef = ref(storage, `products/${slug}-${Date.now()}-${file.name}`);
  await uploadBytes(assetRef, file);
  return getDownloadURL(assetRef);
}

export async function createOrUpdateProduct(input: ProductFormInput): Promise<Product> {
  const slug = slugify(input.name);
  const pricing = normalizePricing(input.price, input.mrp);
  const imageUrl =
    input.file && storage
      ? await uploadProductImage(input.file, slug)
      : sanitizeImageUrl(input.imageUrl);

  const highlights = input.highlights
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const product: Product = {
    id: input.id || slug,
    slug,
    name: input.name,
    category: normalizeCategory(input.category),
    price: pricing.price,
    mrp: pricing.mrp,
    discount: pricing.discount,
    stock: Number(input.stock),
    imageUrl,
    gallery: [imageUrl],
    description: input.description,
    highlights: highlights.length ? highlights : ["Healthy stock", "Farm packed"],
    badge: input.badge || undefined,
    featured: input.category === "Guppy",
  };

  if (!isFirebaseConfigured || !db) {
    return product;
  }

  await setDoc(
    doc(db, "products", product.id),
    {
      ...product,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  return product;
}
