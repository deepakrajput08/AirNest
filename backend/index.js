import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import authRouter from "./routes/auth.route.js";
import connectDb from "./config/db.js";
import listingRouter from "./routes/listing.route.js";
import userRouter from "./routes/user.route.js";
import bookingRouter from "./routes/booking.route.js";
import aiRouter from "./routes/ai.route.js";
import dns from "node:dns"

// Change DNS
dns.setServers(["1.1.1.1", "8.8.8.8"]);



dotenv.config();

const port = Number(process.env.PORT) || 8000;
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/listing", listingRouter);
app.use("/api/booking", bookingRouter);
app.use("/api/ai", aiRouter);

const dist = fileURLToPath(new URL("../frontend/dist", import.meta.url));
app.use(express.static(dist));
app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api")) return next();
  res.sendFile("index.html", { root: dist }, (error) => error && next());
});

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error, _req, res, _next) => {
  if (error.name === "MulterError" || error.message === "Only image uploads are allowed") {
    return res.status(400).json({ message: error.message });
  }

  console.error("Unhandled request error:", error.message);
  return res.status(500).json({ message: "Unexpected server error" });
});

const startServer = async () => {
  await connectDb();
  app.listen(port, () => {
    console.log(`Server started on port ${port}`);
  });
};

if (process.env.NODE_ENV !== "test") {
  startServer().catch((error) => {
    console.error("Unable to start server:", error.message);
    process.exitCode = 1;
  });
}

export default app;

