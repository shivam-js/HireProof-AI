import express from "express";
import {
  registerUser,
  verifyOtp,
  resendOtp,
  googleAuth,
  loginUser,
  forgotPassword,
  resetPassword,
  getUserProfile,
  deleteMyAccount,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);
router.post("/google", googleAuth);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

router.get("/profile", protect, getUserProfile);
router.delete("/account", protect, deleteMyAccount);

export default router;
