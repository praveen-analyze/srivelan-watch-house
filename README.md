# Sree Velan Watch House — Budget Watch E-Commerce Platform

A full-stack watch retail store built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **MongoDB (`mongodb` Node.js driver)**, **Google Pay (GPay / UPI) only**, and **AI Watch Advisory**. All watches are priced under ₹5,000.

## Key Features
- **17-Section Storefront**: Announcement bar, sticky mega-menu header, hero carousel, brand roster, Men/Women/Trending edits, brand-tabbed trending watches, featured brand collections, all watches under ₹5,000, shoppable lifestyle feed, brand heritage story, trust pillars, watch servicing form, boutique showrooms, editorial journal, verified reviews, newsletter, and multi-column footer.
- **Shop & Product Detail**: Multi-facet filtering (brand, price/budget, gender, category, movement, strap, case material, dial colour, water resistance, stock), sorting, pagination, pointer-zoom image gallery, technical specifications datasheet, delivery PIN code checker, customer reviews, and JSON-LD `Product` schema.
- **Full E-Commerce & GPay Payments**: Guest & authenticated MongoDB-backed shopping bag, wishlist, coupon validation, **GPay-only** express checkout with UPI deep link, UTR capture, post-payment confirmation, atomic inventory reservation, and order tracking. Razorpay and COD are not offered.
- **MongoDB Session Authentication & Executive Admin Console (`/admin`)**: Password hashing (`crypto.scryptSync`) + MongoDB `sessions` & `profiles` collections with `ADMIN` role enforcement across all 14 admin modules.
- **AI Horology Capabilities**: AI Watch Concierge drawer (`/api/ai/assistant`), AI Natural-Language Smart Search (`/api/ai/smart-search`), and Admin AI Description & SEO Generator (`/api/ai/generate-description`).

## Setup Instructions

1. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and fill in `MONGODB_URI`, `MONGODB_DB`, and optional `GEMINI_API_KEY`. No payment gateway keys are needed — GPay uses a UPI deep link.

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
