import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Sparkles, Sun, Moon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const Navbar = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  return (
    <motion.nav
      initial={{ y: -32, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="fixed left-0 top-0 z-50 w-full border-b border-slate-200/80 bg-white/75 backdrop-blur-xl dark:border-white/8 dark:bg-[#07080F]/75"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5 lg:px-10">
        <div
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex cursor-pointer items-center gap-2.5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-md shadow-indigo-500/25">
            <Sparkles size={16} />
          </div>
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            HireProof <span className="text-indigo-600 dark:text-indigo-400">AI</span>
          </h1>
        </div>

        <div className="hidden items-center gap-8 md:flex">
          <a
            href="#features"
            className="text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-white"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-white"
          >
            How It Works
          </a>
          <a
            href="#ai-screening"
            className="text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-white"
          >
            AI Verification
          </a>
          <a
            href="#about"
            className="text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-white"
          >
            About
          </a>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100/80 text-slate-700 transition hover:border-indigo-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
          >
            {theme === "dark" ? (
              <Sun size={16} className="text-amber-400" />
            ) : (
              <Moon size={16} className="text-indigo-600" />
            )}
          </button>

          <button
            onClick={() => navigate("/login")}
            className="hidden rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5 sm:block"
          >
            Sign In
          </button>

          <button
            onClick={() => navigate("/register")}
            className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            Start Hiring Free
          </button>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
