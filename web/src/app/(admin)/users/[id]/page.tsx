import { Activity, ArrowLeft, Calendar, Dumbbell, Target } from "lucide-react";
import Link from "next/link";

export default function UserDetailPage() {
  return (
    <div className="space-y-6">
      <Link
        href="/users"
        className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Users
      </Link>

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-hover text-xl font-bold text-text-primary">
            J
          </div>
          <div>
            <h1 className="text-2xl font-bold">Jake Kim</h1>
            <p className="text-text-secondary">jake.k@gmail.com</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="rounded-full bg-accent-muted px-2.5 py-0.5 text-xs font-medium text-accent">
                Intermediate
              </span>
              <span className="flex items-center gap-1 text-xs text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Active
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="rounded-lg border border-border px-4 py-2 text-sm text-text-secondary hover:bg-surface-hover transition-colors">
            Suspend
          </button>
          <button className="rounded-lg bg-danger px-4 py-2 text-sm font-medium text-white hover:bg-danger/80 transition-colors">
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Dumbbell, label: "Total Workouts", value: "124" },
          { icon: Target, label: "Goal", value: "Muscle Gain" },
          { icon: Calendar, label: "Joined", value: "Oct 12, 2023" },
          { icon: Activity, label: "Last Active", value: "2 hours ago" },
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
              { dt: "Email", dd: "jake.k@gmail.com" },
              { dt: "Fitness Level", dd: "Intermediate" },
              { dt: "Environment", dd: "Gym" },
              { dt: "Goal", dd: "Muscle Gain" },
              { dt: "ID", dd: "#4021" },
            ].map((item) => (
              <div key={item.dt} className="flex justify-between border-b border-border/50 pb-3">
                <dt className="text-text-muted">{item.dt}</dt>
                <dd className="font-medium text-text-primary">{item.dd}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">Recent Activity</h3>
          <div className="mt-4 space-y-4">
            {[
              { action: "Completed Chest Day workout", time: "2 hours ago" },
              { action: "Updated profile photo", time: "1 day ago" },
              { action: "Completed Back & Biceps workout", time: "2 days ago" },
              { action: "Created a new post", time: "3 days ago" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <span className="h-2 w-2 flex-shrink-0 rounded-full bg-accent" />
                <span className="flex-1 text-text-secondary">{item.action}</span>
                <span className="text-xs text-text-muted">{item.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
