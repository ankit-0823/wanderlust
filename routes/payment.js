const express = require("express");
const router = express.Router();
const { isLoggedIn } = require("../middleware");
const paymentController = require("../controllers/payments");

// Create Razorpay Order
router.post("/create-order", isLoggedIn, paymentController.createOrder);

// Verify Payment
router.post("/verify", isLoggedIn, paymentController.verifyPayment);

// Booking Success Page
router.get("/success/:bookingId", isLoggedIn, paymentController.bookingSuccess);

// User Bookings Page
router.get("/bookings", isLoggedIn, paymentController.getUserBookings);

module.exports = router;
