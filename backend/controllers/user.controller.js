import bcrypt from "bcryptjs";
import User from "../model/user.model.js";

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.status(200).json(user);
  } catch { return res.status(500).json({ message: "Unable to get current user" }); }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, phone, bio } = req.body;
    const updates = {};
    if (name !== undefined) { if (!name.trim()) return res.status(400).json({ message: "Name is required" }); updates.name = name.trim(); }
    if (phone !== undefined) updates.phone = phone.trim();
    if (bio !== undefined) updates.bio = bio.trim().slice(0, 500);
    if (req.body.newPassword) {
      if (!req.body.currentPassword) return res.status(400).json({ message: "Current password is required" });
      const user = await User.findById(req.userId);
      if (!await bcrypt.compare(req.body.currentPassword, user.password)) return res.status(400).json({ message: "Current password is incorrect" });
      if (req.body.newPassword.length < 8) return res.status(400).json({ message: "New password must contain at least 8 characters" });
      updates.password = await bcrypt.hash(req.body.newPassword, 12);
    }
    const updated = await User.findByIdAndUpdate(req.userId, { $set: updates }, { new: true, runValidators: true }).select("-password");
    return res.json(updated);
  } catch { return res.status(500).json({ message: "Unable to update profile" }); }
};
