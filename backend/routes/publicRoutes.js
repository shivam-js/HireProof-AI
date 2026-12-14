import express from "express";
import upload from "../middleware/uploadMiddleware.js";
import { getPublicJob, applyToPublicJob } from "../controllers/publicController.js";

const router = express.Router();

router.get("/jobs/:jobId", getPublicJob);
router.post("/jobs/:jobId/apply", upload.single("resume"), applyToPublicJob);

export default router;
