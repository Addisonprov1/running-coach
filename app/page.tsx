"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getProfile, saveProfile } from "@/lib/clientStorage";
import { generatePlan } from "@/lib/planGenerator";
import { Profile } from "@/lib/types";

export default function SetupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    marathonDate: "",
    goalTime: "",
    currentWeeklyMileage: 20,
    longestRecentRun: 8,
    runsPerWeek: 4,
    experienceLevel: "intermediate" as string,
  });

  useEffect(() => {
    const { profile } = getProfile();
    if (profile) setForm(profile);
    setLoading(false);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const profile = form as Profile;
    const plan = generatePlan(profile);
    saveProfile(profile, plan);
    router.push("/dashboard");
  };

  if (loading) return <div className="text-center py-20 text-stone-400">Loading...</div>;

  return (
    <div className="max-w-md mx-auto py-4">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-100 mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-stone-900 mb-2">Set Up Your Training</h1>
        <p className="text-stone-500 text-sm leading-relaxed">
          Tell us about your running and your race.<br/>We&apos;ll build a personalized training plan.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-5 shadow-sm">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Marathon Date</label>
            <input type="date" required value={form.marathonDate}
              onChange={(e) => setForm({ ...form, marathonDate: e.target.value })}
              className="w-full" min={new Date(Date.now() + 28 * 86400000).toISOString().split("T")[0]} />
            <p className="text-xs text-stone-400 mt-1.5">Must be at least 4 weeks away</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Goal Finish Time <span className="text-stone-400 font-normal">(optional)</span>
            </label>
            <input type="text" placeholder="e.g., 4:00:00" value={form.goalTime}
              onChange={(e) => setForm({ ...form, goalTime: e.target.value })}
              className="w-full" pattern="[0-9]{1,2}:[0-9]{2}:[0-9]{2}" />
            <p className="text-xs text-stone-400 mt-1.5">Format: H:MM:SS — leave blank to auto-estimate</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-5 shadow-sm">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Weekly Miles</label>
              <input type="number" required min={0} max={100} value={form.currentWeeklyMileage}
                onChange={(e) => setForm({ ...form, currentWeeklyMileage: Number(e.target.value) })} className="w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Longest Run (mi)</label>
              <input type="number" required min={0} max={30} step={0.5} value={form.longestRecentRun}
                onChange={(e) => setForm({ ...form, longestRecentRun: Number(e.target.value) })} className="w-full" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Runs / Week</label>
              <select value={form.runsPerWeek} onChange={(e) => setForm({ ...form, runsPerWeek: Number(e.target.value) })} className="w-full">
                <option value={3}>3 runs</option><option value={4}>4 runs</option>
                <option value={5}>5 runs</option><option value={6}>6 runs</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Experience</label>
              <select value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })} className="w-full">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving}
          className="w-full py-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 rounded-xl font-semibold text-white transition-colors shadow-sm">
          {saving ? "Generating Plan..." : "Generate Training Plan"}
        </button>
      </form>
    </div>
  );
}
