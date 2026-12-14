import { invokeStructuredJSON } from "./llmService.js";

const INDUSTRY_DEFAULT_RUBRICS = {
  Technology: [
    {
      criterion: "Technical & Architecture Depth",
      category: "Hard Skills",
      description: "Proficiency in core stack, system design, and production engineering.",
      weight: 35,
    },
    {
      criterion: "Verified Proof & Execution",
      category: "Verification",
      description: "Real-world shipped projects, GitHub/portfolio signals, and measurable impact.",
      weight: 25,
    },
    {
      criterion: "Problem Solving & Scalability",
      category: "Domain Fit",
      description: "Performance optimization, testing, reliability, and debugging experience.",
      weight: 20,
    },
    {
      criterion: "Collaboration & Ownership",
      category: "Leadership",
      description: "Cross-functional teamwork, mentorship, and clear communication.",
      weight: 20,
    },
  ],
  Finance: [
    {
      criterion: "Financial Modeling & Analysis",
      category: "Hard Skills",
      description: "Valuation, forecasting, P&L ownership, Excel/SQL/BI proficiency.",
      weight: 35,
    },
    {
      criterion: "Regulatory & Risk Compliance",
      category: "Credentials",
      description: "GAAP/IFRS, audit readiness, risk controls, or CFA/CPA/FRM credentials.",
      weight: 25,
    },
    {
      criterion: "Quantified Business Impact",
      category: "Impact",
      description: "Cost reductions, margin improvements, AUM growth, or variance accuracy.",
      weight: 25,
    },
    {
      criterion: "Stakeholder Reporting",
      category: "Communication",
      description: "Executive reporting, board decks, and cross-department alignment.",
      weight: 15,
    },
  ],
  Healthcare: [
    {
      criterion: "Clinical / Domain Expertise",
      category: "Hard Skills",
      description: "Patient care protocols, EHR/EMR systems, diagnostics, or healthcare ops.",
      weight: 35,
    },
    {
      criterion: "Licensure, Safety & Compliance",
      category: "Credentials",
      description: "HIPAA, clinical certifications, safety audits, and quality standards.",
      weight: 30,
    },
    {
      criterion: "Patient Outcomes & Efficiency",
      category: "Impact",
      description: "Measurable improvements in care quality, wait times, or operational throughput.",
      weight: 20,
    },
    {
      criterion: "Interdisciplinary Teamwork",
      category: "Collaboration",
      description: "Coordination across physicians, nurses, and administrative teams.",
      weight: 15,
    },
  ],
  "Sales & Marketing": [
    {
      criterion: "Pipeline & Revenue Generation",
      category: "Impact",
      description: "Quota attainment, ARR/MRR growth, CAC/LTV optimization, or conversion lift.",
      weight: 35,
    },
    {
      criterion: "GTM & Channel Execution",
      category: "Hard Skills",
      description: "CRM/HubSpot/Salesforce, outbound/inbound campaigns, or enterprise negotiation.",
      weight: 25,
    },
    {
      criterion: "Market & Customer Insight",
      category: "Strategy",
      description: "ICP targeting, positioning, competitive intelligence, and retention strategy.",
      weight: 20,
    },
    {
      criterion: "Communication & Persistence",
      category: "Soft Skills",
      description: "Executive storytelling, demo skills, and cross-functional GTM alignment.",
      weight: 20,
    },
  ],
  "Operations & Supply Chain": [
    {
      criterion: "Process & Supply Chain Optimization",
      category: "Hard Skills",
      description: "ERP/SAP, inventory, logistics, Lean/Six Sigma, or vendor management.",
      weight: 35,
    },
    {
      criterion: "SLA, Cost & Throughput Impact",
      category: "Impact",
      description: "Quantified reductions in lead time, defects, or operational spend.",
      weight: 30,
    },
    {
      criterion: "Risk & Capacity Planning",
      category: "Strategy",
      description: "Demand forecasting, contingency planning, and compliance.",
      weight: 20,
    },
    {
      criterion: "Cross-Team Coordination",
      category: "Leadership",
      description: "Managing vendors, warehouses, or multi-site operations teams.",
      weight: 15,
    },
  ],
  "Design & Creative": [
    {
      criterion: "Craft, Systems & Portfolio Proof",
      category: "Verification",
      description: "Live case studies, visual hierarchy, design systems, and Figma/creative tools.",
      weight: 35,
    },
    {
      criterion: "User Research & Product Thinking",
      category: "Strategy",
      description: "Usability testing, accessibility, information architecture, and problem framing.",
      weight: 25,
    },
    {
      criterion: "Measurable Product Impact",
      category: "Impact",
      description: "Conversion, engagement, or task-completion improvements shipped with eng/PM.",
      weight: 20,
    },
    {
      criterion: "Critique & Cross-Functional Collab",
      category: "Collaboration",
      description: "Partnering with product managers and engineers from concept to launch.",
      weight: 20,
    },
  ],
  "HR & Legal": [
    {
      criterion: "Policy, Compliance & Governance",
      category: "Credentials",
      description: "Labor law, contracts, regulatory compliance, SHRM/CIPD, or risk mitigation.",
      weight: 35,
    },
    {
      criterion: "Talent / People Operations",
      category: "Hard Skills",
      description: "Full-cycle recruiting, HRIS, compensation, performance, or employee relations.",
      weight: 30,
    },
    {
      criterion: "Organizational Impact",
      category: "Impact",
      description: "Retention, time-to-hire, engagement scores, or audit outcomes.",
      weight: 20,
    },
    {
      criterion: "Executive Advisory & Trust",
      category: "Communication",
      description: "Confidentiality, conflict resolution, and stakeholder coaching.",
      weight: 15,
    },
  ],
};

