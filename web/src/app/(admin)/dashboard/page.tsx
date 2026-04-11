import { Activity, Dumbbell, Users, Zap } from "lucide-react";

const stats = [
  { label: "Total Users", value: "1,284", sub: "+24 today", icon: Users, color: "text-accent" },
  { label: "Active Today", value: "342", sub: "26.6% DAU", icon: Zap, color: "text-accent" },
  { label: "Workouts Today", value: "891", sub: "+12% vs yesterday", icon: Dumbbell, color: "text-accent" },
  { label: "AI Calls Today", value: "456", sub: "Claude API usage", icon: Activity, color: "text-accent" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard Overview</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-text-muted">{stat.label}</p>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <p className="mt-2 text-3xl font-bold">{stat.value}</p>
            <p className="mt-1 text-sm text-text-secondary">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">New Signups</h3>
              <p className="text-sm text-text-muted">User growth in the last 14 days</p>
            </div>
          </div>
          <div className="mt-8 flex h-48 items-end justify-around gap-2">
            {[30, 25, 35, 28, 40, 45, 38, 50, 55, 48, 60, 65, 70, 75].map((h, i) => (
              <div key={i} className="w-full max-w-[24px] rounded-t bg-accent/30" style={{ height: `${h}%` }}>
                <div className="w-full rounded-t bg-accent" style={{ height: "40%" }} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">Workout Distribution</h3>
          <p className="text-sm text-text-muted">Sessions by muscle group</p>
          <div className="mt-8 space-y-4">
            {[
              { group: "Chest", pct: 28 },
              { group: "Back", pct: 24 },
              { group: "Legs", pct: 20 },
              { group: "Shoulders", pct: 16 },
              { group: "Arms", pct: 12 },
            ].map((item) => (
              <div key={item.group} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">{item.group}</span>
                  <span className="font-medium">{item.pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-border">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Recent Users</h3>
          <a href="/users" className="text-sm font-medium text-accent hover:text-accent-hover">
            View All Users →
          </a>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                <th className="pb-3 pr-4 font-medium">Avatar + Name</th>
                <th className="pb-3 pr-4 font-medium">Email</th>
                <th className="pb-3 pr-4 font-medium">Joined</th>
                <th className="pb-3 pr-4 font-medium">Workouts</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="text-text-secondary">
              {[
                {
                  name: "Marcus Thorne",
                  email: "m.thorne@example.com",
                  joined: "May 12, 2024",
                  workouts: 142,
                  active: true,
                },
                {
                  name: "Sarah Jenkins",
                  email: "sarah.j@fitness.co",
                  joined: "May 11, 2024",
                  workouts: 89,
                  active: true,
                },
                {
                  name: "David Miller",
                  email: "dmiller@webmail.io",
                  joined: "May 10, 2024",
                  workouts: 214,
                  active: false,
                },
              ].map((user) => (
                <tr key={user.email} className="border-b border-border/50">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-hover text-xs font-medium text-text-primary">
                        {user.name.charAt(0)}
                      </div>
                      <span className="font-medium text-text-primary">{user.name}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4">{user.email}</td>
                  <td className="py-3 pr-4">{user.joined}</td>
                  <td className="py-3 pr-4 font-medium text-text-primary">{user.workouts}</td>
                  <td className="py-3 pr-4">
                    <span className={`text-xs font-medium ${user.active ? "text-accent" : "text-text-muted"}`}>
                      {user.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
