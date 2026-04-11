"use client";

import { db } from "@/lib/firebase";
import type { AppUser } from "@/lib/types";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { Download, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type UserWithId = AppUser & { id: string };

const levelColor: Record<string, string> = {
  beginner: "text-text-muted",
  intermediate: "bg-accent-muted text-accent",
  pro: "bg-accent text-background",
  advanced: "bg-accent text-background",
};

const PAGE_SIZE = 10;

export default function UsersPage() {
  const [users, setUsers] = useState<UserWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as UserWithId));
      setLoading(false);
    });
    return unsub;
  }, []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        !searchQuery ||
        u.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesLevel = levelFilter === "all" || u.fitnessLevel?.toLowerCase() === levelFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && !u.suspended) ||
        (statusFilter === "inactive" && u.suspended);

      return matchesSearch && matchesLevel && matchesStatus;
    });
  }, [users, searchQuery, levelFilter, statusFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const formatDate = (ts: unknown) => {
    if (!ts || typeof ts !== "object") return "—";
    const date = (ts as { toDate: () => Date }).toDate();
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const exportCSV = () => {
    const rows = filtered.map((u) => ({
      Name: u.displayName ?? "",
      Email: u.email ?? "",
      UID: u.uid,
      Level: u.fitnessLevel ?? "",
      Goal: u.goal ?? "",
      Environment: u.env ?? "",
      Workouts: u.totalWorkouts ?? 0,
      Streak: u.currentStreak ?? 0,
      Followers: u.followerCount ?? 0,
      Following: u.followingCount ?? 0,
      Admin: u.isAdmin ? "Yes" : "No",
      Suspended: u.suspended ? "Yes" : "No",
      Joined: formatDate(u.createdAt),
    }));

    const headers = Object.keys(rows[0] ?? {});
    const escape = (v: unknown) => {
      const s = String(v ?? "");
      return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [
      headers.join(","),
      ...rows.map((r) => headers.map((h) => escape(r[h as keyof typeof r])).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fitai-users-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Users</h1>
          <p className="mt-1 text-text-secondary">{users.length.toLocaleString()} total registered users.</p>
        </div>
        <button
          onClick={exportCSV}
          disabled={filtered.length === 0}
          className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-secondary hover:bg-surface-hover disabled:opacity-40 transition-colors"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-lg border border-border bg-surface pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          value={levelFilter}
          onChange={(e) => {
            setLevelFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none"
        >
          <option value="all">All Level</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {loading ? (
          <div className="space-y-0">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 animate-pulse border-b border-border bg-surface-hover/30" />
            ))}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Level</th>
                <th className="px-4 py-3 font-medium">Goal</th>
                <th className="px-4 py-3 font-medium">Workouts</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium">Admin</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-text-muted">
                    {searchQuery ? "검색 결과가 없습니다" : "등록된 유저가 없습니다"}
                  </td>
                </tr>
              ) : (
                paged.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-border/50 text-text-secondary hover:bg-surface-hover/50 transition-colors"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-hover text-xs font-medium text-text-primary">
                          {user.displayName?.charAt(0) ?? "?"}
                        </div>
                        <p className="font-medium text-text-primary">{user.displayName ?? "—"}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4">{user.email ?? "—"}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${levelColor[user.fitnessLevel?.toLowerCase() ?? ""] ?? "text-text-muted"}`}
                      >
                        {user.fitnessLevel ?? "—"}
                      </span>
                    </td>
                    <td className="px-4 py-4">{user.goal ?? "—"}</td>
                    <td className="px-4 py-4 font-medium text-accent">{user.totalWorkouts ?? 0}</td>
                    <td className="px-4 py-4">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5">
                        {user.isAdmin && (
                          <span className="rounded-full bg-accent-muted px-2 py-0.5 text-xs font-medium text-accent">
                            Admin
                          </span>
                        )}
                        {user.suspended && (
                          <span className="rounded-full bg-danger/15 px-2 py-0.5 text-xs font-medium text-danger">
                            Suspended
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <a
                        href={`/users/${user.id}`}
                        className="rounded-lg border border-accent px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent-muted transition-colors"
                      >
                        View
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
        {!loading && filtered.length > PAGE_SIZE && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <p className="text-sm text-text-muted">
              Showing{" "}
              <span className="text-text-primary">
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)}
              </span>{" "}
              of <span className="text-text-primary">{filtered.length}</span> users
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover disabled:opacity-30"
              >
                ‹
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${p === page ? "bg-accent text-background" : "text-text-secondary hover:bg-surface-hover"}`}
                >
                  {p}
                </button>
              ))}
              {totalPages > 5 && <span className="px-1 text-text-muted">…</span>}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover disabled:opacity-30"
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
