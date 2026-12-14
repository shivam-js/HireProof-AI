import Candidate from "../models/Candidate.js";
import Job from "../models/Job.js";
import sendEmail from "../utils/sendEmail.js";

import { processResumePipeline } from "../services/pipeline/processResumePipeline.js";
import { evaluateCandidateUniversal } from "../services/ai/universalEvaluator.js";
import generateRecruiterInsights from "../utils/recruiterInsightsEngine.js";
import { analyzeGitHubProfile } from "../services/ai/githubVerificationEngine.js";
import { analyzePortfolio } from "../services/ai/portfolioVerificationEngine.js";
import { analyzeLinkedInConsistency } from "../services/ai/linkedinConsistencyEngine.js";
import { analyzeAuthenticity } from "../services/ai/authenticityEngine.js";
import {
  generateEmbedding,
  cosineSimilarityScore,
} from "../services/ai/vectorService.js";
import {
  extractProfileLinksFromText,
  extractProfileLinksFromPdf,
} from "../services/parsing/pdfParser.js";

/**
 * Upload and analyze a candidate resume (optionally scoped to a Job Requisition).
 */
export const uploadCandidateResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Resume file is required.",
      });
    }

    const { jobId } = req.body;
    let job = null;
    if (jobId) {
      job = await Job.findOne({ _id: jobId, user: req.user._id }).select("+embedding");
    }

    // 1. Parse resume text & basic entities
    const parsedResumeData = await processResumePipeline(req.file.path);

    // 2. Extract external profile links (PDF annotations + raw text)
    const textLinks = extractProfileLinksFromText(parsedResumeData.rawText);
    const pdfLinks = await extractProfileLinksFromPdf(req.file.path);

    const linkedinUrl = pdfLinks.linkedinUrl || textLinks.linkedinUrl || "";
    const githubUrl = pdfLinks.githubUrl || textLinks.githubUrl || "";
    const portfolioUrl = pdfLinks.portfolioUrl || textLinks.portfolioUrl || "";

    // 3. Universal Multi-Industry AI + Vector Evaluation
    const evaluation = await evaluateCandidateUniversal({
      resumeText: parsedResumeData.rawText,
      parsedResumeData,
      job,
    });

    // 4. External Proof & Verification (GitHub, Portfolio, LinkedIn Consistency, Authenticity)
    const [githubAnalysis, portfolioAnalysis] = await Promise.all([
      githubUrl ? analyzeGitHubProfile(githubUrl) : Promise.resolve({ verified: false }),
      portfolioUrl ? analyzePortfolio(portfolioUrl) : Promise.resolve({ verified: false }),
    ]);

    const linkedinConsistencyAnalysis = analyzeLinkedInConsistency({
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      extractedSkills: evaluation.skills,
      experience: parsedResumeData.experience,
    });

    const authenticityAnalysis = analyzeAuthenticity({
      githubAnalysis,
      portfolioAnalysis,
      linkedinConsistencyAnalysis,
    });

    const centralizedAIAnalysis = {
      candidateSummary: evaluation.candidateSummary,
      technicalStrengths: evaluation.technicalStrengths,
      weaknesses: evaluation.weaknesses,
      hiringRecommendation: evaluation.hiringRecommendation,
      interviewFocusAreas: evaluation.interviewFocusAreas,
      decisionFactors: {
        semanticSimilarity: evaluation.semanticSimilarity,
        quantifiedImpactCount: evaluation.quantifiedImpact.length,
        certificationsCount: evaluation.certifications.length,
      },
      providerUsed: evaluation.providerUsed,
    };

    const recruiterInsights = generateRecruiterInsights({
      aiScore: evaluation.matchScore,
      skills: evaluation.skills,
      projects: parsedResumeData.projects,
      experience: parsedResumeData.experience,
      interviewQuestions: evaluation.interviewQuestions,
      aiAnalysis: centralizedAIAnalysis,
    });

    // 5. Persist Candidate Record
    const candidate = await Candidate.create({
      user: req.user._id,
      jobId: job ? job._id : null,
      industry: evaluation.industry,
      candidateName: parsedResumeData.extractedName || "Unnamed Candidate",
      email: parsedResumeData.extractedEmail || "",
      phone: parsedResumeData.extractedPhone || "",
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      skills: evaluation.skills,
      projects: parsedResumeData.projects || [],
      experience: parsedResumeData.experience || [],
      education: parsedResumeData.education || [],
      certifications: evaluation.certifications,
      quantifiedImpact: evaluation.quantifiedImpact,
      resumeUrl: `/uploads/resumes/${req.file.filename}`,
      originalFileName: req.file.originalname,
      fileSize: req.file.size,
      aiScore: evaluation.aiScore,
      matchScore: evaluation.matchScore,
      semanticSimilarity: evaluation.semanticSimilarity,
      scoreCategory: evaluation.scoreCategory,
      aiStatus: "Analyzed",
      rubricScores: evaluation.rubricScores,
      aiAnalysis: centralizedAIAnalysis,
      recruiterInsights,
      technicalStrengths: evaluation.technicalStrengths,
      weaknesses: evaluation.weaknesses,
      hiringRecommendation: evaluation.hiringRecommendation,
      interviewFocusAreas: evaluation.interviewFocusAreas,
      interviewQuestions: evaluation.interviewQuestions,
      githubAnalysis,
      portfolioAnalysis,
      linkedinConsistencyAnalysis,
      authenticityAnalysis,
      redactedProfile: evaluation.redactedProfile,
      biasAudit: {
        blindModeReady: true,
        potentialBiasFlags: [],
      },
      extractedText: parsedResumeData.rawText,
      embedding: evaluation.candidateEmbedding,
      timeline: [{ label: "Resume Uploaded & AI Evaluated", date: new Date() }],
    });

    const candidateObj = candidate.toObject();
    delete candidateObj.embedding;

    return res.status(201).json({
      success: true,
      message: "Candidate uploaded and evaluated successfully.",
      candidate: candidateObj,
    });
  } catch (error) {
    console.error("Candidate Upload Error:", error);
    return res.status(500).json({
      success: false,
      message: "Candidate upload failed.",
    });
  }
};

