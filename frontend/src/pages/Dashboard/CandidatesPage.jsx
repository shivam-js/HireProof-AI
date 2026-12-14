import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  UploadCloud,
  EyeOff,
  Eye,
  GitCompare,
  Sparkles,
  Loader2,
  CheckCircle2,
  X,
  Briefcase,
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import ScoreGauge from "../../components/ui/ScoreGauge";
import RadarComparisonChart from "../../components/ui/RadarComparisonChart";
import CandidateDossierDrawer from "./components/CandidateModule/CandidateDossierDrawer";
import {
  getAllCandidates,
  uploadCandidateResume,
  uploadCandidateResumeStream,
  searchCandidates,
} from "../../services/candidateService";
import { getJobs } from "../../services/jobService";

const PIPELINE_STAGES = [
  "Parsing Document",
  "Vector Embedding",
  "Verifying Proof",
  "Scoring Rubric",
];

const CandidatesPage = () => {
  const [searchParams] = useSearchParams();
  const initialJobId = searchParams.get("jobId") || "";

  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);

  const [blindMode, setBlindMode] = useState(false);
  const [activeCandidate, setActiveCandidate] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

  const loadData = async (jobFilter = selectedJobId) => {
    try {
      setLoading(true);
      const [candRes, jobsRes] = await Promise.all([
        getAllCandidates(jobFilter ? { jobId: jobFilter } : {}),
        getJobs().catch(() => ({ jobs: [] })),
      ]);
      setCandidates(candRes.candidates || []);
      setJobs(jobsRes.jobs || []);
    } catch (err) {
      console.error("Load pipeline error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(selectedJobId);
  }, [selectedJobId]);

  const handleUploadFiles = async (files) => {
    if (!files || files.length === 0) return;
    setUploadError("");
    setUploading(true);
    setStageIndex(0);

    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("resume", file);
        if (selectedJobId) {
          formData.append("jobId", selectedJobId);
        }
        let res;
        try {
          res = await uploadCandidateResumeStream(formData, (stage) => {
            setStageIndex(stage);
          });
        } catch {
          res = await uploadCandidateResume(formData);
        }
        if (res?.candidate) {
          setCandidates((prev) => [res.candidate, ...prev]);
        }
      }
    } catch (err) {
      setUploadError(err.response?.data?.message || err.message || "Resume upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSemanticSearch = async (e) => {
    e.preventDefault();
    setSearching(true);
    try {
      const res = await searchCandidates({
        query: searchQuery,
        jobId: selectedJobId || undefined,
      });
      setCandidates(res.candidates || []);
    } catch (err) {
      console.error("Search error:", err);
    } finally {
      setSearching(false);
    }
  };

  const toggleCompare = (e, id) => {
    e.stopPropagation();
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : prev.length < 3
          ? [...prev, id]
          : prev
    );
  };

  const comparedCandidates = candidates.filter((c) => compareIds.includes(c._id));

  return (
    <DashboardLayout>
      {/* Top Controls Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/8 dark:bg-[#111114] lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Talent Pipeline &amp; AI Screening
          </h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Upload resumes against any job rubric, run semantic search, or toggle Blind Hiring Mode.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Job Selector */}
          <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-white/10 dark:bg-zinc-900">
            <Briefcase size={15} className="text-indigo-500" />
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="bg-transparent text-xs font-semibold text-zinc-800 outline-none dark:text-zinc-200"
            >
              <option value="">All Roles (General Pool)</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title} ({j.industry})
                </option>
              ))}
            </select>
          </div>

          {/* Blind Mode Toggle */}
          <button
            onClick={() => setBlindMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              blindMode
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-500"
                : "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300"
            }`}
          >
            {blindMode ? <EyeOff size={15} /> : <Eye size={15} />}
            {blindMode ? "Blind Mode ON" : "Blind Mode"}
          </button>

          {/* Compare Button */}
          {compareIds.length >= 2 && (
            <button
              onClick={() => setShowCompare((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md"
            >
              <GitCompare size={15} />
              Compare ({compareIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Upload Dropzone + Live Pipeline Stepper */}
      <div
        onClick={() => !uploading && fileInputRef.current?.click()}
        className="cursor-pointer rounded-2xl border border-dashed border-indigo-500/40 bg-indigo-500/[0.03] p-6 text-center transition hover:border-indigo-500 hover:bg-indigo-500/[0.06]"
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.doc,.docx"
          className="hidden"
          onChange={(e) => handleUploadFiles(e.target.files)}
        />

        {uploading ? (
          <div className="space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-500">
              <Loader2 size={24} className="animate-spin" />
            </div>
            <p className="text-sm font-bold text-zinc-900 dark:text-white">
              Running Multi-Stage AI Verification...
            </p>
            <div className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-2">
              {PIPELINE_STAGES.map((stage, idx) => (
                <span
                  key={stage}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                    idx < stageIndex
                      ? "bg-emerald-500/15 text-emerald-500"
                      : idx === stageIndex
                        ? "bg-indigo-500 text-white"
                        : "bg-zinc-200 text-zinc-500 dark:bg-zinc-800"
                  }`}
                >
                  {idx < stageIndex && <CheckCircle2 size={12} />}
                  {stage}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
              <UploadCloud size={22} />
            </div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">
              Click to upload one or multiple resumes (PDF, DOC, DOCX)
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {selectedJobId
                ? "Evaluating directly against the selected Job Requisition rubric"
                : "Evaluating with universal multi-industry rubric (select a Job above for targeted scoring)"}
            </p>
          </div>
        )}

        {uploadError && (
          <p className="mt-3 text-xs font-semibold text-rose-500">{uploadError}</p>
        )}
      </div>

      {/* Radar Comparison Panel */}
      <AnimatePresence>
        {showCompare && comparedCandidates.length >= 2 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden rounded-2xl border border-indigo-500/30 bg-white p-6 dark:bg-[#111114]"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Side-by-Side Candidate Comparison Matrix
                </h3>
                <p className="text-xs text-zinc-500">
                  Comparing {comparedCandidates.length} selected profiles across 5 evaluation axes
                </p>
              </div>
              <button
                onClick={() => setShowCompare(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X size={16} />
              </button>
            </div>
            <RadarComparisonChart candidates={comparedCandidates} blindMode={blindMode} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Natural Language AI Search */}
      <form onSubmit={handleSemanticSearch} className="flex gap-2.5">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="AI Semantic Search: e.g. 'Financial modeling CFA' or 'React Node.js production scale'..."
            className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#111114] dark:text-white"
          />
        </div>
        <button
          type="submit"
          disabled={searching}
          className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
        >
          {searching ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          AI Search
        </button>
      </form>

      {/* Candidates Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-white/8 dark:bg-[#111114]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:border-white/8 dark:bg-white/3 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3.5">Compare</th>
                <th className="px-4 py-3.5">Candidate</th>
                <th className="px-4 py-3.5">Role / Industry</th>
                <th className="px-4 py-3.5">Match Score</th>
                <th className="px-4 py-3.5">Top Skills</th>
                <th className="px-4 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-white/6">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sm text-zinc-500">
                    Loading talent pipeline...
                  </td>
                </tr>
              ) : candidates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-sm text-zinc-500">
                    No candidates found. Upload a resume above to start AI screening.
                  </td>
                </tr>
              ) : (
                candidates.map((c) => {
                  const isSelected = compareIds.includes(c._id);
                  const displayName = blindMode
                    ? `Candidate #${c._id.slice(-4).toUpperCase()}`
                    : c.candidateName || "Unnamed Candidate";
                  return (
                    <tr
                      key={c._id}
                      onClick={() => setActiveCandidate(c)}
                      className="cursor-pointer transition hover:bg-zinc-50 dark:hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3.5" onClick={(e) => toggleCompare(e, c._id)}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="h-4 w-4 rounded accent-indigo-600"
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-zinc-900 dark:text-white">
                          {displayName}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {blindMode ? "PII Redacted" : c.email || c.originalFileName}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                          {c.jobId?.title || "General Pool"}
                        </p>
                        <span className="text-[11px] text-indigo-500">
                          {c.industry || "General"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <ScoreGauge score={c.matchScore || c.aiScore || 0} size={46} strokeWidth={4} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex max-w-xs flex-wrap gap-1">
                          {(c.skills || []).slice(0, 3).map((skill) => (
                            <span
                              key={skill}
                              className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            c.recruitmentStatus === "Shortlisted"
                              ? "bg-emerald-500/15 text-emerald-500"
                              : c.recruitmentStatus === "Rejected"
                                ? "bg-rose-500/15 text-rose-500"
                                : "bg-indigo-500/10 text-indigo-500"
                          }`}
                        >
                          {c.recruitmentStatus || "New"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-Over Candidate Dossier */}
      <CandidateDossierDrawer
        candidate={activeCandidate}
        blindMode={blindMode}
        onClose={() => setActiveCandidate(null)}
        onUpdated={(updated) => {
          setCandidates((prev) =>
            prev.map((item) => (item._id === updated._id ? updated : item))
          );
          setActiveCandidate(updated);
        }}
        onDeleted={(deletedId) => {
          setCandidates((prev) => prev.filter((item) => item._id !== deletedId));
        }}
      />
    </DashboardLayout>
  );
};

export default CandidatesPage;
