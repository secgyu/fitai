"use client";

import { db } from "@/lib/firebase";
import type { AppUser } from "@/lib/types";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { Activity, ArrowLeft, Calendar, Dumbbell, Loader2, Target } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<AppUser | null>(null);
  const [sessionCount, setSessionCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const snap = await getDoc(doc(db, "users", id));
        if (snap.exists()) {
          setUser(snap.data() as AppUser);
        }

        const sessionsSnap = await getDocs(query(collection(db, "sessions"), where("userId", "==", id)));
        setSessionCount(sessionsSnap.size);
      } catch (err) {
        console.error("User detail fetch error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const formatDate = (ts: unknown) => {
    if (!ts || typeof ts !== "object") return "—";
    const date = (ts as { toDate: () => Date }).toDate();
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-4">
        <Link
          href="/users"
          className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Users
        </Link>
        <p className="text-text-muted">유저를 찾을 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/users"
        className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Users
      </Link>

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-hover text-xl font-bold text-text-primary">
            {user.displayName?.charAt(0) ?? "?"}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{user.displayName ?? "—"}</h1>
            <p className="text-text-secondary">{user.email ?? "—"}</p>
            <div className="mt-1 flex items-center gap-2">
              {user.fitnessLevel && (
                <span className="rounded-full bg-accent-muted px-2.5 py-0.5 text-xs font-medium text-accent">
                  {user.fitnessLevel}
                </span>
              )}
              {user.isAdmin && (
                <span className="rounded-full bg-warning/15 px-2.5 py-0.5 text-xs font-medium text-warning">Admin</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Dumbbell, label: "Total Workouts", value: String(sessionCount) },
          { icon: Target, label: "Goal", value: user.goal ?? "—" },
          { icon: Calendar, label: "Joined", value: formatDate(user.createdAt) },
          { icon: Activity, label: "Streak", value: `${user.currentStreak ?? 0} days` },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2 text-text-muted">
              <item.icon className="h-4 w-4" />
              <span className="text-xs font-medium uppercase tracking-wider">{item.label}</span>
            </div>
            <p className="mt-2 text-xl font-bold">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">Profile Info</h3>
          <dl className="mt-4 space-y-3 text-sm">
            {[
              { dt: "Email", dd: user.email ?? "—" },
              { dt: "Fitness Level", dd: user.fitnessLevel ?? "—" },
              { dt: "Environment", dd: user.env ?? "—" },
              { dt: "Goal", dd: user.goal ?? "—" },
              { dt: "Age", dd: user.age ? String(user.age) : "—" },
              { dt: "Height", dd: user.height ? `${user.height} cm` : "—" },
              { dt: "Weight", dd: user.weight ? `${user.weight} kg` : "—" },
              { dt: "Equipment", dd: user.equipment?.length ? user.equipment.join(", ") : "—" },
              { dt: "Followers", dd: String(user.followerCount ?? 0) },
              { dt: "Following", dd: String(user.followingCount ?? 0) },
            ].map((item) => (
              <div key={item.dt} className="flex justify-between border-b border-border/50 pb-3">
                <dt className="text-text-muted">{item.dt}</dt>
                <dd className="font-medium text-text-primary">{item.dd}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">Account Details</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between border-b border-border/50 pb-3">
              <dt className="text-text-muted">UID</dt>
              <dd className="font-mono text-xs text-text-primary">{user.uid}</dd>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-3">
              <dt className="text-text-muted">Admin</dt>
              <dd className="font-medium text-text-primary">{user.isAdmin ? "Yes" : "No"}</dd>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-3">
              <dt className="text-text-muted">Current Streak</dt>
              <dd className="font-medium text-text-primary">{user.currentStreak ?? 0} days</dd>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-3">
              <dt className="text-text-muted">Longest Streak</dt>
              <dd className="font-medium text-text-primary">{user.longestStreak ?? 0} days</dd>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-3">
              <dt className="text-text-muted">Created At</dt>
              <dd className="font-medium text-text-primary">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
