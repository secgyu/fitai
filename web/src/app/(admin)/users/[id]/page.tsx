"use client";

import { db } from "@/lib/firebase";
import type { AppUser } from "@/lib/types";
import { collection, deleteDoc, doc, getDoc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { Activity, ArrowLeft, Calendar, Dumbbell, Loader2, ShieldBan, ShieldCheck, Target, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [user, setUser] = useState<AppUser | null>(null);
  const [sessionCount, setSessionCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const snap = await getDoc(doc(db, "users", id));
        if (snap.exists()) setUser(snap.data() as AppUser);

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

  const handleToggleSuspend = async () => {
    if (!id || !user) return;
    const next = !user.suspended;
    const msg = next ? "이 유저를 정지하시겠습니까? 앱 접근이 제한됩니다." : "이 유저의 정지를 해제하시겠습니까?";
    if (!confirm(msg)) return;

    setActionLoading(true);
    try {
      await updateDoc(doc(db, "users", id), { suspended: next });
      setUser((prev) => (prev ? { ...prev, suspended: next } : prev));
    } catch (err) {
      console.error("Suspend error:", err);
      alert("처리에 실패했습니다.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (!confirm("정말 이 유저를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) return;
    if (!confirm("유저의 Firestore 데이터가 영구 삭제됩니다. 계속하시겠습니까?")) return;

    setActionLoading(true);
    try {
      await deleteDoc(doc(db, "users", id));
      router.replace("/users");
    } catch (err) {
      console.error("Delete error:", err);
      alert("삭제에 실패했습니다.");
      setActionLoading(false);
    }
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

  const isSuspended = !!user.suspended;

  return (
    <div className="space-y-6">
      <Link
        href="/users"
        className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Users
      </Link>

      {isSuspended && (
        <div className="flex items-center gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <ShieldBan className="h-4 w-4" />이 유저는 현재 정지 상태입니다.
        </div>
      )}

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-text-primary ${isSuspended ? "bg-danger/20" : "bg-surface-hover"}`}
          >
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
              {isSuspended && (
                <span className="rounded-full bg-danger/15 px-2.5 py-0.5 text-xs font-medium text-danger">
                  Suspended
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleToggleSuspend}
            disabled={actionLoading || user.isAdmin}
            title={user.isAdmin ? "관리자는 정지할 수 없습니다" : ""}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-40 ${
              isSuspended
                ? "border-accent text-accent hover:bg-accent-muted"
                : "border-warning text-warning hover:bg-warning/10"
            }`}
          >
            {isSuspended ? <ShieldCheck className="h-4 w-4" /> : <ShieldBan className="h-4 w-4" />}
            {isSuspended ? "Unsuspend" : "Suspend"}
          </button>
          <button
            onClick={handleDelete}
            disabled={actionLoading || user.isAdmin}
            title={user.isAdmin ? "관리자는 삭제할 수 없습니다" : ""}
            className="flex items-center gap-2 rounded-lg bg-danger px-4 py-2 text-sm font-medium text-white hover:bg-danger/80 disabled:opacity-40 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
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
              <dt className="text-text-muted">Suspended</dt>
              <dd className={`font-medium ${isSuspended ? "text-danger" : "text-text-primary"}`}>
                {isSuspended ? "Yes" : "No"}
              </dd>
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
