// Convert "H:MM:SS" or "M:SS" to total seconds
export function timeToSeconds(time: string): number {
  const parts = time.split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

// Convert seconds to "H:MM:SS"
export function secondsToTime(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.round(s % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

// Marathon pace per mile from finish time
export function marathonPacePerMile(goalTimeStr: string): number {
  return timeToSeconds(goalTimeStr) / 26.2;
}

// Get various training paces from marathon goal pace (seconds/mile)
export function trainingPaces(goalTimeStr: string) {
  const mp = marathonPacePerMile(goalTimeStr);
  return {
    easy: { min: mp * 1.15, max: mp * 1.30, label: "Easy" },
    long: { min: mp * 1.05, max: mp * 1.20, label: "Long Run" },
    tempo: { min: mp * 0.93, max: mp * 0.97, label: "Tempo" },
    interval: { min: mp * 0.85, max: mp * 0.90, label: "Interval" },
    marathon: { min: mp * 0.98, max: mp * 1.02, label: "Marathon Pace" },
  };
}

// Format pace range as "M:SS - M:SS /mi"
export function formatPaceRange(minSec: number, maxSec: number): string {
  return `${secondsToTime(Math.round(minSec))} - ${secondsToTime(Math.round(maxSec))} /mi`;
}

// Estimate a reasonable marathon goal from current weekly mileage and experience
export function estimateGoalTime(weeklyMileage: number, experience: string): string {
  // Rough heuristics based on mileage and experience
  let baseMinutes: number;
  if (weeklyMileage >= 50) baseMinutes = 210; // 3:30
  else if (weeklyMileage >= 40) baseMinutes = 230; // 3:50
  else if (weeklyMileage >= 30) baseMinutes = 255; // 4:15
  else if (weeklyMileage >= 20) baseMinutes = 280; // 4:40
  else baseMinutes = 310; // 5:10

  if (experience === "advanced") baseMinutes -= 20;
  if (experience === "beginner") baseMinutes += 20;

  const h = Math.floor(baseMinutes / 60);
  const m = baseMinutes % 60;
  return `${h}:${String(m).padStart(2, "0")}:00`;
}

// Get pace description for a workout type given a goal time
export function getPaceDescription(type: string, goalTimeStr: string): string {
  if (!goalTimeStr) {
    const descriptions: Record<string, string> = {
      easy: "Conversational pace — you can chat easily",
      tempo: "Comfortably hard — can speak in short phrases",
      intervals: "Hard effort — short bursts with recovery",
      long: "Easy to moderate — sustainable for the distance",
      rest: "Rest day",
      cross: "Cross-training (bike, swim, yoga, etc.)",
      race: "Race effort!",
    };
    return descriptions[type] || "Easy effort";
  }
  const paces = trainingPaces(goalTimeStr);
  switch (type) {
    case "easy": return formatPaceRange(paces.easy.min, paces.easy.max);
    case "tempo": return formatPaceRange(paces.tempo.min, paces.tempo.max);
    case "intervals": return formatPaceRange(paces.interval.min, paces.interval.max);
    case "long": return formatPaceRange(paces.long.min, paces.long.max);
    case "rest": return "Rest day";
    case "cross": return "Cross-training";
    case "race": return formatPaceRange(paces.marathon.min, paces.marathon.max);
    default: return "Easy effort";
  }
}
