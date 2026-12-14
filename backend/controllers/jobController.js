import Job from "../models/Job.js";
import Candidate from "../models/Candidate.js";
import { generateJobRubric } from "../services/ai/rubricGenerator.js";
import { generateEmbedding } from "../services/ai/vectorService.js";
import {
  extractTextFromJDFile,
  extractJobDetailsFromText,
  cleanupTempFile,
} from "../services/ai/jdExtractor.js";

/**
 * Parse an uploaded JD PDF/DOCX file and extract structured job fields + AI rubric.
 */
export const parseJDFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Job Description file (PDF or DOCX) is required.",
      });
    }

    const rawText = await extractTextFromJDFile(
      req.file.path,
      req.file.originalname
    );
    cleanupTempFile(req.file.path);

    if (!rawText || rawText.length < 20) {
      return res.status(400).json({
        success: false,
        message: "Could not extract readable text from the uploaded JD file.",
      });
    }

    const extracted = await extractJobDetailsFromText(rawText);

    return res.status(200).json({
      success: true,
      extracted,
    });
  } catch (error) {
    cleanupTempFile(req.file?.path);
    console.error("Parse JD File Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to parse Job Description file.",
    });
  }
};

/**
 * Preview an AI-generated rubric from a Job Description before saving.
 */
export const previewJobRubric = async (req, res) => {
  try {
    const { title, industry, description } = req.body;

    if (!description || !description.trim()) {
      return res.status(400).json({
        success: false,
        message: "Job description is required to generate a rubric.",
      });
    }

    const generated = await generateJobRubric({
      title: title || "Open Role",
      industry: industry || "Technology",
      description,
    });

    return res.status(200).json({
      success: true,
      ...generated,
    });
  } catch (error) {
    console.error("Preview Rubric Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate job rubric.",
    });
  }
};

/**
 * Create a new multi-industry Job Requisition with AI rubric & vector embedding.
 */
export const createJob = async (req, res) => {
  try {
    const {
      title,
      department,
      industry,
      employmentType,
      location,
      experienceLevel,
      description,
      requiredSkills,
      niceToHaveSkills,
      rubric,
      blindScreeningDefault,
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Job title and description are required.",
      });
    }

    let finalRubric = Array.isArray(rubric) && rubric.length > 0 ? rubric : null;
    let finalRequiredSkills = Array.isArray(requiredSkills) ? requiredSkills : [];
    let finalNiceSkills = Array.isArray(niceToHaveSkills) ? niceToHaveSkills : [];

    if (!finalRubric) {
      const generated = await generateJobRubric({
        title,
        industry: industry || "Technology",
        description,
      });
      finalRubric = generated.rubric;
      if (finalRequiredSkills.length === 0) {
        finalRequiredSkills = generated.requiredSkills;
      }
      if (finalNiceSkills.length === 0) {
        finalNiceSkills = generated.niceToHaveSkills;
      }
    }

    const embeddingText = `${title}\n${industry || ""}\n${finalRequiredSkills.join(", ")}\n${description}`;
    const embedding = await generateEmbedding(embeddingText);

    const job = await Job.create({
      user: req.user._id,
      title,
      department: department || "General",
      industry: industry || "Technology",
      employmentType: employmentType || "Full-time",
      location: location || "Remote / Hybrid",
      experienceLevel: experienceLevel || "Mid-Senior",
      description,
      requiredSkills: finalRequiredSkills,
      niceToHaveSkills: finalNiceSkills,
      rubric: finalRubric,
      blindScreeningDefault: Boolean(blindScreeningDefault),
      embedding,
    });

    const jobObj = job.toObject();
    delete jobObj.embedding;

    return res.status(201).json({
      success: true,
      message: "Job requisition created successfully.",
      job: jobObj,
    });
  } catch (error) {
    console.error("Create Job Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create job requisition.",
    });
  }
};

/**
 * List all jobs belonging to the authenticated recruiter with candidate counts.
 */
export const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();

    const stats = await Candidate.aggregate([
      { $match: { user: req.user._id, jobId: { $ne: null } } },
      {
        $group: {
          _id: "$jobId",
          totalCandidates: { $sum: 1 },
          shortlistedCount: {
            $sum: { $cond: [{ $eq: ["$recruitmentStatus", "Shortlisted"] }, 1, 0] },
          },
          avgScore: { $avg: "$matchScore" },
        },
      },
    ]);

    const statsMap = new Map(stats.map((s) => [String(s._id), s]));

    const enrichedJobs = jobs.map((job) => {
      const s = statsMap.get(String(job._id));
      return {
        ...job,
        candidateCount: s?.totalCandidates || 0,
        shortlistedCount: s?.shortlistedCount || 0,
        avgMatchScore: s?.avgScore ? Math.round(s.avgScore) : 0,
      };
    });

    return res.status(200).json({
      success: true,
      jobs: enrichedJobs,
    });
  } catch (error) {
    console.error("Get Jobs Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch job requisitions.",
    });
  }
};

/**
 * Get a single job requisition and its ranked candidates.
 */
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.jobId,
      user: req.user._id,
    }).lean();

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job requisition not found.",
      });
    }

    const candidates = await Candidate.find({
      user: req.user._id,
      jobId: job._id,
    })
      .sort({ matchScore: -1, aiScore: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      job,
      candidates,
    });
  } catch (error) {
    console.error("Get Job By ID Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch job details.",
    });
  }
};

/**
 * Update a job requisition (status, rubric, blind mode, etc.).
 */
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.jobId,
      user: req.user._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job requisition not found.",
      });
    }

    const allowedFields = [
      "title",
      "department",
      "industry",
      "employmentType",
      "location",
      "experienceLevel",
      "description",
      "requiredSkills",
      "niceToHaveSkills",
      "rubric",
      "blindScreeningDefault",
      "status",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    }

    if (req.body.description || req.body.title) {
      const embeddingText = `${job.title}\n${job.industry}\n${job.requiredSkills.join(", ")}\n${job.description}`;
      job.embedding = await generateEmbedding(embeddingText);
    }

    await job.save();

    const jobObj = job.toObject();
    delete jobObj.embedding;

    return res.status(200).json({
      success: true,
      message: "Job requisition updated.",
      job: jobObj,
    });
  } catch (error) {
    console.error("Update Job Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update job requisition.",
    });
  }
};

/**
 * Delete a job requisition.
 */
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.jobId,
      user: req.user._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job requisition not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job requisition deleted.",
    });
  } catch (error) {
    console.error("Delete Job Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete job requisition.",
    });
  }
};
