import express from "express";
import {
  addListing,
  deleteListing,
  getListingById,
  getListings,
  getMyListings,
  updateListing,
} from "../controllers/listing.controller.js";
import isAuth from "../middleware/isAuth.js";
import upload from "../middleware/multer.js";

const listingRouter = express.Router();
const listingImages = upload.fields([
  { name: "image1", maxCount: 1 },
  { name: "image2", maxCount: 1 },
  { name: "image3", maxCount: 1 },
]);

listingRouter.get("/", getListings);
listingRouter.get("/mine", isAuth, getMyListings);
listingRouter.get("/:listingId", getListingById);
listingRouter.post("/", isAuth, listingImages, addListing);
listingRouter.post("/add", isAuth, listingImages, addListing);
listingRouter.patch("/:listingId", isAuth, listingImages, updateListing);
listingRouter.delete("/:listingId", isAuth, deleteListing);

export default listingRouter;
