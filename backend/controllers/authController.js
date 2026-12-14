import bcrypt from "bcryptjs";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import Job from "../models/Job.js";
import Candidate from "../models/Candidate.js";
import AuditLog from "../models/AuditLog.js";
import generateToken from "../utils/generateToken.js";
import sendEmail, { isEmailConfigured } from "../utils/sendEmail.js";

const isAdminEmail = (email = "") => {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail && email.trim().toLowerCase() === adminEmail);
};

const formatUserPayload = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  isVerified: user.isVerified,
  avatar: user.avatar || "",
  authProvider: user.authProvider || "local",
});

const generateAndSaveOtp = async (user) => {
  const otp = String(crypto.randomInt(100000, 999999));
  const salt = await bcrypt.genSalt(8);
  user.otpCodeHash = await bcrypt.hash(otp, salt);
  user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  await user.save();
  return otp;
};

const sendOtpEmail = async ({ to, fullName, otp, purpose = "Verify Your Email" }) => {
  await sendEmail({
    to,
    subject: `${otp} is your HireProof AI verification code`,
    html: `
      <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 520px; margin: auto; padding: 28px; border: 1px solid #e2e8f0; border-radius: 16px;">
        <h2 style="color: #4f46e5; margin: 0 0 8px;">${purpose}</h2>
        <p style="color: #334155;">Hi ${fullName || "there"},</p>
        <p style="color: #475569;">Use the 6-digit verification code below to continue to <strong>HireProof AI</strong>. This code expires in 10 minutes.</p>
        <div style="margin: 24px 0; padding: 16px; background: #f1f5f9; border-radius: 12px; text-align: center; font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #0f172a;">
          ${otp}
        </div>
        <p style="color: #94a3b8; font-size: 12px;">If you did not request this code, you can safely ignore this email.</p>
      </div>
    `,
  });
};

export const registerUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide full name, email, and password.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });

    if (existing && existing.isVerified) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email.",
      });
    }

    // If an unverified account exists, refresh it instead of blocking re-registration
    const user =
      existing ||
      new User({
        fullName,
        email: normalizedEmail,
        password,
        role: isAdminEmail(normalizedEmail) ? "admin" : "recruiter",
        authProvider: "local",
      });

    if (existing) {
      user.fullName = fullName;
      user.password = password;
    }

    if (isAdminEmail(normalizedEmail)) {
      user.role = "admin";
    }

    if (isEmailConfigured()) {
      user.isVerified = false;
      const otp = await generateAndSaveOtp(user);
      try {
        await sendOtpEmail({ to: normalizedEmail, fullName, otp, purpose: "Verify Your HireProof AI Account" });
        return res.status(201).json({
          success: true,
          requiresVerification: true,
          email: normalizedEmail,
          message: "Verification code sent to your email.",
        });
      } catch (mailErr) {
        console.warn("OTP email failed, falling back to auto-verify:", mailErr.message);
      }
    }

    // Fallback if no SMTP/Resend transport is configured yet
    user.isVerified = true;
    user.lastLoginAt = new Date();
    await user.save();

    return res.status(201).json({
      success: true,
      requiresVerification: false,
      message: "User registered successfully.",
      token: generateToken(user._id),
      user: formatUserPayload(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Registration failed.",
      error: error.message,
    });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and 6-digit OTP are required.",
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
      "+otpCodeHash +otpExpiresAt"
    );

    if (!user || !user.otpCodeHash || !user.otpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: "No active verification code found. Please request a new one.",
      });
    }

    if (user.otpExpiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Verification code has expired. Please request a new one.",
      });
    }

    const isMatch = await bcrypt.compare(String(otp).trim(), user.otpCodeHash);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification code.",
      });
    }

    user.isVerified = true;
    user.otpCodeHash = "";
    user.otpExpiresAt = null;
    user.lastLoginAt = new Date();
    if (isAdminEmail(user.email)) user.role = "admin";
    await user.save();

    AuditLog.create({
      actor: user._id,
      actorEmail: user.email,
      action: "EMAIL_VERIFIED_LOGIN",
      targetType: "User",
      targetId: String(user._id),
    }).catch(() => {});

    return res.status(200).json({
      success: true,
      message: "Email verified successfully.",
      token: generateToken(user._id),
      user: formatUserPayload(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "OTP verification failed.",
    });
  }
};

export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: "Account not found." });
    }

    const otp = await generateAndSaveOtp(user);
    await sendOtpEmail({
      to: user.email,
      fullName: user.fullName,
      otp,
      purpose: "Your New Verification Code",
    });

    return res.status(200).json({
      success: true,
      message: "A new verification code has been sent to your email.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to resend verification code.",
    });
  }
};

