# Wanderlust 🌍

Wanderlust is a fully-featured, full-stack web application inspired by Airbnb. It allows users to explore, host, and book stunning accommodations around the world. Built with a modern Node.js stack, it features a premium user interface, secure payment processing, and interactive maps.

## 🌐 Live Demo

**Live URL:** [https://wanderlust-vks4.onrender.com](https://wanderlust-vks4.onrender.com)

> *Note: Hosted on Render's free tier — if the server has been idle for 15 minutes, the first load may take ~50 seconds to wake up.*

---

## ✨ Features

- **User Authentication & Authorization**: Secure signup and login functionality using Passport.js. Route protection ensures only authorized users can create, edit, or delete listings.
- **Explore & Search**: Browse beautiful property listings with an integrated search bar to find destinations by title, location, or country.
- **Interactive Maps**: Powered by Mapbox GL JS, featuring automatic geocoding to accurately pin property locations on the map.
- **Secure Bookings**: Fully functional payment gateway integration using Razorpay, allowing users to securely book their stays.
- **My Bookings Dashboard**: A dedicated user dashboard to track upcoming and past trips with status indicators and payment summaries.
- **Reviews & Ratings**: Logged-in users can leave reviews and star ratings for properties they've visited.
- **Cloud Image Uploads**: Hosts can seamlessly upload property images, securely stored via Cloudinary.
- **Premium UI/UX**: Custom-designed using modern CSS features (glassmorphism, gradients, micro-animations) for a beautiful, responsive, mobile-first experience.

---

## 🛠️ Tech Stack

### Frontend
- **HTML5 & CSS3** (Custom styling, CSS Variables, Flexbox, Grid)
- **EJS (Embedded JavaScript)** templating with `ejs-mate` for layouts
- **Bootstrap 5** for grid structure and responsive utilities
- **Mapbox GL JS** for interactive mapping
- **Razorpay Checkout JS** for client-side payment modals

### Backend
- **Node.js & Express.js**
- **MongoDB** (Database) & **Mongoose** (ODM)
- **Passport.js** (Local Authentication)
- **Multer & Cloudinary** (Image Upload Management)
- **Mapbox SDK** (Server-side Geocoding)
- **Razorpay Node SDK** (Payment processing and cryptographic signature verification)

---

## 🚀 Local Installation & Setup

Follow these steps to run Wanderlust locally on your machine.

### Prerequisites
You will need Node.js and MongoDB installed on your system. You will also need API keys for Cloudinary, Mapbox, and Razorpay.

### 1. Clone the repository
```bash
git clone https://github.com/your-username/wanderlust.git
cd wanderlust
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env` file in the root directory and add your API credentials:

```env
# Cloudinary Credentials (for image uploads)
CLOUD_NAME=your_cloud_name
CLOUD_API_KEY=your_api_key
CLOUD_API_SECRET=your_api_secret

# Mapbox Token (for interactive maps and geocoding)
MAP_TOKEN=your_mapbox_token

# Razorpay Credentials (for payment gateway)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### 4. Database Setup
Ensure MongoDB is running locally on port `27017` (or update the `MONGO_URL` in `app.js`).
Optionally, if there is an `init/` folder with seed data, you can initialize the database:
```bash
node init/index.js
```

### 5. Start the Server
```bash
node app.js
```
The application will start running on `http://localhost:8080`.

---

## 📂 Project Structure

- `app.js` - Main application entry point and server configuration.
- `models/` - Mongoose schemas (Listing, User, Review, Booking).
- `controllers/` - Core business logic for handling requests.
- `routes/` - Express routers for modularizing endpoints.
- `views/` - EJS templates for the user interface.
- `public/` - Static assets (CSS, client-side JavaScript, images).
- `middleware.js` - Custom authentication and validation middleware.

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page if you want to contribute.

## 📝 License
This project is open-source and available under the MIT License.
