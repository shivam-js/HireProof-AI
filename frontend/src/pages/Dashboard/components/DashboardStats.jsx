import { useEffect, useState } from "react";
import { Users, Briefcase, UserCheck, TrendingUp } from "lucide-react";
import { getAllCandidates } from "../../../services/candidateService";
import { getJobs } from "../../../services/jobService";

const DashboardStats = () => {
  const [stats, setStats] = useState({
    totalCandidates: 0,
    activeJobs: 0,
    shortlisted: 0,
    avgMatch: 0,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [candRes, jobsRes] = await Promise.all([
          getAllCandidates(),
          getJobs().catch(() => ({ jobs: [] })),
        ]);

        const candidates = candRes.candidates || [];
        const jobs = jobsRes.jobs || [];

        const shortlisted = candidates.filter(
          (c) => c.recruitmentStatus === "Shortlisted"
        ).length;

        const avgMatch =
          candidates.length > 0
            ? Math.round(
                candidates.reduce((s, c) => s + (c.matchScore || c.aiScore || 0), 0) /
                  candidates.length
              )
            : 0;

        setStats({
          totalCandidates: candidates.length,
          activeJobs: jobs.filter((j) => j.status === "Active").length,
          shortlisted,
          avgMatch,
        });
      } catch (err) {
        console.error("Dashboard stats error:", err);
      }
    };

    loadStats();
  }, []);

  const cards = [
    {
      title: "Candidates Screened",
      value: stats.totalCandidates,
      sub: "AI-evaluated profiles",
      icon: Users,
      accent: "text-indigo-500 bg-indigo-500/10",
    },
    {
      title: "Active Requisitions",
      value: stats.activeJobs,
      sub: "Multi-industry open roles",
      icon: Briefcase,
      accent: "text-violet-500 bg-violet-500/10",
    },
    {
      title: "Shortlisted Talent",
      value: stats.shortlisted,
      sub: "Interview-ready candidates",
      icon: UserCheck,
      accent: "text-emerald-500 bg-emerald-500/10",
    },
    {
      title: "Avg Rubric Match",
      value: `${stats.avgMatch}%`,
      sub: "Weighted + semantic fit",
      icon: TrendingUp,
      accent: "text-amber-500 bg-amber-500/10",
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-indigo-500/30 dark:border-white/8 dark:bg-[#111114]"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {card.title}
                </p>
                <h3 className="font-mono-num mt-2 text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                  {card.value}
                </h3>
                <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                  {card.sub}
                </p>
              </div>
              <div className={`rounded-xl p-2.5 ${card.accent}`}>
                <Icon size={20} />
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default DashboardStats;
