export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <div className="flex rounded-lg border border-border bg-surface p-0.5">
          {["7D", "30D", "90D", "1Y"].map((period, i) => (
            <button
              key={period}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                i === 0 ? "bg-accent text-background" : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">DAU</p>
          <p className="mt-2 text-3xl font-bold">342</p>
          <p className="mt-1 text-sm text-text-secondary">today</p>
          <div className="mt-3 flex items-end gap-1">
            {[40, 50, 35, 60, 45, 55, 70].map((h, i) => (
              <div key={i} className="h-8 w-full rounded-sm bg-accent/30" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Workout Completion Rate</p>
          <p className="mt-2 text-3xl font-bold">78.4%</p>
          <div className="mt-3 h-2 rounded-full bg-border">
            <div className="h-full w-[78%] rounded-full bg-accent" />
          </div>
          <p className="mt-2 text-sm text-text-secondary">+2.1% from last week</p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Avg Session Duration</p>
          <p className="mt-2 text-3xl font-bold">54 min</p>
          <p className="mt-1 text-sm text-text-secondary">Target: 60 min session</p>
          <p className="mt-2 text-sm text-accent">+8%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">User Growth</h3>
          <p className="text-sm text-text-muted">Daily Total vs Active Users</p>
          <div className="mt-6 flex h-52 items-end justify-around gap-2 border-b border-border pb-4">
            {[30, 35, 28, 40, 50, 55, 65].map((h, i) => (
              <div key={i} className="flex w-full flex-col items-center gap-1">
                <div className="w-full max-w-[32px] rounded-t bg-accent" style={{ height: `${h * 2}px` }} />
                <span className="text-[10px] text-text-muted">
                  {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"][i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">AI API Usage</h3>
          <p className="text-sm text-text-muted">Claude API calls · Est. cost: $12.40</p>
          <div className="mt-6 space-y-4">
            {[
              { label: "Text Synthesis", calls: "12,402", pct: 100 },
              { label: "Workout Planning", calls: "8,211", pct: 66 },
              { label: "Voice Feedback", calls: "3,109", pct: 25 },
              { label: "Image Analysis", calls: "1,022", pct: 8 },
            ].map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-xs font-medium uppercase tracking-wider text-text-muted">{item.label}</span>
                  <span className="font-medium">{item.calls} calls</span>
                </div>
                <div className="h-2 rounded-full bg-border">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">Top Exercises</h3>
          <table className="mt-4 w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-text-muted">
                <th className="pb-2 font-medium">Exercise Name</th>
                <th className="pb-2 font-medium">Category</th>
                <th className="pb-2 font-medium">Completion</th>
                <th className="pb-2 font-medium">Trending</th>
              </tr>
            </thead>
            <tbody className="text-text-secondary">
              {[
                { name: "HIIT Core Shred", cat: "Cardio", comp: "8,402", trend: "↑ 12%", up: true },
                { name: "Kettlebell Power", cat: "Strength", comp: "6,110", trend: "↑ 8%", up: true },
                { name: "Sunset Vinyasa", cat: "Yoga", comp: "4,821", trend: "↓ 2%", up: false },
                { name: "Barbell Back Squat", cat: "Basics", comp: "3,902", trend: "↑ 15%", up: true },
              ].map((item) => (
                <tr key={item.name} className="border-t border-border/50">
                  <td className="py-3 font-medium text-text-primary">{item.name}</td>
                  <td className="py-3">{item.cat}</td>
                  <td className="py-3">{item.comp}</td>
                  <td className={`py-3 font-medium ${item.up ? "text-accent" : "text-danger"}`}>{item.trend}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">User Retention</h3>
          <div className="mt-4 space-y-3">
            {[
              { week: "Week 1", pct: 100 },
              { week: "Week 2", pct: 72 },
              { week: "Week 3", pct: 58 },
              { week: "Week 4", pct: 45 },
              { week: "Week 5", pct: 38 },
            ].map((item) => (
              <div key={item.week} className="flex items-center gap-3">
                <span className="w-14 text-sm text-text-muted">{item.week}</span>
                <div className="flex-1 h-6 rounded bg-border overflow-hidden">
                  <div
                    className="h-full rounded bg-gradient-to-r from-accent to-accent-hover"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
                <span className="w-10 text-right text-sm font-medium">{item.pct}%</span>
              </div>
            ))}
          </div>
          <div className="mt-6 border-t border-border pt-4 text-right">
            <p className="text-xs text-text-muted">LTV Projection</p>
            <p className="text-2xl font-bold">$482.00</p>
          </div>
        </div>
      </div>
    </div>
  );
}
