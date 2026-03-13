"use client";

interface ReadinessGaugeProps {
  score: number;
  factors: { label: string; score: number; maxScore: number; detail: string }[];
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-600";
  if (score >= 60) return "text-amber-500";
  if (score >= 40) return "text-orange-500";
  return "text-rose-500";
}

function getStrokeColor(score: number): string {
  if (score >= 80) return "#16a34a";
  if (score >= 60) return "#d97706";
  if (score >= 40) return "#ea580c";
  return "#dc2626";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "Race Ready";
  if (score >= 60) return "On Track";
  if (score >= 40) return "Needs Work";
  return "Behind";
}

function getBarColor(score: number, max: number): string {
  const pct = score / max;
  if (pct >= 0.8) return "bg-emerald-500";
  if (pct >= 0.6) return "bg-amber-400";
  if (pct >= 0.4) return "bg-orange-400";
  return "bg-rose-400";
}

function getBarBg(score: number, max: number): string {
  const pct = score / max;
  if (pct >= 0.8) return "bg-emerald-100";
  if (pct >= 0.6) return "bg-amber-100";
  if (pct >= 0.4) return "bg-orange-100";
  return "bg-rose-100";
}

export default function ReadinessGauge({ score, factors }: ReadinessGaugeProps) {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
      <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-5">
        Race Readiness
      </h3>
      <div className="flex items-center gap-6">
        <div className="relative w-28 h-28 flex-shrink-0">
          <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#f5f5f4" strokeWidth="8" />
            <circle
              cx="50" cy="50" r="45" fill="none"
              stroke={getStrokeColor(score)}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-bold ${getScoreColor(score)}`}>{score}</span>
            <span className="text-[10px] text-stone-400 font-medium uppercase tracking-wide">
              {getScoreLabel(score)}
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-3">
          {factors.map((f) => (
            <div key={f.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-stone-600 font-medium">{f.label}</span>
                <span className="text-stone-400 tabular-nums">{f.score}/{f.maxScore}</span>
              </div>
              <div className={`h-2 rounded-full overflow-hidden ${getBarBg(f.score, f.maxScore)}`}>
                <div
                  className={`h-full rounded-full transition-all duration-700 ${getBarColor(f.score, f.maxScore)}`}
                  style={{ width: `${Math.max(2, (f.score / f.maxScore) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
