export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
  targetMuscle: string;
  note?: string;
}

export interface Workout {
  title: string;
  focusArea: string;
  estimatedMinutes: number;
  difficulty: "Easy" | "Moderate" | "Hard";
  warmup: string[];
  exercises: Exercise[];
  cooldown: string;
  aiTip: string;
}

export interface SetLog {
  setNumber: number;
  weight: number;
  reps: number;
  completed: boolean;
}

export interface ExerciseLog {
  name: string;
  targetMuscle: string;
  sets: SetLog[];
}

export type Mood = "terrible" | "bad" | "okay" | "good" | "great";

export interface SessionResult {
  durationSeconds: number;
  totalVolume: number;
  totalSets: number;
  estimatedCalories: number;
  exercises: ExerciseLog[];
  mood?: Mood;
  note?: string;
}

export interface UserProfile {
  goal: string;
  fitnessLevel: string;
  env: string;
  equipment: string[];
  age: number;
  height: number;
  weight: number;
  preferredDuration: number;
  displayName?: string;
}
