const Razorpay = require("razorpay");
const crypto = require("crypto");
const Booking = require("../models/booking");
const Listing = require("../models/listing");

// Lazy-initialize Razorpay instance (created on first use)
let razorpay = null;
function getRazorpay() {
  if (!razorpay) {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpay;
}

// Create Razorpay Order
module.exports.createOrder = async (req, res) => {
  try {
    const { amount, listingId, checkin, checkout, guests } = req.body;

    if (!amount || !listingId || !checkin || !checkout) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Verify listing exists
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ error: "Listing not found" });
    }

    // Create Razorpay order (amount in paise)
    const options = {
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `wl_${Date.now()}_${listingId.slice(-6)}`,
      notes: {
        listingId: listingId,
        userId: req.user._id.toString(),
        checkin: checkin,
        checkout: checkout,
        guests: guests,
      },
    };

    const order = await getRazorpay().orders.create(options);

    res.json({
      success: true,
      order: order,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("Razorpay Order Error:", err);
    res.status(500).json({ error: "Failed to create payment order. Please try again." });
  }
};

// Verify Payment & Create Booking
module.exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      listingId,
      checkin,
      checkout,
      guests,
      totalAmount,
    } = req.body;

    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, error: "Payment verification failed" });
    }

    // Create booking record
    const booking = new Booking({
      listing: listingId,
      user: req.user._id,
      checkIn: new Date(checkin),
      checkOut: new Date(checkout),
      guests: parseInt(guests) || 1,
      totalAmount: totalAmount,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      status: "confirmed",
    });

    await booking.save();

    res.json({
      success: true,
      bookingId: booking._id,
    });
  } catch (err) {
    console.error("Payment Verification Error:", err);
    res.status(500).json({ success: false, error: "Payment verification failed" });
  }
};

// Get Booking Success Page
module.exports.bookingSuccess = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId).populate("listing");
    
    if (!booking) {
      req.flash("error", "Booking not found");
      return res.redirect("/listings");
    }

    res.render("listings/booking-success.ejs", { booking });
  } catch (err) {
    console.error("Booking Success Error:", err);
    req.flash("error", "Something went wrong");
    res.redirect("/listings");
  }
};

// Get User Bookings
module.exports.getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("listing")
      .sort({ createdAt: -1 });
    
    res.render("users/bookings.ejs", { bookings });
  } catch (err) {
    console.error("Fetch Bookings Error:", err);
    req.flash("error", "Failed to fetch your bookings");
    res.redirect("/listings");
  }
};
