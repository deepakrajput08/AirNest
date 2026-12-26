import jwt from "jsonwebtoken";
const isAuth = (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token || !process.env.JWT_SECRET) return res.status(401).json({ message: "Authentication is required" });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch { return res.status(401).json({ message: "Invalid or expired session. Please sign in again." }); }
};
export default isAuth;
