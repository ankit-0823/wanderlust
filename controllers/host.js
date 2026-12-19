const Listing = require("../models/listing");
const Booking = require("../models/booking");

const CATEGORIES = [
  "Beaches",
  "Mountains",
  "Cities",
  "Castles",
  "Camping",
  "Farms",
  "Arctic",
  "Pools",
];

const PROPERTY_TYPES = [
  "Apartment",
  "House",
  "Villa",
  "Cabin",
  "Cottage",
  "Castle",
  "Treehouse",
  "Resort",
  "Other",
];

const AMENITY_OPTIONS = [
  "WiFi",
  "Kitchen",
  "Free Parking",
  "Air Conditioning",
  "Pool",
  "TV",
  "Washer",
  "Dedicated Workspace",
  "Pet Friendly",
  "Gym",
  "Fireplace",
  "Balcony",
];

const CANCELLATION_POLICIES = ["Flexible", "Moderate", "Strict"];

function getTodayStart() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

module.exports.renderDashboard = async (req, res) => {
  const hostListings = await Listing.find({ owner: req.user._id }).sort({ _id: -1 });
  const listingIds = hostListings.map((l) => l._id);

  const allBookings = listingIds.length
    ? await Booking.find({ listing: { $in: listingIds } })
        .populate("listing")
        .populate("user", "username email")
        .sort({ createdAt: -1 })
    : [];

  const today = getTodayStart();
  const activeListingsCount = hostListings.filter((l) => l.isActive !== false).length;
  const upcomingBookingsCount = allBookings.filter(
    (b) =>
      b.status === "confirmed" &&
      new Date(b.checkOut) >= today
  ).length;
  const totalBookingsCount = allBookings.length;
  const paidBookings = allBookings.filter(
    (b) => b.status === "confirmed" || b.status === "completed"
  );
  const totalEarnings = paidBookings.reduce(
    (sum, b) => sum + (Number(b.totalAmount) || 0),
    0
  );

  const latestReservations = allBookings.slice(0, 8);

  res.render("host/dashboard.ejs", {
    activeNav: "dashboard",
    stats: {
      activeListingsCount,
      totalListingsCount: hostListings.length,
      upcomingBookingsCount,
      totalBookingsCount,
      totalEarnings,
    },
    latestReservations,
  });
};

module.exports.renderMyListings = async (req, res) => {
  const listings = await Listing.find({ owner: req.user._id })
    .populate("reviews")
    .sort({ _id: -1 });

  res.render("host/listings.ejs", {
    activeNav: "listings",
    listings,
  });
};

module.exports.renderNewListingForm = (req, res) => {
  res.render("host/listing-form.ejs", {
    activeNav: "new",
    mode: "create",
    listing: null,
    originalImageUrl: "",
    categories: CATEGORIES,
    propertyTypes: PROPERTY_TYPES,
    amenityOptions: AMENITY_OPTIONS,
    cancellationPolicies: CANCELLATION_POLICIES,
  });
};

module.exports.renderEditListingForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing not found.");
    return res.redirect("/host/listings");
  }
  let originalImageUrl = listing.image && listing.image.url ? listing.image.url : "";
  if (originalImageUrl.includes("/upload")) {
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_300");
  }

  res.render("host/listing-form.ejs", {
    activeNav: "listings",
    mode: "edit",
    listing,
    originalImageUrl,
    categories: CATEGORIES,
    propertyTypes: PROPERTY_TYPES,
    amenityOptions: AMENITY_OPTIONS,
    cancellationPolicies: CANCELLATION_POLICIES,
  });
};

module.exports.toggleListingActive = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing not found.");
    return res.redirect("/host/listings");
  }

  const nextActive = listing.isActive === false ? true : false;
  listing.isActive = nextActive;
  await listing.save();

  req.flash(
    "success",
    nextActive
      ? `"${listing.title}" is now Active and visible to guests.`
      : `"${listing.title}" is now Inactive and hidden from guests.`
  );
  res.redirect("/host/listings");
};

module.exports.renderReservations = async (req, res) => {
  const hostListings = await Listing.find({ owner: req.user._id }).select("_id");
  const listingIds = hostListings.map((l) => l._id);

  const reservations = listingIds.length
    ? await Booking.find({ listing: { $in: listingIds } })
        .populate("listing")
        .populate("user", "username email")
        .sort({ createdAt: -1 })
    : [];

  res.render("host/reservations.ejs", {
    activeNav: "reservations",
    reservations,
    todayStart: getTodayStart(),
  });
};

module.exports.updateReservationStatus = async (req, res) => {
  const { bookingId } = req.params;
  const { status } = req.body;

  const allowedStatuses = ["confirmed", "completed", "cancelled"];
  if (!allowedStatuses.includes(status)) {
    req.flash("error", "Invalid reservation status.");
    return res.redirect("/host/reservations");
  }

  const booking = await Booking.findById(bookingId).populate("listing");
  if (!booking || !booking.listing) {
    req.flash("error", "Reservation not found.");
    return res.redirect("/host/reservations");
  }

  // Server-side ownership check: only the listing's owner can manage its bookings
  if (!booking.listing.owner || !booking.listing.owner.equals(req.user._id)) {
    req.flash("error", "You are not authorized to manage this reservation.");
    return res.redirect("/host/reservations");
  }

  booking.status = status;
  await booking.save();

  req.flash("success", `Reservation marked as ${status}.`);
  res.redirect("/host/reservations");
};

module.exports.renderEarnings = async (req, res) => {
  const hostListings = await Listing.find({ owner: req.user._id }).sort({ _id: -1 });
  const listingIds = hostListings.map((l) => l._id);

  const allBookings = listingIds.length
    ? await Booking.find({ listing: { $in: listingIds } })
        .populate("listing")
        .populate("user", "username email")
        .sort({ createdAt: -1 })
    : [];

  const paidBookings = allBookings.filter(
    (b) => b.status === "confirmed" || b.status === "completed"
  );
  const completedBookings = allBookings.filter((b) => b.status === "completed");
  const confirmedBookings = allBookings.filter((b) => b.status === "confirmed");

  const totalEarnings = paidBookings.reduce((s, b) => s + (Number(b.totalAmount) || 0), 0);
  const completedEarnings = completedBookings.reduce((s, b) => s + (Number(b.totalAmount) || 0), 0);
  const upcomingEarnings = confirmedBookings.reduce((s, b) => s + (Number(b.totalAmount) || 0), 0);

  // Per-listing breakdown
  const byListingMap = new Map();
  for (const l of hostListings) {
    byListingMap.set(l._id.toString(), {
      listing: l,
      bookingsCount: 0,
      earnings: 0,
    });
  }
  for (const b of paidBookings) {
    if (!b.listing) continue;
    const key = b.listing._id.toString();
    if (byListingMap.has(key)) {
      const entry = byListingMap.get(key);
      entry.bookingsCount += 1;
      entry.earnings += Number(b.totalAmount) || 0;
    }
  }

  res.render("host/earnings.ejs", {
    activeNav: "earnings",
    totalEarnings,
    completedEarnings,
    upcomingEarnings,
    paidBookingsCount: paidBookings.length,
    listingBreakdown: Array.from(byListingMap.values()),
    paidBookings,
  });
};
