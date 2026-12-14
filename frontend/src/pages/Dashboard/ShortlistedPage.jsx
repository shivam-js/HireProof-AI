import { useEffect, useState } from "react";
import { UserCheck, Mail, Loader2 } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import ScoreGauge from "../../components/ui/ScoreGauge";
import CandidateDossierDrawer from "./components/CandidateModule/CandidateDossierDrawer";
import {
  getAllCandidates,
  sendShortlistEmail,
} from "../../services/candidateService";

const ShortlistedPage = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCandidate, setActiveCandidate] = useState(null);
  const [sendingId, setSendingId] = useState(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const loadShortlisted = async () => {
      try {
        setLoading(true);
        const res = await getAllCandidates({ status: "Shortlisted" });
        setCandidates(res.candidates || []);
      } catch (err) {
        console.error("Load shortlisted error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadShortlisted();
  }, []);

  const handleSendInvite = async (e, candidateId) => {
    e.stopPropagation();
    setSendingId(candidateId);
    try {
      await sendShortlistEmail(candidateId);
      setFeedback("Interview shortlist email sent successfully.");
      setTimeout(() => setFeedback(""), 3000);
    } catch (err) {
      setFeedback(err.response?.data?.message || "Failed to send email.");
    } finally {
      setSendingId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/8 dark:bg-[#111114] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-500">
            <UserCheck size={13} /> Interview Ready
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Shortlisted Talent
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Review top-ranked candidates, inspect evidence dossiers, and send interview invitations.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-center dark:border-white/10 dark:bg-white/4">
          <p className="text-[11px] font-semibold uppercase text-zinc-500">Total Shortlisted</p>
          <p className="font-mono-num text-2xl font-bold text-emerald-500">
            {candidates.length}
          </p>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs font-semibold text-indigo-500">
          {feedback}
        </div>
      )}

      {loading ? (
        <p className="p-8 text-center text-sm text-zinc-500">Loading shortlisted candidates...</p>
      ) : candidates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-white/10 dark:bg-[#111114]">
          <p className="text-sm text-zinc-500">
            No shortlisted candidates yet. Open Talent Pipeline to shortlist top matches.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {candidates.map((c) => (
            <div
              key={c._id}
              onClick={() => setActiveCandidate(c)}
              className="flex cursor-pointer flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-emerald-500/40 dark:border-white/8 dark:bg-[#111114]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                    {c.candidateName || "Unnamed Candidate"}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {c.jobId?.title || c.industry || "General"}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">{c.email || "No email"}</p>
                </div>
                <ScoreGauge score={c.matchScore || c.aiScore || 0} size={52} strokeWidth={4} />
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {(c.skills || []).slice(0, 4).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-3.5 dark:border-white/8">
                <span className="text-xs font-semibold text-emerald-500">
                  {c.hiringRecommendation || "Shortlisted"}
                </span>

                {c.email && (
                  <button
                    onClick={(e) => handleSendInvite(e, c._id)}
                    disabled={sendingId === c._id}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-500 transition hover:bg-emerald-500/20"
                  >
                    {sendingId === c._id ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Mail size={13} />
                    )}
                    Send Invite
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <CandidateDossierDrawer
        candidate={activeCandidate}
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

export default ShortlistedPage;
