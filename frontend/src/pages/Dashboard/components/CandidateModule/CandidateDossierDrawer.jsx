import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Quote,
  Award,
  TrendingUp,
  GitBranch,
  Globe,
  Mail,
  Trash2,
  MessageSquare,
  Sparkles,
  Loader2,
  Printer,
  Calendar,
} from "lucide-react";
import ScoreGauge from "../../../../components/ui/ScoreGauge";
import {
  updateCandidateStatus,
  updateRecruiterNotes,
  sendShortlistEmail,
  scheduleInterview,
  deleteCandidate,
} from "../../../../services/candidateService";

const CandidateDossierDrawer = ({
  candidate,
  onClose,
  blindMode = false,
  onUpdated,
  onDeleted,
}) => {
  const [activeTab, setActiveTab] = useState("rubric");
  const [notes, setNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    scheduledAt: "",
    interviewerName: "",
    meetingLink: "",
    notes: "",
    sendEmailInvite: true,
  });
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (candidate) {
      setNotes(candidate.recruiterNotes || "");
      setActiveTab("rubric");
      setToast("");
    }
  }, [candidate]);

  if (!candidate) return null;

  const displayName = blindMode
    ? `Candidate #${candidate._id.slice(-4).toUpperCase()}`
    : candidate.candidateName || "Unnamed Candidate";

  const displayEmail = blindMode
    ? "redacted@blind-hiring.local"
    : candidate.email || "No email extracted";

  const summaryText = blindMode
    ? candidate.redactedProfile?.summary || candidate.aiAnalysis?.candidateSummary
    : candidate.aiAnalysis?.candidateSummary;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleStatusChange = async (newStatus) => {
    try {
      const res = await updateCandidateStatus(candidate._id, newStatus);
      onUpdated?.(res.candidate);
      showToast(`Status updated to ${newStatus}`);
    } catch (err) {
      showToast("Failed to update status");
    }
  };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      const res = await updateRecruiterNotes(candidate._id, notes);
      onUpdated?.(res.candidate);
      showToast("Recruiter notes saved");
    } catch (err) {
      showToast("Failed to save notes");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleSendEmail = async () => {
    setSendingEmail(true);
    try {
      await sendShortlistEmail(candidate._id);
      showToast("Shortlist email sent!");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not send email");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCandidate(candidate._id);
      onDeleted?.(candidate._id);
      onClose();
    } catch (err) {
      showToast("Failed to delete candidate");
    }
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    if (!scheduleForm.scheduledAt) return;
    setScheduling(true);
    try {
      const res = await scheduleInterview(candidate._id, scheduleForm);
      onUpdated?.(res.candidate);
      setShowSchedule(false);
      showToast(res.message || "Interview scheduled!");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to schedule interview");
    } finally {
      setScheduling(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      >
        <motion.aside
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 28, stiffness: 260 }}
          onClick={(e) => e.stopPropagation()}
          className="flex h-full w-full max-w-2xl flex-col border-l border-zinc-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0D0D10]"
        >
          {/* Top Bar */}
          <div className="flex items-start justify-between border-b border-zinc-200 p-6 dark:border-white/8">
            <div className="flex items-center gap-4">
              <ScoreGauge score={candidate.matchScore || candidate.aiScore || 0} size={68} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
                    {displayName}
                  </h2>
                  <span className="rounded-lg bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {candidate.industry || "General"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {displayEmail} • {candidate.jobId?.title || "General Talent Pool"}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <select
                    value={candidate.recruitmentStatus || "New"}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-zinc-800 outline-none dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    <option>New</option>
                    <option>Reviewed</option>
                    <option>Shortlisted</option>
                    <option>Interview Scheduled</option>
                    <option>Rejected</option>
                  </select>

                  {!blindMode && candidate.email && (
                    <button
                      onClick={handleSendEmail}
                      disabled={sendingEmail}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-400"
                    >
                      {sendingEmail ? <Loader2 size={12} className="animate-spin" /> : <Mail size={12} />}
                      Invite
                    </button>
                  )}

                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5"
                  >
                    <Printer size={12} /> Print Dossier
                  </button>

                  {!blindMode && (
                    <button
                      onClick={() => setShowSchedule((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/12 px-2.5 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-500/20 dark:text-indigo-400"
                    >
                      <Calendar size={12} /> Schedule Interview
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleDelete}
                title="Delete Candidate"
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500"
              >
                <Trash2 size={16} />
              </button>
              <button
                onClick={onClose}
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {toast && (
            <div className="bg-indigo-600 px-6 py-2 text-xs font-semibold text-white">
              {toast}
            </div>
          )}

          {showSchedule && (
            <form
              onSubmit={handleScheduleInterview}
              className="space-y-3 border-b border-zinc-200 bg-indigo-500/5 px-6 py-4 dark:border-white/8"
            >
              <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                Schedule Interview &amp; Send Invite
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="datetime-local"
                  required
                  value={scheduleForm.scheduledAt}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, scheduledAt: e.target.value })
                  }
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Interviewer Name"
                  value={scheduleForm.interviewerName}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, interviewerName: e.target.value })
                  }
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                />
              </div>
              <input
                type="url"
                placeholder="Meeting Link (Google Meet / Zoom / Teams)"
                value={scheduleForm.meetingLink}
                onChange={(e) =>
                  setScheduleForm({ ...scheduleForm, meetingLink: e.target.value })
                }
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-white/10 dark:bg-zinc-900 dark:text-white"
              />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={scheduleForm.sendEmailInvite}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, sendEmailInvite: e.target.checked })
                    }
                    className="accent-indigo-600"
                  />
                  Send email invite to candidate
                </label>
                <button
                  type="submit"
                  disabled={scheduling}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  {scheduling && <Loader2 size={12} className="animate-spin" />}
                  Confirm
                </button>
              </div>
            </form>
          )}

          {/* Tabs */}
          <div className="flex gap-1 border-b border-zinc-200 px-6 pt-3 dark:border-white/8">
            {[
              { id: "rubric", label: "Rubric & Evidence" },
              { id: "proof", label: "Verification & Proof" },
              { id: "interview", label: "Interview Copilot" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 px-3.5 pb-3 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            {activeTab === "rubric" && (
              <>
                {/* Executive Summary */}
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-white/8 dark:bg-white/3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-500">
                      <Sparkles size={13} /> Executive AI Summary
                    </span>
                    <span className="font-mono-num text-xs text-zinc-500">
                      Semantic Fit: {candidate.semanticSimilarity || 0}%
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {summaryText || "AI evaluation completed."}
                  </p>
                </div>

                {/* Rubric Breakdown with Verbatim Citations */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Weighted Rubric Breakdown &amp; Resume Citations
                  </h3>
                  <div className="mt-3 space-y-3">
                    {(candidate.rubricScores || []).map((r, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/8 dark:bg-zinc-900/50"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-zinc-900 dark:text-white">
                              {r.criterion}
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              {r.category} • Weight {r.weight}%
                            </p>
                          </div>
                          <span className="font-mono-num rounded-lg bg-indigo-500/10 px-2.5 py-1 text-xs font-bold text-indigo-500">
                            {r.score}/100
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500"
                            style={{ width: `${r.score}%` }}
                          />
                        </div>
                        {r.reasoning && (
                          <p className="mt-2.5 text-xs text-zinc-600 dark:text-zinc-300">
                            {r.reasoning}
                          </p>
                        )}
                        {r.evidenceQuote && (
                          <div className="mt-2 flex items-start gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 text-xs italic text-zinc-600 dark:border-white/8 dark:bg-black/30 dark:text-zinc-400">
                            <Quote size={13} className="mt-0.5 shrink-0 text-indigo-400" />
                            <span>“{r.evidenceQuote}”</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quantified Impact & Certifications */}
                {(candidate.quantifiedImpact?.length > 0 ||
                  candidate.certifications?.length > 0) && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {candidate.quantifiedImpact?.length > 0 && (
                      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                        <h4 className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          <TrendingUp size={14} /> Quantified Impact
                        </h4>
                        <ul className="mt-2 space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                          {candidate.quantifiedImpact.map((imp, i) => (
                            <li key={i}>• {imp}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {candidate.certifications?.length > 0 && (
                      <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4">
                        <h4 className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          <Award size={14} /> Credentials &amp; Licenses
                        </h4>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {candidate.certifications.map((cert) => (
                            <span
                              key={cert}
                              className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-zinc-800 shadow-2xs dark:bg-zinc-900 dark:text-zinc-200"
                            >
                              {cert}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Strengths & Gaps */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-zinc-200 p-4 dark:border-white/8">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                      <CheckCircle2 size={14} /> Key Strengths
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                      {(candidate.technicalStrengths || []).map((s, i) => (
                        <li key={i}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-zinc-200 p-4 dark:border-white/8">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold text-amber-500">
                      <AlertTriangle size={14} /> Risks / Gaps to Probe
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                      {(candidate.weaknesses || []).map((w, i) => (
                        <li key={i}>• {w}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            )}

            {activeTab === "proof" && (
              <div className="space-y-4">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-white/8 dark:bg-white/3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                      Authenticity &amp; Consistency Score
                    </h4>
                    <span className="font-mono-num rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-500">
                      {candidate.authenticityAnalysis?.authenticityScore || 0}/100 (
                      {candidate.authenticityAnalysis?.authenticityLevel || "Low"})
                    </span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                    {(candidate.authenticityAnalysis?.authenticitySignals || []).map((sig, i) => (
                      <li key={i}>• {sig}</li>
                    ))}
                  </ul>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-zinc-200 p-4 dark:border-white/8">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
                      <GitBranch size={16} /> GitHub Verification
                    </h4>
                    {candidate.githubAnalysis?.verified ? (
                      <div className="mt-2 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                        <p>
                          Username:{" "}
                          <strong>{blindMode ? "[REDACTED]" : candidate.githubAnalysis.username}</strong>
                        </p>
                        <p>Public Repos: {candidate.githubAnalysis.publicRepos}</p>
                        <p>Languages: {(candidate.githubAnalysis.languages || []).join(", ")}</p>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-zinc-500">
                        No GitHub profile verified (not required for non-engineering roles).
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-zinc-200 p-4 dark:border-white/8">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
                      <Globe size={16} /> Portfolio / Case Studies
                    </h4>
                    {candidate.portfolioAnalysis?.verified ? (
                      <div className="mt-2 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                        <p>Title: {candidate.portfolioAnalysis.pageTitle}</p>
                        {(candidate.portfolioAnalysis.portfolioSignals || []).map((s, i) => (
                          <p key={i}>• {s}</p>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-zinc-500">
                        No external portfolio URL verified.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "interview" && (
              <div className="space-y-5">
                <div>
                  <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-500">
                    <MessageSquare size={14} /> AI-Tailored Interview Guide
                  </h4>
                  <div className="mt-3 space-y-2.5">
                    {(candidate.interviewQuestions || []).map((q, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm text-zinc-800 dark:border-white/8 dark:bg-white/3 dark:text-zinc-200"
                      >
                        <span className="font-mono-num mr-2 font-bold text-indigo-500">
                          Q{idx + 1}.
                        </span>
                        {q}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Recruiter Notes
                  </label>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add interview feedback, compensation expectations, or hiring manager notes..."
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                  />
                  <button
                    onClick={handleSaveNotes}
                    disabled={savingNotes}
                    className="mt-2.5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
                  >
                    {savingNotes && <Loader2 size={13} className="animate-spin" />}
                    Save Notes
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.aside>
      </motion.div>
    </AnimatePresence>
  );
};

export default CandidateDossierDrawer;
