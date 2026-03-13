import { TrainingPlan, CompletedRun, ReadinessResult } from "./types";

function weekOfDate(startDate: string, date: string): number {
  const start = new Date(startDate);
  const d = new Date(date);
  const diff = Math.floor((d.getTime() - start.getTime()) / (7 * 86400000));
  return diff + 1;
}

export function calculateReadiness(
  plan: TrainingPlan,
  completedRuns: CompletedRun[]
): ReadinessResult {
  const factors: ReadinessResult["factors"] = [];
  const now = new Date();
  const currentWeekNum = weekOfDate(plan.startDate, now.toISOString().split("T")[0]);

  // 1. Workout completion rate (30 points)
  const pastWeeks = plan.weeks.filter((w) => w.weekNumber <= currentWeekNum);
  const totalPlannedRuns = pastWeeks.reduce(
    (sum, w) => sum + w.days.filter((d) => d.type !== "rest" && d.type !== "cross").length,
    0
  );
  const completionRate = totalPlannedRuns > 0 ? Math.min(1, completedRuns.length / totalPlannedRuns) : 0;
  const completionScore = Math.round(completionRate * 30);
  factors.push({
    label: "Workout Completion",
    score: completionScore,
    maxScore: 30,
    detail: `${completedRuns.length}/${totalPlannedRuns} planned runs completed (${Math.round(completionRate * 100)}%)`,
  });

  // 2. Long run progression (25 points)
  const longRunMilestones = [10, 14, 16, 18, 20];
  const longestRun = completedRuns.reduce((max, r) => Math.max(max, r.distance), 0);
  const milestonesHit = longRunMilestones.filter((m) => longestRun >= m).length;
  const expectedMilestones = Math.min(
    longRunMilestones.length,
    Math.floor((currentWeekNum / plan.totalWeeks) * longRunMilestones.length)
  );
  const longRunRate = expectedMilestones > 0 ? Math.min(1, milestonesHit / expectedMilestones) : (milestonesHit > 0 ? 1 : 0);
  const longRunScore = Math.round(longRunRate * 25);
  factors.push({
    label: "Long Run Progress",
    score: longRunScore,
    maxScore: 25,
    detail: `Longest run: ${longestRun}mi. Milestones hit: ${milestonesHit}/${longRunMilestones.length} (${longRunMilestones.map((m) => `${m}mi`).join(", ")})`,
  });

  // 3. Weekly mileage consistency (20 points)
  const weeklyMileage: Record<number, number> = {};
  for (const run of completedRuns) {
    const wk = weekOfDate(plan.startDate, run.date);
    weeklyMileage[wk] = (weeklyMileage[wk] || 0) + run.distance;
  }
  const completedWeekNums = Object.keys(weeklyMileage).map(Number).filter((w) => w < currentWeekNum);
  let consistencyRate = 0;
  if (completedWeekNums.length > 0) {
    const hittingTarget = completedWeekNums.filter((wk) => {
      const planned = plan.weeks.find((w) => w.weekNumber === wk);
      if (!planned) return false;
      return weeklyMileage[wk] >= planned.totalMileage * 0.7;
    }).length;
    consistencyRate = hittingTarget / completedWeekNums.length;
  }
  const consistencyScore = Math.round(consistencyRate * 20);
  factors.push({
    label: "Mileage Consistency",
    score: consistencyScore,
    maxScore: 20,
    detail: `${Math.round(consistencyRate * 100)}% of completed weeks hit 70%+ of target mileage`,
  });

  // 4. Training weeks completed (15 points)
  const weeksWithRuns = new Set(completedRuns.map((r) => weekOfDate(plan.startDate, r.date))).size;
  const expectedWeeks = Math.max(1, currentWeekNum - 1);
  const weeksCoverage = Math.min(1, weeksWithRuns / expectedWeeks);
  const weeksScore = Math.round(weeksCoverage * 15);
  factors.push({
    label: "Training Consistency",
    score: weeksScore,
    maxScore: 15,
    detail: `Ran in ${weeksWithRuns} of ${expectedWeeks} weeks so far`,
  });

  // 5. Recent activity (10 points) — did you run in the last 7 days?
  const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000).toISOString().split("T")[0];
  const recentRuns = completedRuns.filter((r) => r.date >= sevenDaysAgo);
  const recentScore = Math.min(10, recentRuns.length * 3);
  factors.push({
    label: "Recent Activity",
    score: recentScore,
    maxScore: 10,
    detail: `${recentRuns.length} runs in the last 7 days`,
  });

  const totalScore = factors.reduce((sum, f) => sum + f.score, 0);

  return { score: totalScore, factors };
}
