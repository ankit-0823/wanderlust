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

// Check if requested dates overlap any existing paid booking for the same listing
async function hasOverlappingBooking(listingId, checkinDate, checkoutDate) {
  const existing = await Booking.findOne({
    listing: listingId,
    status: { $in: ["confirmed", "completed"] },
    checkIn: { $lt: checkoutDate },
    checkOut: { $gt: checkinDate },
  });
  return Boolean(existing);
}

// Create Razorpay Order
module.exports.createOrder = async (req, res) => {
  try {
    const { amount, listingId, checkin, checkout, guests } = req.body;

    if (!amount || !listingId || !checkin || !checkout) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const checkinDate = new Date(checkin);
    const checkoutDate = new Date(checkout);
    if (
      Number.isNaN(checkinDate.getTime()) ||
      Number.isNaN(checkoutDate.getTime()) ||
      checkoutDate <= checkinDate
    ) {
      return res.status(400).json({ error: "Check-out date must be after check-in date." });
    }

    // Verify listing exists and is active
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ error: "Listing not found" });
    }
    if (listing.isActive === false) {
      return res.status(400).json({
        error: "This listing is currently inactive and cannot be booked.",
      });
    }

    // Enforce guest limit if set
    const guestCount = parseInt(guests, 10) || 1;
    if (listing.maxGuests && guestCount > listing.maxGuests) {
      return res.status(400).json({
        error: `This property accommodates up to ${listing.maxGuests} guest${listing.maxGuests > 1 ? "s" : ""}.`,
      });
    }

    // Prevent double booking BEFORE charging
    const overlap = await hasOverlappingBooking(listingId, checkinDate, checkoutDate);
    if (overlap) {
      return res.status(409).json({
        code: "DATES_TAKEN",
        error:
          "Sorry, these dates are already booked for this property. Please choose different dates — you have not been charged.",
      });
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

    // Idempotency guard: avoid duplicate booking if verify is called twice for the same payment
    const existingSamePayment = await Booking.findOne({
      $or: [
        { razorpayPaymentId: razorpay_payment_id },
        { razorpayOrderId: razorpay_order_id },
      ],
    });
    if (existingSamePayment) {
      return res.json({
        success: true,
        bookingId: existingSamePayment._id,
      });
    }

    const checkinDate = new Date(checkin);
    const checkoutDate = new Date(checkout);

    // Race-condition double-booking guard after payment
    const overlap = await hasOverlappingBooking(listingId, checkinDate, checkoutDate);
    if (overlap) {
      // Attempt automatic test-mode refund so the guest is never charged twice
      if (razorpay_payment_id && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
        try {
          await getRazorpay().payments.refund(razorpay_payment_id, {
            notes: { reason: "Dates were booked by another guest before verification" },
          });
        } catch (refundErr) {
          console.error("Test-mode auto-refund notice:", refundErr.message || refundErr);
        }
      }
      return res.status(409).json({
        success: false,
        code: "DATES_TAKEN",
        error:
          "These dates were just taken by another guest. Your booking was not created and your payment will be refunded in test mode (you will not be charged twice).",
      });
    }

    // Create booking record
    const booking = new Booking({
      listing: listingId,
      user: req.user._id,
      checkIn: checkinDate,
      checkOut: checkoutDate,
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

// Get User Bookings (My Trips)
module.exports.getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("listing")
      .sort({ createdAt: -1 });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingBookings = bookings.filter(
      (b) =>
        b.status !== "cancelled" &&
        b.status !== "completed" &&
        new Date(b.checkOut) >= today
    );
    const pastBookings = bookings.filter(
      (b) =>
        b.status === "cancelled" ||
        b.status === "completed" ||
        new Date(b.checkOut) < today
    );

    res.render("users/bookings.ejs", {
      bookings,
      upcomingBookings,
      pastBookings,
    });
  } catch (err) {
    console.error("Fetch Bookings Error:", err);
    req.flash("error", "Failed to fetch your trips");
    res.redirect("/listings");
  }
};
