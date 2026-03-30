export type FishCategory = "Guppy" | "Betta" | "Polar Parrot" | "Others";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: FishCategory;
  price: number;
  mrp: number;
  discount: number;
  stock: number;
  imageUrl: string;
  gallery: string[];
  description: string;
  highlights: string[];
  badge?: string;
  featured?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
  role?: "admin" | "customer";
  phone?: string;
  createdAt?: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentStatus: "pending" | "paid" | "failed";
  paymentMethod: "razorpay" | "cash-on-call";
  shippingAddress: ShippingAddress;
  createdAt: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
}

export interface CheckoutPayload {
  items: CartItem[];
  shippingAddress: ShippingAddress;
}

export interface PaymentOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  key: string;
  isMock?: boolean;
}
