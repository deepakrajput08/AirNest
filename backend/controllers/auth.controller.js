import bcrypt from "bcryptjs";
import genToken from "../config/token.js";
import User from "../model/user.model.js";

export const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production" || process.env.NODE_ENVIRONMENT === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: process.env.COOKIE_SAME_SITE || "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};

const text = (value) => (typeof value === "string" ? value : "");

const publicUser = (user) => {
  const value = user.toObject();
  delete value.password;
  return value;
};

export const signUp = async (req, res) => {
  try {
    const name = text(req.body?.name).trim();
    const email = text(req.body?.email).trim().toLowerCase();
    const password = text(req.body?.password);

    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({ message: "Name, email, and a password of at least 8 characters are required" });
    }

    const existUser = await User.findOne({ email });
    if (existUser) {
      return res.status(400).json({ message: "User is already exist" });
    }
    const hashPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashPassword });
    const token = genToken(user._id, user.tokenVersion);
    res.cookie("token", token, getCookieOptions());
    return res.status(201).json(publicUser(user));

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "User already exists" });
    }
    return res.status(500).json({ message: "Unable to create account" });
  }
};

export const login = async (req, res) => {
  try {
    const email = text(req.body?.email).trim().toLowerCase();
    const password = text(req.body?.password);

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Email or password is incorrect" });
    }
    const token = genToken(user._id, user.tokenVersion);
    res.cookie("token", token, getCookieOptions());
    return res.status(200).json(publicUser(user));
  } catch (error) {
    return res.status(500).json({ message: "Unable to log in" });
  }
}

export const logout = async (req, res) => {
  try {
    res.clearCookie("token", getCookieOptions());
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Unable to log out" });
  }
}
