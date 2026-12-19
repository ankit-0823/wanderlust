# Wanderlust

A full-stack, two-sided vacation rental marketplace with separate Guest and Host experiences, interactive maps, cloud image uploads, and Razorpay test-mode bookings.

## Live Demo

**Live URL:** https://wanderlust-vks4.onrender.com

> **Note:** Hosted on Render's free tier, which spins down after 15 minutes of inactivity. The first page load after sleep can take about a minute while the server wakes up.

---

## Features

### Guest Experience
- **Multi-Field Search:** Search stays by destination, check-in/check-out dates (excluding already-booked properties), and guest count.
- **Category & Trending Filters:** Filter properties across **All Listings**, **Trending**, **Beaches**, **Mountains**, **Cities**, **Castles**, **Camping**, **Farms**, **Arctic**, and **Pools**.
- **Wishlist:** Save and unsave favorite stays with a heart toggle, persisted per user at `/wishlist`.
- **Listing Details & Maps:** View property photos, specs (type, max guests, bedrooms, beds, bathrooms), amenities, check-in/check-out times, cancellation policy, house rules, interactive Mapbox GL map, and nightly price breakdown.
- **Booking with Razorpay (Test Mode):** Reserve available dates with server-side order creation and HMAC-SHA256 signature verification.
- **My Trips:** Track **Upcoming Stays** and **Past & Cancelled Trips** with live status badges at `/trips`.
- **Verified-Stay Reviews:** Guests can leave star ratings and reviews **only** for properties they have booked (and hosts cannot review their own listings).
- **Role Switching:** Switch seamlessly between traveling and hosting from one account.

### Host Experience (`/host`)
- **Dedicated Host Dashboard (`/host`):** Separate layout and navigation with summary cards (Active Listings, Upcoming Bookings, Total Bookings, Total Earnings from paid test payments) and a recent reservations feed.
- **My Listings (`/host/listings`):** Manage owned properties with Edit, Delete, and an **Active / Inactive toggle** (inactive listings are hidden from guests).
- **Reservations (`/host/reservations`):** View all guest bookings for owned properties with guest info, dates, guest count, amount, and status controls (mark Completed or Cancel).
- **Earnings (`/host/earnings`):** Track total paid earnings, completed vs. upcoming payouts, and per-property revenue breakdown.
- **Sectioned Listing Form (`/host/listings/new` & `/host/listings/:id/edit`):** Organised into Basic Info, Photos (Cloudinary), Location (Mapbox geocoding), Pricing, Category & Visibility, and Property Details.
- **Property Details:** Optional property type, max guests, bedrooms, beds, bathrooms, multi-select amenities, house rules, check-in/check-out times, and cancellation policy.

### Security & Reliability
- **Double-Booking Prevention:** Rejects overlapping dates before creating a Razorpay order (so guests are not charged) and re-checks availability on payment verification with idempotency and test-mode refund handling.
- **Server-Side Role-Based Access Control:** Enforced via Express middleware (`isLoggedIn`, `isHost`, `isGuest`, `isOwner`, `isNotListingOwner`, `hasBookedListing`), not just UI visibility.
- **Persistent Sessions:** Express sessions stored in MongoDB via `connect-mongo`.

---

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database & Sessions:** MongoDB with Mongoose, `connect-mongo`
- **Templating & Auth:** EJS (`ejs-mate`), Passport (`passport-local`, `passport-local-mongoose`)
- **Media, Maps & Payments:** Cloudinary (`multer-storage-cloudinary`), Mapbox (`@mapbox/mapbox-sdk` & Mapbox GL JS), Razorpay Node SDK & Checkout

---

## Local Setup

### 1. Clone and install dependencies
```bash
git clone https://github.com/ankit-0823/wanderlust.git
cd wanderlust
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and fill in your own credentials:

```bash
cp .env.example .env
```

Variables read by the application (see `.env.example`):

| Variable | Purpose |
| :--- | :--- |
| `NODE_ENV` | `development` locally, `production` when deployed |
| `PORT` | Server port (defaults to `8080`; injected automatically on Render) |
| `MONGO_URL` | MongoDB connection string (local or MongoDB Atlas) |
| `SESSION_SECRET` | Long random string used to sign session cookies |
| `CLOUD_NAME` | Cloudinary cloud name |
| `CLOUD_API_KEY` | Cloudinary API key |
| `CLOUD_API_SECRET` | Cloudinary API secret |
| `MAP_TOKEN` | Mapbox public access token (`pk.*`) |
| `RAZORPAY_KEY_ID` | Razorpay **Test Mode** key ID (`rzp_test_*`) |
| `RAZORPAY_KEY_SECRET` | Razorpay **Test Mode** key secret |
| `SEED_OWNER_ID` | *(Optional)* Existing host user ObjectId used by `init/index.js` |
| `SEED_HOST_PASSWORD` | *(Optional)* Password for auto-created seed host in `init/index.js` (otherwise generated randomly at runtime) |

### 3. Start the server
```bash
npm start
```
The app runs at `http://localhost:8080`.

*(Optional: run `node init/index.js` once to seed sample listings, or `node scripts/migrate-host-roles.js` to preview promoting existing listing owners to `host`.)*

---

## Demo Accounts

No shared credentials are stored in this repository—create a fresh account directly on the live site:

- **Guest:** sign up with any email
- **Host:** choose `'I want to host my property'` at signup

You can also switch between Guest and Host mode at any time from the navigation bar or Profile page.

---

## Test Payments (Razorpay Test Mode)

All payments on the live deployment run in **Razorpay TEST mode only**—no real money is charged.

- To simulate a successful payment in the Razorpay Checkout modal, select **UPI** and enter the Razorpay test UPI ID: `success@razorpay` (or use Test Netbanking → **Success**).

---

## Screenshots (To Be Added)

Planned screenshots for the `docs/screenshots/` folder:
- Home page with multi-field search and category filters
- Guest listing detail page with amenities, Mapbox map, and booking price breakdown
- My Trips and Wishlist pages
- Host Dashboard (`/host`) with KPI cards and recent reservations
- Host My Listings (`/host/listings`) with Active/Inactive toggle and sectioned Add/Edit form
