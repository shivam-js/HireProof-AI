import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const CTASection = () => {
  const navigate = useNavigate();

  return (
    <section id="pricing" className="relative bg-[#09090B] px-6 py-24 text-white lg:px-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-indigo-500/25 bg-gradient-to-br from-[#111114] via-[#13131A] to-indigo-950/30 px-8 py-16 text-center shadow-2xl md:px-14"
      >
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-400">
          Start Hiring Smarter
        </p>
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          Build a faster, bias-audited hiring pipeline today.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base text-zinc-400">
          Create your first multi-industry job requisition in 30 seconds and evaluate candidates
          with transparent, evidence-backed AI.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3.5 sm:flex-row">
          <button
            onClick={() => navigate("/register")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
          >
            Get Started Free <ArrowRight size={16} />
          </button>
          <button
            onClick={() => navigate("/login")}
            className="rounded-xl border border-white/12 bg-white/5 px-7 py-3.5 text-sm font-semibold text-zinc-200 transition hover:bg-white/10"
          >
            Recruiter Sign In
          </button>
        </div>
      </motion.div>
    </section>
  );
};

export default CTASection;
