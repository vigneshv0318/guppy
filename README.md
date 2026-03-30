# PY Guppy Farm

Production-ready aquarium-themed e-commerce storefront built with Next.js, Tailwind CSS, Motion, Firebase, Razorpay, and EmailJS.

## What is included

- Modern animated storefront with dark neon aquarium visuals
- Product catalog with search, category filters, sorting, pricing, stock state, and animated cards
- Product detail page with gallery, pricing breakdown, and add-to-cart
- Cart system with persisted local state and optional Firestore sync
- Firebase Authentication with email/password and Google sign-in
- Checkout flow with Razorpay order creation and payment verification routes
- Firestore order persistence and EmailJS order confirmation trigger
- Admin dashboard for adding and updating fish products
- Firebase rules, seed script, and Vercel deployment guidance

## Stack

- Next.js App Router
- React 19
- Tailwind CSS
- Motion for animation
- Firebase Auth, Firestore, Storage
- Zustand for cart state
- Razorpay for payments
- EmailJS for order email

## Project structure

```text
app/
  (shop)/              storefront routes
  (auth)/login         login + signup
  (admin)/dashboard    simple owner dashboard
  api/                 payment + email server routes
components/
  providers.tsx        theme, auth, toaster, cart sync
  site-shell.tsx       header, footer, shared shell
  shop-client.tsx      storefront, checkout, auth, admin UI
context/
  auth-context.tsx     firebase auth state
data/
  sample-products.ts   local fallback catalog
lib/
  firebase/client.ts   firebase web SDK bootstrapping
  data.ts              firestore/storage helpers
  store.ts             Zustand cart store
public/images/
  brand/               logo artwork
  fish/                placeholder product artwork
```

## 1. Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
copy .env.example .env.local
```

3. Start development:

```bash
npm run dev
```

## 2. Firebase setup

1. Create a Firebase project.
2. Enable:
   - Authentication
   - Firestore Database
   - Storage
3. In Authentication:
   - Enable Email/Password
   - Enable Google provider
4. In Project Settings > General:
   - Create a Web App
   - Copy the web config values into `.env.local`
5. In Firestore:
   - Deploy `firestore.rules`
6. In Storage:
   - Deploy `storage.rules`

### Required client env vars

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=
```

### Admin role setup

1. Sign up once in the app.
2. Open Firestore.
3. Go to `users/{uid}` for that account.
4. Set:

```json
{
  "role": "admin"
}
```

That unlocks `/admin/dashboard`.

## 3. Seed sample products

Use a Firebase service account for seeding.

### Required server env vars

```env
FIREBASE_ADMIN_PROJECT_ID=
FIREBASE_ADMIN_CLIENT_EMAIL=
FIREBASE_ADMIN_PRIVATE_KEY=
```

Then run:

```bash
npm run seed
```

## 4. Razorpay integration

1. Create a Razorpay account.
2. Get your test key ID and secret.
3. Add:

```env
NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

4. Checkout uses:
   - `app/api/payments/create-order/route.ts`
   - `app/api/payments/verify/route.ts`

If Razorpay keys are missing, the app automatically falls back to mock payment mode so you can still demo the checkout UX.

## 5. EmailJS integration

1. Create an EmailJS service and template.
2. Add:

```env
EMAILJS_SERVICE_ID=
EMAILJS_TEMPLATE_ID=
EMAILJS_PUBLIC_KEY=
```

3. The app posts order details to:

```text
app/api/email/order-confirmation/route.ts
```

Recommended EmailJS template params:

- `customer_name`
- `customer_email`
- `order_id`
- `order_total`
- `order_items`

## 6. Firestore collections

### `users`

```json
{
  "uid": "user id",
  "email": "customer@example.com",
  "displayName": "Customer Name",
  "role": "customer"
}
```

### `products`

```json
{
  "id": "gf-mosaic-blue",
  "slug": "mosaic-blue-guppy-pair",
  "name": "Mosaic Blue Guppy Pair",
  "category": "Guppy",
  "price": 299,
  "mrp": 399,
  "discount": 25,
  "stock": 18,
  "imageUrl": "/images/fish/mosaic-blue-guppy.svg",
  "description": "Fish description"
}
```

### `orders`

```json
{
  "id": "GF-123456",
  "userId": "firebase uid",
  "paymentStatus": "paid",
  "total": 998
}
```

### `cart`

```json
{
  "userId": "firebase uid",
  "items": []
}
```

## 7. Deploy to Vercel

1. Push the repo to GitHub.
2. Import it into Vercel.
3. Add all environment variables in the Vercel project settings.
4. Deploy.

For production, also update:

```env
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

## 8. Suggested launch checklist

- Replace placeholder fish images with Firebase Storage uploads
- Seed real products into Firestore
- Verify Google sign-in redirect settings
- Test Razorpay in test mode
- Test EmailJS template delivery
- Promote the farm owner account to `admin`
- Run a full mobile QA pass on Vercel preview

## Notes

- Without Firebase env vars, the app still renders using demo product data.
- Without Razorpay keys, checkout uses a mock success path for demo purposes.
- Without EmailJS keys, order email requests are skipped gracefully.
