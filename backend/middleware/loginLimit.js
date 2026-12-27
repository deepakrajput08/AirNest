// Ek IP + email par 15 minute mein 10 galat login attempts
const attempts = new Map();

export default function loginLimit(req, res, next) {
  const key = `${req.ip}:${String(req.body?.email || "").trim().toLowerCase()}`;
  const now = Date.now();
  let entry = attempts.get(key);
  if (!entry || now > entry.reset) entry = { count: 0, reset: now + 15 * 60 * 1000 };
  if (entry.count >= 10) return res.status(429).json({ message: "Too many attempts. Try again in 15 minutes." });
  entry.count += 1;
  attempts.set(key, entry);
  res.on("finish", () => { if (res.statusCode === 200) attempts.delete(key); });
  next();
}
