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
