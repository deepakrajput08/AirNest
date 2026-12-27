import { unlink } from "node:fs/promises";
import mongoose from "mongoose";
import uploadOnCloudinary, { removeCloudinaryImages } from "../config/cloudinary.js";
import Listing from "../model/listing.model.js";
import User from "../model/user.model.js";
import Booking from "../model/booking.model.js";

const imageFields = ["image1", "image2", "image3"];
const editableFields = ["title", "description", "city", "landmark", "category"];

const removeTemporaryUploads = async (files) => {
  await Promise.all(files.filter(Boolean).map(async (file) => {
    try {
      await unlink(file.path);
    } catch (error) {
      if (error.code !== "ENOENT") console.error("Unable to remove temporary upload:", error.message);
    }
  }));
};

const getImageFiles = (files = {}) => imageFields.map((field) => files[field]?.[0]);

const validateListingData = (body, { partial = false } = {}) => {
  const data = {};

  for (const field of editableFields) {
    if (body[field] !== undefined) {
      const value = body[field].trim();
      if (!value) return { error: `${field} is required` };
      data[field] = value;
    }
  }

  if (body.rent !== undefined) {
    const rent = Number(body.rent);
    if (!Number.isFinite(rent) || rent <= 0) return { error: "Rent must be a positive number" };
    data.rent = rent;
  }

  if (body.maxGuests !== undefined) {
    const maxGuests = Number(body.maxGuests);
    if (!Number.isInteger(maxGuests) || maxGuests < 1 || maxGuests > 20) return { error: "Maximum guests must be between 1 and 20" };
    data.maxGuests = maxGuests;
  }

  if (!partial) {
    const missingFields = [...editableFields, "rent"].filter((field) => data[field] === undefined);
    if (missingFields.length > 0) return { error: `Missing required fields: ${missingFields.join(", ")}` };
  }

  return { data };
};

const isValidListingId = (listingId) => mongoose.isValidObjectId(listingId);
const uploadImages = async (files) => Promise.all(files.map((file) => uploadOnCloudinary(file.path)));
const populateHost = (query) => query.populate("host", "name");

export const addListing = async (req, res) => {
  const imageFiles = getImageFiles(req.files);
  const { data, error } = validateListingData(req.body);

  if (error) {
    await removeTemporaryUploads(imageFiles);
    return res.status(400).json({ message: error });
  }
  if (imageFiles.some((file) => !file)) {
    await removeTemporaryUploads(imageFiles);
    return res.status(400).json({ message: "Three listing images are required" });
  }

  let uploadedImages = [];
  try {
    uploadedImages = await uploadImages(imageFiles);
    const listing = await Listing.create({
      ...data,
      host: req.userId,
      image1: uploadedImages[0].url,
      image2: uploadedImages[1].url,
      image3: uploadedImages[2].url,
      imagePublicIds: uploadedImages.map((image) => image.publicId),
    });

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $addToSet: { listings: listing._id }, $set: { role: "host" } },
      { new: true },
    );

    if (!user) {
      await Listing.findByIdAndDelete(listing._id);
      await removeCloudinaryImages(uploadedImages.map((image) => image.publicId));
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(201).json(listing);
  } catch (error) {
    if (uploadedImages.length > 0) {
      await removeCloudinaryImages(uploadedImages.map((image) => image.publicId)).catch(() => {});
    }
    if (error.name === "ValidationError") return res.status(400).json({ message: error.message });
    return res.status(500).json({ message: "Unable to create listing" });
  }
};

