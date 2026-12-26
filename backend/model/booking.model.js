import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true, index: true },
  guest: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  guests: { type: Number, required: true, min: 1 },
  nights: { type: Number, required: true },
  pricePerNight: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  status: { type: String, enum: ["confirmed", "cancelled", "completed"], default: "confirmed" },
}, { timestamps: true });

bookingSchema.index({ listing: 1, checkIn: 1, checkOut: 1, status: 1 });
export default mongoose.model("Booking", bookingSchema);
