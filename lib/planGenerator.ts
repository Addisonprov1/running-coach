import { Profile, TrainingPlan, WeekPlan, DayPlan, TrainingPhase, WorkoutType } from "./types";
import { getPaceDescription, estimateGoalTime } from "./paceCalculator";

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

function getMonday(dateStr: string): string {
  const d = new Date(dateStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().split("T")[0];
}

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function assignPhases(totalWeeks: number): TrainingPhase[] {
  if (totalWeeks <= 0) return [];
  const phases: TrainingPhase[] = [];

  // Race week is always last
  const trainingWeeks = totalWeeks - 1;

  const taperWeeks = Math.max(2, Math.round(trainingWeeks * 0.15));
  const peakWeeks = Math.max(2, Math.round(trainingWeeks * 0.20));
  const buildWeeks = Math.max(2, Math.round(trainingWeeks * 0.35));
  const baseWeeks = Math.max(1, trainingWeeks - taperWeeks - peakWeeks - buildWeeks);

  for (let i = 0; i < baseWeeks; i++) phases.push("base");
  for (let i = 0; i < buildWeeks; i++) phases.push("build");
  for (let i = 0; i < peakWeeks; i++) phases.push("peak");
  for (let i = 0; i < taperWeeks; i++) phases.push("taper");
  phases.push("race_week");

  return phases;
}

function buildWeekSchedule(
  weekNum: number,
  phase: TrainingPhase,
  targetMileage: number,
  runsPerWeek: number,
  goalTime: string,
  isCutback: boolean
): DayPlan[] {
  const days: DayPlan[] = [];

  // Determine run days based on runsPerWeek
  const runDayIndices: number[] = [];
  if (runsPerWeek >= 6) runDayIndices.push(0, 1, 2, 3, 4, 5); // Mon-Sat
  else if (runsPerWeek === 5) runDayIndices.push(0, 1, 2, 3, 5); // Mon-Thu, Sat
  else if (runsPerWeek === 4) runDayIndices.push(0, 2, 3, 5); // Mon, Wed, Thu, Sat
  else runDayIndices.push(0, 3, 5); // Mon, Thu, Sat

  // Long run is always last run day (Saturday typically)
  const longRunIndex = runDayIndices[runDayIndices.length - 1];

  // Allocate mileage
  const longRunPct = phase === "taper" ? 0.30 : 0.30;
  const longRunDist = Math.round(targetMileage * longRunPct * 10) / 10;
  const remaining = targetMileage - longRunDist;
  const otherRuns = runDayIndices.length - 1;
  const avgOther = otherRuns > 0 ? remaining / otherRuns : 0;

  // Determine workout types for the week
  const workoutSlots: { index: number; type: WorkoutType; distance: number }[] = [];

  for (let i = 0; i < runDayIndices.length; i++) {
    const dayIdx = runDayIndices[i];
    if (dayIdx === longRunIndex) {
      workoutSlots.push({ index: dayIdx, type: "long", distance: longRunDist });
      continue;
    }

    let type: WorkoutType = "easy";
    let dist = Math.round(avgOther * 10) / 10;

    if (phase === "build" || phase === "peak") {
      // Add a tempo mid-week and intervals if enough days
      if (i === 1 && runsPerWeek >= 4) {
        type = "tempo";
        dist = Math.round(avgOther * 0.9 * 10) / 10;
      } else if (i === 2 && runsPerWeek >= 5 && phase === "peak") {
        type = "intervals";
        dist = Math.round(avgOther * 0.8 * 10) / 10;
      }
    }

    if (phase === "taper") {
      // Keep some tempo but shorter
      if (i === 1 && runsPerWeek >= 4) {
        type = "tempo";
        dist = Math.round(avgOther * 0.7 * 10) / 10;
      }
    }

    workoutSlots.push({ index: dayIdx, type, distance: dist });
  }

  for (let d = 0; d < 7; d++) {
    const slot = workoutSlots.find((s) => s.index === d);
    if (slot) {
      let notes = "";
      if (slot.type === "tempo") notes = "Warm up 1mi easy, tempo effort, cool down 1mi easy";
      if (slot.type === "intervals") notes = "Warm up 1mi, 6-8x800m at interval pace w/ 400m jog recovery, cool down 1mi";
      if (slot.type === "long") notes = isCutback ? "Cutback week — shorter long run" : "Keep it conversational. Walk breaks are fine.";
      if (slot.type === "easy") notes = "Easy effort. Focus on form and recovery.";

      if (phase === "race_week" && slot.type === "long") {
        days.push({
          day: DAY_NAMES[d],
          type: "race",
          distance: 26.2,
          paceDescription: getPaceDescription("race", goalTime),
          notes: "RACE DAY! Trust your training. Start conservative.",
        });
      } else {
        days.push({
          day: DAY_NAMES[d],
          type: slot.type,
          distance: slot.distance,
          paceDescription: getPaceDescription(slot.type, goalTime),
          notes,
        });
      }
    } else {
      // Rest or cross-training
      const isSunday = d === 6;
      days.push({
        day: DAY_NAMES[d],
        type: isSunday ? "rest" : (d === 4 && runsPerWeek <= 4 ? "cross" : "rest"),
        distance: 0,
        paceDescription: d === 4 && runsPerWeek <= 4 ? "30-45 min cross-training" : "Full rest — recover!",
        notes: "",
      });
    }
  }

  return days;
}

export function generatePlan(profile: Profile): TrainingPlan {
  const today = new Date().toISOString().split("T")[0];
  const startDate = getMonday(today);
  const totalDays = daysBetween(startDate, profile.marathonDate);
  const totalWeeks = Math.max(4, Math.floor(totalDays / 7));

  const goalTime = profile.goalTime || estimateGoalTime(profile.currentWeeklyMileage, profile.experienceLevel);
  const phases = assignPhases(totalWeeks);

  // Calculate weekly mileage progression
  const startMileage = profile.currentWeeklyMileage;
  const peakMultiplier = profile.experienceLevel === "beginner" ? 1.5 : profile.experienceLevel === "intermediate" ? 1.7 : 1.9;
  const peakMileage = Math.min(startMileage * peakMultiplier, 60);

  const weeks: WeekPlan[] = [];

  for (let w = 0; w < phases.length; w++) {
    const phase = phases[w];
    let targetMileage: number;

    // Progressive mileage based on phase
    const progress = w / Math.max(1, phases.length - 1);
    const baseTopeakWeeks = phases.filter((p) => p === "base" || p === "build" || p === "peak").length;
    const buildProgress = Math.min(1, w / Math.max(1, baseTopeakWeeks));

    if (phase === "base") {
      targetMileage = startMileage + (peakMileage - startMileage) * 0.3 * buildProgress * 3;
    } else if (phase === "build") {
      targetMileage = startMileage + (peakMileage - startMileage) * (0.5 + buildProgress * 0.3);
    } else if (phase === "peak") {
      targetMileage = peakMileage;
    } else if (phase === "taper") {
      const taperWeeks = phases.filter((p) => p === "taper").length;
      const taperIdx = w - phases.indexOf("taper");
      const taperPct = 1 - ((taperIdx + 1) / taperWeeks) * 0.5;
      targetMileage = peakMileage * taperPct;
    } else {
      // race week
      targetMileage = peakMileage * 0.3 + 26.2;
    }

    // Cutback every 4th week (reduce 20%)
    const isCutback = phase !== "taper" && phase !== "race_week" && (w + 1) % 4 === 0;
    if (isCutback) targetMileage *= 0.8;

    targetMileage = Math.round(targetMileage);

    // Cap long run at 22 miles
    const maxLongRun = 22;
    const longRunEst = targetMileage * 0.3;
    if (longRunEst > maxLongRun) {
      targetMileage = Math.round(maxLongRun / 0.3);
    }

    const dayPlans = buildWeekSchedule(
      w + 1,
      phase,
      targetMileage,
      profile.runsPerWeek,
      goalTime,
      isCutback
    );

    const actualMileage = Math.round(dayPlans.reduce((sum, d) => sum + d.distance, 0) * 10) / 10;

    weeks.push({
      weekNumber: w + 1,
      phase,
      totalMileage: actualMileage,
      isCutback,
      days: dayPlans,
    });
  }

  return {
    startDate,
    raceDate: profile.marathonDate,
    totalWeeks,
    weeks,
  };
}
