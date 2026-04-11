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

export type ReportStatus = "pending" | "reviewed" | "resolved" | "dismissed";
export type ReportReason = "spam" | "harassment" | "inappropriate" | "other";
export type ReportTargetType = "user" | "post" | "comment";

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: ReportTargetType;
  targetId: string;
  targetPreview?: string;
  reason: ReportReason;
  description?: string;
  status: ReportStatus;
  resolvedBy?: string;
  resolvedAt?: unknown;
  createdAt: unknown;
}
