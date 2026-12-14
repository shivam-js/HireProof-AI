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
    quote: "Architected multi-tenant event pipeline reducing p99 API latency by 42% across 1.2M daily requests.",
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
    quote: "Built 3-statement DCF & rolling forecast models for $140M ARR portfolio, improving variance accuracy by 18%.",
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
    quote: "Led 24-bed ICU workflow redesign in Epic EHR, cutting patient handoff delays by 31% with zero HIPAA incidents.",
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
    quote: "Exceeded annual quota at 134% ($2.8M closed-won ARR) across Fortune 500 SaaS accounts.",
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
    <section className="relative overflow-hidden bg-[#09090B] pt-32 pb-20 lg:pt-40 lg:pb-28">
      {/* Subtle radial glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[520px] w-[780px] -translate-x-1/2 rounded-full bg-indigo-600/15 blur-[140px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-12 lg:px-10">
        {/* Left Copy */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300">
            <Sparkles size={13} /> Evidence-Backed Talent Intelligence for Every Industry
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
            Hire with{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
              verified proof
            </span>
            , not keyword guesses.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            HireProof AI turns any job description into a weighted rubric, runs hybrid semantic +
            vector matching across resumes, verifies real-world credentials, and cites exact
            evidence—built for Tech, Finance, Healthcare, Sales, and Operations teams.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={() => navigate("/register")}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-500/25 transition hover:brightness-110"
            >
              Launch Recruiter Workspace <ArrowRight size={16} />
            </button>

            <button
              onClick={() => navigate("/login")}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-zinc-200 transition hover:bg-white/10"
            >
              Sign In
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={15} className="text-emerald-400" /> Blind Hiring PII Redaction
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles size={15} className="text-indigo-400" /> Vector + Rubric Hybrid Scoring
            </span>
          </div>
        </motion.div>

        {/* Right Interactive Multi-Industry Sandbox */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="lg:col-span-6"
        >
          <div className="rounded-2xl border border-white/10 bg-[#111114] p-5 shadow-2xl">
            {/* Industry Switcher */}
            <div className="flex flex-wrap gap-1.5 border-b border-white/8 pb-4">
              {Object.keys(INDUSTRY_DEMOS).map((ind) => (
                <button
                  key={ind}
                  onClick={() => setActiveIndustry(ind)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    activeIndustry === ind
                      ? "bg-indigo-600 text-white"
                      : "bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {ind}
                </button>
              ))}
            </div>

            {/* Live Dossier Preview */}
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{demo.candidate}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                      <EyeOff size={10} /> Blind Mode
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">{demo.role}</p>
                </div>

                <div className="text-right">
                  <span className="font-mono-num text-2xl font-extrabold text-emerald-400">
                    {demo.score}%
                  </span>
                  <p className="text-[10px] text-zinc-500">
                    Semantic Fit {demo.semantic}%
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-white/8 bg-black/40 p-3.5 text-xs italic text-zinc-300">
                <Quote size={14} className="mt-0.5 shrink-0 text-indigo-400" />
                <span>“{demo.quote}”</span>
              </div>

              <div className="space-y-2.5">
                {demo.rubric.map((r) => (
                  <div key={r.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-300">{r.name}</span>
                      <span className="font-mono-num font-bold text-indigo-400">{r.val}/100</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                      <motion.div
                        key={activeIndustry + r.name}
                        initial={{ width: 0 }}
                        animate={{ width: `${r.val}%` }}
                        transition={{ duration: 0.5 }}
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {demo.signals.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-300"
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
