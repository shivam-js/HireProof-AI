import { useEffect, useState } from "react";
import {
  ShieldAlert,
  Users,
  Briefcase,
  FileText,
  Activity,
  Cpu,
  Trash2,
  Ban,
  CheckCircle2,
  Save,
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
  getAdminOverview,
  getAdminUsers,
  updateAdminUser,
  deleteAdminUser,
  getAdminJobs,
  deleteAdminJob,
  getAdminCandidates,
  deleteAdminCandidate,
  updateAdminAiConfig,
} from "../../services/adminService";

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [aiForm, setAiForm] = useState({ provider: "groq", model: "llama-3.3-70b-versatile" });
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const loadAll = async () => {
    try {
      setLoading(true);
      const [ovRes, uRes, jRes, cRes] = await Promise.all([
        getAdminOverview(),
        getAdminUsers(),
        getAdminJobs(),
        getAdminCandidates(),
      ]);
      setOverview(ovRes);
      setUsers(uRes.users || []);
      setJobs(jRes.jobs || []);
      setCandidates(cRes.candidates || []);
      if (ovRes?.aiConfig) {
        setAiForm({
          provider: ovRes.aiConfig.provider || "groq",
          model: ovRes.aiConfig.model || "llama-3.3-70b-versatile",
        });
      }
    } catch (err) {
      console.error("Admin load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggleSuspend = async (u) => {
    try {
      const res = await updateAdminUser(u._id, { isSuspended: !u.isSuspended });
      setUsers((prev) => prev.map((item) => (item._id === u._id ? { ...item, ...res.user } : item)));
      showToast(`${u.email} ${res.user.isSuspended ? "suspended" : "restored"}`);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update user");
    }
  };

  const handleRoleChange = async (u, role) => {
    try {
      const res = await updateAdminUser(u._id, { role });
      setUsers((prev) => prev.map((item) => (item._id === u._id ? { ...item, ...res.user } : item)));
      showToast(`Role updated to ${role}`);
    } catch (err) {
      showToast("Failed to update role");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Permanently delete this user and all their jobs/candidates?")) {
      return;
    }
    try {
      await deleteAdminUser(userId);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      showToast("User removed");
    } catch (err) {
      showToast(err.response?.data?.message || "Cannot delete user");
    }
  };

  const handleSaveAiConfig = async (e) => {
    e.preventDefault();
    try {
      await updateAdminAiConfig(aiForm);
      showToast("Runtime AI engine updated");
    } catch {
      showToast("Failed to update AI config");
    }
  };

  const stats = overview?.stats || {};

  return (
    <DashboardLayout>
      <div className="surface-card flex flex-col gap-3 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/12 px-3 py-1 text-xs font-bold text-rose-500">
            <ShieldAlert size={13} /> Super-Admin Command Center
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Platform &amp; LLMOps Administration
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Manage all recruiters, moderate jobs &amp; candidates, monitor LLM telemetry, and tune runtime AI models.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "overview", label: "Overview & LLMOps" },
            { id: "users", label: `Users (${users.length})` },
            { id: "jobs", label: `Jobs (${jobs.length})` },
            { id: "candidates", label: `Candidates (${candidates.length})` },
            { id: "audits", label: "Audit Logs" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white">
          {toast}
        </div>
      )}

      {loading ? (
        <p className="p-8 text-center text-sm text-slate-500">Loading platform telemetry...</p>
      ) : (
        <>
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* KPI Grid */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Total Users", val: stats.totalUsers || 0, sub: `${stats.verifiedUsers || 0} verified`, icon: Users },
                  { label: "Total Job Requisitions", val: stats.totalJobs || 0, sub: "Across all accounts", icon: Briefcase },
                  { label: "Total Candidates", val: stats.totalCandidates || 0, sub: `${stats.shortlistedCandidates || 0} shortlisted`, icon: FileText },
                  { label: "Avg LLM Latency", val: `${stats.avgLatencyMs || 0}ms`, sub: `${stats.totalAiCalls || 0} calls • ${stats.fallbackRate || 0}% fallback`, icon: Activity },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className="surface-card rounded-2xl p-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                          <p className="font-mono-num mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                            {kpi.val}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400">{kpi.sub}</p>
                        </div>
                        <div className="rounded-xl bg-indigo-500/12 p-2.5 text-indigo-500">
                          <Icon size={18} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                {/* Runtime AI Config */}
                <form onSubmit={handleSaveAiConfig} className="surface-card space-y-4 rounded-2xl p-6">
                  <div className="flex items-center gap-2">
                    <Cpu size={18} className="text-indigo-500" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Runtime AI Engine
                    </h3>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-500">
                      Active LLM Provider
                    </label>
                    <select
                      value={aiForm.provider}
                      onChange={(e) => setAiForm({ ...aiForm, provider: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                    >
                      <option value="groq">Groq (Llama 3.3 / Fast Inference)</option>
                      <option value="openai">OpenAI (GPT-4o-mini)</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-500">
                      Model Identifier
                    </label>
                    <input
                      value={aiForm.model}
                      onChange={(e) => setAiForm({ ...aiForm, model: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    <Save size={14} /> Apply Runtime Config
                  </button>
                </form>

                {/* Recent LLMOps Telemetry */}
                <div className="surface-card rounded-2xl p-6 lg:col-span-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Recent LLMOps Executions
                  </h3>
                  <div className="mt-4 space-y-2">
                    {(overview?.recentTelemetry || []).length === 0 ? (
                      <p className="text-xs text-slate-500">No LLM telemetry recorded yet.</p>
                    ) : (
                      overview.recentTelemetry.slice(0, 6).map((t) => (
                        <div
                          key={t._id}
                          className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs dark:border-white/8 dark:bg-white/3"
                        >
                          <div>
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {t.provider}
                            </span>{" "}
                            <span className="text-slate-500">({t.model || "default"})</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono-num text-slate-600 dark:text-slate-300">
                              {t.latencyMs}ms
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                t.status === "success"
                                  ? "bg-emerald-500/15 text-emerald-500"
                                  : "bg-amber-500/15 text-amber-500"
                              }`}
                            >
                              {t.status}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "users" && (
            <div className="surface-card overflow-hidden rounded-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500 dark:border-white/8 dark:bg-white/3">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Provider</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Activity</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/6">
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900 dark:text-white">{u.fullName}</p>
                          <p className="text-slate-500">{u.email}</p>
                        </td>
                        <td className="px-4 py-3 uppercase text-slate-500">{u.authProvider || "local"}</td>
                        <td className="px-4 py-3">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                          >
                            <option value="recruiter">recruiter</option>
                            <option value="candidate">candidate</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="font-mono-num px-4 py-3 text-slate-600 dark:text-slate-300">
                          {u.jobCount} jobs • {u.candidateCount} cands
                        </td>
                        <td className="px-4 py-3">
                          {u.isSuspended ? (
                            <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 font-semibold text-rose-500">
                              Suspended
                            </span>
                          ) : u.isVerified ? (
                            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-500">
                              Verified
                            </span>
                          ) : (
                            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-500">
                              Unverified
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleToggleSuspend(u)}
                              title={u.isSuspended ? "Restore" : "Suspend"}
                              className="rounded-lg p-1.5 text-amber-500 hover:bg-amber-500/10"
                            >
                              {u.isSuspended ? <CheckCircle2 size={15} /> : <Ban size={15} />}
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u._id)}
                              title="Delete user"
                              className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "jobs" && (
            <div className="surface-card space-y-2 rounded-2xl p-5">
              {jobs.map((j) => (
                <div
                  key={j._id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-3 text-xs dark:border-white/8"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {j.title} <span className="text-indigo-500">({j.industry})</span>
                    </p>
                    <p className="text-slate-500">Owner: {j.user?.email || "Unknown"}</p>
                  </div>
                  <button
                    onClick={async () => {
                      await deleteAdminJob(j._id);
                      setJobs((prev) => prev.filter((item) => item._id !== j._id));
                      showToast("Job deleted");
                    }}
                    className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === "candidates" && (
            <div className="surface-card space-y-2 rounded-2xl p-5">
              {candidates.map((c) => (
                <div
                  key={c._id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-3 text-xs dark:border-white/8"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {c.candidateName || "Unnamed"}{" "}
                      <span className="font-mono-num text-emerald-500">
                        ({c.matchScore || c.aiScore || 0}%)
                      </span>
                    </p>
                    <p className="text-slate-500">
                      Recruiter: {c.user?.email || "Unknown"} • {c.industry}
                    </p>
                  </div>
                  <button
                    onClick={async () => {
                      await deleteAdminCandidate(c._id);
                      setCandidates((prev) => prev.filter((item) => item._id !== c._id));
                      showToast("Candidate deleted");
                    }}
                    className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === "audits" && (
            <div className="surface-card space-y-2 rounded-2xl p-5">
              {(overview?.recentAudits || []).map((a) => (
                <div
                  key={a._id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-2.5 text-xs dark:border-white/8"
                >
                  <div>
                    <span className="font-bold text-indigo-500">{a.action}</span>{" "}
                    <span className="text-slate-600 dark:text-slate-300">by {a.actorEmail}</span>
                    {a.details && <p className="text-[11px] text-slate-500">{a.details}</p>}
                  </div>
                  <span className="font-mono-num text-[11px] text-slate-400">
                    {new Date(a.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
};

export default AdminPage;
