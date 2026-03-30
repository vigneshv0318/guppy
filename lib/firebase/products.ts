import { collection, getDocs } from "firebase/firestore";

import { db } from "./client";

function getNumberValue(...values: unknown[]) {
  for (const value of values) {
    const parsed = Number(value);

    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return 0;
}

function getStringValue(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return "";
}

export const getProducts = async () => {
  if (!db) {
    return [];
  }

  const snapshot = await getDocs(collection(db, "products"));

  return snapshot.docs.map((doc) => {
    const data = doc.data() as Record<string, unknown>;
    const mrp = getNumberValue(data.mrp, data.MRP, data.listPrice, data.originalPrice);
    const price = getNumberValue(
      data.price,
      data.Price,
      data.sellingPrice,
      data.salePrice,
      data.offerPrice,
      data.offerprice,
      data.finalPrice
    );

    return {
      id: doc.id,
      ...data,
      name: getStringValue(data.name, data.Name),
      imageurl: getStringValue(data.imageurl, data.imageUrl, data.image, data.image_url),
      price: price || mrp,
      mrp: mrp || price,
    };
  });
};
