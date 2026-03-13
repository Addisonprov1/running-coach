"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import WorkoutCard from "@/components/WorkoutCard";
import ReadinessGauge from "@/components/ReadinessGauge";
import { getPlan, getRuns } from "@/lib/clientStorage";
import { calculateReadiness } from "@/lib/readinessScore";
import { TrainingPlan, CompletedRun, ReadinessResult } from "@/lib/types";

const phaseDescriptions: Record<string, string> = {
  base: "Building your aerobic foundation",
  build: "Adding speed work and increasing mileage",
  peak: "Highest volume — you're getting strong",
  taper: "Backing off to arrive fresh on race day",
  race_week: "Trust the training. You're ready.",
};

const phaseBadgeLight: Record<string, string> = {
  base: "bg-blue-100 text-blue-700",
  build: "bg-amber-100 text-amber-700",
  peak: "bg-orange-100 text-orange-700",
  taper: "bg-emerald-100 text-emerald-700",
  race_week: "bg-rose-100 text-rose-700",
};

export default function DashboardPage() {
  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [runs, setRuns] = useState<CompletedRun[]>([]);
  const [readiness, setReadiness] = useState<ReadinessResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const p = getPlan();
    const r = getRuns();
    setPlan(p);
    setRuns(r);
    if (p) setReadiness(calculateReadiness(p, r));
    setLoading(false);
  }, []);

  if (loading) return <div className="text-center py-20 text-stone-400">Loading...</div>;

  if (!plan) {
    return (
      <div className="text-center py-20">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-stone-100 mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#78716c" strokeWidth="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        </div>
        <h2 className="text-xl font-bold text-stone-900 mb-2">No Training Plan Yet</h2>
        <p className="text-stone-500 mb-6 text-sm">Set up your profile to generate a plan.</p>
        <Link href="/" className="px-6 py-2.5 bg-stone-900 text-white rounded-xl font-medium hover:bg-stone-800 shadow-sm">Get Started</Link>
      </div>
    );
  }

  const today = new Date();
  const startDate = new Date(plan.startDate);
  const weekIndex = Math.floor((today.getTime() - startDate.getTime()) / (7 * 86400000));
  const currentWeek = plan.weeks[Math.min(Math.max(0, weekIndex), plan.weeks.length - 1)];
  const todayDayName = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][today.getDay()];
  const todayWorkout = currentWeek.days.find((d) => d.day === todayDayName);
  const daysUntilRace = Math.ceil((new Date(plan.raceDate).getTime() - Date.now()) / 86400000);
  const totalLoggedMileage = Math.round(runs.reduce((s, r) => s + r.distance, 0) * 10) / 10;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { value: daysUntilRace, label: "Days to Race", color: "text-blue-600" },
          { value: `Wk ${currentWeek.weekNumber}`, label: `of ${plan.totalWeeks}`, color: "text-violet-600" },
          { value: runs.length, label: "Runs Logged", color: "text-emerald-600" },
          { value: totalLoggedMileage, label: "Miles Logged", color: "text-orange-600" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl p-4 border border-stone-200 text-center shadow-sm">
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-[11px] text-stone-400 uppercase tracking-wider mt-1 font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm flex items-center gap-3">
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${phaseBadgeLight[currentWeek.phase]}`}>
          {currentWeek.phase.replace("_", " ")}{currentWeek.isCutback && " · cutback"}
        </span>
        <span className="text-sm text-stone-600">{phaseDescriptions[currentWeek.phase] || "Keep going!"}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
          <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">Today&apos;s Workout</h3>
          {todayWorkout ? (
            <WorkoutCard day={todayWorkout.day} type={todayWorkout.type} distance={todayWorkout.distance}
              paceDescription={todayWorkout.paceDescription} notes={todayWorkout.notes} isToday />
          ) : (
            <p className="text-stone-400 text-sm">No workout data for today.</p>
          )}
          <Link href="/progress" className="block mt-4 text-center py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-sm font-semibold text-white transition-colors shadow-sm">
            Log a Run
          </Link>
        </div>
        {readiness && <ReadinessGauge score={readiness.score} factors={readiness.factors} />}
      </div>

      <div>
        <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">
          This Week &mdash; {currentWeek.totalMileage} miles planned
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-7 gap-2">
          {currentWeek.days.map((day) => (
            <WorkoutCard key={day.day} day={day.day} type={day.type} distance={day.distance}
              paceDescription={day.paceDescription} notes={day.notes} isToday={day.day === todayDayName} />
          ))}
        </div>
      </div>
    </div>
  );
}
