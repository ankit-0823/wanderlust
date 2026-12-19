const Listing = require("../models/listing");
const Booking = require("../models/booking");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

function normalizePropertyDetails(raw) {
  const data = { ...raw };

  // Normalize amenities multi-select (undefined -> [], string -> [str], array -> filtered)
  if (!data.amenities) {
    data.amenities = [];
  } else if (typeof data.amenities === "string") {
    data.amenities = data.amenities.trim() ? [data.amenities.trim()] : [];
  } else if (Array.isArray(data.amenities)) {
    data.amenities = data.amenities.map((a) => String(a).trim()).filter(Boolean);
  }

  // Optional numeric fields: convert valid numbers, remove blanks so defaults apply
  for (const field of ["maxGuests", "bedrooms", "beds", "bathrooms"]) {
    if (data[field] === "" || data[field] === null || data[field] === undefined) {
      delete data[field];
    } else {
      const parsed = Number(data[field]);
      if (!Number.isNaN(parsed)) {
        data[field] = parsed;
      } else {
        delete data[field];
      }
    }
  }

  // Optional enum/string fields: remove empty strings so safe defaults apply
  for (const field of ["propertyType", "checkInTime", "checkOutTime", "cancellationPolicy"]) {
    if (!data[field] || !String(data[field]).trim()) {
      delete data[field];
    }
  }
  if (typeof data.houseRules === "string") {
    data.houseRules = data.houseRules.trim();
  }

  return data;
}

module.exports.index = async (req, res) => {
    const andConditions = [{ isActive: { $ne: false } }];
    let q = (req.query.q || "").trim();
    const checkin = (req.query.checkin || "").trim();
    const checkout = (req.query.checkout || "").trim();
    const guestsRaw = (req.query.guests || "").trim();
    const guests = guestsRaw ? parseInt(guestsRaw, 10) : null;

    // Destination search
    if (q.length > 0) {
      const regex = new RegExp(q, "i");
      andConditions.push({
        $or: [
          { title: regex },
          { location: regex },
          { country: regex },
          { description: regex },
        ],
      });
    }

    // Guest capacity filter (backward-compatible if maxGuests is unset)
    if (guests && !Number.isNaN(guests) && guests > 0) {
      andConditions.push({
        $or: [
          { maxGuests: { $exists: false } },
          { maxGuests: null },
          { maxGuests: { $gte: guests } },
        ],
      });
    }

    // Date availability filter (exclude listings with overlapping paid bookings)
    if (checkin && checkout) {
      const checkinDate = new Date(checkin);
      const checkoutDate = new Date(checkout);
      if (
        !Number.isNaN(checkinDate.getTime()) &&
        !Number.isNaN(checkoutDate.getTime()) &&
        checkoutDate > checkinDate
      ) {
        const overlappingBookings = await Booking.find({
          status: { $in: ["confirmed", "completed"] },
          checkIn: { $lt: checkoutDate },
          checkOut: { $gt: checkinDate },
        }).select("listing");
        const unavailableIds = overlappingBookings.map((b) => b.listing);
        if (unavailableIds.length > 0) {
          andConditions.push({ _id: { $nin: unavailableIds } });
        }
      }
    }

    const filter = andConditions.length > 0 ? { $and: andConditions } : {};
    const allListings = await Listing.find(filter).populate("reviews");
    const wishlistIds =
      req.user && Array.isArray(req.user.wishlist)
        ? req.user.wishlist.map((id) => id.toString())
        : [];

    res.render("listings/index.ejs", {
      allListings,
      q,
      checkin,
      checkout,
      guests: guests || "",
      wishlistIds,
    });
};

module.exports.renderNewForm = (req, res) => {
  res.redirect("/host/listings/new");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    const isListingOwner = Boolean(
      req.user && listing.owner && listing.owner._id.equals(req.user._id)
    );
    if (listing.isActive === false && !isListingOwner) {
      req.flash("error", "This listing is currently unavailable.");
      return res.redirect("/listings");
    }

    let isWishlisted = false;
    let canReview = false;
    if (req.user) {
      if (Array.isArray(req.user.wishlist)) {
        isWishlisted = req.user.wishlist.some((wId) => wId.equals(listing._id));
      }
      if (!isListingOwner) {
        const booked = await Booking.findOne({
          listing: listing._id,
          user: req.user._id,
          status: { $in: ["confirmed", "completed"] },
        });
        canReview = Boolean(booked);
      }
    }

    res.render("listings/show.ejs", { listing, isWishlisted, canReview });
};

module.exports.createListing = async (req, res, next) => {
  let response = await geocodingClient
  .forwardGeocode({
    query: req.body.listing.location,
    limit: 1,
  })
  .send();
  
  let url = req.file.path;
  let filename = req.file.filename;

  const listingData = normalizePropertyDetails(req.body.listing);
  if (!listingData.category) {
    delete listingData.category;
  }
  listingData.isTrending =
    listingData.isTrending === "true" ||
    listingData.isTrending === "on" ||
    listingData.isTrending === true;
  listingData.isActive =
    listingData.isActive === undefined
      ? true
      : listingData.isActive === "true" ||
        listingData.isActive === "on" ||
        listingData.isActive === true;

  const newListing = new Listing(listingData);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };

  newListing.geometry = response.body.features[0].geometry;
  let savedListing = await newListing.save();
  console.log(savedListing);
  req.flash("success", "New Listing Created!");
  res.redirect("/host/listings");
};

module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  res.redirect(`/host/listings/${id}/edit`);
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    const updateData = normalizePropertyDetails(req.body.listing);
    updateData.isTrending =
      updateData.isTrending === "true" ||
      updateData.isTrending === "on" ||
      updateData.isTrending === true;
    updateData.isActive =
      updateData.isActive === "true" ||
      updateData.isActive === "on" ||
      updateData.isActive === true;

    const updateOps = { $set: updateData };
    if (!updateData.category) {
      delete updateData.category;
      updateOps.$unset = { category: "" };
    }

    let listing = await Listing.findByIdAndUpdate(id, updateOps, { new: true });

    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "Listing Updated!");
    res.redirect("/host/listings");
};

 module.exports.destroyListing  = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "Listing Deleted!");
    res.redirect("/host/listings");
  };