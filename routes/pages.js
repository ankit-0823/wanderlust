const express = require("express");
const router = express.Router();

const PAGES = {
  help: {
    title: "Help Center",
    icon: "fa-circle-question",
    subtitle: "Answers to common questions for guests and hosts on Wanderlust.",
    demoNote: "Wanderlust is a portfolio demo marketplace. Bookings use Razorpay Test Mode only and no real money is charged.",
    sections: [
      {
        heading: "For Guests: Searching & Booking",
        items: [
          "Use the home search bar to filter stays by destination, check-in/check-out dates, and guest count.",
          "Properties with an existing paid booking overlapping your selected dates are automatically hidden from search results and blocked from double-booking.",
          "During checkout, select UPI and enter success@razorpay (or Test Netbanking) to simulate a free test payment.",
          "View all upcoming and past reservations under My Trips (/trips) and leave a review after booking a stay.",
        ],
      },
      {
        heading: "For Hosts: Listing & Managing Properties",
        items: [
          "Sign up with 'I want to host my property' or click 'Become a host' in the navigation bar to open the /host dashboard.",
          "Add photos, location, nightly pricing, category, amenities, house rules, and cancellation policy in the sectioned listing form.",
          "Use the Active / Inactive toggle in My Listings to temporarily hide a property from guest search without deleting it.",
          "Track guest bookings under Reservations (/host/reservations) and test-mode revenue under Earnings (/host/earnings).",
        ],
      },
    ],
  },
  safety: {
    title: "Safety Information",
    icon: "fa-shield-halved",
    subtitle: "How Wanderlust keeps guest and host interactions reliable and transparent.",
    demoNote: "This is a demo booking application built to showcase full-stack marketplace workflows.",
    sections: [
      {
        heading: "Verified-Stay Reviews",
        items: [
          "Reviews are restricted on the server to guests who have a confirmed or completed booking for that specific property.",
          "Hosts are blocked from reviewing their own listings even when switching to traveling mode.",
        ],
      },
      {
        heading: "Role-Based Access & Account Protection",
        items: [
          "Host dashboard routes (/host/*) and listing management endpoints enforce server-side role and ownership checks.",
          "Passwords are salted and hashed with Passport Local Mongoose, and sessions are stored securely in MongoDB.",
        ],
      },
      {
        heading: "Safe Test Payments",
        items: [
          "Payment verification uses server-side Razorpay HMAC-SHA256 signature validation.",
          "All transactions run strictly in Razorpay Test Mode — never enter real card or bank credentials.",
        ],
      },
    ],
  },
  cancellation: {
    title: "Cancellation Options",
    icon: "fa-calendar-xmark",
    subtitle: "Every Wanderlust listing displays one of three clear cancellation policies chosen by its host.",
    demoNote: "Wanderlust is a demo project using Razorpay Test Mode — no real charges or real bank refunds occur.",
    policies: [
      {
        name: "Flexible",
        badgeClass: "bg-success",
        summary: "Full refund up to 24 hours before check-in.",
        details: "Ideal for travelers whose plans might change. Cancel at least 24 hours before the listing's check-in time for a 100% refund of the nightly rate.",
      },
      {
        name: "Moderate",
        badgeClass: "bg-warning text-dark",
        summary: "Full refund up to 5 days before check-in.",
        details: "Balanced protection for both guests and hosts. Cancel at least 5 days prior to check-in for a full refund; cancellations within 5 days receive a 50% refund.",
      },
      {
        name: "Strict",
        badgeClass: "bg-danger",
        summary: "Full refund within 48 hours of booking (if check-in is at least 14 days away).",
        details: "Best for high-demand stays. Guests receive a 50% refund when cancelling at least 7 days before check-in; no refund within 7 days of arrival.",
      },
    ],
    sections: [
      {
        heading: "Double-Booking Protection",
        items: [
          "If two guests attempt to book overlapping dates at the exact same moment, the server blocks the second booking and triggers an automatic test-mode refund so no guest is charged twice.",
        ],
      },
    ],
  },
  contact: {
    title: "Contact Us",
    icon: "fa-envelope",
    subtitle: "Have feedback, questions, or want to connect about this project?",
    demoNote: "Wanderlust is a full-stack portfolio project by Ankit Kumar.",
    contactEmail: "ankit.kmr2719@gmail.com",
    sections: [
      {
        heading: "Project Links",
        links: [
          { label: "GitHub Profile", href: "https://github.com/ankit-0823", external: true, desc: "Explore the source code and other projects." },
          { label: "LinkedIn Profile", href: "https://www.linkedin.com/in/ankit0823", external: true, desc: "Connect professionally on LinkedIn." },
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    icon: "fa-user-shield",
    subtitle: "How information is handled in this Wanderlust demo application.",
    demoNote: "Wanderlust is a demonstration project. Please use demo/test details rather than sensitive personal data.",
    sections: [
      {
        heading: "Information Stored",
        items: [
          "Account data: username, email address, role (guest or host), saved wishlist IDs, and a salted password hash.",
          "Marketplace data: property listings, uploaded listing photos (stored on Cloudinary), reviews, and test-mode booking records.",
        ],
      },
      {
        heading: "Third-Party Services",
        items: [
          "MongoDB Atlas stores application documents and session records.",
          "Cloudinary hosts uploaded listing images, Mapbox renders maps and geocodes locations, and Razorpay handles test-mode checkout.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    icon: "fa-file-contract",
    subtitle: "Usage terms for exploring and testing the Wanderlust demo platform.",
    demoNote: "Wanderlust is a non-commercial demo project. No real accommodations are booked and no real payments are processed.",
    sections: [
      {
        heading: "Demo Usage",
        items: [
          "All listings, reservations, and earnings shown on Wanderlust are for demonstration and testing purposes only.",
          "Users may create guest or host accounts, test listing creation, and simulate bookings using Razorpay Test Mode.",
        ],
      },
      {
        heading: "Content & Conduct",
        items: [
          "Please avoid uploading sensitive personal information, copyrighted material without permission, or inappropriate content.",
          "Demo test listings and test accounts may be periodically cleaned up to keep the showcase tidy.",
        ],
      },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    icon: "fa-cookie-bite",
    subtitle: "Minimal, essential cookies used to keep you signed in.",
    demoNote: "Wanderlust does not run advertising trackers or third-party analytics cookies.",
    sections: [
      {
        heading: "Essential Session Cookie",
        items: [
          "Wanderlust sets a single HTTP-only session cookie (connect.sid) backed by MongoDB via connect-mongo.",
          "This cookie keeps you logged in across page loads, remembers your active Guest/Host mode, and displays one-time flash notifications.",
          "In production, cookies are marked HttpOnly, Secure (HTTPS), and SameSite=Lax with a 7-day expiry.",
        ],
      },
    ],
  },
  sitemap: {
    title: "Sitemap",
    icon: "fa-sitemap",
    subtitle: "Every public page available on Wanderlust.",
    sections: [
      {
        heading: "Explore & Marketplace",
        links: [
          { label: "Home / All Listings", href: "/listings", desc: "Browse and search all active stays." },
          { label: "Trending Destinations", href: "/listings?filter=trending", desc: "Explore stays marked as Trending." },
          { label: "Travel Guides", href: "/travel-guides", desc: "Curated destination and category ideas." },
          { label: "Log In", href: "/login", desc: "Sign in to an existing Guest or Host account." },
          { label: "Sign Up", href: "/signup", desc: "Create a new Guest or Host account." },
        ],
      },
      {
        heading: "Support",
        links: [
          { label: "Help Center", href: "/help", desc: "Guides for guests and hosts." },
          { label: "Safety Information", href: "/safety", desc: "Verified reviews, RBAC, and test-payment safety." },
          { label: "Cancellation Options", href: "/cancellation", desc: "Flexible, Moderate, and Strict policies." },
          { label: "Contact Us", href: "/contact", desc: "Reach the developer by email." },
        ],
      },
      {
        heading: "Legal",
        links: [
          { label: "Privacy Policy", href: "/privacy", desc: "Demo data handling overview." },
          { label: "Terms of Service", href: "/terms", desc: "Demo platform usage terms." },
          { label: "Cookie Policy", href: "/cookies", desc: "Essential session cookie details." },
          { label: "Sitemap", href: "/sitemap", desc: "This page." },
        ],
      },
    ],
  },
  "travel-guides": {
    title: "Travel Guides",
    icon: "fa-map-location-dot",
    subtitle: "Curated getaway ideas — click any guide to filter matching stays on Wanderlust.",
    demoNote: "Demo travel guides linked directly to live Wanderlust filters.",
    guides: [
      {
        title: "Sun-Soaked Beach Escapes",
        category: "Beaches",
        icon: "fa-umbrella-beach",
        desc: "Wake up to ocean views, private terraces, and coastal breezes from Malibu to Greece.",
        href: "/listings?filter=Beaches",
      },
      {
        title: "Alpine & Mountain Retreats",
        category: "Mountains",
        icon: "fa-mountain-sun",
        desc: "Cozy timber cabins, crisp mountain air, and scenic trails across Banff, Aspen, and Montana.",
        href: "/listings?filter=Mountains",
      },
      {
        title: "Iconic City Breaks",
        category: "Cities",
        icon: "fa-city",
        desc: "Design-forward lofts and central apartments in Tokyo, New York, Amsterdam, and Boston.",
        href: "/listings?filter=Cities",
      },
      {
        title: "Historic Castles & Chateaus",
        category: "Castles",
        icon: "fa-chess-rook",
        desc: "Sleep inside centuries-old fortresses and estates in Scotland, France, and Bavaria.",
        href: "/listings?filter=Castles",
      },
      {
        title: "Arctic & Aurora Stays",
        category: "Arctic",
        icon: "fa-snowflake",
        desc: "Glass igloos and ski-in chalets built for snow-covered peaks and northern lights.",
        href: "/listings?filter=Arctic",
      },
      {
        title: "Trending Stays Right Now",
        category: "Trending",
        icon: "fa-fire",
        desc: "Jump straight into the most popular hand-picked stays currently trending on Wanderlust.",
        href: "/listings?filter=trending",
      },
    ],
  },
};

for (const [slug, page] of Object.entries(PAGES)) {
  router.get(`/${slug}`, (req, res) => {
    res.render("pages/info.ejs", { page });
  });
}

module.exports = router;
