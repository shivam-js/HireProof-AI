import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  previewJobRubric,
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
} from "../controllers/jobController.js";

const router = express.Router();

router.use(protect);

router.post("/generate-rubric", previewJobRubric);
router.route("/").get(getJobs).post(createJob);
router.route("/:jobId").get(getJobById).put(updateJob).delete(deleteJob);

export default router;
