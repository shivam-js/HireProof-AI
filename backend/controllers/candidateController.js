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
 * Shared candidate resume processing pipeline with optional stage progress callback.
 */
const runUploadPipeline = async ({ file, userId, jobId, onStage = () => {} }) => {
  let job = null;
  if (jobId) {
    job = await Job.findOne({ _id: jobId, user: userId }).select("+embedding");
  }

  onStage({ stage: 0, label: "Parsing Document" });
  const parsedResumeData = await processResumePipeline(file.path);

  onStage({ stage: 1, label: "Vector Embedding & Link Extraction" });
  const textLinks = extractProfileLinksFromText(parsedResumeData.rawText);
  const pdfLinks = await extractProfileLinksFromPdf(file.path);

  const linkedinUrl = pdfLinks.linkedinUrl || textLinks.linkedinUrl || "";
  const githubUrl = pdfLinks.githubUrl || textLinks.githubUrl || "";
  const portfolioUrl = pdfLinks.portfolioUrl || textLinks.portfolioUrl || "";

  onStage({ stage: 2, label: "Verifying External Proof" });
  const [githubAnalysis, portfolioAnalysis] = await Promise.all([
    githubUrl ? analyzeGitHubProfile(githubUrl) : Promise.resolve({ verified: false }),
    portfolioUrl ? analyzePortfolio(portfolioUrl) : Promise.resolve({ verified: false }),
  ]);

  onStage({ stage: 3, label: "Scoring Rubric & Generating Insights" });
  const evaluation = await evaluateCandidateUniversal({
    resumeText: parsedResumeData.rawText,
    parsedResumeData,
    job,
  });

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

  const candidate = await Candidate.create({
    user: userId,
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
    resumeUrl: `/uploads/resumes/${file.filename}`,
    originalFileName: file.originalname,
    fileSize: file.size,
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
  return candidateObj;
};

/**
 * Upload and analyze a candidate resume (standard JSON response).
 */
export const uploadCandidateResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Resume file is required.",
      });
    }

    const candidateObj = await runUploadPipeline({
      file: req.file,
      userId: req.user._id,
      jobId: req.body.jobId,
    });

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
 * Upload and analyze a candidate resume with real-time NDJSON stage streaming.
 */
export const uploadCandidateResumeStream = async (req, res) => {
  res.setHeader("Content-Type", "application/x-ndjson");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const emit = (payload) => {
    res.write(`${JSON.stringify(payload)}\n`);
  };

  try {
    if (!req.file) {
      emit({ type: "error", message: "Resume file is required." });
      return res.end();
    }

    const candidateObj = await runUploadPipeline({
      file: req.file,
      userId: req.user._id,
      jobId: req.body.jobId,
      onStage: (stageInfo) => emit({ type: "stage", ...stageInfo }),
    });

    emit({ type: "complete", candidate: candidateObj });
    return res.end();
  } catch (error) {
    console.error("Candidate Stream Upload Error:", error);
    emit({ type: "error", message: "Candidate upload failed." });
    return res.end();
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
 * Schedule an interview and optionally send a branded HTML invitation email.
 */
export const scheduleInterview = async (req, res) => {
  try {
    const { candidateId } = req.params;
    const { scheduledAt, meetingLink = "", interviewerName = "", notes = "", sendEmailInvite = true } = req.body;

    if (!scheduledAt) {
      return res.status(400).json({
        success: false,
        message: "Interview date and time are required.",
      });
    }

    const candidate = await Candidate.findOne({
      _id: candidateId,
      user: req.user._id,
    }).populate("jobId", "title");

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found.",
      });
    }

    candidate.interviewSchedule = {
      scheduledAt: new Date(scheduledAt),
      meetingLink,
      interviewerName,
      notes,
    };
    candidate.recruitmentStatus = "Interview Scheduled";
    candidate.timeline.push({
      label: `Interview Scheduled (${new Date(scheduledAt).toLocaleDateString()})`,
      date: new Date(),
    });

    let emailSent = false;
    if (sendEmailInvite && candidate.email) {
      try {
        const formattedDate = new Date(scheduledAt).toLocaleString("en-US", {
          dateStyle: "full",
          timeStyle: "short",
        });
        await sendEmail({
          to: candidate.email,
          subject: `Interview Invitation — ${candidate.jobId?.title || "Open Role"} | HireProof AI`,
          html: `
            <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 560px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
              <h2 style="color: #4f46e5; margin-bottom: 8px;">Interview Scheduled</h2>
              <p>Hi ${candidate.candidateName || "Candidate"},</p>
              <p>We are excited to invite you to an interview for <strong>${candidate.jobId?.title || "our open role"}</strong>.</p>
              <div style="background: #f8fafc; padding: 16px; border-radius: 12px; margin: 16px 0;">
                <p style="margin: 4px 0;"><strong>Date &amp; Time:</strong> ${formattedDate}</p>
                ${interviewerName ? `<p style="margin: 4px 0;"><strong>Interviewer:</strong> ${interviewerName}</p>` : ""}
                ${meetingLink ? `<p style="margin: 4px 0;"><strong>Meeting Link:</strong> <a href="${meetingLink}">${meetingLink}</a></p>` : ""}
              </div>
              ${notes ? `<p style="color: #475569;"><strong>Notes:</strong> ${notes}</p>` : ""}
              <p style="margin-top: 20px; color: #64748b; font-size: 13px;">Sent via HireProof AI Talent Intelligence</p>
            </div>
          `,
        });
        emailSent = true;
        candidate.timeline.push({ label: "Interview Invite Email Sent", date: new Date() });
      } catch (emailErr) {
        console.warn("Interview email delivery skipped/failed:", emailErr.message);
      }
    }

    await candidate.save();

    return res.status(200).json({
      success: true,
      message: emailSent
        ? "Interview scheduled and invitation email sent."
        : "Interview scheduled successfully.",
      emailSent,
      candidate,
    });
  } catch (error) {
    console.error("Schedule Interview Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to schedule interview.",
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
