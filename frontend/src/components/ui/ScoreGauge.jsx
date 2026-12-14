import { motion } from "framer-motion";

const ScoreGauge = ({ score = 0, size = 64, strokeWidth = 5, label }) => {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  const color =
    safeScore >= 80
      ? "#10b981"
      : safeScore >= 65
        ? "#6366f1"
        : safeScore >= 50
          ? "#f59e0b"
          : "#f43f5e";

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-zinc-200 dark:text-zinc-800"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        </svg>
        <span
          className="font-mono-num absolute text-xs font-bold"
          style={{ color, fontSize: size >= 72 ? "1rem" : "0.78rem" }}
        >
          {safeScore}
        </span>
      </div>
      {label && (
        <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          {label}
        </span>
      )}
    </div>
  );
};

export default ScoreGauge;
