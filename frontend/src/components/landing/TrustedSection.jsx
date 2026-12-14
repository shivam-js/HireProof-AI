import { motion } from "framer-motion";

const stats = [
  { value: "8+", label: "Industries Supported Out of the Box" },
  { value: "4x", label: "Faster Rubric-Based Screening" },
  { value: "100%", label: "Evidence-Cited AI Scorecards" },
  { value: "0", label: "PII Exposed in Blind Mode" },
];

const TrustedSection = () => {
  return (
    <section className="border-y border-white/8 bg-[#09090B] px-6 py-16 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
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
              className="rounded-2xl border border-white/8 bg-[#111114] p-6 text-center transition hover:border-indigo-500/30"
            >
              <p className="font-mono-num bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-3xl font-extrabold text-transparent">
                {stat.value}
              </p>
              <p className="mt-2 text-xs font-medium text-zinc-400">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustedSection;
