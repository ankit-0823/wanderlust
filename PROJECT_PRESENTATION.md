# Wanderlust - Project Presentation & Code Explanation

Welcome to the **Wanderlust** presentation document! This file is designed to help you present the project, explain the codebase to your peers or professors, and highlight the advanced technical features implemented.

---

## 🎯 1. Project Overview
**Wanderlust** is a full-stack, Airbnb-inspired web application that allows users to explore, rent, and host accommodations around the world. It features a complete booking flow, interactive maps, secure payments, and a highly responsive, modern UI.

**Core Objective**: To build a robust, production-ready marketplace platform demonstrating CRUD operations, authentication, third-party API integration, and modern UI/UX principles.

---

## 🛠️ 2. Tech Stack Explained

### Frontend (Client-Side)
- **EJS (Embedded JavaScript)**: Used for server-side rendering of HTML templates. We used `ejs-mate` to create a DRY (Don't Repeat Yourself) layout structure (`boilerplate.ejs`).
- **Bootstrap 5**: Utilized for the underlying grid system and responsive design.
- **Vanilla CSS (Custom CSS)**: Extensive custom styling utilizing CSS variables, modern techniques like glassmorphism (frosted glass effects), CSS grids, flexbox, and micro-animations to achieve a "premium" feel.
- **Mapbox GL JS**: Renders interactive, high-performance maps using WebGL.

### Backend (Server-Side)
- **Node.js & Express.js**: The core server architecture. Express handles routing, middleware, and request/response lifecycles.
- **MongoDB & Mongoose**: NoSQL database for flexible data storage. Mongoose provides schema validation and relationship mapping between collections (e.g., a Listing has many Reviews).
- **Passport.js**: Handles secure user authentication using the Local Strategy (username and password) with hashed and salted passwords.
- **Multer & Cloudinary**: Middleware for handling `multipart/form-data` (image uploads) and storing those images directly in the cloud.

### APIs & Integrations
- **Razorpay API**: Handles secure payment processing for bookings.
- **Mapbox Geocoding API**: Converts location names (e.g., "New Delhi, India") into geographic coordinates (latitude & longitude) for map rendering.

---

## 📂 3. Architecture & Code Structure

The project follows the **MVC (Model-View-Controller)** architecture to separate concerns and keep the codebase scalable.

### Models (`/models`)
Defines the structure of the data and relationships.
- **`listing.js`**: Stores property details (title, price, location, geometry coordinates, image URL). Links to `User` (owner) and `Review` arrays.
- **`user.js`**: Built with `passport-local-mongoose`. Stores email, username, and secure password hashes.
- **`review.js`**: Stores ratings (1-5) and text comments. Links to `User` (author).
- **`booking.js`**: Tracks reservations. Links to `Listing` and `User`, stores check-in/out dates, amount paid, and Razorpay transaction IDs.

### Controllers (`/controllers`)
Contains the core business logic.
- **`listings.js`**: Handles fetching listings, filtering by search queries, communicating with the Mapbox Geocoding API on listing creation, and saving data.
- **`payments.js`**: Handles the complex logic of creating a Razorpay order, validating the cryptographic signature upon payment success, and saving the final `Booking` document.

### Routes (`/routes`)
Acts as the traffic director.
- Routes are modularized (e.g., `listing.js`, `user.js`, `payment.js`). We use `express.Router()` to mount these logic groups in `app.js`.

### Views (`/views`)
The user interface.
- **`show.ejs`**: The most complex view. It displays the listing details, renders the Mapbox map, loads the review form, and handles the client-side JavaScript for calculating booking totals and initiating the Razorpay checkout modal.

---

## 🧠 4. Advanced Technical Highlights (Presentation Talking Points)

If you are presenting this project, make sure to highlight these specific technical achievements:

### 1. Secure Payment Gateway (Razorpay)
We didn't just build a UI; we implemented actual transactional logic. 
- **How it works**: The client requests an order -> Server generates an Order ID securely via Razorpay API -> Client opens the payment modal -> Client completes payment -> Server verifies the `razorpay_signature` using `crypto` HMAC-SHA256 to prevent tampering before saving the booking.

### 2. Dynamic Geocoding & Mapping
- **How it works**: When a host enters a location, the server calls the Mapbox Geocoding API to convert the string into `[longitude, latitude]`. 
- **Fallback Logic**: We implemented a smart client-side fallback in `map.js`. If a listing's coordinates are missing in the database, the client fetches the coordinates dynamically on page load before rendering the map pin.

### 3. Smart Data Passing (Preventing XSS)
- We avoided putting backend variables directly into `<script>` tags, which can cause injection vulnerabilities. Instead, we use HTML5 `data-*` attributes (e.g., `<div id="listing-data" data-price="<%= listing.price %>">`) to safely pass data from Node.js to client-side JavaScript.

### 4. Middleware & Authorization
- **`isLoggedIn` / `isOwner`**: Custom middleware functions that run before routes. They ensure that unauthenticated users cannot access sensitive routes (like `/bookings`), and that users can only edit or delete listings that they personally created.

---

## 🚀 5. Presentation Flow Suggestion

When presenting, follow this flow:
1. **The Hook**: Show the beautiful homepage and explain the goal (an Airbnb clone with premium UI).
2. **The User Journey**: 
   - Sign up for a new account.
   - Create a new listing (show the image upload and location entry).
   - Show how the map dynamically pins the location.
3. **The Booking Flow**:
   - Act as a traveler. Select check-in/out dates.
   - Click "Book Now" and complete the Razorpay test payment.
   - Navigate to "My Bookings" in the navbar to show the confirmed booking.
4. **Under the Hood**: Open the code and briefly show the MVC structure, highlighting the `payments.js` controller or the `map.js` logic.
