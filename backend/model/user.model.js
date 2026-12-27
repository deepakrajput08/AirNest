import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8 },
  phone: { type: String, default: "" },
  bio: { type: String, default: "", maxlength: 500 },
  avatar: { type: String, default: "" },
  avatarPublicId: { type: String, default: "" },
  tokenVersion: { type: Number, default: 0 },
  role: { type: String, enum: ["guest", "host", "admin"], default: "guest" },
  listings: [{ type: mongoose.Schema.Types.ObjectId, ref: "Listing" }],
  bookings: [{ type: mongoose.Schema.Types.ObjectId, ref: "Booking" }],
}, { timestamps: true });
export default mongoose.model("User", userSchema);
