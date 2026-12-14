import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const CTASection = () => {
  const navigate = useNavigate();

  return (
    <section id="pricing" className="relative bg-[var(--bg-canvas)] px-6 py-24 lg:px-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="surface-card relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50/70 px-8 py-16 text-center dark:from-[#121422] dark:via-[#0F111A] dark:to-indigo-950/35 md:px-14"
      >
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
          Start Hiring Smarter
        </p>
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
          Build a faster, bias-audited hiring pipeline today.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 dark:text-slate-400">
          Create your first multi-industry job requisition in 30 seconds and evaluate candidates
          with transparent, evidence-backed AI.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3.5 sm:flex-row">
          <button
            onClick={() => navigate("/register")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
          >
            Get Started Free <ArrowRight size={16} />
          </button>
          <button
            onClick={() => navigate("/login")}
            className="surface-card rounded-xl px-7 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-indigo-500/40 dark:text-slate-200"
          >
            Recruiter Sign In
          </button>
        </div>
      </motion.div>
    </section>
  );
};

export default CTASection;
