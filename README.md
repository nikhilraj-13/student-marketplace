# CampusSwap — Second-Hand Marketplace for Students

CampusSwap is a second-hand campus marketplace built with Next.js (App Router), TypeScript, Tailwind CSS, MongoDB + Prisma ORM, NextAuth credentials authentication, and Vercel Blob cloud image storage.

---

## Tech Stack
- **Next.js 16 (App Router)** + TypeScript
- **Tailwind CSS v4**
- **MongoDB** with **Prisma ORM** (MongoDB Atlas free tier or local MongoDB replica set)
- **NextAuth v5** (Email + Password Credentials)
- **Cloud Image Storage** via **Vercel Blob** (`@vercel/blob`), with automatic `/public/uploads` fallback in local dev

---

## Setup & Running Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Copy `.env.example` to `.env` and fill in your MongoDB connection string (including a database name like `/campusswap`) and auth secret:
```bash
cp .env.example .env
```
```env
DATABASE_URL="mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/campusswap?retryWrites=true&w=majority"
AUTH_SECRET="replace-with-a-random-32-byte-secret"
BLOB_READ_WRITE_TOKEN=""
```
*(Tip: generate `AUTH_SECRET` with `openssl rand -base64 32`. Leaving `BLOB_READ_WRITE_TOKEN` empty in local dev automatically saves uploads to `/public/uploads/`.)*

### 3. Push Database Indexes & Generate Prisma Client
```bash
npx prisma generate
npx prisma db push
```

### 4. Seed the Database (5 Users & 20 Listings)
```bash
npx prisma db seed
```

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deploying to Render or Vercel (MongoDB Atlas)

1. **Create a free MongoDB cluster** at [mongodb.com/atlas](https://www.mongodb.com/atlas) (M0 Free Tier).
   - Under **Network Access**, allow access from anywhere (`0.0.0.0/0`) for Render/Vercel serverless IPs.
   - Copy the connection string and make sure it includes the database name before `?` (e.g. `.../campusswap?retryWrites=true&w=majority`).
2. **Push your repository to GitHub.**
3. **Configure your host (Render or Vercel):**
   - **Environment Variables:**
     - `DATABASE_URL` = your MongoDB Atlas URI
     - `AUTH_SECRET` = random string from `openssl rand -base64 32`
     - `BLOB_READ_WRITE_TOKEN` = *(optional on Render with Persistent Disk, required on Vercel serverless via Storage → Blob)*
   - **On Render:**
     - **Build Command:** `npm install && npm run build`
     - **Start Command:** `npx prisma db push && npm run start`
4. **Seed the database once** from your local terminal:
   ```bash
   DATABASE_URL="your-mongodb-atlas-uri" npx prisma db push
   DATABASE_URL="your-mongodb-atlas-uri" npx prisma db seed
   ```

---

## Demo Student Accounts

All 5 seeded accounts use the password: **`password123`**

| Name | Email | Contact Preference |
| :--- | :--- | :--- |
| **Rohan Sharma** | `rohan@campus.edu` | `in-app only` |
| **Ananya Patel** | `ananya@campus.edu` | `email` |
| **Vikram Rao** | `vikram@campus.edu` | `phone` |
| **Priya Nair** | `priya@campus.edu` | `in-app only` |
| **Kabir Mehta** | `kabir@campus.edu` | `email` |

*(The `/login` page includes 1-click buttons to fill any of these demo accounts.)*

---

## Core & Optional Features

1. **Authentication & Protected Routes (`/register`, `/login`, `proxy.ts`)**
   - Email + password sign up/login, navbar badge showing the logged-in user + Log out button, and route protection on `/sell`, `/dashboard/*`, `/favorites`, and `/listings/[id]/edit`.
2. **Product Listings & Cloud Multi-Image Upload (`/sell`, `/listings/[id]/edit`, `/api/upload`)**
   - Categories: `Books`, `Electronics`, `Furniture`, `Stationery`, `Other`
   - Conditions: `New`, `Like New`, `Good`, `Fair`
   - Listing Types: `For Sale`, `Free`, `Exchange` (price optional for Free/Exchange)
   - Upload up to **5 images** per listing to **Vercel Blob** (or `/public/uploads` in local dev) with client-side compression, cover selection, and reordering.
   - Owner-only edit, deactivate/reactivate, delete (including Blob cleanup), and status updates (`Available`, `Reserved`, `Sold`).
3. **Marketplace Discovery (`/`, `/listings/[id]`)**
   - Shareable URL query parameters for search (`?q=...`), category, condition, listing type, min/max price, and sorting (`newest`, `price_asc`, `price_desc`, `relevance`).
   - Listing detail page with interactive multi-image gallery and **Similar items** (same category, closest price).
4. **Seller Profiles (`/sellers/[id]`)**
   - Public profile with name, bio, join date, contact preference (`in-app only`, `email`, `phone`), active listings, and past/sold listing history.
5. **Enquiries, Offers & Notification Bell (`/listings/[id]`, `/dashboard/enquiries`, `/dashboard/notifications`)**
   - Buyers can send structured enquiries with optional offer prices and withdraw `Pending` enquiries.
   - Sellers can Accept (automatically marking `Available` listings as `Reserved`) or Reject with an optional reply note.
   - Header notification bell shows unread count and recent notifications dropdown.
6. **Favorites (`/favorites`)**
   - Save/remove listings via heart buttons. Saved items that are sold, reserved, deactivated, or deleted gracefully show **"No longer available"** instead of crashing.
7. **Unified Dashboard (`/dashboard`)**
   - Summary cards with counts (`Active`, `Reserved`, `Sold`, `Inactive`, `Received Enquiries`, `Sent Enquiries`).
   - Tabs for **My Listings** (`All / Active / Reserved / Sold / Inactive`), **Received Enquiries**, and **Sent Enquiries**, with 1-click quick actions (`Edit`, `Mark sold`, `Deactivate / Reactivate`, `Delete`, `Accept / Reject`, `Withdraw`).
8. **Optional Enhancements Included**
   - **QR Code Sharing:** Every listing page (`/listings/[id]`) includes a **Share QR** modal with a scannable QR code, **Copy link**, and **Download QR** PNG export.
   - **Image Compression on Upload:** Large photos uploaded on `/sell` or `/listings/[id]/edit` are resized and compressed in the browser before upload, displaying the size reduction.
   - **Smart Category Suggestion:** Typing keywords into the listing title automatically suggests a matching category.
   - **Mobile-Responsive & Resilient UX:** Fixed mobile bottom navigation, route-level loading skeletons (`loading.tsx`), friendly empty states, and inline form validation.
