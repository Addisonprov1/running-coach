export type ExperienceLevel = "beginner" | "intermediate" | "advanced";
export type WorkoutType = "easy" | "tempo" | "intervals" | "long" | "rest" | "cross" | "race";
export type TrainingPhase = "base" | "build" | "peak" | "taper" | "race_week";
export type Feeling = "great" | "good" | "okay" | "tough" | "bad";

export interface Profile {
  marathonDate: string;
  goalTime: string; // "HH:MM:SS" or empty
  currentWeeklyMileage: number;
  longestRecentRun: number;
  runsPerWeek: number; // 3-6
  experienceLevel: ExperienceLevel;
}

export interface DayPlan {
  day: string;
  type: WorkoutType;
  distance: number; // miles
  paceDescription: string;
  notes: string;
}

export interface WeekPlan {
  weekNumber: number;
  phase: TrainingPhase;
  totalMileage: number;
  isCutback: boolean;
  days: DayPlan[];
}

export interface TrainingPlan {
  startDate: string;
  raceDate: string;
  totalWeeks: number;
  weeks: WeekPlan[];
}

export interface CompletedRun {
  id: string;
  date: string;
  plannedType?: WorkoutType;
  distance: number;
  duration: string; // "MM:SS" or "HH:MM:SS"
  feeling: Feeling;
  notes: string;
}

export interface TrainingData {
  profile: Profile | null;
  plan: TrainingPlan | null;
  completedRuns: CompletedRun[];
}

export interface ReadinessResult {
  score: number; // 0-100
  factors: {
    label: string;
    score: number;
    maxScore: number;
    detail: string;
  }[];
}
