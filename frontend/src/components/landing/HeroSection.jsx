import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ShieldCheck, Quote, Sparkles, EyeOff } from "lucide-react";

const INDUSTRY_DEMOS = {
  Technology: {
    role: "Senior Full-Stack Engineer",
    candidate: "Candidate #A94F",
    score: 91,
    semantic: 88,
    quote:
      "Architected multi-tenant event pipeline reducing p99 API latency by 42% across 1.2M daily requests.",
    signals: ["GitHub Verified (48 repos)", "Production Scale", "System Design"],
    rubric: [
      { name: "Architecture & Scalability", val: 94 },
      { name: "Verified GitHub Proof", val: 89 },
    ],
  },
  Finance: {
    role: "Senior FP&A / Financial Analyst",
    candidate: "Candidate #F302",
    score: 89,
    semantic: 85,
    quote:
      "Built 3-statement DCF & rolling forecast models for $140M ARR portfolio, improving variance accuracy by 18%.",
    signals: ["CFA Level II", "GAAP / IFRS", "SQL + Modeling"],
    rubric: [
      { name: "Financial Modeling Depth", val: 92 },
      { name: "Regulatory & Audit Readiness", val: 86 },
    ],
  },
  Healthcare: {
    role: "Clinical Operations Lead (RN)",
    candidate: "Candidate #H718",
    score: 93,
    semantic: 90,
    quote:
      "Led 24-bed ICU workflow redesign in Epic EHR, cutting patient handoff delays by 31% with zero HIPAA incidents.",
    signals: ["Active RN License", "HIPAA Compliant", "Epic EHR"],
    rubric: [
      { name: "Clinical Safety & Licensure", val: 96 },
      { name: "Patient Outcomes & Ops", val: 90 },
    ],
  },
  "Sales & Marketing": {
    role: "Enterprise Account Executive",
    candidate: "Candidate #S511",
    score: 87,
    semantic: 84,
    quote:
      "Exceeded annual quota at 134% ($2.8M closed-won ARR) across Fortune 500 SaaS accounts.",
    signals: ["134% Quota", "MEDDPICC", "Salesforce CRM"],
    rubric: [
      { name: "Pipeline & Revenue Impact", val: 91 },
      { name: "Enterprise GTM Execution", val: 84 },
    ],
  },
};

const HeroSection = () => {
  const navigate = useNavigate();
  const [activeIndustry, setActiveIndustry] = useState("Technology");
  const demo = INDUSTRY_DEMOS[activeIndustry];

  return (
    <section className="relative overflow-hidden bg-[var(--bg-canvas)] pt-32 pb-20 lg:pt-40 lg:pb-28">
      {/* Dual-mode atmospheric aurora glows */}
      <div className="pointer-events-none absolute -top-28 left-1/3 h-[480px] w-[620px] -translate-x-1/2 rounded-full bg-indigo-500/18 blur-[130px] dark:bg-indigo-600/20" />
      <div className="pointer-events-none absolute top-20 right-0 h-[380px] w-[420px] rounded-full bg-fuchsia-400/15 blur-[130px] dark:bg-emerald-500/12" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-12 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            <Sparkles size={13} /> Evidence-Backed Talent Intelligence for Every Industry
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
            Hire with <span className="gradient-brand-text">verified proof</span>, not keyword guesses.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
            HireProof AI turns any job description into a weighted rubric, runs hybrid semantic +
            vector matching across resumes, verifies real-world credentials, and cites exact
            evidence—built for Tech, Finance, Healthcare, Sales, and Operations teams.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={() => navigate("/register")}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-500/25 transition hover:brightness-110"
            >
              Launch Recruiter Workspace <ArrowRight size={16} />
            </button>

            <button
              onClick={() => navigate("/login")}
              className="surface-card inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-indigo-500/40 dark:text-slate-200"
            >
              Sign In
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={15} className="text-emerald-600 dark:text-emerald-400" /> Blind Hiring PII Redaction
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles size={15} className="text-indigo-600 dark:text-indigo-400" /> Vector + Rubric Hybrid Scoring
            </span>
          </div>
        </motion.div>

        {/* Interactive Multi-Industry Sandbox Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="lg:col-span-6"
        >
          <div className="surface-card rounded-2xl p-5">
            <div className="flex flex-wrap gap-1.5 border-b border-slate-200/80 pb-4 dark:border-white/8">
              {Object.keys(INDUSTRY_DEMOS).map((ind) => (
                <button
                  key={ind}
                  onClick={() => setActiveIndustry(ind)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    activeIndustry === ind
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                  }`}
                >
                  {ind}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {demo.candidate}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                      <EyeOff size={10} /> Blind Mode
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{demo.role}</p>
                </div>

                <div className="text-right">
                  <span className="font-mono-num text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {demo.score}%
                  </span>
                  <p className="text-[10px] text-slate-500">Semantic Fit {demo.semantic}%</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-indigo-500/15 bg-indigo-50/70 p-3.5 text-xs italic text-slate-700 dark:border-white/8 dark:bg-black/35 dark:text-slate-300">
                <Quote size={14} className="mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span>“{demo.quote}”</span>
              </div>

              <div className="space-y-2.5">
                {demo.rubric.map((r) => (
                  <div key={r.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {r.name}
                      </span>
                      <span className="font-mono-num font-bold text-indigo-600 dark:text-indigo-400">
                        {r.val}/100
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <motion.div
                        key={activeIndustry + r.name}
                        initial={{ width: 0 }}
                        animate={{ width: `${r.val}%` }}
                        transition={{ duration: 0.5 }}
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {demo.signals.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-slate-200 bg-slate-100/80 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