export const googleAuth = async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({
        success: false,
        message: "Google credential token is required.",
      });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(500).json({
        success: false,
        message: "Google OAuth is not configured on the server (missing GOOGLE_CLIENT_ID).",
      });
    }

    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    const payload = ticket.getPayload();

    if (!payload?.email || !payload.email_verified) {
      return res.status(401).json({
        success: false,
        message: "Google email is not verified.",
      });
    }

    const normalizedEmail = payload.email.toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      user = await User.create({
        fullName: payload.name || normalizedEmail.split("@")[0],
        email: normalizedEmail,
        authProvider: "google",
        googleId: payload.sub,
        avatar: payload.picture || "",
        isVerified: true,
        role: isAdminEmail(normalizedEmail) ? "admin" : "recruiter",
        lastLoginAt: new Date(),
      });
    } else {
      if (user.isSuspended) {
        return res.status(403).json({
          success: false,
          message: "Account suspended by administrator.",
        });
      }
      user.isVerified = true;
      user.googleId = user.googleId || payload.sub;
      user.avatar = user.avatar || payload.picture || "";
      user.lastLoginAt = new Date();
      if (isAdminEmail(normalizedEmail)) user.role = "admin";
      await user.save();
    }

    AuditLog.create({
      actor: user._id,
      actorEmail: user.email,
      action: "GOOGLE_LOGIN",
      targetType: "User",
      targetId: String(user._id),
    }).catch(() => {});

    return res.status(200).json({
      success: true,
      message: "Google sign-in successful.",
      token: generateToken(user._id),
      user: formatUserPayload(user),
    });
  } catch (error) {
    console.error("Google Auth Error:", error.message);
    return res.status(401).json({
      success: false,
      message: "Google authentication failed.",
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.isSuspended) {
      return res.status(403).json({
        success: false,
        message: "Your account has been suspended by an administrator.",
      });
    }

    if (user.authProvider === "google" && !user.password) {
      return res.status(400).json({
        success: false,
        message: "This account uses Google Sign-In. Please click 'Continue with Google'.",
      });
    }

    if (!(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isVerified && isEmailConfigured()) {
      const otp = await generateAndSaveOtp(user);
      try {
        await sendOtpEmail({
          to: user.email,
          fullName: user.fullName,
          otp,
          purpose: "Verify Your Email to Sign In",
        });
        return res.status(403).json({
          success: false,
          requiresVerification: true,
          email: user.email,
          message: "Please verify your email. A fresh 6-digit code was sent.",
        });
      } catch {
        // If email transport fails, allow verified bypass rather than locking user out
        user.isVerified = true;
      }
    }

    if (isAdminEmail(user.email)) {
      user.role = "admin";
    }
    user.lastLoginAt = new Date();
    await user.save();

    AuditLog.create({
      actor: user._id,
      actorEmail: user.email,
      action: "USER_LOGIN",
      targetType: "User",
      targetId: String(user._id),
    }).catch(() => {});

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token: generateToken(user._id),
      user: formatUserPayload(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Login failed.",
      error: error.message,
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: "No account found with this email." });
    }

    if (!isEmailConfigured()) {
      return res.status(400).json({
        success: false,
        message: "Email service is not configured yet. Please contact the administrator.",
      });
    }

    const otp = await generateAndSaveOtp(user);
    await sendOtpEmail({
      to: user.email,
      fullName: user.fullName,
      otp,
      purpose: "Reset Your HireProof AI Password",
    });

    return res.status(200).json({
      success: true,
      message: "Password reset code sent to your email.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to send password reset code.",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Email, 6-digit code, and new password (min 6 chars) are required.",
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
      "+otpCodeHash +otpExpiresAt"
    );

    if (!user || !user.otpCodeHash || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset code.",
      });
    }

    const isMatch = await bcrypt.compare(String(otp).trim(), user.otpCodeHash);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Incorrect reset code.",
      });
    }

    user.password = newPassword;
    user.isVerified = true;
    user.otpCodeHash = "";
    user.otpExpiresAt = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. You can now sign in.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to reset password.",
    });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      user: formatUserPayload(req.user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user profile",
      error: error.message,
    });
  }
};

export const deleteMyAccount = async (req, res) => {
  try {
    const userId = req.user._id;
    const userEmail = req.user.email;

    await Promise.all([
      Job.deleteMany({ user: userId }),
      Candidate.deleteMany({ user: userId }),
      User.findByIdAndDelete(userId),
      AuditLog.create({
        actorEmail: userEmail,
        action: "USER_SELF_DELETE",
        targetType: "User",
        targetId: String(userId),
        details: `User ${userEmail} permanently deleted their own account.`,
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Your account and all associated data have been permanently deleted.",
    });
  } catch (error) {
    console.error("Delete My Account Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete account.",
    });
  }
};
