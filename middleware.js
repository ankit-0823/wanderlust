const Listing = require("./models/listing");
const Review = require("./models/review");
const Booking = require("./models/booking");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");

function wantsJson(req) {
  return (
    req.xhr ||
    (req.headers.accept && req.headers.accept.includes("application/json"))
  );
}

module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    if (wantsJson(req)) {
      return res.status(401).json({ error: "You must be logged in to continue." });
    }
    req.flash("error", "You must be logged in to continue!");
    return res.redirect("/login");
  }
  next();
};

module.exports.isHost = (req, res, next) => {
  if (!req.isAuthenticated() || req.user.role !== "host") {
    if (wantsJson(req)) {
      return res.status(403).json({
        error: "Only hosts can access this resource. Switch to hosting mode first.",
      });
    }
    req.flash(
      "error",
      "Only hosts can access that page. Switch to hosting mode to list or manage properties."
    );
    return res.redirect("/listings");
  }
  next();
};

module.exports.isGuest = (req, res, next) => {
  if (!req.isAuthenticated() || req.user.role !== "guest") {
    if (wantsJson(req)) {
      return res.status(403).json({
        error: "Switch to traveling mode to access guest actions.",
      });
    }
    req.flash("error", "Switch to traveling mode to access guest actions.");
    return res.redirect("/listings");
  }
  next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

module.exports.isOwner = async (req, res, next) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested does not exist!");
    return res.redirect("/listings");
  }
  if (!listing.owner || !listing.owner.equals(res.locals.currUser._id)) {
    req.flash("error", "You are not the owner of this listing.");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

module.exports.isNotListingOwner = async (req, res, next) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested does not exist!");
    return res.redirect("/listings");
  }
  if (listing.owner && listing.owner.equals(req.user._id)) {
    req.flash("error", "Hosts cannot review their own listing.");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

module.exports.hasBookedListing = async (req, res, next) => {
  let { id } = req.params;
  const booking = await Booking.findOne({
    listing: id,
    user: req.user._id,
    status: { $in: ["confirmed", "completed"] },
  });
  if (!booking) {
    if (wantsJson(req)) {
      return res.status(403).json({
        error: "You can only review properties you have booked.",
      });
    }
    req.flash("error", "You can only review stays you have booked.");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

module.exports.validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);

  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

module.exports.validateReview = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);

  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

module.exports.isReviewAuthor = async (req, res, next) => {
  let { id, reviewId } = req.params;

  let review = await Review.findById(reviewId);
  if (!review) {
    req.flash("error", "Review not found.");
    return res.redirect(`/listings/${id}`);
  }

  if (!review.author || !review.author.equals(res.locals.currUser._id)) {
    req.flash("error", "You are not the author of this review.");
    return res.redirect(`/listings/${id}`);
  }

  next();
};
