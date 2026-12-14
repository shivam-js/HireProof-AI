import { motion } from "framer-motion";

const signals = [
  ["Rubric Weighted Score", "92%", "Strong Hire"],
  ["Semantic Vector Fit", "88%", "Aligned"],
  ["Quantified Impact", "4 Metrics", "Verified"],
  ["Blind Mode Status", "Ready", "PII Redacted"],
];

const AIScreeningSection = () => {
  return (
    <section id="ai-screening" className="bg-[var(--bg-canvas)] px-6 py-24 lg:px-10">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
            Explainable AI Engine
          </p>
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
            Every score backed by verbatim evidence.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
            HireProof AI combines structured LLM rubric evaluation with dense vector similarity
            and external verification—delivering transparent dossiers recruiters can trust in
            high-stakes hiring.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {["Hybrid Vector Search", "Verbatim Citations", "Tailored Interview Guides"].map(
              (tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300"
                >
                  {tag}
                </span>
              )
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="surface-card rounded-2xl p-6"
        >
          <div className="mb-5 flex items-center justify-between border-b border-slate-200/80 pb-4 dark:border-white/8">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Explainable Candidate Dossier
              </p>
              <h3 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                Candidate #8B2E
              </h3>
            </div>
            <div className="rounded-xl bg-emerald-500/12 px-3.5 py-2 text-right">
              <p className="text-[10px] font-semibold uppercase text-emerald-700 dark:text-emerald-400">
                Match Score
              </p>
              <p className="font-mono-num text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                91%
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {signals.map(([label, value, status]) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50/80 px-4 py-3 dark:border-white/8 dark:bg-white/[0.03]"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {label}
                  </p>
                  <p className="text-[11px] text-slate-500">{status}</p>
                </div>
                <span className="font-mono-num text-sm font-bold text-indigo-600 dark:text-indigo-400">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AIScreeningSection;
