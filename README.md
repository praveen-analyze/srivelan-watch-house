# Sree Velan Watch House — Budget Watch Store

A simple online watch shop built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **MongoDB** and **Google Pay (GPay / UPI)** checkout. **Every watch costs between ₹50 and ₹500.**

## Key Features
- **Storefront**: home page with price shortcuts (under ₹100 / ₹200 / ₹300 / ₹500), category tabs (Analog, Digital, Sports, Kids), shop page with filters, product pages, wishlist and cart.
- **Checkout**: guest or signed-in, GPay / UPI deep link. The customer submits the 12-digit UTR after paying; an admin verifies it and marks the order paid. Stock is held for 30 minutes while payment is pending.
- **Delivery charge**: ₹40, free on orders of ₹300 or more (edit in `src/lib/shipping.ts`).
- **Admin console (`/admin`)**: products (price must be ₹50–₹500), stock, orders and payment verification, coupons, banners, enquiries.
- **AI helper**: simple watch suggestions and natural-language search (optional Gemini key).

## Catalogue
Starter watches, categories, banners and the `WELCOME10` coupon live in `src/lib/store-data.ts`. Edit that file, then run `npm run db:seed`.
Running the seed also removes the old luxury starter products and hides any other product priced above ₹500.

## Setup Instructions

1. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and fill in `MONGODB_URI`, `MONGODB_DB`, `UPI_ID` (your GPay/UPI ID), `NEXT_PUBLIC_SITE_URL` and optional `GEMINI_API_KEY`. No payment gateway keys are needed for the default manual GPay flow. To take online payments with automatic order confirmation, also set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and (recommended) `RAZORPAY_WEBHOOK_SECRET`; see `.env.example`.

2. **Seed MongoDB Collections & Indexes**:
   ```bash
   npm run db:seed
   ```

3. **Promote an Admin User**:
   Register an account via `/login`, then promote your profile in MongoDB Compass / `mongosh`:
   ```js
   db.profiles.updateOne({ email: "your-admin@example.com" }, { $set: { role: "ADMIN" } })
   ```

4. **Run Development / Production Server**:
   ```bash
   npm run dev
   ```
