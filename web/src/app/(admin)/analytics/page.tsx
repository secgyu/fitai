"use client";

import { db } from "@/lib/firebase";
import { collection, getDocs, Timestamp } from "firebase/firestore";
import { useEffect, useState } from "react";

interface DailyCount {
  date: string;
  count: number;
}

export default function AnalyticsPage() {
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalSessions, setTotalSessions] = useState(0);
  const [totalPosts, setTotalPosts] = useState(0);
  const [signupsByDay, setSignupsByDay] = useState<DailyCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [usersSnap, sessionsSnap, postsSnap] = await Promise.all([
          getDocs(collection(db, "users")),
          getDocs(collection(db, "sessions")),
          getDocs(collection(db, "posts")),
        ]);

        setTotalUsers(usersSnap.size);
        setTotalSessions(sessionsSnap.size);
        setTotalPosts(postsSnap.size);

        const dayMap = new Map<string, number>();
        usersSnap.docs.forEach((d) => {
          const ts = d.data().createdAt as Timestamp | undefined;
          if (ts) {
            const date = ts.toDate().toISOString().split("T")[0];
            dayMap.set(date, (dayMap.get(date) ?? 0) + 1);
          }
        });

        const sorted = [...dayMap.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .slice(-14)
          .map(([date, count]) => ({ date, count }));
        setSignupsByDay(sorted);
      } catch (err) {
        console.error("Analytics fetch error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const maxSignup = Math.max(...signupsByDay.map((d) => d.count), 1);

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-border bg-surface" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Analytics</h1>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Total Users</p>
          <p className="mt-2 text-3xl font-bold">{totalUsers.toLocaleString()}</p>
          <p className="mt-1 text-sm text-text-secondary">registered accounts</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Total Sessions</p>
          <p className="mt-2 text-3xl font-bold">{totalSessions.toLocaleString()}</p>
          <p className="mt-1 text-sm text-text-secondary">workout sessions</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Total Posts</p>
          <p className="mt-2 text-3xl font-bold">{totalPosts.toLocaleString()}</p>
          <p className="mt-1 text-sm text-text-secondary">community posts</p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-6">
        <h3 className="text-lg font-semibold">User Signups</h3>
        <p className="text-sm text-text-muted">Last 14 days</p>
        {signupsByDay.length === 0 ? (
          <p className="mt-8 text-center text-text-muted">데이터가 없습니다</p>
        ) : (
          <div className="mt-6 flex h-52 items-end gap-2">
            {signupsByDay.map((day) => (
              <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs font-medium text-text-primary">{day.count}</span>
                <div
                  className="w-full max-w-[32px] rounded-t bg-accent transition-all"
                  style={{ height: `${(day.count / maxSignup) * 160}px`, minHeight: "4px" }}
                />
                <span className="text-[9px] text-text-muted">{day.date.slice(5)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">Summary</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between border-b border-border/50 pb-3">
              <dt className="text-text-muted">Avg Workouts / User</dt>
              <dd className="font-medium text-text-primary">
                {totalUsers > 0 ? (totalSessions / totalUsers).toFixed(1) : "0"}
              </dd>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-3">
              <dt className="text-text-muted">Avg Posts / User</dt>
              <dd className="font-medium text-text-primary">
                {totalUsers > 0 ? (totalPosts / totalUsers).toFixed(1) : "0"}
              </dd>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-3">
              <dt className="text-text-muted">Total Registrations (14d)</dt>
              <dd className="font-medium text-text-primary">{signupsByDay.reduce((sum, d) => sum + d.count, 0)}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">Quick Stats</h3>
          <div className="mt-4 space-y-4">
            {[
              { label: "Users", value: totalUsers, maxVal: Math.max(totalUsers, totalSessions, totalPosts) },
              { label: "Sessions", value: totalSessions, maxVal: Math.max(totalUsers, totalSessions, totalPosts) },
              { label: "Posts", value: totalPosts, maxVal: Math.max(totalUsers, totalSessions, totalPosts) },
            ].map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-muted">{item.label}</span>
                  <span className="font-medium">{item.value.toLocaleString()}</span>
                </div>
                <div className="h-2 rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: item.maxVal > 0 ? `${(item.value / item.maxVal) * 100}%` : "0%" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
