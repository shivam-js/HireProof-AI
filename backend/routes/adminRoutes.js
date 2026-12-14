import express from "express";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";
import {
  getAdminOverview,
  getAdminUsers,
  updateAdminUser,
  deleteAdminUser,
  getAdminJobs,
  deleteAdminJob,
  getAdminCandidates,
  deleteAdminCandidate,
  updateAdminAiConfig,
} from "../controllers/adminController.js";

const router = express.Router();

router.use(protect, requireAdmin);

router.get("/overview", getAdminOverview);
router.get("/users", getAdminUsers);
router.patch("/users/:userId", updateAdminUser);
router.delete("/users/:userId", deleteAdminUser);

router.get("/jobs", getAdminJobs);
router.delete("/jobs/:jobId", deleteAdminJob);

router.get("/candidates", getAdminCandidates);
router.delete("/candidates/:candidateId", deleteAdminCandidate);

router.patch("/config", updateAdminAiConfig);

export default router;
