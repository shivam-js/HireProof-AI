import fs from "fs";
import path from "path";
import mammoth from "mammoth";
import parsePdfResume from "../parsing/pdfParser.js";
import { invokeStructuredJSON } from "./llmService.js";
import { generateJobRubric } from "./rubricGenerator.js";

const VALID_INDUSTRIES = [
  "Technology",
  "Finance",
  "Healthcare",
  "Sales & Marketing",
  "Operations & Supply Chain",
  "Design & Creative",
  "HR & Legal",
  "Other",
];

const VALID_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];

/**
 * Extract raw text from a PDF or DOCX Job Description file.
 */
export const extractTextFromJDFile = async (filePath, originalName = "") => {
  const ext = path.extname(originalName || filePath).toLowerCase();

  if (ext === ".docx" || ext === ".doc") {
    try {
      const result = await mammoth.extractRawText({ path: filePath });
      return (result.value || "").trim();
    } catch (err) {
      console.warn("DOCX JD parsing failed:", err.message);
      return "";
    }
  }

  return (await parsePdfResume(filePath)).trim();
};

const inferIndustryHeuristic = (text = "") => {
  const lower = text.toLowerCase();
  if (/(patient|clinical|hipaa|nurse|ehr|hospital|medical|rn\b)/.test(lower)) {
    return "Healthcare";
  }
  if (/(financial|cfa|cpa|gaap|valuation|fp&a|accounting|audit|investment)/.test(lower)) {
    return "Finance";
  }
  if (/(quota|arr|mrr|salesforce|hubspot|account executive|marketing|gtm)/.test(lower)) {
    return "Sales & Marketing";
  }
  if (/(supply chain|logistics|warehouse|erp|sap|procurement|six sigma)/.test(lower)) {
    return "Operations & Supply Chain";
  }
  if (/(figma|ui\/ux|product design|typography|creative director|branding)/.test(lower)) {
    return "Design & Creative";
  }
  if (/(human resources|shrm|recruiter|talent acquisition|compliance|legal|counsel)/.test(lower)) {
    return "HR & Legal";
  }
  if (/(software|engineer|react|node|python|aws|kubernetes|api|developer)/.test(lower)) {
    return "Technology";
  }
  return "Other";
};

/**
 * Extract structured Job Requisition fields + AI rubric from raw JD text.
 */
export const extractJobDetailsFromText = async (rawText = "") => {
  const cleanedText = rawText.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim();

  const systemPrompt = `You are an expert HR & Talent Acquisition parser.
Extract structured Job Requisition details from the provided Job Description text.
Output ONLY valid JSON:
{
  "title": "concise job title",
  "industry": "MUST be one of: Technology, Finance, Healthcare, Sales & Marketing, Operations & Supply Chain, Design & Creative, HR & Legal, Other",
  "department": "department name (e.g. Engineering, FP&A, Clinical, Sales)",
  "location": "location or Remote / Hybrid",
  "employmentType": "MUST be one of: Full-time, Part-time, Contract, Internship",
  "description": "clean, well-formatted summary of responsibilities and requirements"
}`;

  const llmResult = await invokeStructuredJSON({
    systemPrompt,
    userPrompt: cleanedText.slice(0, 6000),
  });

  let extracted;
  if (llmResult?.data?.title) {
    const d = llmResult.data;
    extracted = {
      title: String(d.title).trim(),
      industry: VALID_INDUSTRIES.includes(d.industry)
        ? d.industry
        : inferIndustryHeuristic(cleanedText),
      department: String(d.department || "General").trim(),
      location: String(d.location || "Remote / Hybrid").trim(),
      employmentType: VALID_TYPES.includes(d.employmentType)
        ? d.employmentType
        : "Full-time",
      description: String(d.description || cleanedText).trim(),
    };
  } else {
    // Deterministic heuristic fallback
    const lines = cleanedText
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 2);

    const titleCandidate =
      lines.find((l) => l.length < 75 && !l.toLowerCase().startsWith("about")) ||
      "Open Role";

    const lower = cleanedText.toLowerCase();
    const employmentType = lower.includes("intern")
      ? "Internship"
      : lower.includes("contract")
        ? "Contract"
        : lower.includes("part-time")
          ? "Part-time"
          : "Full-time";

    const locationMatch = cleanedText.match(/location\s*[:\-]\s*([^\n]+)/i);

    extracted = {
      title: titleCandidate.replace(/^(job title|role|position)\s*[:\-]\s*/i, ""),
      industry: inferIndustryHeuristic(cleanedText),
      department: "General",
      location: locationMatch
        ? locationMatch[1].trim()
        : lower.includes("remote")
          ? "Remote / Hybrid"
          : "On-site / Hybrid",
      employmentType,
      description: cleanedText.slice(0, 5000),
    };
  }

  const rubricData = await generateJobRubric({
    title: extracted.title,
    industry: extracted.industry,
    description: extracted.description,
  });

  return {
    ...extracted,
    requiredSkills: rubricData.requiredSkills || [],
    niceToHaveSkills: rubricData.niceToHaveSkills || [],
    rubric: rubricData.rubric || [],
  };
};

/**
 * Safely remove temporary uploaded JD file after extraction.
 */
export const cleanupTempFile = (filePath) => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Ignore cleanup errors
  }
};
