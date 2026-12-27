
import jwt from "jsonwebtoken";

const genToken = (userId, version = 0) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }

  return jwt.sign({ userId, v: version }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export default genToken;

