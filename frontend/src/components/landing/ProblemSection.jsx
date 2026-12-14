import { motion } from "framer-motion";

const problems = [
  "Legacy ATS filters reject qualified talent over brittle keyword mismatches.",
  "Generic AI wrappers hallucinate scores without citing resume evidence.",
  "Recruiters across Finance, Healthcare, and Ops lack tailored evaluation rubrics.",
  "Unconscious bias in early resume screening hurts diverse, merit-first hiring.",
];

const ProblemSection = () => {
  return (
    <section className="bg-[var(--bg-canvas)] px-6 py-24 lg:px-10">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
            The Hiring Problem
          </p>
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
            Keyword ATS tools are broken. Black-box AI isn’t much better.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
            Modern HR teams need more than arbitrary scores. They need explainable rubrics,
            semantic understanding, external proof verification, and bias-free screening before
            investing interview hours.
          </p>
        </motion.div>

        <div className="space-y-4">
          {problems.map((problem, index) => (
            <motion.div
              key={problem}
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="surface-card rounded-2xl p-5 transition hover:border-rose-500/35"
            >
              <div className="flex items-center gap-4">
                <div className="font-mono-num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/12 text-xs font-bold text-rose-600 dark:text-rose-400">
                  0{index + 1}
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
                  {problem}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
