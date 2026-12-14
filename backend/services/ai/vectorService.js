import OpenAI from "openai";

const LOCAL_VECTOR_DIM = 256;

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "were",
  "have", "has", "had", "not", "but", "you", "your", "our", "all", "can",
  "will", "who", "what", "when", "where", "which", "how", "into", "about",
  "such", "more", "other", "than", "then", "also", "been", "being", "over",
]);

/**
 * Tokenize text into normalized unigrams and bigrams for local semantic hashing.
 */
const tokenize = (text = "") => {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

  const tokens = [...words];
  for (let i = 0; i < words.length - 1; i++) {
    tokens.push(`${words[i]}_${words[i + 1]}`);
  }
  return tokens;
};

/**
 * Deterministic feature-hashing vector embedding (256-dim L2-normalized).
 * Works offline with zero external API keys as a fast, reliable fallback.
 */
export const computeLocalEmbedding = (text = "") => {
  const vec = new Array(LOCAL_VECTOR_DIM).fill(0);
  const tokens = tokenize(text);

  if (tokens.length === 0) return vec;

  for (const token of tokens) {
    let hash = 2166136261;
    for (let i = 0; i < token.length; i++) {
      hash ^= token.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const idx = Math.abs(hash) % LOCAL_VECTOR_DIM;
    const sign = (hash & 1) === 0 ? 1 : -1;
    vec[idx] += sign;
  }

  const norm = Math.sqrt(vec.reduce((sum, val) => sum + val * val, 0));
  if (norm === 0) return vec;
  return vec.map((v) => Number((v / norm).toFixed(6)));
};

/**
 * Generate dense semantic embeddings using OpenAI text-embedding-3-small when
 * OPENAI_API_KEY is configured, otherwise fall back to local feature-hashed vectors.
 */
export const generateEmbedding = async (text = "") => {
  const cleaned = (text || "").trim().slice(0, 8000);
  if (!cleaned) return computeLocalEmbedding("");

  if (process.env.OPENAI_API_KEY) {
    try {
      const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const response = await client.embeddings.create({
        model: "text-embedding-3-small",
        input: cleaned,
      });
      const embedding = response?.data?.[0]?.embedding;
      if (Array.isArray(embedding) && embedding.length > 0) {
        return embedding;
      }
    } catch (error) {
      console.warn("OpenAI embedding fallback to local vector:", error.message);
    }
  }

  return computeLocalEmbedding(cleaned);
};

/**
 * Cosine similarity between two vectors, scaled to 0..100 percentage.
 * If dimensions differ (e.g. legacy vs OpenAI), gracefully returns 0.
 */
export const cosineSimilarityScore = (vecA = [], vecB = []) => {
  if (!Array.isArray(vecA) || !Array.isArray(vecB)) return 0;
  if (vecA.length === 0 || vecA.length !== vecB.length) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom === 0) return 0;

  const raw = dot / denom;
  // Map [-1, 1] or [0, 1] cosine into an intuitive 0..100 match percentage
  const clamped = Math.max(0, Math.min(1, raw));
  return Math.round(clamped * 100);
};
