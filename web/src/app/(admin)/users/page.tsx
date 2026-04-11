import { Download, Search } from "lucide-react";

const users = [
  {
    name: "Jake Kim",
    id: "#4021",
    email: "jake.k@gmail.com",
    level: "Intermediate",
    goal: "Muscle Gain",
    workouts: 124,
    joined: "Oct 12, 2023",
    active: true,
  },
  {
    name: "Sarah Lee",
    id: "#3982",
    email: "s.lee@outlook.com",
    level: "Pro",
    goal: "Weight Loss",
    workouts: 218,
    joined: "Nov 02, 2023",
    active: true,
  },
  {
    name: "Mike Park",
    id: "#3911",
    email: "mike.park@fitai.com",
    level: "Beginner",
    goal: "Flexibility",
    workouts: 12,
    joined: "Dec 20, 2023",
    active: false,
  },
];

const levelColor: Record<string, string> = {
  Beginner: "text-text-muted",
  Intermediate: "bg-accent-muted text-accent",
  Pro: "bg-accent text-background",
};

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Users</h1>
          <p className="mt-1 text-text-secondary">1,284 total registered users tracking performance.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-secondary hover:bg-surface-hover transition-colors">
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Search users..."
              className="h-10 rounded-lg border border-border bg-surface pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search by name or email..."
            className="h-10 w-full rounded-lg border border-border bg-surface pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
        </div>
        <select className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none">
          <option>All Status</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
        <select className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none">
          <option>All Level</option>
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Pro</option>
        </select>
        <select className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none">
          <option>Sort by</option>
          <option>Newest</option>
          <option>Most Workouts</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
              <th className="px-4 py-3 font-medium">
                <input type="checkbox" className="rounded border-border accent-accent" />
              </th>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Level</th>
              <th className="px-4 py-3 font-medium">Goal</th>
              <th className="px-4 py-3 font-medium">Workouts</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className="border-b border-border/50 text-text-secondary hover:bg-surface-hover/50 transition-colors"
              >
                <td className="px-4 py-4">
                  <input type="checkbox" className="rounded border-border accent-accent" />
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-hover text-xs font-medium text-text-primary">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-text-primary">{user.name}</p>
                      <p className="text-xs text-text-muted">ID: {user.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">{user.email}</td>
                <td className="px-4 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${levelColor[user.level] ?? ""}`}>
                    {user.level}
                  </span>
                </td>
                <td className="px-4 py-4">{user.goal}</td>
                <td className="px-4 py-4 font-medium text-accent">{user.workouts}</td>
                <td className="px-4 py-4">{user.joined}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${user.active ? "bg-accent" : "bg-text-muted"}`} />
                    <span className={`text-xs font-medium ${user.active ? "text-accent" : "text-text-muted"}`}>
                      {user.active ? "ACTIVE" : "INACTIVE"}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <a
                    href={`/users/${user.id.replace("#", "")}`}
                    className="rounded-lg border border-accent px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent-muted transition-colors"
                  >
                    View
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between border-t border-border px-4 py-3">
          <p className="text-sm text-text-muted">
            Showing <span className="text-text-primary">1-7</span> of <span className="text-text-primary">1,284</span>{" "}
            users
          </p>
          <div className="flex items-center gap-1">
            <button className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover">‹</button>
            <button className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-background">1</button>
            <button className="rounded-lg px-3 py-1.5 text-sm text-text-secondary hover:bg-surface-hover">2</button>
            <button className="rounded-lg px-3 py-1.5 text-sm text-text-secondary hover:bg-surface-hover">3</button>
            <span className="px-1 text-text-muted">…</span>
            <button className="rounded-lg px-3 py-1.5 text-sm text-text-secondary hover:bg-surface-hover">183</button>
            <button className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover">›</button>
          </div>
        </div>
      </div>
    </div>
  );
}
