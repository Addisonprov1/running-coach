"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import MileageChart from "@/components/MileageChart";
import { getPlan, getRuns, addRun } from "@/lib/clientStorage";
import { TrainingPlan, CompletedRun } from "@/lib/types";

const feelingStyles: Record<string, string> = {
  great: "bg-emerald-100 text-emerald-700",
  good: "bg-blue-100 text-blue-700",
  okay: "bg-stone-100 text-stone-600",
  tough: "bg-amber-100 text-amber-700",
  bad: "bg-rose-100 text-rose-700",
};

export default function ProgressPage() {
  const [runs, setRuns] = useState<CompletedRun[]>([]);
  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    distance: "", duration: "", feeling: "good", notes: "",
  });

  useEffect(() => {
    setPlan(getPlan());
    setRuns(getRuns());
    setLoading(false);
  }, []);

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const newRun = addRun({
      date: form.date, distance: Number(form.distance), duration: form.duration,
      feeling: form.feeling as CompletedRun["feeling"], notes: form.notes,
    });
    setRuns([...runs, newRun]);
    setForm({ date: new Date().toISOString().split("T")[0], distance: "", duration: "", feeling: "good", notes: "" });
    setShowForm(false);
    setSaving(false);
  };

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

  const weekOfDate = (dateStr: string): number => {
    const start = new Date(plan.startDate);
    const d = new Date(dateStr);
    return Math.floor((d.getTime() - start.getTime()) / (7 * 86400000)) + 1;
  };

  const actualByWeek: Record<number, number> = {};
  for (const run of runs) { const wk = weekOfDate(run.date); actualByWeek[wk] = (actualByWeek[wk] || 0) + run.distance; }

  const currentWeekNum = weekOfDate(new Date().toISOString().split("T")[0]);
  const chartWeeks = plan.weeks.map((w) => ({
    weekNumber: w.weekNumber, planned: w.totalMileage,
    actual: Math.round((actualByWeek[w.weekNumber] || 0) * 10) / 10, phase: w.phase,
  }));
  const totalLogged = runs.reduce((s, r) => s + r.distance, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Progress</h1>
          <p className="text-stone-400 text-sm">{runs.length} runs &middot; {Math.round(totalLogged * 10) / 10} miles logged</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow-sm ${
            showForm ? "bg-stone-200 text-stone-600 hover:bg-stone-300" : "bg-emerald-600 text-white hover:bg-emerald-500"
          }`}>
          {showForm ? "Cancel" : "+ Log Run"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleLog} className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Date</label>
              <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Distance (mi)</label>
              <input type="number" required min={0.1} step={0.1} placeholder="5.0" value={form.distance}
                onChange={(e) => setForm({ ...form, distance: e.target.value })} className="w-full text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Duration</label>
              <input type="text" placeholder="45:00" value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })} className="w-full text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Feeling</label>
              <select value={form.feeling} onChange={(e) => setForm({ ...form, feeling: e.target.value })} className="w-full text-sm">
                <option value="great">Great</option><option value="good">Good</option>
                <option value="okay">Okay</option><option value="tough">Tough</option><option value="bad">Bad</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-500 mb-1">Notes (optional)</label>
            <input type="text" placeholder="How the run went..." value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full text-sm" />
          </div>
          <button type="submit" disabled={saving}
            className="px-6 py-2.5 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 rounded-xl text-sm font-semibold text-white shadow-sm">
            {saving ? "Saving..." : "Save Run"}
          </button>
        </form>
      )}

      <MileageChart weeks={chartWeeks} currentWeek={currentWeekNum} />

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-stone-100">
          <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider">Run Log</h3>
        </div>
        {runs.length === 0 ? (
          <div className="p-10 text-center text-stone-400 text-sm">No runs logged yet. Click &quot;+ Log Run&quot; to get started!</div>
        ) : (
          <div className="divide-y divide-stone-100">
            {[...runs].reverse().map((run) => (
              <div key={run.id} className="px-4 py-3.5 flex items-center justify-between hover:bg-stone-50 transition-colors">
                <div>
                  <div className="text-sm font-medium text-stone-800">
                    {new Date(run.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                  </div>
                  {run.notes && <div className="text-xs text-stone-400 mt-0.5">{run.notes}</div>}
                </div>
                <div className="flex items-center gap-5 text-sm">
                  <div><span className="font-bold text-lg text-stone-800">{run.distance}</span><span className="text-stone-400 ml-1 text-xs">mi</span></div>
                  {run.duration && <div className="text-stone-400 tabular-nums">{run.duration}</div>}
                  <span className={`text-[11px] px-2.5 py-1 rounded-full font-semibold capitalize ${feelingStyles[run.feeling] || "bg-stone-100 text-stone-500"}`}>
                    {run.feeling}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
