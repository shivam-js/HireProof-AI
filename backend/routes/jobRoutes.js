import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import {
  parseJDFile,
  previewJobRubric,
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  rediscoverCandidatesForJob,
  assignCandidateToJob,
} from "../controllers/jobController.js";

const router = express.Router();

router.use(protect);

router.post("/parse-jd", upload.single("jdFile"), parseJDFile);
router.post("/generate-rubric", previewJobRubric);
router.route("/").get(getJobs).post(createJob);
router.route("/:jobId").get(getJobById).put(updateJob).delete(deleteJob);
router.get("/:jobId/rediscover", rediscoverCandidatesForJob);
router.post("/:jobId/assign-candidate", assignCandidateToJob);

export default router;
