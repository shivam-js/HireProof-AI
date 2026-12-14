import Candidate from "../models/Candidate.js";
import Job from "../models/Job.js";
import { getAvailableLLM } from "../services/ai/llmService.js";
import {
  generateEmbedding,
  cosineSimilarityScore,
} from "../services/ai/vectorService.js";

/**
 * RAG-grounded AI Recruiter Copilot chat endpoint.
 * Retrieves top relevant candidates from the recruiter's pool and answers
 * comparison, ranking, or email-drafting questions with real citations.
 */
export const chatWithCopilot = async (req, res) => {
  try {
    const { message = "", jobId } = req.body;
    if (!message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question for the AI Copilot.",
      });
    }

    const filter = { user: req.user._id };
    if (jobId) filter.jobId = jobId;

    const [candidates, jobs] = await Promise.all([
      Candidate.find(filter)
        .select("+embedding")
        .populate("jobId", "title industry")
        .lean(),
      Job.find({ user: req.user._id }).select("title industry status").lean(),
    ]);

    if (candidates.length === 0) {
      return res.status(200).json({
        success: true,
        reply:
          "Your talent pool doesn't have any evaluated candidates yet. Upload resumes in Talent Pipeline or share a Public Apply link to get started!",
        citedCandidates: [],
      });
    }

    const queryEmbedding = await generateEmbedding(message);
    const ranked = candidates
      .map(({ embedding, ...c }) => {
        const sim = cosineSimilarityScore(embedding || [], queryEmbedding);
        const combined = Math.round(sim * 0.45 + (c.matchScore || c.aiScore || 0) * 0.55);
        return { ...c, relevance: combined };
      })
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, 6);

    const contextLines = ranked.map((c, i) => {
      const topQuotes = (c.rubricScores || [])
        .filter((r) => r.evidenceQuote && !r.evidenceQuote.startsWith("No direct"))
        .slice(0, 2)
        .map((r) => `"${r.evidenceQuote}"`)
        .join("; ");

      return `${i + 1}. ${c.candidateName || "Unnamed"} | Role: ${c.jobId?.title || c.industry} | Match: ${c.matchScore || c.aiScore || 0}% | Status: ${c.recruitmentStatus} | Skills: ${(c.skills || []).slice(0, 8).join(", ")} | Impact: ${(c.quantifiedImpact || []).slice(0, 2).join("; ")} | Evidence: ${topQuotes || "N/A"}`;
    });

    const llmEntry = getAvailableLLM();
    let reply = "";

    if (llmEntry) {
      try {
        const response = await llmEntry.client.invoke([
          {
            role: "system",
            content: `You are HireProof AI Recruiter Copilot. Answer the recruiter's question using ONLY the grounded candidate data provided below. Be concise, structured (use bullet points), and cite candidate names, match scores, and evidence quotes. Never invent candidates or skills not in the context.

Active Jobs: ${jobs.map((j) => `${j.title} (${j.industry})`).join(", ") || "None"}

Top Relevant Candidates:
${contextLines.join("\n")}`,
          },
          { role: "user", content: message },
        ]);

        reply =
          typeof response.content === "string"
            ? response.content
            : Array.isArray(response.content)
              ? response.content.map((c) => c.text || "").join("\n")
              : "";
      } catch (llmErr) {
        console.warn("Copilot LLM fallback:", llmErr.message);
      }
    }

    if (!reply) {
      // Deterministic grounded fallback
      reply = `Here are the top matching candidates from your talent pool:\n\n${ranked
        .slice(0, 3)
        .map(
          (c, i) =>
            `${i + 1}. **${c.candidateName || "Unnamed"}** — **${c.matchScore || c.aiScore || 0}% Match** (${c.jobId?.title || c.industry}, Status: ${c.recruitmentStatus})\n   • Key Skills: ${(c.skills || []).slice(0, 5).join(", ") || "N/A"}`
        )
        .join("\n\n")}`;
    }

    const citedCandidates = ranked.slice(0, 4).map((c) => ({
      _id: c._id,
      candidateName: c.candidateName || "Unnamed Candidate",
      matchScore: c.matchScore || c.aiScore || 0,
      industry: c.industry || "General",
      recruitmentStatus: c.recruitmentStatus || "New",
    }));

    return res.status(200).json({
      success: true,
      reply,
      citedCandidates,
    });
  } catch (error) {
    console.error("Copilot Chat Error:", error);
    return res.status(500).json({
      success: false,
      message: "AI Copilot failed to respond.",
    });
  }
};
