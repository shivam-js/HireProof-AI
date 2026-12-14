import { motion } from "framer-motion";

const steps = [
  {
    number: "01",
    title: "Create Role & AI Rubric",
    description:
      "Select any industry, paste your Job Description, and let HireProof AI generate weighted competencies.",
  },
  {
    number: "02",
    title: "Upload Candidate Resumes",
    description:
      "Drop one or multiple PDF/DOCX resumes. Our pipeline parses text, extracts metrics, and builds vector embeddings.",
  },
  {
    number: "03",
    title: "Verify Claims & Citations",
    description:
      "Inspect weighted rubric scores backed by verbatim resume quotes, GitHub/portfolio proof, and Blind Mode.",
  },
  {
    number: "04",
    title: "Compare & Interview",
    description:
      "Compare top finalists on a 5-axis radar chart, use tailored interview questions, and send invites in one click.",
  },
];

const HowItWorksSection = () => {
  return (
    <section
      id="how-it-works"
      className="border-t border-slate-200/80 bg-white/60 px-6 py-24 dark:border-white/8 dark:bg-[#0B0D15]/70 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
            How It Works
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
            From job requisition to confident hire in four steps.
          </h2>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="surface-card rounded-2xl p-6 transition hover:border-indigo-500/40"
            >
              <span className="font-mono-num gradient-brand-text text-3xl font-extrabold opacity-75">
                {step.number}
              </span>
              <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
