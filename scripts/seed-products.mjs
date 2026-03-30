import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const sampleProducts = [
  {
    id: "gf-mosaic-blue",
    slug: "mosaic-blue-guppy-pair",
    name: "Mosaic Blue Guppy Pair",
    category: "Guppy",
    price: 299,
    mrp: 399,
    discount: 25,
    stock: 18,
    imageUrl: "/images/fish/mosaic-blue-guppy.svg",
    gallery: ["/images/fish/mosaic-blue-guppy.svg"],
    description: "An energetic premium guppy pair with radiant fins and aquarium-friendly temperament.",
    highlights: ["Premium pair", "Terrace-bred", "Live-arrival support"],
    badge: "Best Seller",
    featured: true,
  },
  {
    id: "gf-neon-tail",
    slug: "neon-tail-guppy-trio",
    name: "Neon Tail Guppy Trio",
    category: "Guppy",
    price: 449,
    mrp: 549,
    discount: 18,
    stock: 12,
    imageUrl: "/images/fish/neon-tail-guppy.svg",
    gallery: ["/images/fish/neon-tail-guppy.svg"],
    description: "Bright neon tail strain selected for color pop and active movement.",
    highlights: ["Trio pack", "Bright neon tail", "Acclimation guide included"],
    badge: "Collector Pick",
    featured: true,
  },
  {
    id: "bf-crimson-crown",
    slug: "crimson-crown-betta",
    name: "Crimson Crown Betta",
    category: "Betta",
    price: 699,
    mrp: 849,
    discount: 18,
    stock: 8,
    imageUrl: "/images/fish/crimson-betta.svg",
    gallery: ["/images/fish/crimson-betta.svg"],
    description: "Graceful premium betta with flowing fins and strong color saturation.",
    highlights: ["Solo male", "Premium finnage", "Quarantine-ready"],
    featured: true,
  },
  {
    id: "bf-midnight-wave",
    slug: "midnight-wave-betta",
    name: "Midnight Wave Betta",
    category: "Betta",
    price: 749,
    mrp: 899,
    discount: 17,
    stock: 0,
    imageUrl: "/images/fish/midnight-betta.svg",
    gallery: ["/images/fish/midnight-betta.svg"],
    description: "Dark-tone betta with luminous fin edges for showcase aquariums.",
    highlights: ["Show-grade pattern", "Low-stress handling", "Care notes provided"],
    badge: "Rare Shade",
  },
  {
    id: "pp-frost-fin",
    slug: "polar-parrot-frost-fin",
    name: "Polar Parrot Frost Fin",
    category: "Polar Parrot",
    price: 899,
    mrp: 1050,
    discount: 14,
    stock: 6,
    imageUrl: "/images/fish/polar-parrot.svg",
    gallery: ["/images/fish/polar-parrot.svg"],
    description: "Bold statement fish with icy tones and careful conditioning for better adaptability.",
    highlights: ["Premium specimen", "Bold tank centerpiece", "Health monitored"],
    featured: true,
  },
  {
    id: "ot-golden-molly",
    slug: "golden-molly-community-pack",
    name: "Golden Molly Community Pack",
    category: "Others",
    price: 399,
    mrp: 499,
    discount: 20,
    stock: 14,
    imageUrl: "/images/fish/golden-molly.svg",
    gallery: ["/images/fish/golden-molly.svg"],
    description: "Peaceful community pack suited for warm, colorful beginner tanks.",
    highlights: ["Pack of 4", "Beginner-friendly", "Community tank ready"],
  },
  {
    id: "gf-sun-kiss",
    slug: "sun-kiss-guppy-pair",
    name: "Sun Kiss Guppy Pair",
    category: "Guppy",
    price: 279,
    mrp: 349,
    discount: 20,
    stock: 20,
    imageUrl: "/images/fish/sun-kiss-guppy.svg",
    gallery: ["/images/fish/sun-kiss-guppy.svg"],
    description: "Cheerful pair with golden-blue contrast and active swimming behavior.",
    highlights: ["Pair pack", "Bright mixed hues", "Farm selected"],
  },
];

const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!process.env.FIREBASE_ADMIN_PROJECT_ID || !process.env.FIREBASE_ADMIN_CLIENT_EMAIL || !privateKey) {
  console.error("Missing Firebase Admin credentials. Set FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, and FIREBASE_ADMIN_PRIVATE_KEY.");
  process.exit(1);
}

if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey,
    }),
  });
}

const db = getFirestore();

for (const product of sampleProducts) {
  await db.collection("products").doc(product.id).set(product, { merge: true });
}

console.log(`Seeded ${sampleProducts.length} products into Firestore.`);
