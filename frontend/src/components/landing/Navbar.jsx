import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";

const Navbar = () => {
  const navigate = useNavigate();

  return (
    <motion.nav
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed left-0 top-0 z-50 w-full border-b border-white/8 bg-[#09090B]/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <div
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex cursor-pointer items-center gap-2.5"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25">
            <Sparkles size={16} />
          </div>
          <h1 className="text-lg font-extrabold tracking-tight text-white">
            HireProof <span className="text-indigo-400">AI</span>
          </h1>
        </div>

        <div className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm font-medium text-zinc-400 transition hover:text-white">
            Features
          </a>
          <a href="#how-it-works" className="text-sm font-medium text-zinc-400 transition hover:text-white">
            How It Works
          </a>
          <a href="#ai-screening" className="text-sm font-medium text-zinc-400 transition hover:text-white">
            AI Verification
          </a>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/login")}
            className="hidden rounded-xl px-4 py-2 text-sm font-medium text-zinc-300 transition hover:text-white sm:block"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate("/register")}
            className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            Start Hiring Free
          </button>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