export const getListings = async (req, res) => {
  try {
    const filters = {};
    const { city, category, minPrice, maxPrice, guests, checkIn, checkOut, sort } = Object.fromEntries(Object.entries(req.query).filter(([, value]) => typeof value === "string"));
    if (city?.trim()) filters.$or = [
      { city: new RegExp(city.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") },
      { landmark: new RegExp(city.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") },
    ];
    if (category?.trim() && category.toLowerCase() !== "trending") filters.category = new RegExp(`^${category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    if (minPrice || maxPrice) filters.rent = { ...(minPrice ? { $gte: Number(minPrice) } : {}), ...(maxPrice ? { $lte: Number(maxPrice) } : {}) };
    if (guests) filters.maxGuests = { $gte: Number(guests) };
    let query = Listing.find(filters);
    if (checkIn && checkOut && new Date(checkOut) > new Date(checkIn)) {
      const unavailable = await Booking.distinct("listing", { status: "confirmed", checkIn: { $lt: new Date(checkOut) }, checkOut: { $gt: new Date(checkIn) } });
      filters._id = { $nin: unavailable };
      query = Listing.find(filters);
    }
    const sortOptions = sort === "price-low" ? { rent: 1 } : sort === "price-high" ? { rent: -1 } : sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 100));
    const listings = await populateHost(query).sort({ ...sortOptions, _id: 1 }).skip((page - 1) * limit).limit(limit).lean();
    return res.status(200).json(listings);
  } catch (error) {
    return res.status(500).json({ message: "Unable to get listings" });
  }
};

export const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ host: req.userId }).sort({ createdAt: -1 }).lean();
    return res.status(200).json(listings);
  } catch (error) {
    return res.status(500).json({ message: "Unable to get your listings" });
  }
};

export const getListingById = async (req, res) => {
  if (!isValidListingId(req.params.listingId)) return res.status(400).json({ message: "Invalid listing id" });

  try {
    const listing = await populateHost(Listing.findById(req.params.listingId)).lean();
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    return res.status(200).json(listing);
  } catch (error) {
    return res.status(500).json({ message: "Unable to get listing" });
  }
};

export const updateListing = async (req, res) => {
  if (!isValidListingId(req.params.listingId)) return res.status(400).json({ message: "Invalid listing id" });

  const imageFiles = getImageFiles(req.files);
  const hasNewImages = imageFiles.some(Boolean);
  const { data, error } = validateListingData(req.body, { partial: true });

  if (error) {
    await removeTemporaryUploads(imageFiles);
    return res.status(400).json({ message: error });
  }
  if (hasNewImages && imageFiles.some((file) => !file)) {
    await removeTemporaryUploads(imageFiles);
    return res.status(400).json({ message: "Replace all three images together" });
  }

  let uploadedImages = [];
  try {
    const listing = await Listing.findOne({ _id: req.params.listingId, host: req.userId });
    if (!listing) {
      await removeTemporaryUploads(imageFiles);
      return res.status(404).json({ message: "Listing not found" });
    }

    Object.assign(listing, data);
    if (hasNewImages) {
      uploadedImages = await uploadImages(imageFiles);
      const oldPublicIds = listing.imagePublicIds;
      listing.image1 = uploadedImages[0].url;
      listing.image2 = uploadedImages[1].url;
      listing.image3 = uploadedImages[2].url;
      listing.imagePublicIds = uploadedImages.map((image) => image.publicId);
      await listing.save();
      await removeCloudinaryImages(oldPublicIds).catch(() => {});
    } else {
      await listing.save();
    }

    return res.status(200).json(listing);
  } catch (error) {
    if (uploadedImages.length > 0) {
      await removeCloudinaryImages(uploadedImages.map((image) => image.publicId)).catch(() => {});
    }
    return res.status(500).json({ message: "Unable to update listing" });
  }
};

export const deleteListing = async (req, res) => {
  if (!isValidListingId(req.params.listingId)) return res.status(400).json({ message: "Invalid listing id" });

  try {
    const owned = await Listing.exists({ _id: req.params.listingId, host: req.userId });
    if (!owned) return res.status(404).json({ message: "Listing not found" });
    const hasUpcomingBookings = await Booking.exists({ listing: req.params.listingId, status: "confirmed", checkOut: { $gt: new Date() } });
    if (hasUpcomingBookings) return res.status(409).json({ message: "This listing has confirmed upcoming bookings and cannot be deleted yet" });
    const listing = await Listing.findOneAndDelete({ _id: req.params.listingId, host: req.userId });
    if (!listing) return res.status(404).json({ message: "Listing not found" });

    await User.findByIdAndUpdate(req.userId, { $pull: { listings: listing._id } });
    await removeCloudinaryImages(listing.imagePublicIds).catch(() => {});
    return res.status(200).json({ message: "Listing deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Unable to delete listing" });
  }
};
