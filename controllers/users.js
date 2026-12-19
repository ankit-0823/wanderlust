const User = require("../models/user");
const Listing = require("../models/listing");
const Booking = require("../models/booking");
module.exports.renderSignupForm =  (req, res) => {
  res.render("users/signup.ejs");
};

 module.exports.signup = async (req, res, next) => {
    try {
      let { username, email, password, role } = req.body;
      const normalizedRole = role === "host" ? "host" : "guest";
      const newUser = new User({ email, username, role: normalizedRole });
      const registeredUser = await User.register(newUser, password);
      req.login(registeredUser, (err) => {
        if (err) {
          return next(err);
        }
        req.flash(
          "success",
          normalizedRole === "host"
            ? "Welcome to Wanderlust! You're signed in as a Host."
            : "Welcome to Wanderlust!"
        );
        res.redirect(normalizedRole === "host" ? "/host" : "/listings");
      });
    } catch (e) {
      req.flash("error", e.message);
      res.redirect("/signup");
    }
  };

 module.exports.renderLoginForm = (req, res) => {
  res.render("users/login.ejs");
};

module.exports.login = async (req, res) => {
    req.flash("success", "Welcome back to Wanderlust!");
     let redirectUrl = res.locals.redirectUrl || "/listings";
      res.redirect(redirectUrl);
  };

  module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash("success", "you are logged out!");
    res.redirect("/listings");
  });
};

module.exports.switchRole = async (req, res) => {
  const requestedRole = req.body && req.body.role;
  const nextRole =
    requestedRole === "host" || requestedRole === "guest"
      ? requestedRole
      : req.user.role === "host"
      ? "guest"
      : "host";

  await User.findByIdAndUpdate(req.user._id, { role: nextRole });
  req.user.role = nextRole;

  req.flash(
    "success",
    nextRole === "host"
      ? "Switched to Hosting mode. Welcome to your Host Dashboard."
      : "Switched to Traveling mode."
  );
  res.redirect(nextRole === "host" ? "/host" : "/listings");
};

module.exports.renderWishlist = async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "wishlist",
    populate: { path: "reviews" },
  });
  const savedListings = (user && user.wishlist ? user.wishlist : []).filter(Boolean);
  res.render("users/wishlist.ejs", { savedListings });
};

module.exports.toggleWishlist = async (req, res) => {
  const { listingId } = req.params;
  const listing = await Listing.findById(listingId);
  if (!listing) {
    if (req.headers.accept && req.headers.accept.includes("application/json")) {
      return res.status(404).json({ error: "Listing not found" });
    }
    req.flash("error", "Listing not found.");
    return res.redirect("/listings");
  }

  const user = await User.findById(req.user._id);
  const wishlist = user.wishlist || [];
  const exists = wishlist.some((id) => id.equals(listing._id));

  if (exists) {
    await User.findByIdAndUpdate(req.user._id, { $pull: { wishlist: listing._id } });
  } else {
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { wishlist: listing._id } });
  }

  const saved = !exists;
  if (req.headers.accept && req.headers.accept.includes("application/json")) {
    return res.json({ success: true, saved });
  }

  req.flash("success", saved ? "Saved to your Wishlist!" : "Removed from your Wishlist.");
  const redirectBack = req.get("Referrer") || "/wishlist";
  return res.redirect(redirectBack);
};

module.exports.renderProfile = async (req, res) => {
  const user = await User.findById(req.user._id);
  const [tripCount, listingCount] = await Promise.all([
    Booking.countDocuments({ user: req.user._id }),
    Listing.countDocuments({ owner: req.user._id }),
  ]);
  const wishlistCount = user && user.wishlist ? user.wishlist.length : 0;
  res.render("users/profile.ejs", {
    profileUser: user,
    tripCount,
    wishlistCount,
    listingCount,
  });
};