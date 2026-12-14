import { motion } from "framer-motion";
import { ShieldCheck, Cpu, Globe2, Award } from "lucide-react";

const pillars = [
  {
    icon: Globe2,
    title: "Built for Every Industry",
    description:
      "From Software Engineering and FP&A Finance to Clinical Healthcare and Enterprise Sales, HireProof AI adapts its evaluation criteria to the exact domain.",
  },
  {
    icon: Cpu,
    title: "Hybrid Vector + LLM Intelligence",
    description:
      "Combines dense semantic embeddings with structured rubric scoring—eliminating brittle keyword rejections while keeping every score grounded in resume citations.",
  },
  {
    icon: ShieldCheck,
    title: "Fairness & Blind Hiring First",
    description:
      "Designed around merit-first recruiting with instant PII redaction, objective evidence quotes, and auditable hiring funnels.",
  },
  {
    icon: Award,
    title: "End-to-End Recruiter Workflow",
    description:
      "Go from JD PDF upload and bulk resume screening to radar comparisons, interview scheduling, and CSV leadership reports in one workspace.",
  },
];

const AboutSection = () => {
  return (
    <section
      id="about"
      className="border-t border-slate-200/80 bg-white/60 px-6 py-24 dark:border-white/8 dark:bg-[#0B0D15]/70 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="lg:col-span-5"
          >
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
              About HireProof AI
            </p>
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Bringing engineering rigor and transparency to modern hiring.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600 dark:text-slate-400">
              HireProof AI was created to replace opaque, keyword-obsessed ATS filters with an
              explainable talent intelligence system. Recruiters should never have to guess why a
              candidate was ranked first—or worry that great talent was filtered out unfairly.
            </p>
            <div className="mt-6 inline-flex items-center gap-3 rounded-xl border border-indigo-500/20 bg-indigo-500/8 px-4 py-2.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              <span>Architected by Shivam Prasad</span>
              <span className="text-indigo-400">•</span>
              <span>Full-Stack + AI/ML Platform</span>
            </div>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  viewport={{ once: true }}
                  className="surface-card rounded-2xl p-5 transition hover:border-indigo-500/40"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 text-indigo-600 dark:text-indigo-400">
                    <Icon size={18} />
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-slate-900 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {pillar.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
