import User from "../models/User.js";
import Job from "../models/Job.js";
import Candidate from "../models/Candidate.js";
import AiTelemetry from "../models/AiTelemetry.js";
import AuditLog from "../models/AuditLog.js";
import aiConfig from "../config/aiConfig.js";

/**
 * Global platform overview + LLMOps telemetry stats.
 */
export const getAdminOverview = async (req, res) => {
  try {
    const [
      totalUsers,
      verifiedUsers,
      suspendedUsers,
      totalJobs,
      totalCandidates,
      shortlistedCandidates,
      telemetryAgg,
      recentTelemetry,
      recentAudits,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isVerified: true }),
      User.countDocuments({ isSuspended: true }),
      Job.countDocuments(),
      Candidate.countDocuments(),
      Candidate.countDocuments({ recruitmentStatus: "Shortlisted" }),
      AiTelemetry.aggregate([
        {
          $group: {
            _id: null,
            totalCalls: { $sum: 1 },
            avgLatencyMs: { $avg: "$latencyMs" },
            fallbackCount: {
              $sum: { $cond: ["$fallbackUsed", 1, 0] },
            },
          },
        },
      ]),
      AiTelemetry.find().sort({ createdAt: -1 }).limit(15).lean(),
      AuditLog.find().sort({ createdAt: -1 }).limit(20).lean(),
    ]);

    const tStats = telemetryAgg[0] || {
      totalCalls: 0,
      avgLatencyMs: 0,
      fallbackCount: 0,
    };

    const fallbackRate =
      tStats.totalCalls > 0
        ? Math.round((tStats.fallbackCount / tStats.totalCalls) * 100)
        : 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        verifiedUsers,
        suspendedUsers,
        totalJobs,
        totalCandidates,
        shortlistedCandidates,
        totalAiCalls: tStats.totalCalls,
        avgLatencyMs: Math.round(tStats.avgLatencyMs || 0),
        fallbackRate,
      },
      recentTelemetry,
      recentAudits,
      aiConfig: {
        provider: aiConfig.provider,
        model: aiConfig.model || "llama-3.3-70b-versatile",
        hasGroqKey: Boolean(aiConfig.groq?.apiKey),
        hasOpenAiKey: Boolean(aiConfig.openai?.apiKey),
      },
    });
  } catch (error) {
    console.error("Admin Overview Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load admin overview.",
    });
  }
};

/**
 * List all platform users with their job & candidate counts.
 */
export const getAdminUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    const [jobCounts, candidateCounts] = await Promise.all([
      Job.aggregate([{ $group: { _id: "$user", count: { $sum: 1 } } }]),
      Candidate.aggregate([{ $group: { _id: "$user", count: { $sum: 1 } } }]),
    ]);

    const jobMap = new Map(jobCounts.map((j) => [String(j._id), j.count]));
    const candMap = new Map(candidateCounts.map((c) => [String(c._id), c.count]));

    const enriched = users.map((u) => ({
      ...u,
      jobCount: jobMap.get(String(u._id)) || 0,
      candidateCount: candMap.get(String(u._id)) || 0,
    }));

    return res.status(200).json({ success: true, users: enriched });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to load users." });
  }
};

/**
 * Update a user's role, verification status, or suspension status.
 */
export const updateAdminUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role, isSuspended, isVerified } = req.body;

    if (String(userId) === String(req.user._id) && isSuspended === true) {
      return res.status(400).json({
        success: false,
        message: "You cannot suspend your own admin account.",
      });
    }

    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    if (role && ["recruiter", "candidate", "admin"].includes(role)) {
      user.role = role;
    }
    if (typeof isSuspended === "boolean") {
      user.isSuspended = isSuspended;
    }
    if (typeof isVerified === "boolean") {
      user.isVerified = isVerified;
    }

    await user.save();

    await AuditLog.create({
      actor: req.user._id,
      actorEmail: req.user.email,
      action: "ADMIN_UPDATE_USER",
      targetType: "User",
      targetId: String(user._id),
      details: `Updated ${user.email}: role=${user.role}, suspended=${user.isSuspended}, verified=${user.isVerified}`,
    });

    return res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update user." });
  }
};

/**
 * Delete a user and their associated jobs/candidates.
 */
export const deleteAdminUser = async (req, res) => {
  try {
    const { userId } = req.params;
    if (String(userId) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own admin account.",
      });
    }

    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    await Promise.all([
      Job.deleteMany({ user: userId }),
      Candidate.deleteMany({ user: userId }),
      AuditLog.create({
        actor: req.user._id,
        actorEmail: req.user.email,
        action: "ADMIN_DELETE_USER",
        targetType: "User",
        targetId: String(userId),
        details: `Deleted account ${user.email}`,
      }),
    ]);

    return res.status(200).json({ success: true, message: "User deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete user." });
  }
};

/**
 * Global Jobs moderation list & delete.
 */
export const getAdminJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate("user", "fullName email")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.status(200).json({ success: true, jobs });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to load jobs." });
  }
};

export const deleteAdminJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: "Job not found." });

    await AuditLog.create({
      actor: req.user._id,
      actorEmail: req.user.email,
      action: "ADMIN_DELETE_JOB",
      targetType: "Job",
      targetId: String(job._id),
      details: `Deleted job "${job.title}"`,
    });

    return res.status(200).json({ success: true, message: "Job deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete job." });
  }
};

/**
 * Global Candidates moderation list & delete.
 */
export const getAdminCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find()
      .populate("user", "fullName email")
      .populate("jobId", "title industry")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.status(200).json({ success: true, candidates });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to load candidates." });
  }
};

export const deleteAdminCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.candidateId);
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate not found." });
    }

    await AuditLog.create({
      actor: req.user._id,
      actorEmail: req.user.email,
      action: "ADMIN_DELETE_CANDIDATE",
      targetType: "Candidate",
      targetId: String(candidate._id),
      details: `Deleted candidate "${candidate.candidateName}"`,
    });

    return res.status(200).json({ success: true, message: "Candidate deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete candidate." });
  }
};

/**
 * Runtime AI engine configuration update (Admin only).
 */
export const updateAdminAiConfig = async (req, res) => {
  try {
    const { provider, model } = req.body;
    if (provider && ["groq", "openai"].includes(provider)) {
      aiConfig.provider = provider;
    }
    if (model) {
      aiConfig.model = String(model).trim();
    }

    await AuditLog.create({
      actor: req.user._id,
      actorEmail: req.user.email,
      action: "ADMIN_UPDATE_AI_CONFIG",
      targetType: "System",
      details: `Set provider=${aiConfig.provider}, model=${aiConfig.model}`,
    });

    return res.status(200).json({
      success: true,
      aiConfig: {
        provider: aiConfig.provider,
        model: aiConfig.model,
        hasGroqKey: Boolean(aiConfig.groq?.apiKey),
        hasOpenAiKey: Boolean(aiConfig.openai?.apiKey),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update AI config." });
  }
};
