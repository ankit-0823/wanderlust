const mongoose = require("mongoose");
const { Schema } = mongoose;

// ✅ correct import
const passportLocalMongoose = require("passport-local-mongoose").default;

const userSchema = new Schema({
  email: {
    type: String,
    required: true,
  },
});

// ✅ attach plugin (must be function)
userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", userSchema);