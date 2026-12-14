import mongoose from "mongoose";

const rubricCriterionSchema = new mongoose.Schema(
  {
    criterion: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: "Core Competency",
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    weight: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
  },
  { _id: false }
);

const jobSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
    },

    department: {
      type: String,
      default: "General",
      trim: true,
    },

    industry: {
      type: String,
      enum: [
        "Technology",
        "Finance",
        "Healthcare",
        "Sales & Marketing",
        "Operations & Supply Chain",
        "Design & Creative",
        "HR & Legal",
        "Other",
      ],
      default: "Technology",
    },

    employmentType: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract", "Internship"],
      default: "Full-time",
    },

    location: {
      type: String,
      default: "Remote / Hybrid",
      trim: true,
    },

    experienceLevel: {
      type: String,
      default: "Mid-Senior",
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Job description is required"],
    },

    requiredSkills: {
      type: [String],
      default: [],
    },

    niceToHaveSkills: {
      type: [String],
      default: [],
    },

    rubric: {
      type: [rubricCriterionSchema],
      default: [],
    },

    blindScreeningDefault: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["Active", "Paused", "Closed"],
      default: "Active",
    },

    embedding: {
      type: [Number],
      default: [],
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

const Job = mongoose.model("Job", jobSchema);

export default Job;
