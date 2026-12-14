import { motion } from "framer-motion";
import {
  Briefcase,
  Quote,
  EyeOff,
  GitCompare,
  Search,
  ShieldCheck,
} from "lucide-react";

const features = [
  {
    icon: Briefcase,
    title: "Multi-Industry Rubric Engine",
    description:
      "Paste any Job Description—Tech, Finance, Healthcare, Sales, or Ops—and AI builds a weighted evaluation rubric automatically.",
  },
  {
    icon: Quote,
    title: "Evidence-Cited Scoring",
    description:
      "Every rubric score includes verbatim quotes from the candidate’s resume, so hiring managers see the exact proof behind every number.",
  },
  {
    icon: EyeOff,
    title: "One-Click Blind Hiring Mode",
    description:
      "Automatically redact names, emails, phones, and university names during initial screening to eliminate unconscious bias.",
  },
  {
    icon: Search,
    title: "Hybrid Vector Talent Search",
    description:
      "Search your talent pool in natural language using semantic embeddings + lexical matching instead of rigid boolean strings.",
  },
  {
    icon: GitCompare,
    title: "Radar Comparison Matrix",
    description:
      "Compare 2–3 finalists side-by-side across Role Match, Rubric Depth, Semantic Fit, Verification Proof, and Quantified Impact.",
  },
  {
    icon: ShieldCheck,
    title: "External Proof Verification",
    description:
      "Cross-check GitHub repositories, live portfolios, credentials/licenses, and quantified impact metrics automatically.",
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="relative bg-[var(--bg-canvas)] px-6 py-24 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
            Platform Capabilities
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
            Everything recruiters need to hire with proof.
          </h2>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                viewport={{ once: true }}
                className="surface-card rounded-2xl p-6 transition hover:-translate-y-1 hover:border-indigo-500/40"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 text-indigo-600 dark:text-indigo-400">
                  <Icon size={20} />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {feat.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
