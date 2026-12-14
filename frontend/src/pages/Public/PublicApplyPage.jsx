import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Briefcase,
  MapPin,
  Clock,
  UploadCloud,
  CheckCircle2,
  Loader2,
  Sparkles,
  Sun,
  Moon,
} from "lucide-react";
import api from "../../utils/api";
import { useTheme } from "../../context/ThemeContext";

const PublicApplyPage = () => {
  const { jobId } = useParams();
  const { theme, toggleTheme } = useTheme();
  const fileRef = useRef(null);

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFoundMsg, setNotFoundMsg] = useState("");

  const [form, setForm] = useState({ fullName: "", email: "", phone: "" });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadJob = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/public/jobs/${jobId}`);
        setJob(res.data.job);
      } catch (err) {
        setNotFoundMsg(
          err.response?.data?.message || "This job requisition is no longer open."
        );
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [jobId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !file) {
      setError("Full name, email, and resume file are required.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("fullName", form.fullName);
      formData.append("email", form.email);
      formData.append("phone", form.phone);
      formData.append("resume", file);

      const res = await api.post(`/public/jobs/${jobId}/apply`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSubmittedMsg(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-slate-200/80 bg-white/80 px-6 py-4 backdrop-blur-xl dark:border-white/8 dark:bg-[#07080F]/80">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 text-white">
              <Sparkles size={15} />
            </div>
            <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              HireProof <span className="text-indigo-500">AI</span>
            </span>
          </Link>

          <button
            onClick={toggleTheme}
            className="surface-card flex h-9 w-9 items-center justify-center rounded-xl"
          >
            {theme === "dark" ? (
              <Sun size={16} className="text-amber-400" />
            ) : (
              <Moon size={16} className="text-indigo-600" />
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        {loading ? (
          <div className="surface-card rounded-2xl p-12 text-center text-sm text-slate-500">
            Loading job details...
          </div>
        ) : notFoundMsg ? (
          <div className="surface-card rounded-2xl p-12 text-center">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Position Unavailable
            </h2>
            <p className="mt-2 text-sm text-slate-500">{notFoundMsg}</p>
          </div>
        ) : submittedMsg ? (
          <div className="surface-card rounded-2xl p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
              <CheckCircle2 size={28} />
            </div>
            <h2 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
              Application Received!
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
              {submittedMsg}
            </p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left: Job Details */}
            <div className="space-y-6 lg:col-span-7">
              <div className="surface-card rounded-2xl p-6">
                <span className="rounded-lg bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {job.industry}
                </span>
                <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                  {job.title}
                </h1>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Briefcase size={14} /> {job.department}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin size={14} /> {job.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={14} /> {job.employmentType}
                  </span>
                </div>

                <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-white/8">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Role Description
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {job.description}
                  </p>
                </div>

                {job.requiredSkills?.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Key Competencies
                    </h3>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {job.requiredSkills.map((sk) => (
                        <span
                          key={sk}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Application Form */}
            <div className="lg:col-span-5">
              <form onSubmit={handleSubmit} className="surface-card space-y-4 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Apply for this Role
                </h2>
                <p className="text-xs text-slate-500">
                  Upload your resume to be evaluated fairly against this role’s rubric.
                </p>

                {error && (
                  <div className="rounded-xl bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500">
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name *
                  </label>
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Phone Number (Optional)
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 / +1 ..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                  />
                </div>

                <div
                  onClick={() => fileRef.current?.click()}
                  className="cursor-pointer rounded-xl border border-dashed border-indigo-500/40 bg-indigo-500/5 p-5 text-center transition hover:border-indigo-500"
                >
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                  <UploadCloud size={22} className="mx-auto text-indigo-500" />
                  <p className="mt-2 text-xs font-semibold text-slate-900 dark:text-white">
                    {file ? file.name : "Upload Resume (PDF, DOC, DOCX) *"}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-60"
                >
                  {submitting && <Loader2 size={16} className="animate-spin" />}
                  {submitting ? "Submitting Application..." : "Submit Application"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PublicApplyPage;
