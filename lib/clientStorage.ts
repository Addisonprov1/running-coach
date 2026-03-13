import { TrainingData, Profile, CompletedRun, TrainingPlan } from "./types";

const STORAGE_KEY = "runcoach_data";

function getDefaultData(): TrainingData {
  return { profile: null, plan: null, completedRuns: [] };
}

export function loadData(): TrainingData {
  if (typeof window === "undefined") return getDefaultData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultData();
    return JSON.parse(raw);
  } catch {
    return getDefaultData();
  }
}

export function saveData(data: TrainingData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function saveProfile(profile: Profile, plan: TrainingPlan): void {
  const data = loadData();
  data.profile = profile;
  data.plan = plan;
  saveData(data);
}

export function addRun(run: Omit<CompletedRun, "id">): CompletedRun {
  const data = loadData();
  const newRun: CompletedRun = {
    ...run,
    id: `run_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
  };
  data.completedRuns.push(newRun);
  saveData(data);
  return newRun;
}

export function getRuns(): CompletedRun[] {
  return loadData().completedRuns;
}

export function getProfile() {
  const data = loadData();
  return { profile: data.profile, hasPlan: !!data.plan };
}

export function getPlan(): TrainingPlan | null {
  return loadData().plan;
}
