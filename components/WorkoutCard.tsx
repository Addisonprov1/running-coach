"use client";

interface WorkoutCardProps {
  day: string;
  type: string;
  distance: number;
  paceDescription: string;
  notes: string;
  isToday?: boolean;
}

const typeStyles: Record<string, { bg: string; accent: string; badge: string }> = {
  easy:      { bg: "bg-emerald-50 border-emerald-200", accent: "text-emerald-700", badge: "bg-emerald-100 text-emerald-700" },
  tempo:     { bg: "bg-amber-50 border-amber-200", accent: "text-amber-700", badge: "bg-amber-100 text-amber-700" },
  intervals: { bg: "bg-orange-50 border-orange-200", accent: "text-orange-700", badge: "bg-orange-100 text-orange-700" },
  long:      { bg: "bg-violet-50 border-violet-200", accent: "text-violet-700", badge: "bg-violet-100 text-violet-700" },
  rest:      { bg: "bg-stone-50 border-stone-200", accent: "text-stone-400", badge: "bg-stone-100 text-stone-500" },
  cross:     { bg: "bg-sky-50 border-sky-200", accent: "text-sky-700", badge: "bg-sky-100 text-sky-700" },
  race:      { bg: "bg-rose-50 border-rose-200", accent: "text-rose-700", badge: "bg-rose-100 text-rose-700" },
};

const typeLabels: Record<string, string> = {
  easy: "Easy",
  tempo: "Tempo",
  intervals: "Intervals",
  long: "Long Run",
  rest: "Rest",
  cross: "Cross Train",
  race: "RACE DAY",
};

export default function WorkoutCard({ day, type, distance, paceDescription, notes, isToday }: WorkoutCardProps) {
  const styles = typeStyles[type] || typeStyles.easy;

  return (
    <div
      className={`rounded-xl border-[1.5px] p-3 transition-all ${styles.bg} ${
        isToday ? "ring-2 ring-blue-500 ring-offset-2 shadow-md" : "shadow-sm"
      }`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wide">
          {day.slice(0, 3)}
          {isToday && <span className="text-blue-600 ml-1 font-semibold">Today</span>}
        </span>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${styles.badge}`}>
          {typeLabels[type] || type}
        </span>
      </div>
      {distance > 0 && (
        <div className={`text-xl font-bold mb-0.5 ${styles.accent}`}>
          {distance} <span className="text-sm font-medium opacity-60">mi</span>
        </div>
      )}
      <div className="text-[11px] text-stone-500 leading-snug">{paceDescription}</div>
      {notes && <div className="text-[11px] mt-1 text-stone-400 italic leading-snug">{notes}</div>}
    </div>
  );
}