/**
 * Extract likely skill keywords from a JD when running in fallback mode.
 */
const extractSkillsHeuristic = (description = "") => {
  const candidates = description.match(/\b[A-Z][A-Za-z0-9+.#/-]{1,22}\b/g) || [];
  const commonIgnore = new Set([
    "The", "We", "You", "Our", "Your", "This", "That", "With", "From", "About",
    "Role", "Job", "Team", "Work", "Experience", "Skills", "Requirements",
    "Responsibilities", "Preferred", "Required", "Strong", "Ability", "Minimum",
  ]);
  const filtered = candidates.filter((word) => !commonIgnore.has(word));
  return [...new Set(filtered)].slice(0, 10);
};

/**
 * Generate a weighted hiring rubric and skill breakdown from any Job Description.
 */
export const generateJobRubric = async ({
  title = "",
  industry = "Technology",
  description = "",
}) => {
  const systemPrompt = `You are an expert Talent Acquisition Architect across all industries.
Given a Job Title, Industry, and Job Description, output ONLY valid JSON with:
{
  "requiredSkills": ["string (max 8 core skills/tools/certifications)"],
  "niceToHaveSkills": ["string (max 5 bonus skills)"],
  "rubric": [
    {
      "criterion": "short title (3-6 words)",
      "category": "Hard Skills | Credentials | Impact | Strategy | Verification | Leadership",
      "description": "1-sentence evaluation standard",
      "weight": number (all weights must sum to 100)
    }
  ]
}
Keep rubric to 4 or 5 criteria tailored specifically to this industry and role.`;

  const userPrompt = `Job Title: ${title}
Industry: ${industry}
Job Description:
${description.slice(0, 5000)}`;

  const llmResult = await invokeStructuredJSON({ systemPrompt, userPrompt });

  if (llmResult?.data?.rubric?.length >= 3) {
    const rawRubric = llmResult.data.rubric.slice(0, 6);
    const totalWeight = rawRubric.reduce((s, r) => s + (Number(r.weight) || 20), 0) || 100;
    const normalizedRubric = rawRubric.map((r) => ({
      criterion: String(r.criterion || "Core Competency"),
      category: String(r.category || "Hard Skills"),
      description: String(r.description || ""),
      weight: Math.round(((Number(r.weight) || 20) / totalWeight) * 100),
    }));

    return {
      requiredSkills: Array.isArray(llmResult.data.requiredSkills)
        ? llmResult.data.requiredSkills.slice(0, 10)
        : [],
      niceToHaveSkills: Array.isArray(llmResult.data.niceToHaveSkills)
        ? llmResult.data.niceToHaveSkills.slice(0, 6)
        : [],
      rubric: normalizedRubric,
      providerUsed: llmResult.providerUsed,
    };
  }

  // Deterministic industry-specific fallback
  const fallbackRubric =
    INDUSTRY_DEFAULT_RUBRICS[industry] || INDUSTRY_DEFAULT_RUBRICS.Technology;

  return {
    requiredSkills: extractSkillsHeuristic(description),
    niceToHaveSkills: [],
    rubric: fallbackRubric,
    providerUsed: "deterministic-fallback",
  };
};
