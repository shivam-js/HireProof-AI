import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  Plus,
  Sparkles,
  Trash2,
  EyeOff,
  Users,
  ArrowRight,
  Loader2,
  X,
  UploadCloud,
  CheckCircle2,
  Link2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { INDUSTRIES } from "../../constants/theme";
import {
  getJobs,
  createJob,
  deleteJob,
  previewJobRubric,
  parseJobDescriptionFile,
  rediscoverJobCandidates,
  assignCandidateToJob,
} from "../../services/jobService";

const JobsPage = () => {
  const navigate = useNavigate();
  const jdInputRef = useRef(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [generatingRubric, setGeneratingRubric] = useState(false);
  const [parsingJD, setParsingJD] = useState(false);
  const [parsedFileName, setParsedFileName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState("");
  const [rediscoverJob, setRediscoverJob] = useState(null);
  const [rediscoverMatches, setRediscoverMatches] = useState([]);
  const [loadingRediscover, setLoadingRediscover] = useState(false);

  const [form, setForm] = useState({
    title: "",
    department: "",
    industry: "Technology",
    employmentType: "Full-time",
    location: "Remote / Hybrid",
    experienceLevel: "Mid-Senior",
    description: "",
    blindScreeningDefault: false,
    requiredSkills: [],
    rubric: [],
  });

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await getJobs();
      setJobs(data.jobs || []);
    } catch (err) {
      console.error("Load jobs error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleUploadJDFile = async (file) => {
    if (!file) return;
    setError("");
    setParsingJD(true);
    setParsedFileName("");
    try {
      const formData = new FormData();
      formData.append("jdFile", file);
      const data = await parseJobDescriptionFile(formData);
      if (data?.extracted) {
        setForm((prev) => ({
          ...prev,
          title: data.extracted.title || prev.title,
          industry: data.extracted.industry || prev.industry,
          department: data.extracted.department || prev.department,
          location: data.extracted.location || prev.location,
          employmentType: data.extracted.employmentType || prev.employmentType,
          description: data.extracted.description || prev.description,
          requiredSkills: data.extracted.requiredSkills || [],
          rubric: data.extracted.rubric || [],
        }));
        setParsedFileName(file.name);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to extract JD from file.");
    } finally {
      setParsingJD(false);
      if (jdInputRef.current) jdInputRef.current.value = "";
    }
  };

  const handleGenerateRubric = async () => {
    if (!form.description.trim()) {
      setError("Paste a job description first so AI can build your rubric.");
      return;
    }
    setError("");
    setGeneratingRubric(true);
    try {
      const data = await previewJobRubric({
        title: form.title,
        industry: form.industry,
        description: form.description,
      });
      setForm((prev) => ({
        ...prev,
        rubric: data.rubric || [],
        requiredSkills: data.requiredSkills || [],
      }));
    } catch (err) {
      setError("Could not generate rubric. Please try again.");
    } finally {
      setGeneratingRubric(false);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      setError("Job title and description are required.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await createJob(form);
      setShowModal(false);
      setForm({
        title: "",
        department: "",
        industry: "Technology",
        employmentType: "Full-time",
        location: "Remote / Hybrid",
        experienceLevel: "Mid-Senior",
        description: "",
        blindScreeningDefault: false,
        requiredSkills: [],
        rubric: [],
      });
      fetchJobs();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create job requisition.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (jobId) => {
    try {
      await deleteJob(jobId);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
    } catch (err) {
      console.error("Delete job error:", err);
    }
  };

  const handleCopyApplyLink = (jobId) => {
    const url = `${window.location.origin}/apply/${jobId}`;
    navigator.clipboard.writeText(url);
    setCopiedId(jobId);
    setTimeout(() => setCopiedId(""), 2500);
  };

  const handleOpenRediscover = async (job) => {
    setRediscoverJob(job);
    setRediscoverMatches([]);
    setLoadingRediscover(true);
    try {
      const res = await rediscoverJobCandidates(job._id);
      setRediscoverMatches(res.matches || []);
    } catch (err) {
      console.error("Rediscover error:", err);
    } finally {
      setLoadingRediscover(false);
    }
  };

  const handleAssignRediscovered = async (candidate) => {
    if (!rediscoverJob) return;
    try {
      await assignCandidateToJob(rediscoverJob._id, {
        candidateId: candidate._id,
        rediscoveryScore: candidate.rediscoveryScore,
      });
      setRediscoverMatches((prev) => prev.filter((m) => m._id !== candidate._id));
      fetchJobs();
    } catch (err) {
      console.error("Assign error:", err);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/8 dark:bg-[#111114] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Briefcase size={13} /> Multi-Industry Hiring
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Job Requisitions &amp; AI Rubrics
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Create role-specific rubrics for Tech, Finance, Healthcare, Sales, Operations, or any industry.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110"
        >
          <Plus size={18} />
          New Requisition
        </button>
      </div>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-52 animate-pulse rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-white/8 dark:bg-zinc-900/60"
            />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-white/10 dark:bg-[#111114]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-500">
            <Briefcase size={26} />
          </div>
          <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-white">
            No Job Requisitions Yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
            Create your first Job Requisition and let HireProof AI generate a weighted scoring rubric tailored to your industry.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            <Plus size={16} /> Create First Role
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => (
            <motion.div
              key={job._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-indigo-500/40 dark:border-white/8 dark:bg-[#111114]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-lg bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {job.industry}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {job.blindScreeningDefault && (
                      <span
                        title="Blind Screening Enabled"
                        className="rounded-lg bg-emerald-500/10 p-1.5 text-emerald-500"
                      >
                        <EyeOff size={14} />
                      </span>
                    )}
                    <button
                      onClick={() => handleDelete(job._id)}
                      className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <h3 className="mt-3 text-lg font-bold text-zinc-900 dark:text-white">
                  {job.title}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {job.department} • {job.location} • {job.employmentType}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(job.requiredSkills || []).slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-4 dark:border-white/8">
                <div className="flex items-center gap-4 text-xs">
                  <span className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                    <Users size={14} />
                    <strong className="font-mono-num text-zinc-900 dark:text-white">
                      {job.candidateCount || 0}
                    </strong>{" "}
                    applied
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Avg{" "}
                    <strong className="font-mono-num text-emerald-500">
                      {job.avgMatchScore || 0}%
                    </strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyApplyLink(job._id)}
                    title="Copy Public Apply Link"
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-semibold text-zinc-600 transition hover:border-indigo-500/40 hover:text-indigo-500 dark:border-white/10 dark:text-zinc-300"
                  >
                    <Link2 size={12} />
                    {copiedId === job._id ? "Copied!" : "Apply Link"}
                  </button>

                  <button
                    onClick={() => handleOpenRediscover(job)}
                    title="Rediscover Matching Past Candidates"
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 transition hover:bg-indigo-500/20 dark:text-indigo-400"
                  >
                    <Sparkles size={12} /> Rediscover
                  </button>

                  <button
                    onClick={() => navigate(`/dashboard/candidates?jobId=${job._id}`)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:gap-2 dark:text-indigo-400"
                  >
                    Screen <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Talent Rediscovery Modal */}
      <AnimatePresence>
        {rediscoverJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRediscoverJob(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="surface-card max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6"
            >
              <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-white/8">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-500">
                    Vector Talent Rediscovery
                  </span>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                    Past Matches for {rediscoverJob.title}
                  </h3>
                </div>
                <button
                  onClick={() => setRediscoverJob(null)}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {loadingRediscover ? (
                  <p className="py-8 text-center text-xs text-zinc-500">
                    Scanning past talent pool via vector similarity...
                  </p>
                ) : rediscoverMatches.length === 0 ? (
                  <p className="py-8 text-center text-xs text-zinc-500">
                    No matching past candidates found outside this role yet.
                  </p>
                ) : (
                  rediscoverMatches.map((m) => (
                    <div
                      key={m._id}
                      className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 dark:border-white/8 dark:bg-white/3"
                    >
                      <div>
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">
                          {m.candidateName || "Unnamed Candidate"}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          Previous: {m.jobId?.title || m.industry} • {m.skillHits} skill hits
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono-num rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-500">
                          {m.rediscoveryScore}%
                        </span>
                        <button
                          onClick={() => handleAssignRediscovered(m)}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                        >
                          Assign
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Job Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#111114]"
            >
              <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-white/8">
                <div>
                  <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                    Create Job Requisition
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    AI automatically generates weighted evaluation criteria for any industry.
                  </p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateJob} className="mt-5 space-y-4">
                {error && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-500">
                    {error}
                  </div>
                )}

                {/* Upload JD PDF / DOCX to Auto-Fill */}
                <div
                  onClick={() => !parsingJD && jdInputRef.current?.click()}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-indigo-500/40 bg-indigo-500/[0.04] px-4 py-3 transition hover:border-indigo-500 hover:bg-indigo-500/[0.08]"
                >
                  <input
                    ref={jdInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => handleUploadJDFile(e.target.files?.[0])}
                  />
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-500">
                      {parsingJD ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : parsedFileName ? (
                        <CheckCircle2 size={18} className="text-emerald-500" />
                      ) : (
                        <UploadCloud size={18} />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-zinc-900 dark:text-white">
                        {parsingJD
                          ? "Extracting JD details & building AI rubric..."
                          : parsedFileName
                            ? `Auto-filled from ${parsedFileName}`
                            : "Upload Job Description (PDF / DOCX)"}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        AI auto-extracts title, industry, location, description &amp; weighted rubric
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white">
                    {parsingJD ? "Parsing..." : "Browse File"}
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Job Title *
                    </label>
                    <input
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="e.g. Senior Financial Analyst / ICU Nurse"
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Industry *
                    </label>
                    <select
                      value={form.industry}
                      onChange={(e) => setForm({ ...form, industry: e.target.value })}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                    >
                      {INDUSTRIES.map((ind) => (
                        <option key={ind} value={ind}>
                          {ind}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Department
                    </label>
                    <input
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      placeholder="e.g. FP&A, Clinical, Engineering"
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Location
                    </label>
                    <input
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Employment Type
                    </label>
                    <select
                      value={form.employmentType}
                      onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                    >
                      <option>Full-time</option>
                      <option>Part-time</option>
                      <option>Contract</option>
                      <option>Internship</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Job Description *
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateRubric}
                      disabled={generatingRubric}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-500/20 dark:text-indigo-400"
                    >
                      {generatingRubric ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Sparkles size={13} />
                      )}
                      {generatingRubric ? "Generating..." : "Preview AI Rubric"}
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Paste the full job description, responsibilities, required licenses/skills..."
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                  />
                </div>

                {form.rubric.length > 0 && (
                  <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      AI-Generated Evaluation Rubric
                    </p>
                    <div className="mt-2.5 space-y-2">
                      {form.rubric.map((r, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs dark:bg-zinc-900/80"
                        >
                          <div>
                            <span className="font-semibold text-zinc-900 dark:text-white">
                              {r.criterion}
                            </span>
                            <span className="ml-2 text-zinc-500">({r.category})</span>
                          </div>
                          <span className="font-mono-num font-bold text-indigo-500">
                            {r.weight}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <label className="flex items-center gap-2.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={form.blindScreeningDefault}
                    onChange={(e) =>
                      setForm({ ...form, blindScreeningDefault: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-indigo-600"
                  />
                  Enable Blind Screening Mode by default (redact candidate PII during review)
                </label>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 dark:border-white/10 dark:text-zinc-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-md"
                  >
                    {submitting && <Loader2 size={15} className="animate-spin" />}
                    {submitting ? "Saving..." : "Create Requisition"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
};

export default JobsPage;
