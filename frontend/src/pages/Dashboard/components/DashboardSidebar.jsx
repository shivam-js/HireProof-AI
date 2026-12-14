import {
  X,
  LayoutDashboard,
  Briefcase,
  Users,
  UserCheck,
  FileBarChart2,
  ShieldAlert,
  LogOut,
  Sun,
  Moon,
  Sparkles,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { useTheme } from "../../../context/ThemeContext";

const DashboardSidebar = ({ isSidebarOpen, setIsSidebarOpen }) => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => {
    logout();
    setIsSidebarOpen(false);
    navigate("/login", { replace: true });
  };

  const navItemClass = ({ isActive }) =>
    `flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
      isActive
        ? "bg-indigo-500/12 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400 border border-indigo-500/20"
        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-zinc-100 border border-transparent"
    }`;

  return (
    <>
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-68 flex-col border-r border-slate-200/80 bg-white/95 backdrop-blur-xl transition-transform duration-300 dark:border-white/8 dark:bg-[#0B0D14]/95 lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-5 dark:border-white/8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-md shadow-indigo-500/25">
              <Sparkles size={18} />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
                HireProof AI
              </h1>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Talent Intelligence
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsSidebarOpen(false)}
            className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 dark:border-white/10 dark:text-zinc-400 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 p-3.5">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Workspace
          </p>

          <NavLink
            to="/dashboard"
            end
            className={navItemClass}
            onClick={() => setIsSidebarOpen(false)}
          >
            <LayoutDashboard size={18} />
            Overview
          </NavLink>

          <NavLink
            to="/dashboard/jobs"
            className={navItemClass}
            onClick={() => setIsSidebarOpen(false)}
          >
            <Briefcase size={18} />
            Job Requisitions
          </NavLink>

          <NavLink
            to="/dashboard/candidates"
            className={navItemClass}
            onClick={() => setIsSidebarOpen(false)}
          >
            <Users size={18} />
            Talent Pipeline
          </NavLink>

          <NavLink
            to="/dashboard/shortlisted"
            className={navItemClass}
            onClick={() => setIsSidebarOpen(false)}
          >
            <UserCheck size={18} />
            Shortlisted
          </NavLink>

          <NavLink
            to="/dashboard/reports"
            className={navItemClass}
            onClick={() => setIsSidebarOpen(false)}
          >
            <FileBarChart2 size={18} />
            Reports &amp; Export
          </NavLink>

          {user?.role === "admin" && (
            <NavLink
              to="/admin"
              className={navItemClass}
              onClick={() => setIsSidebarOpen(false)}
            >
              <ShieldAlert size={18} className="text-rose-500" />
              Admin Panel
            </NavLink>
          )}
        </nav>

        <div className="space-y-2 border-t border-zinc-200 p-3.5 dark:border-white/8">
          <button
            onClick={toggleTheme}
            className="flex w-full items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-white/8 dark:bg-white/4 dark:text-zinc-300 dark:hover:bg-white/8"
          >
            <span className="flex items-center gap-2.5">
              {theme === "dark" ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-indigo-500" />}
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </span>
            <span className="rounded-md bg-zinc-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              {theme}
            </span>
          </button>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default DashboardSidebar;
