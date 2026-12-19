const mongoose = require("mongoose");
const { Schema } = mongoose;

// ✅ correct import
const passportLocalMongoose = require("passport-local-mongoose").default;

const userSchema = new Schema({
  email: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["guest", "host"],
    default: "guest",
  },
  wishlist: [
    {
      type: Schema.Types.ObjectId,
      ref: "Listing",
    },
  ],
});

// ✅ attach plugin (must be function)
userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", userSchema);