import test from "node:test";
import assert from "node:assert/strict";

import {
  computeLocalEmbedding,
  cosineSimilarityScore,
} from "../services/ai/vectorService.js";
import {
  buildRedactedProfile,
  extractQuantifiedImpact,
  extractCertifications,
  evaluateCandidateUniversal,
} from "../services/ai/universalEvaluator.js";

test("vectorService: similar domain texts have higher cosine similarity than unrelated texts", () => {
  const jdVec = computeLocalEmbedding("Senior Financial Analyst CFA DCF modeling valuation FP&A");
  const matchVec = computeLocalEmbedding("Financial Analyst with CFA Level II and DCF valuation modeling");
  const unrelatedVec = computeLocalEmbedding("Pastry chef specializing in sourdough bread and croissants");

  const matchScore = cosineSimilarityScore(jdVec, matchVec);
  const unrelatedScore = cosineSimilarityScore(jdVec, unrelatedVec);

  assert.equal(cosineSimilarityScore(jdVec, jdVec), 100);
  assert.ok(matchScore > unrelatedScore, `Expected ${matchScore} > ${unrelatedScore}`);
});

test("universalEvaluator: buildRedactedProfile scrubs PII for Blind Hiring Mode", () => {
  const redacted = buildRedactedProfile({
    candidateName: "Priya Verma",
    email: "priya.verma@example.com",
    phone: "+91-9876543210",
    summary: "Priya Verma led clinical operations at University of Mumbai.",
    skills: ["Epic EHR", "HIPAA"],
    experience: ["Managed 20-bed ICU; contact priya.verma@example.com or https://linkedin.com/in/priya"],
    education: ["BSN, University of Mumbai"],
  });

  assert.ok(!redacted.summary.includes("Priya"));
  assert.ok(!redacted.summary.includes("Verma"));
  assert.ok(!redacted.experience[0].includes("priya.verma@example.com"));
  assert.ok(!redacted.experience[0].includes("https://linkedin.com"));
  assert.ok(redacted.education[0].includes("[INSTITUTION_REDACTED]"));
});

test("universalEvaluator: extracts multi-industry quantified impact and certifications", () => {
  const text = `
    Senior Clinical & Finance Operations Lead
    - Reduced patient handoff delays by 31% across 24 ICU beds.
    - Managed $4.2M annual operating budget with 99.4% SLA compliance.
    - Credentials: CFA, HIPAA, Six Sigma Green Belt.
  `;

  const impact = extractQuantifiedImpact(text);
  const certs = extractCertifications(text);

  assert.ok(impact.length >= 2);
  assert.ok(certs.includes("CFA"));
  assert.ok(certs.includes("HIPAA"));
  assert.ok(certs.includes("Six Sigma"));
});

test("universalEvaluator: evaluates non-tech Finance candidate against a Job rubric", async () => {
  const job = {
    title: "Senior Financial Analyst",
    industry: "Finance",
    requiredSkills: ["CFA", "DCF", "SQL", "Forecasting"],
    description: "Looking for a CFA-certified Financial Analyst skilled in DCF modeling, SQL, and forecasting.",
    embedding: computeLocalEmbedding("Senior Financial Analyst CFA DCF SQL Forecasting"),
    rubric: [
      { criterion: "Financial Modeling", category: "Hard Skills", description: "DCF and forecasting", weight: 50 },
      { criterion: "Credentials & Impact", category: "Credentials", description: "CFA and measurable results", weight: 50 },
    ],
  };

  const result = await evaluateCandidateUniversal({
    resumeText: "Financial Analyst with CFA charter. Built DCF forecasting models in SQL saving $1.2M (18% cost reduction).",
    parsedResumeData: {
      extractedName: "Rohan Mehta",
      extractedEmail: "rohan@example.com",
      extractedSkills: ["CFA", "SQL", "Forecasting"],
      experience: ["Built DCF models in SQL"],
      education: ["B.Com"],
    },
    job,
  });

  assert.equal(result.industry, "Finance");
  assert.ok(result.matchScore >= 60);
  assert.equal(result.rubricScores.length, 2);
  assert.ok(result.redactedProfile.summary.includes("[REDACTED]") || !result.redactedProfile.summary.includes("Rohan Mehta"));
});
