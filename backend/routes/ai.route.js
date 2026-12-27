import express from "express";
import { chat, describeListing } from "../controllers/ai.controller.js";
import isAuth from "../middleware/isAuth.js";
import upload from "../middleware/memoryUpload.js";

// Simple rate limit: 15 AI requests per minute per IP
const hits = new Map();
const limit = (req, res, next) => {
  const now = Date.now();
  const recent = (hits.get(req.userId || req.ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 15) return res.status(429).json({ message: "Too many requests. Wait a minute." });
  hits.set(req.userId || req.ip, [...recent, now]);
  next();
};

const router = express.Router();
router.post("/chat", isAuth, limit, upload.single("image"), chat);
router.post("/describe", isAuth, limit, upload.array("photos", 3), describeListing);
export default router;
