// Usage: node seed.js host@email.com 20   |   node seed.js --clear
import "dotenv/config";
import dns from "node:dns";
import mongoose from "mongoose";
import connectDb from "./config/db.js";
import User from "./model/user.model.js";
import Listing from "./model/listing.model.js";
import Booking from "./model/booking.model.js";

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const places = [["Goa", "Baga Beach"], ["Manali", "Mall Road"], ["Jaipur", "Hawa Mahal"], ["Mumbai", "Bandra Station"],
  ["Udaipur", "Lake Pichola"], ["Rishikesh", "Laxman Jhula"], ["Delhi", "Connaught Place"], ["Shimla", "The Ridge"]];
const categories = ["Villa", "Farm House", "Pool House", "Rooms", "Flat", "PG", "Cabins"];
const words = ["Cozy", "Sunny", "Peaceful", "Modern", "Royal", "Green"];
const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (list) => list[random(0, list.length - 1)];
const photo = () => `https://picsum.photos/seed/airnest-seed-${random(1, 100000)}/900/600`;

const [arg, count = "20"] = process.argv.slice(2);
if (!arg) {
  console.log("Usage: node seed.js host@email.com 20  |  node seed.js --clear");
  process.exit(1);
}

await connectDb();
try {
  if (arg === "--clear") {
    // Listings with bookings are kept
    const booked = await Booking.distinct("listing");
    const old = await Listing.find({ image1: /airnest-seed/, _id: { $nin: booked } }).select("_id");
    const ids = old.map((listing) => listing._id);
    await Listing.deleteMany({ _id: { $in: ids } });
    await User.updateMany({}, { $pull: { listings: { $in: ids } } });
    console.log(`Removed ${ids.length} demo listings`);
  } else {
    const user = await User.findOne({ email: arg.toLowerCase() });
    if (!user) throw new Error(`No user with email ${arg}. Sign up in the app first.`);
    const total = Math.min(Number(count) || 20, 100);
    const listings = Array.from({ length: total }, () => {
      const [city, landmark] = pick(places);
      const category = pick(categories);
      return {
        title: `${pick(words)} ${category} in ${city}`,
        description: `A comfortable ${category.toLowerCase()} near ${landmark}, ${city}. Demo listing for testing.`,
        host: user._id, city, landmark, category,
        image1: photo(), image2: photo(), image3: photo(),
        rent: random(8, 90) * 100, maxGuests: random(2, 8), bedrooms: random(1, 4), bathrooms: random(1, 3),
      };
    });
    const created = await Listing.insertMany(listings);
    await User.updateOne(
      { _id: user._id },
      { $addToSet: { listings: { $each: created.map((listing) => listing._id) } }, $set: { role: "host" } },
    );
    console.log(`Added ${created.length} demo listings`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}