/**
 * Get all candidates for the authenticated recruiter (with optional jobId/status filter).
 */
export const getAllCandidates = async (req, res) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.jobId) filter.jobId = req.query.jobId;
    if (req.query.status) filter.recruitmentStatus = req.query.status;

    const candidates = await Candidate.find(filter)
      .populate("jobId", "title industry department")
      .sort({ matchScore: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      candidates,
    });
  } catch (error) {
    console.error("Get Candidates Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch candidates.",
    });
  }
};

/**
 * Natural-language semantic + metadata search across the recruiter's candidate pool.
 */
export const searchCandidates = async (req, res) => {
  try {
    const { query = "", jobId, industry, minScore = 0, status } = req.body;

    const filter = { user: req.user._id };
    if (jobId) filter.jobId = jobId;
    if (industry && industry !== "All") filter.industry = industry;
    if (status && status !== "All") filter.recruitmentStatus = status;
    if (minScore > 0) filter.matchScore = { $gte: Number(minScore) };

    const candidates = await Candidate.find(filter)
      .select("+embedding")
      .populate("jobId", "title industry department")
      .lean();

    if (!query.trim()) {
      const cleaned = candidates.map(({ embedding, ...rest }) => rest);
      return res.status(200).json({ success: true, candidates: cleaned });
    }

    const queryEmbedding = await generateEmbedding(query);
    const lowerQuery = query.toLowerCase();
    const queryTerms = lowerQuery.split(/\s+/).filter((t) => t.length > 2);

    const ranked = candidates
      .map(({ embedding, ...candidate }) => {
        const vectorScore = cosineSimilarityScore(embedding || [], queryEmbedding);
        const haystack = `${candidate.candidateName} ${candidate.skills?.join(" ")} ${candidate.extractedText}`.toLowerCase();
        const termHits = queryTerms.filter((t) => haystack.includes(t)).length;
        const lexicalScore = queryTerms.length > 0 ? Math.round((termHits / queryTerms.length) * 100) : 0;

        const searchScore = Math.round(vectorScore * 0.55 + lexicalScore * 0.45);
        return {
          ...candidate,
          searchScore,
        };
      })
      .sort((a, b) => b.searchScore - a.searchScore);

    return res.status(200).json({
      success: true,
      candidates: ranked,
    });
  } catch (error) {
    console.error("Search Candidates Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to search candidates.",
    });
  }
};

