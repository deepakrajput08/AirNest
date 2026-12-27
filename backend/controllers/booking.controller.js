import mongoose from "mongoose";
import Booking from "../model/booking.model.js";
import Listing from "../model/listing.model.js";

const validId = (id) => mongoose.isValidObjectId(id);
const day = 24 * 60 * 60 * 1000;

// Ek listing ki bookings ek-ek karke banti hain, taaki double booking na ho (single server ke liye)
const queues = new Map();
const oneAtATime = (key, task) => {
  const run = (queues.get(key) || Promise.resolve()).then(task);
  queues.set(key, run.catch(() => {}));
  return run;
};

export const createBooking = async (req, res) => {
  try {
    const { listingId, checkIn, checkOut, guests = 1 } = req.body;
    if (!validId(listingId)) return res.status(400).json({ message: "Invalid listing" });
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const now = new Date(); now.setHours(0, 0, 0, 0);
    if (!checkIn || !checkOut || Number.isNaN(+start) || Number.isNaN(+end) || start < now || end <= start) {
      return res.status(400).json({ message: "Choose valid check-in and check-out dates" });
    }
    if (!Number.isInteger(Number(guests)) || Number(guests) < 1 || Number(guests) > 20) {
      return res.status(400).json({ message: "Guest count must be between 1 and 20" });
    }
    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    if (String(listing.host) === String(req.userId)) return res.status(403).json({ message: "You cannot book your own listing" });
    if (Number(guests) > (listing.maxGuests || 8)) return res.status(400).json({ message: `This stay allows up to ${listing.maxGuests || 8} guests` });
    const nights = Math.ceil((end - start) / day);
    const booking = await oneAtATime(String(listing._id), async () => {
    const conflict = await Booking.findOne({ listing: listingId, status: "confirmed", checkIn: { $lt: end }, checkOut: { $gt: start } });
    if (conflict) return null;
    return Booking.create({ listing: listing._id, guest: req.userId, host: listing.host, checkIn: start, checkOut: end, guests: Number(guests), nights, pricePerNight: listing.rent, totalPrice: nights * listing.rent });
    });
    if (!booking) return res.status(409).json({ message: "These dates are already booked. Please choose different dates." });
    return res.status(201).json(await booking.populate([{ path: "listing" }, { path: "guest", select: "name email" }, { path: "host", select: "name" }]));
  } catch (error) {
    return res.status(500).json({ message: "Unable to create booking" });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ guest: req.userId }).populate("listing", "title city landmark image1 image2 image3 rent category").populate("host", "name").sort({ createdAt: -1 });
    return res.json(bookings);
  } catch { return res.status(500).json({ message: "Unable to load bookings" }); }
};


export const getHostBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ host: req.userId }).populate("listing", "title city image1 category rent").populate("guest", "name email").sort({ createdAt: -1 });
    return res.json(bookings);
  } catch { return res.status(500).json({ message: "Unable to load host reservations" }); }
};

export const getBookingById = async (req, res) => {
  if (!validId(req.params.bookingId)) return res.status(400).json({ message: "Invalid booking id" });
  try {
    const booking = await Booking.findById(req.params.bookingId).populate("listing").populate("guest", "name email").populate("host", "name email");
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (![String(booking.guest._id), String(booking.host._id)].includes(String(req.userId))) return res.status(403).json({ message: "You are not allowed to view this booking" });
    return res.json(booking);
  } catch { return res.status(500).json({ message: "Unable to load booking" }); }
};

export const cancelBooking = async (req, res) => {
  if (!validId(req.params.bookingId)) return res.status(400).json({ message: "Invalid booking id" });
  try {
    const booking = await Booking.findOne({ _id: req.params.bookingId, guest: req.userId });
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.status !== "confirmed") return res.status(400).json({ message: "This booking cannot be cancelled" });
    if (booking.checkIn <= new Date()) return res.status(400).json({ message: "Bookings that have started cannot be cancelled online" });
    booking.status = "cancelled";
    await booking.save();
    return res.json({ message: "Booking cancelled successfully", booking });
  } catch { return res.status(500).json({ message: "Unable to cancel booking" }); }
};
