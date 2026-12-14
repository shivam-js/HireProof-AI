import mongoose from "mongoose";

const rubricScoreSchema = new mongoose.Schema(
  {
    criterion: { type: String, required: true },
    category: { type: String, default: "Core Competency" },
    weight: { type: Number, default: 25 },
    score: { type: Number, default: 0 },
    reasoning: { type: String, default: "" },
    evidenceQuote: { type: String, default: "" },
  },
  { _id: false }
);

const candidateSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      default: null,
      index: true,
    },

    industry: {
      type: String,
      default: "General",
    },

    candidateName: {
      type: String,
      default: "",
    },

    email: {
      type: String,
      default: "",
    },

    phone: {
      type: String,
      default: "",
    },

    linkedinUrl: {
      type: String,
      default: "",
    },

    githubUrl: {
      type: String,
      default: "",
    },

    portfolioUrl: {
      type: String,
      default: "",
    },

    resumeUrl: {
      type: String,
      required: true,
    },

    originalFileName: {
      type: String,
      required: true,
    },

    fileSize: {
      type: Number,
      required: true,
    },

    aiScore: {
      type: Number,
      default: 0,
    },

    matchScore: {
      type: Number,
      default: 0,
    },

    semanticSimilarity: {
      type: Number,
      default: 0,
    },

    scoreCategory: {
      type: String,
      default: "",
    },

    aiStatus: {
      type: String,
      enum: ["Pending", "Analyzed", "Shortlisted", "Rejected"],
      default: "Pending",
    },

    recruitmentStatus: {
      type: String,
      enum: [
        "New",
        "Reviewed",
        "Shortlisted",
        "Rejected",
        "Interview Scheduled",
      ],
      default: "New",
    },

    recruiterNotes: {
      type: String,
      default: "",
    },

    rubricScores: {
      type: [rubricScoreSchema],
      default: [],
    },

    aiAnalysis: {
      candidateSummary: { type: String, default: "" },
      technicalStrengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      hiringRecommendation: { type: String, default: "" },
      interviewFocusAreas: { type: [String], default: [] },
      decisionFactors: { type: mongoose.Schema.Types.Mixed, default: {} },
      providerUsed: { type: String, default: "hybrid" },
    },

    recruiterInsights: {
      strengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      recommendation: { type: String, default: "" },
      recruiterConfidence: { type: String, default: "" },
      interviewFocusAreas: { type: [String], default: [] },
      summary: { type: String, default: "" },
    },

    githubAnalysis: {
      verified: { type: Boolean, default: false },
      username: { type: String, default: "" },
      githubProfile: { type: String, default: "" },
      profileImage: { type: String, default: "" },
      bio: { type: String, default: "" },
      publicRepos: { type: Number, default: 0 },
      followers: { type: Number, default: 0 },
      following: { type: Number, default: 0 },
      languages: { type: [String], default: [] },
      engineeringSignals: { type: [String], default: [] },
      repositories: {
        type: [
          {
            name: String,
            description: String,
            stars: Number,
            forks: Number,
            language: String,
            repoUrl: String,
            deployedUrl: String,
          },
        ],
        default: [],
      },
    },

    portfolioAnalysis: {
      verified: { type: Boolean, default: false },
      portfolioUrl: { type: String, default: "" },
      pageTitle: { type: String, default: "" },
      githubLinks: { type: [String], default: [] },
      portfolioSignals: { type: [String], default: [] },
    },

    linkedinConsistencyAnalysis: {
      verified: { type: Boolean, default: false },
      ecosystemCompletenessScore: { type: Number, default: 0 },
      consistencySignals: { type: [String], default: [] },
    },

    authenticityAnalysis: {
      verified: { type: Boolean, default: false },
      authenticityScore: { type: Number, default: 0 },
      authenticityLevel: { type: String, default: "Low" },
      authenticitySignals: { type: [String], default: [] },
    },

    redactedProfile: {
      summary: { type: String, default: "" },
      skills: { type: [String], default: [] },
      experience: { type: [String], default: [] },
      education: { type: [String], default: [] },
    },

    biasAudit: {
      blindModeReady: { type: Boolean, default: true },
      potentialBiasFlags: { type: [String], default: [] },
    },

    skills: { type: [String], default: [] },
    projects: { type: [String], default: [] },
    experience: { type: [String], default: [] },
    education: { type: [String], default: [] },
    certifications: { type: [String], default: [] },
    quantifiedImpact: { type: [String], default: [] },

    technicalStrengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    hiringRecommendation: { type: String, default: "" },
    interviewFocusAreas: { type: [String], default: [] },
    interviewQuestions: { type: [String], default: [] },

    extractedText: {
      type: String,
      default: "",
    },

    embedding: {
      type: [Number],
      default: [],
      select: false,
    },

    shortlistedAt: {
      type: Date,
      default: null,
    },

    interviewSchedule: {
      scheduledAt: { type: Date, default: null },
      meetingLink: { type: String, default: "" },
      interviewerName: { type: String, default: "" },
      notes: { type: String, default: "" },
    },

    timeline: [
      {
        label: { type: String, required: true },
        date: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Candidate = mongoose.model("Candidate", candidateSchema);

export default Candidate;
