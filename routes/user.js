const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl, isLoggedIn } = require("../middleware.js");
const userController = require("../controllers/users.js");
const paymentController = require("../controllers/payments.js");

router
  .route("/signup")
  .get(userController.renderSignupForm)
  .post(wrapAsync(userController.signup));

router
  .route("/login")
  .get(userController.renderLoginForm)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    userController.login
  );

router.get("/logout", userController.logout);

router.post("/switch-role", isLoggedIn, wrapAsync(userController.switchRole));

router.get("/wishlist", isLoggedIn, wrapAsync(userController.renderWishlist));
router.post("/wishlist/:listingId", isLoggedIn, wrapAsync(userController.toggleWishlist));

router.get("/profile", isLoggedIn, wrapAsync(userController.renderProfile));
router.get("/trips", isLoggedIn, wrapAsync(paymentController.getUserBookings));

module.exports = router;
