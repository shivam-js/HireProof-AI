import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  UploadCloud,
  Briefcase,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { getAllCandidates } from "../../../services/candidateService";
import { getJobs } from "../../../services/jobService";

const DashboardMain = () => {
  const navigate = useNavigate();
  const [recentCandidates, setRecentCandidates] = useState([]);
  const [industryStats, setIndustryStats] = useState([]);

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const [candRes, jobsRes] = await Promise.all([
          getAllCandidates(),
          getJobs().catch(() => ({ jobs: [] })),
        ]);
        const candidates = candRes.candidates || [];
        setRecentCandidates(candidates.slice(0, 5));

        const counts = {};
        candidates.forEach((c) => {
          const ind = c.industry || "General";
          counts[ind] = (counts[ind] || 0) + 1;
        });
        (jobsRes.jobs || []).forEach((j) => {
          if (!counts[j.industry]) counts[j.industry] = 0;
        });
        setIndustryStats(
          Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
        );
      } catch (err) {
        console.error("Overview load error:", err);
      }
    };
    loadOverview();
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Left 2 cols: Quick Actions + Recent Candidates */}
      <div className="space-y-6 lg:col-span-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/8 dark:bg-[#111114]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 p-3 text-white shadow-md shadow-indigo-500/20">
                <Sparkles size={22} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                  AI Talent Intelligence Hub
                </h3>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Create a multi-industry rubric or upload candidate resumes for evidence-backed scoring.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => navigate("/dashboard/jobs")}
              className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-left transition hover:border-indigo-500/40 dark:border-white/8 dark:bg-white/4"
            >
              <div className="flex items-center gap-3">
                <Briefcase size={18} className="text-indigo-500" />
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                    Create Job Requisition
                  </p>
                  <p className="text-xs text-zinc-500">Auto-generate industry rubric</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-zinc-400" />
            </button>

            <button
              onClick={() => navigate("/dashboard/candidates")}
              className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-left transition hover:border-emerald-500/40 dark:border-white/8 dark:bg-white/4"
            >
              <div className="flex items-center gap-3">
                <UploadCloud size={18} className="text-emerald-500" />
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                    Screen Resumes
                  </p>
                  <p className="text-xs text-zinc-500">AI match, verify &amp; compare</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-zinc-400" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/8 dark:bg-[#111114]">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Recent Evaluated Candidates
            </h3>
            <button
              onClick={() => navigate("/dashboard/candidates")}
              className="text-xs font-semibold text-indigo-500 hover:underline"
            >
              View Pipeline
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {recentCandidates.length === 0 ? (
              <p className="rounded-xl border border-dashed border-zinc-200 p-6 text-center text-sm text-zinc-500 dark:border-white/10">
                No candidates screened yet. Open Talent Pipeline to upload your first resume.
              </p>
            ) : (
              recentCandidates.map((c) => (
                <div
                  key={c._id}
                  onClick={() => navigate("/dashboard/candidates")}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 transition hover:border-indigo-500/40 dark:border-white/8 dark:bg-white/3"
                >
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                      {c.candidateName || "Unnamed Candidate"}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {c.jobId?.title || c.industry || "General"} • {c.recruitmentStatus}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num rounded-lg bg-indigo-500/10 px-2.5 py-1 text-xs font-bold text-indigo-500">
                      {c.matchScore || c.aiScore || 0}%
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Right col: Industry Distribution & Verification Health */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/8 dark:bg-[#111114]">
          <h3 className="text-base font-bold text-zinc-900 dark:text-white">
            Industry Coverage
          </h3>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Candidates evaluated across sectors
          </p>

          <div className="mt-4 space-y-3">
            {industryStats.length === 0 ? (
              <p className="text-xs text-zinc-500">No industry data yet.</p>
            ) : (
              industryStats.map(([ind, count]) => (
                <div key={ind} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">{ind}</span>
                    <span className="font-mono-num font-semibold text-zinc-900 dark:text-white">
                      {count}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                      style={{ width: `${Math.min(100, Math.max(15, count * 20))}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
          <div className="flex items-center gap-2.5 text-emerald-500">
            <ShieldCheck size={20} />
            <h4 className="text-sm font-bold">Blind Hiring Ready</h4>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            Every uploaded resume automatically generates a PII-redacted profile so hiring teams can evaluate purely on verified skills and rubric evidence.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DashboardMain;
