require("dotenv").config();
const crypto = require("crypto");
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const MONGO_URL = process.env.MONGO_URL;

if (!MONGO_URL) {
  console.error("Error: MONGO_URL environment variable is not set.");
  console.error("Set MONGO_URL in your .env file or shell before running this seed script.");
  process.exit(1);
}

async function main() {
  await mongoose.connect(MONGO_URL);
  console.log("connected to DB");

  let ownerId = process.env.SEED_OWNER_ID;
  if (!ownerId) {
    let hostUser = await User.findOne({ role: "host" });
    if (!hostUser) {
      hostUser = await User.findOne({});
      if (hostUser) {
        hostUser.role = "host";
        await hostUser.save();
        console.log(`Promoted existing user '${hostUser.username}' to host.`);
      } else {
        const demoUser = new User({
          username: "wanderlust_host",
          email: "host@wanderlust.demo",
          role: "host",
        });
        const envPassword = process.env.SEED_HOST_PASSWORD;
        const hostPassword = envPassword || crypto.randomBytes(16).toString("hex");
        hostUser = await User.register(demoUser, hostPassword);
        console.log("Created default host user: wanderlust_host");
        if (!envPassword) {
          console.log(`Generated one-time password for wanderlust_host: ${hostPassword}`);
        }
      }
    }
    ownerId = hostUser._id;
  }

  await Listing.deleteMany({});
  const listingsToInsert = initData.data.map((obj) => ({
    ...obj,
    owner: ownerId,
    geometry: obj.geometry || {
      type: "Point",
      coordinates: [0, 0],
    },
  }));

  await Listing.insertMany(listingsToInsert);
  console.log(`Initialized ${listingsToInsert.length} sample listings.`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
