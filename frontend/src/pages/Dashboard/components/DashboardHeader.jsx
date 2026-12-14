import { Menu, Search } from "lucide-react";
import { useAuth } from "../../../hooks/useAuth";

const DashboardHeader = ({ setIsSidebarOpen, onOpenCommand }) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 px-5 py-4 backdrop-blur-xl dark:border-white/8 dark:bg-[#07080F]/80 lg:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="rounded-xl border border-zinc-200 p-2 text-zinc-600 dark:border-white/10 dark:text-zinc-300 lg:hidden"
          >
            <Menu size={20} />
          </button>

          <div>
            <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white sm:text-xl">
              Welcome back{user?.fullName ? `, ${user.fullName.split(" ")[0]}` : user?.name ? `, ${user.name}` : ""}
            </h2>
            <p className="hidden text-xs text-zinc-500 dark:text-zinc-400 sm:block">
              Multi-industry AI screening, rubric verification, and blind hiring workspace.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onOpenCommand && (
            <button
              onClick={onOpenCommand}
              className="flex items-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-500 transition hover:border-indigo-500/40 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:text-white"
            >
              <Search size={14} />
              <span className="hidden sm:inline">Quick Command</span>
              <kbd className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                Ctrl K
              </kbd>
            </button>
          )}

          <div className="hidden rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-xs font-medium text-zinc-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 md:block">
            {user?.email || "Recruiter Account"}
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
