"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import WorkoutCard from "@/components/WorkoutCard";
import { getPlan } from "@/lib/clientStorage";
import { TrainingPlan } from "@/lib/types";

const phaseStyles: Record<string, string> = {
  base: "border-blue-200 bg-blue-50/50",
  build: "border-amber-200 bg-amber-50/50",
  peak: "border-orange-200 bg-orange-50/50",
  taper: "border-emerald-200 bg-emerald-50/50",
  race_week: "border-rose-200 bg-rose-50/50",
};

const phaseBadge: Record<string, string> = {
  base: "bg-blue-100 text-blue-700",
  build: "bg-amber-100 text-amber-700",
  peak: "bg-orange-100 text-orange-700",
  taper: "bg-emerald-100 text-emerald-700",
  race_week: "bg-rose-100 text-rose-700",
};

export default function PlanPage() {
  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [expandedWeek, setExpandedWeek] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const p = getPlan();
    setPlan(p);
    if (p) {
      const today = new Date();
      const start = new Date(p.startDate);
      const weekIdx = Math.floor((today.getTime() - start.getTime()) / (7 * 86400000));
      setExpandedWeek(Math.min(Math.max(0, weekIdx), p.weeks.length - 1));
    }
    setLoading(false);
  }, []);

  if (loading) return <div className="text-center py-20 text-stone-400">Loading...</div>;

  if (!plan) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-stone-900 mb-2">No Training Plan Yet</h2>
        <p className="text-stone-500 mb-6 text-sm">Set up your profile first.</p>
        <Link href="/" className="px-6 py-2.5 bg-stone-900 text-white rounded-xl font-medium hover:bg-stone-800">Get Started</Link>
      </div>
    );
  }

  const today = new Date();
  const startDate = new Date(plan.startDate);
  const currentWeekIdx = Math.floor((today.getTime() - startDate.getTime()) / (7 * 86400000));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Training Plan</h1>
          <p className="text-stone-400 text-sm">
            {plan.totalWeeks} weeks &middot; Race: {new Date(plan.raceDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <Link href="/" className="text-sm text-blue-600 hover:text-blue-700 font-medium">Edit Profile</Link>
      </div>

      <div className="flex gap-2 mb-5 flex-wrap">
        {["base", "build", "peak", "taper", "race_week"].map((phase) => (
          <span key={phase} className={`text-[11px] px-2.5 py-1 rounded-full font-semibold capitalize ${phaseBadge[phase]}`}>
            {phase.replace("_", " ")}
          </span>
        ))}
      </div>

      <div className="space-y-2">
        {plan.weeks.map((week, idx) => {
          const isExpanded = expandedWeek === idx;
          const isCurrent = idx === currentWeekIdx;
          const isPast = idx < currentWeekIdx;

          return (
            <div key={week.weekNumber} className={`rounded-xl border-[1.5px] transition-all ${phaseStyles[week.phase]} ${isCurrent ? "ring-2 ring-blue-400 ring-offset-1" : ""}`}>
              <button onClick={() => setExpandedWeek(isExpanded ? null : idx)}
                className="w-full flex items-center justify-between p-3.5 text-left cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <span className={`text-sm font-bold ${isPast ? "text-stone-400" : "text-stone-800"}`}>Week {week.weekNumber}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize ${phaseBadge[week.phase]}`}>{week.phase.replace("_", " ")}</span>
                  {week.isCutback && <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-200 text-stone-500 font-medium">cutback</span>}
                  {isCurrent && <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-600 text-white font-semibold">current</span>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-stone-500 font-medium tabular-nums">{week.totalMileage} mi</span>
                  <span className={`transition-transform text-stone-400 text-xs ${isExpanded ? "rotate-180" : ""}`}>&#9662;</span>
                </div>
              </button>
              {isExpanded && (
                <div className="px-3.5 pb-3.5">
                  <div className="grid grid-cols-2 md:grid-cols-7 gap-2">
                    {week.days.map((day) => (
                      <WorkoutCard key={day.day} day={day.day} type={day.type} distance={day.distance}
                        paceDescription={day.paceDescription} notes={day.notes} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
