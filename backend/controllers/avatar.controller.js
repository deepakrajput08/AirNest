import uploadOnCloudinary, { removeCloudinaryImages } from "../config/cloudinary.js";
import User from "../model/user.model.js";

export const updateAvatar = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Choose a photo" });
  try {
    const image = await uploadOnCloudinary(req.file.path);
    const old = await User.findById(req.userId);
    const user = await User.findByIdAndUpdate(
      req.userId,
      { avatar: image.url, avatarPublicId: image.publicId },
      { new: true },
    ).select("-password");
    await removeCloudinaryImages([old?.avatarPublicId]).catch(() => {});
    return res.json(user);
  } catch {
    return res.status(500).json({ message: "Unable to upload photo" });
  }
};
