import { ChatOpenAI } from "@langchain/openai";
import { ChatGroq } from "@langchain/groq";
import aiConfig from "../../config/aiConfig.js";
import AiTelemetry from "../../models/AiTelemetry.js";

/**
 * Resolve the best available LLM client based on configured environment keys.
 * Returns null if no provider key is present so callers can use deterministic fallbacks.
 */
export const getAvailableLLM = () => {
  const provider = (aiConfig.provider || "groq").toLowerCase();

  if (provider === "groq" && aiConfig.groq?.apiKey) {
    const model = aiConfig.model || "llama-3.3-70b-versatile";
    return {
      provider: "groq",
      model,
      client: new ChatGroq({
        apiKey: aiConfig.groq.apiKey,
        model,
        temperature: aiConfig.temperature ?? 0.2,
        maxTokens: aiConfig.maxTokens || 2400,
      }),
    };
  }

  if (provider === "openai" && aiConfig.openai?.apiKey) {
    const model = aiConfig.model || "gpt-4o-mini";
    return {
      provider: "openai",
      model,
      client: new ChatOpenAI({
        openAIApiKey: aiConfig.openai.apiKey,
        modelName: model,
        temperature: aiConfig.temperature ?? 0.2,
        maxTokens: aiConfig.maxTokens || 2400,
      }),
    };
  }

  if (aiConfig.groq?.apiKey) {
    const model = "llama-3.3-70b-versatile";
    return {
      provider: "groq",
      model,
      client: new ChatGroq({
        apiKey: aiConfig.groq.apiKey,
        model,
        temperature: 0.2,
        maxTokens: 2400,
      }),
    };
  }

  if (aiConfig.openai?.apiKey) {
    const model = "gpt-4o-mini";
    return {
      provider: "openai",
      model,
      client: new ChatOpenAI({
        openAIApiKey: aiConfig.openai.apiKey,
        modelName: model,
        temperature: 0.2,
        maxTokens: 2400,
      }),
    };
  }

  return null;
};

const recordTelemetry = (entry) => {
  try {
    // Only persist telemetry when Mongoose is connected (avoids hanging unit tests)
    if (AiTelemetry.db?.readyState === 1) {
      AiTelemetry.create(entry).catch(() => {});
    }
  } catch {
    // Never fail evaluation on telemetry logging
  }
};

/**
 * Invoke LLM and safely extract a JSON object from its response.
 * Logs LLMOps latency & fallback metrics non-blockingly.
 */
export const invokeStructuredJSON = async ({
  systemPrompt,
  userPrompt,
  operation = "llm-evaluation",
}) => {
  const start = Date.now();
  const llmEntry = getAvailableLLM();

  if (!llmEntry) {
    recordTelemetry({
      operation,
      provider: "deterministic",
      model: "local-hybrid",
      latencyMs: Date.now() - start,
      fallbackUsed: true,
      status: "fallback",
    });
    return null;
  }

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
      recordTelemetry({
        operation,
        provider: llmEntry.provider,
        model: llmEntry.model,
        latencyMs: Date.now() - start,
        fallbackUsed: true,
        status: "fallback",
      });
      return null;
    }

    const parsed = JSON.parse(jsonMatch[0]);
    recordTelemetry({
      operation,
      provider: llmEntry.provider,
      model: llmEntry.model,
      latencyMs: Date.now() - start,
      fallbackUsed: false,
      status: "success",
    });

    return {
      data: parsed,
      providerUsed: llmEntry.provider,
    };
  } catch (error) {
    console.warn("Structured LLM invocation failed, using fallback:", error.message);
    recordTelemetry({
      operation,
      provider: llmEntry.provider,
      model: llmEntry.model,
      latencyMs: Date.now() - start,
      fallbackUsed: true,
      status: "error",
    });
    return null;
  }
};
