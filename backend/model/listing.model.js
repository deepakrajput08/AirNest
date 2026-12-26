import mongoose from "mongoose";
const listingSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, maxlength: 3000 },
  host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  image1: { type: String, required: true }, image2: { type: String, required: true }, image3: { type: String, required: true },
  rent: { type: Number, required: true, min: 1 }, city: { type: String, required: true, trim: true }, landmark: { type: String, required: true, trim: true },
  category: { type: String, required: true }, imagePublicIds: [{ type: String }],
  maxGuests: { type: Number, default: 8, min: 1, max: 20 }, bedrooms: { type: Number, default: 1 }, bathrooms: { type: Number, default: 1 },
  amenities: [{ type: String }], isBooked: { type: Boolean, default: false },
}, { timestamps: true });
listingSchema.index({ city: 1, category: 1, rent: 1 });
export default mongoose.model("Listing", listingSchema);
