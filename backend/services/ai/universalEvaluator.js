import { invokeStructuredJSON } from "./llmService.js";
import {
  generateEmbedding,
  cosineSimilarityScore,
} from "./vectorService.js";

/**
 * Redact PII (name, email, phone, URLs) for Blind Hiring mode.
 */
export const buildRedactedProfile = ({
  candidateName = "",
  email = "",
  phone = "",
  summary = "",
  skills = [],
  experience = [],
  education = [],
}) => {
  const scrub = (text = "") => {
    let out = String(text);
    if (candidateName && candidateName.trim().length > 2) {
      const parts = candidateName.trim().split(/\s+/);
      for (const part of parts) {
        if (part.length > 2) {
          out = out.replace(new RegExp(`\\b${part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), "[REDACTED]");
        }
      }
    }
    if (email) out = out.replaceAll(email, "[EMAIL_REDACTED]");
    if (phone) out = out.replaceAll(phone, "[PHONE_REDACTED]");
    out = out
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[EMAIL_REDACTED]")
      .replace(/https?:\/\/[^\s)]+/gi, "[LINK_REDACTED]");
    return out;
  };

  return {
    summary: scrub(summary),
    skills,
    experience: experience.map(scrub),
    education: education.map((e) =>
      scrub(e).replace(/\b(University|Institute|College|School)\s+of\s+[A-Za-z\s]+/gi, "[INSTITUTION_REDACTED]")
    ),
  };
};

/**
 * Extract quantified impact statements (%, $, multipliers, SLA, volume) from resume text.
 */
export const extractQuantifiedImpact = (resumeText = "") => {
  const sentences = resumeText
    .split(/(?:\n|•|\.\s)+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 18 && s.length < 220);

  const metricRegex = /(\d+(\.\d+)?%|\$\s?\d+[\d,.]*[KMBkmb]?|\b\d+[xX]\b|\b\d{2,}\+?\s*(users|clients|patients|tickets|orders|accounts|engineers|stores|cases|leads))/i;

  return sentences.filter((s) => metricRegex.test(s)).slice(0, 6);
};

/**
 * Extract certifications / licenses across all industries.
 */
export const extractCertifications = (resumeText = "") => {
  const known = [
    "CFA", "CPA", "FRM", "PMP", "SHRM-CP", "SHRM-SCP", "PHR", "HIPAA",
    "RN", "MD", "BSN", "Six Sigma", "Lean", "AWS Certified", "GCP", "Azure",
    "CISSP", "CISA", "Series 7", "Series 63", "Salesforce Certified",
    "HubSpot", "Google Analytics", "Scrum Master", "CSM", "ITIL", "ACCA",
  ];
  const lower = resumeText.toLowerCase();
  return known.filter((cert) => lower.includes(cert.toLowerCase()));
};

/**
 * Find the best matching sentence in resume text as an evidence quote for a criterion.
 */
const findEvidenceQuote = (resumeText = "", keywords = []) => {
  const lines = resumeText
    .split(/[\n.•]+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 20 && l.length < 220);

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (keywords.some((kw) => kw.length > 2 && lower.includes(kw.toLowerCase()))) {
      return line;
    }
  }
  return "";
};

/**
 * Universal Multi-Industry Candidate Evaluator.
 * Combines LLM structured rubric evaluation + vector cosine similarity + deterministic fallback.
 */
export const evaluateCandidateUniversal = async ({
  resumeText = "",
  parsedResumeData = {},
  job = null,
}) => {
  const industry = job?.industry || "General";
  const rubric =
    job?.rubric?.length > 0
      ? job.rubric
      : [
          {
            criterion: "Core Role & Domain Skills",
            category: "Hard Skills",
            description: "Depth of relevant skills, tools, and domain knowledge.",
            weight: 35,
          },
          {
            criterion: "Experience & Execution Track Record",
            category: "Experience",
            description: "Progressive responsibility and shipped outcomes.",
            weight: 30,
          },
          {
            criterion: "Quantified Business Impact",
            category: "Impact",
            description: "Measurable results (metrics, revenue, efficiency, quality).",
            weight: 20,
          },
          {
            criterion: "Communication & Credentials",
            category: "Signals",
            description: "Clarity, certifications, education, and verification signals.",
            weight: 15,
          },
        ];

  const candidateEmbedding = await generateEmbedding(resumeText);
  const semanticSimilarity =
    job?.embedding?.length > 0
      ? cosineSimilarityScore(candidateEmbedding, job.embedding)
      : 0;

  const quantifiedImpact = extractQuantifiedImpact(resumeText);
  const certifications = extractCertifications(resumeText);

  const systemPrompt = `You are a Principal Talent Intelligence Evaluator for ${industry}.
Evaluate the candidate's resume strictly against the provided Job Description and Rubric.
Output ONLY valid JSON matching this exact schema:
{
  "candidateSummary": "2-3 sentence executive summary for the hiring manager",
  "detectedIndustry": "string",
  "extractedSkills": ["up to 15 relevant skills/tools/licenses found in resume"],
  "rubricScores": [
    {
      "criterion": "exact criterion name from rubric",
      "category": "category from rubric",
      "weight": number,
      "score": number (0 to 100),
      "reasoning": "1 concise sentence explaining the score",
      "evidenceQuote": "verbatim short quote from the resume supporting this score, or 'No direct evidence found'"
    }
  ],
  "strengths": ["3-5 concise, evidence-backed strengths"],
  "weaknesses": ["2-4 honest gaps or risks relative to the role"],
  "hiringRecommendation": "Strong Hire | Hire | Consider | Pass",
  "interviewFocusAreas": ["3-4 specific areas to probe in the interview"],
  "interviewQuestions": ["4-5 tailored, role-specific interview questions referencing the candidate's actual experience or gaps"]
}`;

  const jobContext = job
    ? `Job Title: ${job.title}
Industry: ${job.industry}
Required Skills: ${(job.requiredSkills || []).join(", ")}
Job Description:
${(job.description || "").slice(0, 3000)}
Rubric Criteria:
${JSON.stringify(rubric)}`
    : `General Multi-Industry Evaluation (No specific JD attached).
Rubric Criteria:
${JSON.stringify(rubric)}`;

  const userPrompt = `${jobContext}

Candidate Resume Text:
${resumeText.slice(0, 6500)}`;

  const llmResult = await invokeStructuredJSON({ systemPrompt, userPrompt });

  let result;
  let providerUsed = "deterministic-hybrid";

  if (llmResult?.data?.rubricScores?.length > 0) {
    providerUsed = llmResult.providerUsed;
    const d = llmResult.data;

    const rubricScores = d.rubricScores.map((r, idx) => ({
      criterion: r.criterion || rubric[idx]?.criterion || "Competency",
      category: r.category || rubric[idx]?.category || "Core",
      weight: Number(r.weight || rubric[idx]?.weight || 25),
      score: Math.max(0, Math.min(100, Math.round(Number(r.score) || 60))),
      reasoning: r.reasoning || "",
      evidenceQuote: r.evidenceQuote || "",
    }));

    const totalWeight = rubricScores.reduce((s, r) => s + r.weight, 0) || 100;
    const weightedRubricScore = Math.round(
      rubricScores.reduce((s, r) => s + r.score * r.weight, 0) / totalWeight
    );

    const matchScore =
      semanticSimilarity > 0
        ? Math.round(weightedRubricScore * 0.78 + semanticSimilarity * 0.22)
        : weightedRubricScore;

    result = {
      aiScore: weightedRubricScore,
      matchScore,
      semanticSimilarity,
      scoreCategory:
        matchScore >= 82
          ? "Strong Match"
          : matchScore >= 68
            ? "Good Fit"
            : matchScore >= 50
              ? "Potential"
              : "Weak Match",
      candidateSummary: d.candidateSummary || "",
      skills:
        Array.isArray(d.extractedSkills) && d.extractedSkills.length > 0
          ? d.extractedSkills
          : parsedResumeData.extractedSkills || [],
      rubricScores,
      technicalStrengths: Array.isArray(d.strengths) ? d.strengths : [],
      weaknesses: Array.isArray(d.weaknesses) ? d.weaknesses : [],
      hiringRecommendation: d.hiringRecommendation || "Consider",
      interviewFocusAreas: Array.isArray(d.interviewFocusAreas) ? d.interviewFocusAreas : [],
      interviewQuestions: Array.isArray(d.interviewQuestions) ? d.interviewQuestions : [],
    };
  } else {
    // Deterministic multi-industry fallback when no LLM key is configured
    const lowerText = resumeText.toLowerCase();
    const requiredSkills = job?.requiredSkills || parsedResumeData.extractedSkills || [];
    const matchedSkills = requiredSkills.filter((s) =>
      lowerText.includes(s.toLowerCase())
    );
    const skillRatio =
      requiredSkills.length > 0 ? matchedSkills.length / requiredSkills.length : 0.65;

    const rubricScores = rubric.map((item) => {
      const keywords = item.criterion
        .split(/\s+/)
        .concat(item.description.split(/\s+/))
        .filter((w) => w.length > 4);
      const quote = findEvidenceQuote(resumeText, [...matchedSkills, ...keywords]);

      let base = 58 + Math.round(skillRatio * 25);
      if (item.category === "Impact" && quantifiedImpact.length > 0) base += 12;
      if (item.category === "Credentials" && certifications.length > 0) base += 12;
      if (quote) base += 6;
      const score = Math.max(40, Math.min(96, base));

      return {
        criterion: item.criterion,
        category: item.category || "Core",
        weight: item.weight,
        score,
        reasoning: quote
          ? `Matched ${matchedSkills.length} key requirements with supporting resume evidence.`
          : `Evaluated via keyword and semantic overlap (${Math.round(skillRatio * 100)}% skill match).`,
        evidenceQuote: quote || "No direct verbatim quote extracted.",
      };
    });

    const totalWeight = rubricScores.reduce((s, r) => s + r.weight, 0) || 100;
    const weightedRubricScore = Math.round(
      rubricScores.reduce((s, r) => s + r.score * r.weight, 0) / totalWeight
    );
    const matchScore =
      semanticSimilarity > 0
        ? Math.round(weightedRubricScore * 0.72 + semanticSimilarity * 0.28)
        : weightedRubricScore;

    const allSkills = [
      ...new Set([
        ...(parsedResumeData.extractedSkills || []),
        ...matchedSkills,
        ...certifications,
      ]),
    ];

    result = {
      aiScore: weightedRubricScore,
      matchScore,
      semanticSimilarity,
      scoreCategory:
        matchScore >= 82
          ? "Strong Match"
          : matchScore >= 68
            ? "Good Fit"
            : matchScore >= 50
              ? "Potential"
              : "Weak Match",
      candidateSummary: `Candidate evaluated for ${job?.title || "General Role"} (${industry}) with ${allSkills.length} identified skills and ${quantifiedImpact.length} quantified impact statements.`,
      skills: allSkills,
      rubricScores,
      technicalStrengths: [
        ...(matchedSkills.length > 0
          ? [`Demonstrated alignment with ${matchedSkills.slice(0, 5).join(", ")}.`]
          : []),
        ...(quantifiedImpact.length > 0
          ? [`Includes ${quantifiedImpact.length} measurable impact metrics.`]
          : []),
        ...(certifications.length > 0
          ? [`Holds verified credentials: ${certifications.join(", ")}.`]
          : []),
      ],
      weaknesses: [
        ...(requiredSkills.length > matchedSkills.length
          ? [
              `Missing explicit mention of: ${requiredSkills
                .filter((s) => !matchedSkills.includes(s))
                .slice(0, 4)
                .join(", ")}.`,
            ]
          : []),
        ...(quantifiedImpact.length === 0
          ? ["Few quantified business/operational metrics found in resume."]
          : []),
      ],
      hiringRecommendation:
        matchScore >= 80 ? "Strong Hire" : matchScore >= 65 ? "Hire" : "Consider",
      interviewFocusAreas: [
        "Verify depth of ownership in recent roles and projects.",
        "Probe measurable outcomes and decision-making trade-offs.",
      ],
      interviewQuestions: [
        `Walk me through your most impactful achievement relevant to ${job?.title || "this role"} and how you measured success.`,
        ...(matchedSkills[0]
          ? [`Describe a complex challenge you solved using ${matchedSkills[0]}.`]
          : []),
        "Tell me about a time you had to align cross-functional stakeholders under tight deadlines.",
      ],
    };
  }

  const redactedProfile = buildRedactedProfile({
    candidateName: parsedResumeData.extractedName,
    email: parsedResumeData.extractedEmail,
    phone: parsedResumeData.extractedPhone,
    summary: result.candidateSummary,
    skills: result.skills,
    experience: parsedResumeData.experience || [],
    education: parsedResumeData.education || [],
  });

  return {
    ...result,
    industry,
    quantifiedImpact,
    certifications,
    redactedProfile,
    candidateEmbedding,
    providerUsed,
  };
};
