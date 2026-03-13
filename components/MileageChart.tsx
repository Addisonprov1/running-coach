"use client";

interface MileageChartProps {
  weeks: { weekNumber: number; planned: number; actual: number; phase: string }[];
  currentWeek: number;
}

const phaseBarColors: Record<string, string> = {
  base: "bg-blue-400",
  build: "bg-amber-400",
  peak: "bg-orange-400",
  taper: "bg-emerald-400",
  race_week: "bg-rose-400",
};

export default function MileageChart({ weeks, currentWeek }: MileageChartProps) {
  const maxMileage = Math.max(...weeks.map((w) => Math.max(w.planned, w.actual)), 1);

  return (
    <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
      <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-5">
        Weekly Mileage
      </h3>
      <div className="flex items-end gap-1.5 h-40">
        {weeks.map((w) => {
          const plannedH = (w.planned / maxMileage) * 100;
          const actualH = (w.actual / maxMileage) * 100;
          const isCurrent = w.weekNumber === currentWeek;

          return (
            <div
              key={w.weekNumber}
              className={`flex-1 flex flex-col items-center gap-1 group relative transition-opacity ${
                isCurrent ? "opacity-100" : "opacity-60 hover:opacity-100"
              }`}
            >
              <div className="w-full flex items-end gap-px h-32">
                <div
                  className="flex-1 bg-stone-200 rounded-t transition-all"
                  style={{ height: `${plannedH}%` }}
                />
                {w.actual > 0 && (
                  <div
                    className={`flex-1 rounded-t transition-all ${phaseBarColors[w.phase] || "bg-blue-400"}`}
                    style={{ height: `${actualH}%` }}
                  />
                )}
              </div>
              <span className={`text-[9px] font-medium ${isCurrent ? "text-blue-600 font-bold" : "text-stone-400"}`}>
                {w.weekNumber}
              </span>

              {/* Tooltip */}
              <div className="absolute bottom-full mb-2 hidden group-hover:block bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs whitespace-nowrap z-10 shadow-lg">
                <div className="font-semibold text-stone-700">Week {w.weekNumber} — <span className="capitalize">{w.phase.replace("_", " ")}</span></div>
                <div className="text-stone-400">Planned: {w.planned}mi</div>
                {w.actual > 0 && <div className="text-emerald-600 font-medium">Actual: {w.actual}mi</div>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex gap-4 mt-4 text-[11px] text-stone-400 font-medium">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-stone-200 rounded inline-block" /> Planned</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-blue-400 rounded inline-block" /> Actual</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-amber-400 rounded inline-block" /> Build</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-orange-400 rounded inline-block" /> Peak</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-emerald-400 rounded inline-block" /> Taper</span>
      </div>
    </div>
  );
}
