"use client";

import { db } from "@/lib/firebase";
import Link from "next/link";
import type { AppUser } from "@/lib/types";
import { collection, limit, onSnapshot, orderBy, query, Timestamp } from "firebase/firestore";
import { Activity, Dumbbell, Users, Zap } from "lucide-react";
import { useEffect, useState } from "react";

interface Stats {
  totalUsers: number;
  activeToday: number;
  workoutsToday: number;
  totalSessions: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, activeToday: 0, workoutsToday: 0, totalSessions: 0 });
  const [recentUsers, setRecentUsers] = useState<(AppUser & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayTs = Timestamp.fromDate(todayStart);

    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
      setStats((prev) => ({ ...prev, totalUsers: snap.size }));
    });

    const recentQ = query(collection(db, "users"), orderBy("createdAt", "desc"), limit(5));
    const unsubRecent = onSnapshot(recentQ, (snap) => {
      setRecentUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AppUser & { id: string }));
      setLoading(false);
    });

    const unsubSessions = onSnapshot(collection(db, "sessions"), (snap) => {
      let workoutsToday = 0;
      const activeIds = new Set<string>();
      snap.docs.forEach((d) => {
        const data = d.data();
        const ts = data.createdAt as Timestamp | undefined;
        if (ts && ts.toMillis() >= todayTs.toMillis()) {
          workoutsToday++;
          activeIds.add(data.userId);
        }
      });
      setStats((prev) => ({ ...prev, totalSessions: snap.size, workoutsToday, activeToday: activeIds.size }));
    });

    return () => {
      unsubUsers();
      unsubRecent();
      unsubSessions();
    };
  }, []);

  const statCards = [
    { label: "Total Users", value: stats.totalUsers.toLocaleString(), sub: "registered", icon: Users },
    { label: "Active Today", value: stats.activeToday.toLocaleString(), sub: "users", icon: Zap },
    { label: "Workouts Today", value: stats.workoutsToday.toLocaleString(), sub: "sessions", icon: Dumbbell },
    { label: "Total Sessions", value: stats.totalSessions.toLocaleString(), sub: "all time", icon: Activity },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Dashboard Overview</h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-border bg-surface" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard Overview</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-text-muted">{stat.label}</p>
              <stat.icon className="h-5 w-5 text-accent" />
            </div>
            <p className="mt-2 text-3xl font-bold">{stat.value}</p>
            <p className="mt-1 text-sm text-text-secondary">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Recent Users</h3>
          <Link href="/users" className="text-sm font-medium text-accent hover:text-accent-hover">
            View All Users →
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                <th className="pb-3 pr-4 font-medium">Name</th>
                <th className="pb-3 pr-4 font-medium">Email</th>
                <th className="pb-3 pr-4 font-medium">Level</th>
                <th className="pb-3 pr-4 font-medium">Goal</th>
                <th className="pb-3 pr-4 font-medium">Workouts</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="text-text-secondary">
              {recentUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-text-muted">
                    등록된 유저가 없습니다
                  </td>
                </tr>
              ) : (
                recentUsers.map((user) => (
                  <tr key={user.id} className="border-b border-border/50">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-hover text-xs font-medium text-text-primary">
                          {user.displayName?.charAt(0) ?? "?"}
                        </div>
                        <span className="font-medium text-text-primary">{user.displayName ?? "—"}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4">{user.email ?? "—"}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-accent-muted px-2.5 py-0.5 text-xs font-medium text-accent">
                        {user.fitnessLevel ?? "—"}
                      </span>
                    </td>
                    <td className="py-3 pr-4">{user.goal ?? "—"}</td>
                    <td className="py-3 pr-4 font-medium text-text-primary">{user.totalWorkouts ?? 0}</td>
                    <td className="py-3 pr-4">
                      <span className={`text-xs font-medium ${user.suspended ? "text-danger" : "text-accent"}`}>
                        {user.suspended ? "Suspended" : "Active"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
