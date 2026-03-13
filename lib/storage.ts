import fs from "fs";
import path from "path";
import { TrainingData } from "./types";

const DATA_PATH = path.join(process.cwd(), "data", "training-data.json");

export function readData(): TrainingData {
  try {
    const raw = fs.readFileSync(DATA_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { profile: null, plan: null, completedRuns: [] };
  }
}

export function writeData(data: TrainingData): void {
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
}
