import { motion } from "framer-motion";

const stats = [
  { value: "8+", label: "Industries Supported Out of the Box" },
  { value: "4x", label: "Faster Rubric-Based Screening" },
  { value: "100%", label: "Evidence-Cited AI Scorecards" },
  { value: "0", label: "PII Exposed in Blind Mode" },
];

const TrustedSection = () => {
  return (
    <section className="border-y border-slate-200/80 bg-white/60 px-6 py-16 dark:border-white/8 dark:bg-[#0B0D15]/70 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          Built for Modern Talent Teams Across Tech • Finance • Healthcare • Sales • Operations
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              viewport={{ once: true }}
              className="surface-card rounded-2xl p-6 text-center transition hover:-translate-y-0.5 hover:border-indigo-500/40"
            >
              <p className="font-mono-num gradient-brand-text text-3xl font-extrabold">
                {stat.value}
              </p>
              <p className="mt-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustedSection;
