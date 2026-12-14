import { useEffect, useState } from "react";
import { FileBarChart2, Download, CalendarCheck, Award, Users } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { getAllCandidates } from "../../services/candidateService";

const ReportsPage = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getAllCandidates();
        setCandidates(res.candidates || []);
      } catch (err) {
        console.error("Reports load error:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const total = candidates.length;
  const reviewed = candidates.filter((c) => c.recruitmentStatus === "Reviewed").length;
  const shortlisted = candidates.filter((c) => c.recruitmentStatus === "Shortlisted").length;
  const scheduled = candidates.filter(
    (c) => c.recruitmentStatus === "Interview Scheduled"
  ).length;

  const funnel = [
    { label: "Total Screened", count: total, color: "from-indigo-500 to-violet-500" },
    { label: "Reviewed", count: reviewed + shortlisted + scheduled, color: "from-violet-500 to-fuchsia-500" },
    { label: "Shortlisted", count: shortlisted + scheduled, color: "from-emerald-500 to-teal-500" },
    { label: "Interview Scheduled", count: scheduled, color: "from-amber-500 to-orange-500" },
  ];

  // Top skills across talent pool
  const skillFreq = {};
  candidates.forEach((c) => {
    (c.skills || []).forEach((s) => {
      skillFreq[s] = (skillFreq[s] || 0) + 1;
    });
  });
  const topSkills = Object.entries(skillFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const handleExportCSV = () => {
    const headers = [
      "Candidate Name",
      "Email",
      "Role",
      "Industry",
      "Match Score (%)",
      "Semantic Fit (%)",
      "Status",
      "Recommendation",
      "Top Skills",
    ];
    const rows = candidates.map((c) => [
      `"${(c.candidateName || "").replace(/"/g, '""')}"`,
      `"${(c.email || "").replace(/"/g, '""')}"`,
      `"${(c.jobId?.title || "General").replace(/"/g, '""')}"`,
      `"${c.industry || "General"}"`,
      c.matchScore || c.aiScore || 0,
      c.semanticSimilarity || 0,
      `"${c.recruitmentStatus || "New"}"`,
      `"${c.hiringRecommendation || ""}"`,
      `"${(c.skills || []).slice(0, 6).join("; ").replace(/"/g, '""')}"`,
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `hireproof-talent-report-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="surface-card flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <FileBarChart2 size={13} /> Hiring Analytics
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Pipeline Reports &amp; CSV Export
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track conversion funnel metrics, top talent competencies, and export leadership-ready CSVs.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          disabled={candidates.length === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110 disabled:opacity-50"
        >
          <Download size={16} />
          Export CSV ({candidates.length})
        </button>
      </div>

      {loading ? (
        <p className="p-8 text-center text-sm text-slate-500">Loading analytics...</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Conversion Funnel */}
          <div className="surface-card rounded-2xl p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Users size={18} className="text-indigo-500" /> Hiring Conversion Funnel
            </h3>
            <div className="mt-5 space-y-4">
              {funnel.map((stage) => {
                const pct = total > 0 ? Math.round((stage.count / total) * 100) : 0;
                return (
                  <div key={stage.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700 dark:text-slate-300">{stage.label}</span>
                      <span className="font-mono-num text-slate-900 dark:text-white">
                        {stage.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${stage.color}`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Verified Skills */}
          <div className="surface-card rounded-2xl p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Award size={18} className="text-emerald-500" /> Top Competencies Across Pool
            </h3>
            {topSkills.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No skills extracted yet.</p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {topSkills.map(([skill, count]) => (
                  <div
                    key={skill}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                  >
                    <span>{skill}</span>
                    <span className="font-mono-num rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[11px] text-indigo-600 dark:text-indigo-400">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CalendarCheck size={15} /> Scheduled Interviews
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                <strong className="font-mono-num">{scheduled}</strong> candidate(s) currently have
                interviews scheduled with automated calendar/meeting invites.
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ReportsPage;
