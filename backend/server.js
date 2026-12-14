import path from "path";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./config/db.js";
import aiConfig from "./config/aiConfig.js";
import { createRateLimiter } from "./middleware/rateLimitMiddleware.js";

import authRoutes from "./routes/authRoutes.js";
import candidateRoutes from "./routes/candidateRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";
import copilotRoutes from "./routes/copilotRoutes.js";

dotenv.config();
connectDB();

const app = express();

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use(express.json({ limit: "2mb" }));

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://hireproof-ai.vercel.app",
    ],
    credentials: true,
  })
);

// Rate limiters
const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 60 });
const apiLimiter = createRateLimiter({ windowMs: 60 * 1000, maxRequests: 120 });

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/candidates", apiLimiter, candidateRoutes);
app.use("/api/jobs", apiLimiter, jobRoutes);
app.use("/api/admin", apiLimiter, adminRoutes);
app.use("/api/public", apiLimiter, publicRoutes);
app.use("/api/copilot", apiLimiter, copilotRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    aiProvider: aiConfig.provider,
  });
});

app.get("/", (req, res) => {
  res.send("HireProof AI API is running...");
});

// Global JSON error handler (handles Multer & unexpected errors cleanly)
app.use((err, req, res, next) => {
  console.error("Unhandled Server Error:", err.message);
  const status = err.status || (err.name === "MulterError" ? 400 : 500);
  res.status(status).json({
    success: false,
    message: err.message || "Internal server error.",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
