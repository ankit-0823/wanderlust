const Joi = require('joi');

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    location: Joi.string().required(),
    country: Joi.string().required(),
    price: Joi.number().required().min(0),
    category: Joi.string()
      .valid(
        "Beaches",
        "Mountains",
        "Cities",
        "Castles",
        "Camping",
        "Farms",
        "Arctic",
        "Pools"
      )
      .allow("", null)
      .optional(),
    isTrending: Joi.alternatives()
      .try(Joi.boolean(), Joi.string().valid("on", "true", "false", ""))
      .optional(),
    isActive: Joi.alternatives()
      .try(Joi.boolean(), Joi.string().valid("on", "true", "false", ""))
      .optional(),
    propertyType: Joi.string()
      .valid(
        "Apartment",
        "House",
        "Villa",
        "Cabin",
        "Cottage",
        "Castle",
        "Treehouse",
        "Resort",
        "Other"
      )
      .allow("", null)
      .optional(),
    maxGuests: Joi.number().integer().min(1).max(50).allow("", null).optional(),
    bedrooms: Joi.number().integer().min(0).max(50).allow("", null).optional(),
    beds: Joi.number().integer().min(1).max(50).allow("", null).optional(),
    bathrooms: Joi.number().min(0).max(50).allow("", null).optional(),
    amenities: Joi.alternatives()
      .try(Joi.array().items(Joi.string()), Joi.string().allow(""))
      .optional(),
    houseRules: Joi.string().max(1500).allow("", null).optional(),
    checkInTime: Joi.string().max(20).allow("", null).optional(),
    checkOutTime: Joi.string().max(20).allow("", null).optional(),
    cancellationPolicy: Joi.string()
      .valid("Flexible", "Moderate", "Strict")
      .allow("", null)
      .optional(),
    image: Joi.object({
      url: Joi.string().allow("", null),
    })
  }).required(),
});

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().required().min(1).max(5),
    comment: Joi.string().required(),
  }).required(),
});