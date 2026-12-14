import { motion } from "framer-motion";

const PALETTE = [
  { stroke: "#6366f1", fill: "rgba(99, 102, 241, 0.18)" },
  { stroke: "#10b981", fill: "rgba(16, 185, 129, 0.18)" },
  { stroke: "#f59e0b", fill: "rgba(245, 158, 11, 0.18)" },
];

const AXES = [
  { key: "match", label: "Role Match" },
  { key: "rubric", label: "Rubric Avg" },
  { key: "semantic", label: "Semantic Fit" },
  { key: "proof", label: "Verification" },
  { key: "impact", label: "Impact Signals" },
];

const getCandidateMetrics = (c) => {
  const match = Number(c.matchScore || c.aiScore || 0);
  const rubric =
    c.rubricScores?.length > 0
      ? Math.round(c.rubricScores.reduce((s, r) => s + (r.score || 0), 0) / c.rubricScores.length)
      : Number(c.aiScore || 0);
  const semantic = Number(c.semanticSimilarity || Math.min(95, match));
  const proof = Number(c.authenticityAnalysis?.authenticityScore || (c.githubAnalysis?.verified ? 80 : 50));
  const impact = Math.min(100, 45 + (c.quantifiedImpact?.length || 0) * 14);
  return [match, rubric, semantic, proof, impact];
};

const RadarComparisonChart = ({ candidates = [], blindMode = false }) => {
  if (candidates.length === 0) return null;

  const size = 280;
  const center = size / 2;
  const maxRadius = 96;
  const levels = [25, 50, 75, 100];

  const pointFor = (axisIdx, value) => {
    const angle = (Math.PI * 2 * axisIdx) / AXES.length - Math.PI / 2;
    const r = (Math.max(10, Math.min(100, value)) / 100) * maxRadius;
    return [center + r * Math.cos(angle), center + r * Math.sin(angle)];
  };

  return (
    <div className="flex flex-col items-center gap-4 lg:flex-row lg:items-center lg:justify-between">
      <svg width={size} height={size} className="overflow-visible">
        {/* Concentric grid polygons */}
        {levels.map((lvl) => {
          const pts = AXES.map((_, idx) => pointFor(idx, lvl).join(",")).join(" ");
          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="text-zinc-200 dark:text-zinc-800"
            />
          );
        })}

        {/* Axis lines & labels */}
        {AXES.map((axis, idx) => {
          const [x, y] = pointFor(idx, 100);
          const [lx, ly] = pointFor(idx, 122);
          return (
            <g key={axis.key}>
              <line
                x1={center}
                y1={center}
                x2={x}
                y2={y}
                stroke="currentColor"
                strokeWidth="1"
                className="text-zinc-200 dark:text-zinc-800"
              />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-zinc-500 text-[10px] font-semibold dark:fill-zinc-400"
              >
                {axis.label}
              </text>
            </g>
          );
        })}

        {/* Candidate polygons */}
        {candidates.slice(0, 3).map((candidate, cIdx) => {
          const values = getCandidateMetrics(candidate);
          const points = values.map((val, idx) => pointFor(idx, val).join(",")).join(" ");
          const color = PALETTE[cIdx % PALETTE.length];
          return (
            <motion.polygon
              key={candidate._id}
              points={points}
              fill={color.fill}
              stroke={color.stroke}
              strokeWidth="2"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: cIdx * 0.08 }}
            />
          );
        })}
      </svg>

      {/* Legend */}
      <div className="flex-1 space-y-2.5">
        {candidates.slice(0, 3).map((c, idx) => {
          const color = PALETTE[idx % PALETTE.length];
          const displayName = blindMode
            ? `Candidate #${c._id.slice(-4).toUpperCase()}`
            : c.candidateName || "Unnamed Candidate";
          return (
            <div
              key={c._id}
              className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 dark:border-white/10 dark:bg-zinc-900/70"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: color.stroke }}
                />
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {displayName}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {c.industry || "General"} • {c.hiringRecommendation || "Analyzed"}
                  </p>
                </div>
              </div>
              <span className="font-mono-num text-sm font-bold text-zinc-900 dark:text-white">
                {c.matchScore || c.aiScore || 0}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RadarComparisonChart;
