import express from "express";

import {
  uploadCandidateResume,
  getAllCandidates,
  searchCandidates,
  updateRecruitmentStatus,
  updateRecruiterNotes,
  shortlistCandidate,
  sendShortlistEmail,
  deleteCandidate,
} from "../controllers/candidateController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getAllCandidates);
router.post("/search", searchCandidates);
router.post("/upload", upload.single("resume"), uploadCandidateResume);

router.put("/:candidateId/status", updateRecruitmentStatus);
router.put("/:candidateId/notes", updateRecruiterNotes);
router.patch("/:candidateId/shortlist", shortlistCandidate);
router.post("/:candidateId/send-email", sendShortlistEmail);
router.delete("/:candidateId", deleteCandidate);

export default router;
