const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,

   image: {
    url: String,
    filename: String,
},

  price: Number,
  location: String,
  country: String,
  category: {
    type: String,
    enum: [
      "Beaches",
      "Mountains",
      "Cities",
      "Castles",
      "Camping",
      "Farms",
      "Arctic",
      "Pools",
    ],
  },
  isTrending: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  propertyType: {
    type: String,
    enum: [
      "Apartment",
      "House",
      "Villa",
      "Cabin",
      "Cottage",
      "Castle",
      "Treehouse",
      "Resort",
      "Other",
    ],
    default: "House",
  },
  maxGuests: {
    type: Number,
    min: 1,
    default: 2,
  },
  bedrooms: {
    type: Number,
    min: 0,
    default: 1,
  },
  beds: {
    type: Number,
    min: 1,
    default: 1,
  },
  bathrooms: {
    type: Number,
    min: 0,
    default: 1,
  },
  amenities: {
    type: [String],
    default: [],
  },
  houseRules: {
    type: String,
    default: "",
  },
  checkInTime: {
    type: String,
    default: "14:00",
  },
  checkOutTime: {
    type: String,
    default: "11:00",
  },
  cancellationPolicy: {
    type: String,
    enum: ["Flexible", "Moderate", "Strict"],
    default: "Flexible",
  },

  // ✅ FIX (added only this)
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
   owner: {
  type: Schema.Types.ObjectId,
  ref: "User",
},
geometry: {
  type: {
    type: String, // Don't do '{ location: { type: String } }'
    enum: ["Point"], // 'location.type' must be 'Point'
    required: true,
  },
  coordinates: {
    type: [Number],
    required: true,
  },
},

});

listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;