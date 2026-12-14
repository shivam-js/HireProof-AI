import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  LayoutDashboard,
  Briefcase,
  Users,
  UserCheck,
  FileBarChart2,
  ShieldAlert,
  Sun,
  Moon,
  X,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../hooks/useAuth";

const CommandPalette = ({ isOpen, setIsOpen }) => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setIsOpen]);

  const actions = [
    {
      label: "Go to Overview Dashboard",
      hint: "Analytics & Activity",
      icon: LayoutDashboard,
      run: () => navigate("/dashboard"),
    },
    {
      label: "Manage Job Requisitions",
      hint: "Create & customize AI rubrics",
      icon: Briefcase,
      run: () => navigate("/dashboard/jobs"),
    },
    {
      label: "Open Talent Pipeline",
      hint: "Upload resumes, AI search & compare",
      icon: Users,
      run: () => navigate("/dashboard/candidates"),
    },
    {
      label: "View Shortlisted Candidates",
      hint: "Interview-ready talent",
      icon: UserCheck,
      run: () => navigate("/dashboard/shortlisted"),
    },
    {
      label: "Open Reports & CSV Export",
      hint: "Conversion funnel & analytics",
      icon: FileBarChart2,
      run: () => navigate("/dashboard/reports"),
    },
    ...(user?.role === "admin"
      ? [
          {
            label: "Open Super-Admin Panel",
            hint: "Users, LLMOps & moderation",
            icon: ShieldAlert,
            run: () => navigate("/admin"),
          },
        ]
      : []),
    {
      label: `Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`,
      hint: "Toggle Obsidian / Alabaster theme",
      icon: theme === "dark" ? Sun : Moon,
      run: () => toggleTheme(),
    },
  ].filter((a) => a.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 px-4 pt-24 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-white/10 dark:bg-zinc-950"
          >
            <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3.5 dark:border-white/10">
              <Search size={18} className="text-indigo-500" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or jump to..."
                className="w-full bg-transparent text-sm text-zinc-900 placeholder-zinc-400 outline-none dark:text-white"
              />
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {actions.length === 0 ? (
                <p className="p-4 text-center text-sm text-zinc-500">No matching commands.</p>
              ) : (
                actions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.label}
                      onClick={() => {
                        action.run();
                        setIsOpen(false);
                        setQuery("");
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition hover:bg-indigo-500/10"
                    >
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-zinc-100 p-2 text-indigo-500 dark:bg-zinc-900">
                          <Icon size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {action.label}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {action.hint}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
