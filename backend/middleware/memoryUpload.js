import multer from "multer";

// AI ke liye photos sirf memory mein rehti hain, disk/Cloudinary par nahi
export default multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 3 },
  fileFilter: (_req, file, cb) =>
    ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)
      ? cb(null, true)
      : cb(new Error("Only image uploads are allowed")),
});
