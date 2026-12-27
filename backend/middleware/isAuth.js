import jwt from "jsonwebtoken";
import User from "../model/user.model.js";

const isAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token || !process.env.JWT_SECRET) return res.status(401).json({ message: "Authentication is required" });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // Password badalne par purane sessions band ho jaate hain
    const user = await User.findById(payload.userId).select("tokenVersion");
    if (!user || (user.tokenVersion || 0) !== (payload.v || 0)) throw new Error("Session expired");
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session. Please sign in again." });
  }
};
export default isAuth;
