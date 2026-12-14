import { ChatOpenAI } from "@langchain/openai";
import { ChatGroq } from "@langchain/groq";
import aiConfig from "../../config/aiConfig.js";

/**
 * Resolve the best available LLM client based on configured environment keys.
 * Returns null if no provider key is present so callers can use deterministic fallbacks.
 */
export const getAvailableLLM = () => {
  const provider = (aiConfig.provider || "groq").toLowerCase();

  if (provider === "groq" && aiConfig.groq?.apiKey) {
    return {
      provider: "groq",
      client: new ChatGroq({
        apiKey: aiConfig.groq.apiKey,
        model: aiConfig.model || "llama-3.3-70b-versatile",
        temperature: aiConfig.temperature ?? 0.2,
        maxTokens: aiConfig.maxTokens || 2400,
      }),
    };
  }

  if (provider === "openai" && aiConfig.openai?.apiKey) {
    return {
      provider: "openai",
      client: new ChatOpenAI({
        openAIApiKey: aiConfig.openai.apiKey,
        modelName: aiConfig.model || "gpt-4o-mini",
        temperature: aiConfig.temperature ?? 0.2,
        maxTokens: aiConfig.maxTokens || 2400,
      }),
    };
  }

  // Secondary auto-fallback if preferred provider key is missing
  if (aiConfig.groq?.apiKey) {
    return {
      provider: "groq",
      client: new ChatGroq({
        apiKey: aiConfig.groq.apiKey,
        model: "llama-3.3-70b-versatile",
        temperature: 0.2,
        maxTokens: 2400,
      }),
    };
  }

  if (aiConfig.openai?.apiKey) {
    return {
      provider: "openai",
      client: new ChatOpenAI({
        openAIApiKey: aiConfig.openai.apiKey,
        modelName: "gpt-4o-mini",
        temperature: 0.2,
        maxTokens: 2400,
      }),
    };
  }

  return null;
};

/**
 * Invoke LLM and safely extract a JSON object from its response.
 * Returns { data, providerUsed } or null if unavailable/invalid.
 */
export const invokeStructuredJSON = async ({ systemPrompt, userPrompt }) => {
  const llmEntry = getAvailableLLM();
  if (!llmEntry) return null;

  try {
    const response = await llmEntry.client.invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ]);

    const rawContent =
      typeof response.content === "string"
        ? response.content
        : Array.isArray(response.content)
          ? response.content.map((c) => c.text || "").join("\n")
          : "";

    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return null;
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      data: parsed,
      providerUsed: llmEntry.provider,
    };
  } catch (error) {
    console.warn("Structured LLM invocation failed, using fallback:", error.message);
    return null;
  }
};
