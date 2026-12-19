const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isOwner } = require("../middleware.js");
const hostController = require("../controllers/host.js");

// All routes in this router are protected by isLoggedIn + isHost in app.js

router.get("/", wrapAsync(hostController.renderDashboard));
router.get("/listings", wrapAsync(hostController.renderMyListings));
router.get("/listings/new", hostController.renderNewListingForm);
router.get("/listings/:id/edit", isOwner, wrapAsync(hostController.renderEditListingForm));
router.patch("/listings/:id/toggle", isOwner, wrapAsync(hostController.toggleListingActive));

router.get("/reservations", wrapAsync(hostController.renderReservations));
router.patch("/reservations/:bookingId/status", wrapAsync(hostController.updateReservationStatus));

router.get("/earnings", wrapAsync(hostController.renderEarnings));

module.exports = router;
