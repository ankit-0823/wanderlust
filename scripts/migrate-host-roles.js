require("dotenv").config();
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const MONGO_URL = process.env.MONGO_URL;
const applyChanges = process.argv.includes("--apply");

if (!MONGO_URL) {
  console.error("Error: MONGO_URL environment variable is not set.");
  console.error(
    "Set MONGO_URL in your shell session before running this migration script."
  );
  process.exit(1);
}

async function runMigration() {
  await mongoose.connect(MONGO_URL);
  console.log("Connected to MongoDB.");
  console.log(
    applyChanges
      ? "Mode: APPLY (--apply flag detected; will update matching users)"
      : "Mode: PREVIEW (default; no database changes will be made)"
  );

  // Aggregate listing counts per owner
  const ownerCounts = await Listing.aggregate([
    { $match: { owner: { $ne: null } } },
    { $group: { _id: "$owner", listingCount: { $sum: 1 } } },
  ]);

  if (ownerCounts.length === 0) {
    console.log("No listings with owners found. Nothing to migrate.");
    return;
  }

  const countByUserId = new Map(
    ownerCounts.map((row) => [row._id.toString(), row.listingCount])
  );
  const ownerIds = ownerCounts.map((row) => row._id);

  const owners = await User.find({ _id: { $in: ownerIds } }).select(
    "username email role"
  );

  const alreadyHosts = owners.filter((u) => u.role === "host");
  const toPromote = owners.filter((u) => u.role !== "host");

  console.log(`\nFound ${owners.length} user(s) who own at least one listing:`);
  console.log(`- Already host: ${alreadyHosts.length}`);
  console.log(`- Would become host: ${toPromote.length}`);

  if (alreadyHosts.length > 0) {
    console.log("\nAlready role='host' (no change needed):");
    for (const u of alreadyHosts) {
      console.log(
        `  • ${u.username} (${u.email}) — ${countByUserId.get(u._id.toString())} listing(s)`
      );
    }
  }

  if (toPromote.length === 0) {
    console.log("\nAll listing owners are already hosts. Nothing to update.");
    return;
  }

  console.log("\nUsers who will be updated to role='host':");
  for (const u of toPromote) {
    const currentRole = u.role || "(unset -> defaults to guest)";
    console.log(
      `  • ${u.username} (${u.email}) [current role: ${currentRole}] — ${countByUserId.get(
        u._id.toString()
      )} listing(s)`
    );
  }

  if (!applyChanges) {
    console.log(
      "\nPREVIEW ONLY: No changes were written. Re-run with --apply to promote the user(s) above."
    );
    return;
  }

  const idsToPromote = toPromote.map((u) => u._id);
  const result = await User.updateMany(
    { _id: { $in: idsToPromote } },
    { $set: { role: "host" } }
  );
  console.log(
    `\nAPPLIED: Updated ${result.modifiedCount} user(s) to role='host'.`
  );
}

runMigration()
  .catch((err) => {
    console.error("Migration failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