/**
 * Update recruitment status (owner-verified).
 */
export const updateRecruitmentStatus = async (req, res) => {
  try {
    const { candidateId } = req.params;
    const { recruitmentStatus } = req.body;

    const candidate = await Candidate.findOne({
      _id: candidateId,
      user: req.user._id,
    });

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found.",
      });
    }

    candidate.recruitmentStatus = recruitmentStatus;
    if (recruitmentStatus === "Shortlisted") {
      candidate.aiStatus = "Shortlisted";
      candidate.shortlistedAt = new Date();
    } else if (recruitmentStatus === "Rejected") {
      candidate.aiStatus = "Rejected";
    }
    candidate.timeline.push({
      label: `Status changed to ${recruitmentStatus}`,
      date: new Date(),
    });

    await candidate.save();

    return res.status(200).json({
      success: true,
      candidate,
    });
  } catch (error) {
    console.error("Update Recruitment Status Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update recruitment status.",
    });
  }
};

/**
 * Update recruiter notes (owner-verified).
 */
export const updateRecruiterNotes = async (req, res) => {
  try {
    const { candidateId } = req.params;
    const { recruiterNotes } = req.body;

    const candidate = await Candidate.findOneAndUpdate(
      { _id: candidateId, user: req.user._id },
      { recruiterNotes },
      { new: true }
    );

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found.",
      });
    }

    return res.status(200).json({
      success: true,
      candidate,
    });
  } catch (error) {
    console.error("Update Recruiter Notes Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update recruiter notes.",
    });
  }
};

/**
 * Shortlist a candidate (owner-verified).
 */
export const shortlistCandidate = async (req, res) => {
  try {
    const { candidateId } = req.params;

    const candidate = await Candidate.findOne({
      _id: candidateId,
      user: req.user._id,
    });

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found.",
      });
    }

    candidate.recruitmentStatus = "Shortlisted";
    candidate.aiStatus = "Shortlisted";
    candidate.shortlistedAt = new Date();
    candidate.timeline.push({ label: "Shortlisted", date: new Date() });

    await candidate.save();

    return res.status(200).json({
      success: true,
      message: "Candidate shortlisted successfully.",
      candidate,
    });
  } catch (error) {
    console.error("Shortlist Candidate Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to shortlist candidate.",
    });
  }
};

/**
 * Send shortlist / interview invite email (owner-verified).
 */
export const sendShortlistEmail = async (req, res) => {
  try {
    const { candidateId } = req.params;
    const { customSubject, customMessage } = req.body || {};

    const candidate = await Candidate.findOne({
      _id: candidateId,
      user: req.user._id,
    });

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found.",
      });
    }

    if (!candidate.email) {
      return res.status(400).json({
        success: false,
        message: "Candidate does not have an email address on file.",
      });
    }

    await sendEmail({
      to: candidate.email,
      subject: customSubject || "Congratulations — You’ve Been Shortlisted",
      html:
        customMessage ||
        `
          <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>Congratulations ${candidate.candidateName}</h2>
            <p>
              We’re pleased to inform you that you’ve been shortlisted
              for the next stage of our hiring process.
            </p>
            <p>
              Our hiring team was impressed by your verified experience and profile.
              We’ll share interview scheduling details with you shortly.
            </p>
            <br/>
            <p>
              Best regards,<br/>
              Hiring Team<br/>
              HireProof AI
            </p>
          </div>
        `,
    });

    candidate.timeline.push({
      label: "Shortlist Email Sent",
      date: new Date(),
    });

    await candidate.save();

    return res.status(200).json({
      success: true,
      message: "Shortlist email sent successfully.",
    });
  } catch (error) {
    console.error("Send Shortlist Email Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send shortlist email.",
    });
  }
};

/**
 * Delete a candidate record (owner-verified).
 */
export const deleteCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findOneAndDelete({
      _id: req.params.candidateId,
      user: req.user._id,
    });

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Candidate deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Candidate Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete candidate.",
    });
  }
};
