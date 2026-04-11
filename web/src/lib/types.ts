export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  fitnessLevel: string | null;
  goal: string | null;
  env: string | null;
  equipment: string[];
  age: number | null;
  height: number | null;
  weight: number | null;
  isAdmin: boolean;
  suspended?: boolean;
  currentStreak: number;
  longestStreak: number;
  lastWorkoutDate: string | null;
  totalWorkouts: number;
  followerCount: number;
  followingCount: number;
  createdAt: unknown;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoURL?: string;
  content: string;
  imageURLs?: string[];
  likes: string[];
  bookmarks: string[];
  commentCount: number;
  createdAt: unknown;
}

export interface Session {
  id: string;
  userId: string;
  routineName: string;
  exercises: SessionExercise[];
  duration: number;
  totalVolume: number;
  createdAt: unknown;
}

export interface SessionExercise {
  name: string;
  sets: { weight: number; reps: number }[];
}

export interface Exercise {
  id: string;
  name: string;
  koreanName?: string;
  bodyPart: string;
  equipment: string;
  gifUrl?: string;
  target?: string;
  secondaryMuscles?: string[];
  instructions?: string[];
}
