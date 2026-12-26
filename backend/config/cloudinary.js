import { unlink } from "node:fs/promises";
import { v2 as cloudinary } from "cloudinary";

const removeTemporaryFile = async (filePath) => {
  if (!filePath) return;

  try {
    await unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Unable to remove temporary upload:", error.message);
    }
  }
};

const configureCloudinary = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary environment variables are required");
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
};

const uploadOnCloudinary = async (filePath) => {
  if (!filePath) return null;

  try {
    configureCloudinary();
    const uploadResult = await cloudinary.uploader.upload(filePath, {
      resource_type: "image",
      folder: process.env.CLOUDINARY_FOLDER || "airbnb-listings",
    });
    return {
      publicId: uploadResult.public_id,
      url: uploadResult.secure_url,
    };
  } finally {
    await removeTemporaryFile(filePath);
  }
};

export const removeCloudinaryImages = async (publicIds) => {
  const validPublicIds = publicIds.filter(Boolean);
  if (validPublicIds.length === 0) return;

  configureCloudinary();
  await Promise.all(
    validPublicIds.map((publicId) =>
      cloudinary.uploader.destroy(publicId, { invalidate: true, resource_type: "image" }),
    ),
  );
};

export default uploadOnCloudinary;
