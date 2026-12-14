import Job from "../models/Job.js";
import Candidate from "../models/Candidate.js";
import { processResumePipeline } from "../services/pipeline/processResumePipeline.js";
import { evaluateCandidateUniversal } from "../services/ai/universalEvaluator.js";
import generateRecruiterInsights from "../utils/recruiterInsightsEngine.js";
import { analyzeGitHubProfile } from "../services/ai/githubVerificationEngine.js";
import { analyzePortfolio } from "../services/ai/portfolioVerificationEngine.js";
import { analyzeLinkedInConsistency } from "../services/ai/linkedinConsistencyEngine.js";
import { analyzeAuthenticity } from "../services/ai/authenticityEngine.js";
import {
  extractProfileLinksFromText,
  extractProfileLinksFromPdf,
} from "../services/parsing/pdfParser.js";

/**
 * Public-safe Job Requisition details for the /apply/:jobId portal.
 */
export const getPublicJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId)
      .select(
        "title department industry employmentType location experienceLevel description requiredSkills niceToHaveSkills status"
      )
      .lean();

    if (!job || job.status !== "Active") {
      return res.status(404).json({
        success: false,
        message: "This job requisition is no longer accepting applications.",
      });
    }

    return res.status(200).json({ success: true, job });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: "Job requisition not found.",
    });
  }
};

/**
 * Public candidate application submission — parses, verifies, and scores
 * against the Job's rubric, storing the candidate in the recruiter's pipeline.
 */
export const applyToPublicJob = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload your resume (PDF, DOC, or DOCX).",
      });
    }

    const job = await Job.findById(req.params.jobId).select("+embedding");
    if (!job || job.status !== "Active") {
      return res.status(404).json({
        success: false,
        message: "This job requisition is closed or not found.",
      });
    }

    const { fullName, email, phone } = req.body;
    if (!fullName || !email) {
      return res.status(400).json({
        success: false,
        message: "Full name and email are required.",
      });
    }

    const parsedResumeData = await processResumePipeline(req.file.path);
    const textLinks = extractProfileLinksFromText(parsedResumeData.rawText);
    const pdfLinks = await extractProfileLinksFromPdf(req.file.path);

    const linkedinUrl = pdfLinks.linkedinUrl || textLinks.linkedinUrl || "";
    const githubUrl = pdfLinks.githubUrl || textLinks.githubUrl || "";
    const portfolioUrl = pdfLinks.portfolioUrl || textLinks.portfolioUrl || "";

    const [githubAnalysis, portfolioAnalysis] = await Promise.all([
      githubUrl ? analyzeGitHubProfile(githubUrl) : Promise.resolve({ verified: false }),
      portfolioUrl ? analyzePortfolio(portfolioUrl) : Promise.resolve({ verified: false }),
    ]);

    const evaluation = await evaluateCandidateUniversal({
      resumeText: parsedResumeData.rawText,
      parsedResumeData: {
        ...parsedResumeData,
        extractedName: fullName.trim(),
        extractedEmail: email.trim(),
        extractedPhone: phone?.trim() || parsedResumeData.extractedPhone || "",
      },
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

    await Candidate.create({
      user: job.user,
      jobId: job._id,
      industry: evaluation.industry,
      candidateName: fullName.trim(),
      email: email.trim(),
      phone: phone?.trim() || parsedResumeData.extractedPhone || "",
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
      timeline: [{ label: "Applied via Public Job Portal", date: new Date() }],
    });

    return res.status(201).json({
      success: true,
      message: `Application submitted for ${job.title}! The hiring team will review your profile shortly.`,
    });
  } catch (error) {
    console.error("Public Apply Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to submit application. Please try again.",
    });
  }
};
