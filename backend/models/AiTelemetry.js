import mongoose from "mongoose";

const aiTelemetrySchema = new mongoose.Schema(
  {
    operation: {
      type: String,
      default: "llm-evaluation",
    },
    provider: {
      type: String,
      default: "deterministic",
    },
    model: {
      type: String,
      default: "",
    },
    latencyMs: {
      type: Number,
      default: 0,
    },
    fallbackUsed: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["success", "fallback", "error"],
      default: "success",
    },
  },
  { timestamps: true }
);

const AiTelemetry = mongoose.model("AiTelemetry", aiTelemetrySchema);

export default AiTelemetry;
