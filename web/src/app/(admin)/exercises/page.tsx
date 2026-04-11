import { Plus, Search } from "lucide-react";

const exercises = [
  { name: "Bench Press", korean: "벤치 프레스", bodyPart: "CHEST", equipment: "BARBELL" },
  { name: "Deadlift", korean: "데드리프트", bodyPart: "BACK", equipment: "BARBELL" },
  { name: "Pull Up", korean: "풀업", bodyPart: "BACK", equipment: "BODYWEIGHT" },
  { name: "Squat", korean: "스쿼트", bodyPart: "LEGS", equipment: "BARBELL" },
  { name: "Shoulder Press", korean: "숄더 프레스", bodyPart: "SHOULDERS", equipment: "DUMBBELL" },
];

const bodyPartColor: Record<string, string> = {
  CHEST: "bg-accent text-background",
  BACK: "bg-accent text-background",
  LEGS: "bg-info/20 text-info",
  SHOULDERS: "bg-warning/20 text-warning",
  ARMS: "bg-accent-muted text-accent",
};

export default function ExercisesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Exercise Database</h1>
          <p className="mt-1 text-text-secondary">
            <span className="font-medium text-text-primary">324</span> exercises
            <span className="ml-2 inline-flex items-center gap-1 text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Live in library
            </span>
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-background hover:bg-accent-hover transition-colors">
          <Plus className="h-4 w-4" />
          Add Exercise
        </button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search exercises..."
            className="h-10 w-full rounded-lg border border-border bg-surface pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
        </div>
        <select className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none">
          <option>Body Part</option>
          <option>Chest</option>
          <option>Back</option>
          <option>Legs</option>
          <option>Shoulders</option>
          <option>Arms</option>
        </select>
        <select className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none">
          <option>Equipment</option>
          <option>Barbell</option>
          <option>Dumbbell</option>
          <option>Bodyweight</option>
          <option>Machine</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
              <th className="px-4 py-3 font-medium">GIF</th>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Korean Name</th>
              <th className="px-4 py-3 font-medium">Body Part</th>
              <th className="px-4 py-3 font-medium">Equipment</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {exercises.map((ex) => (
              <tr
                key={ex.name}
                className="border-b border-border/50 text-text-secondary hover:bg-surface-hover/50 transition-colors"
              >
                <td className="px-4 py-4">
                  <div className="h-12 w-12 rounded-lg bg-surface-hover" />
                </td>
                <td className="px-4 py-4 font-medium text-text-primary">{ex.name}</td>
                <td className="px-4 py-4">{ex.korean}</td>
                <td className="px-4 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${bodyPartColor[ex.bodyPart] ?? ""}`}>
                    {ex.bodyPart}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <span className="rounded border border-border px-2 py-0.5 text-xs">{ex.equipment}</span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-hover transition-colors">
                      Edit
                    </button>
                    <button className="text-xs font-medium text-danger hover:text-danger/80 transition-colors">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between border-t border-border px-4 py-3">
          <p className="text-sm text-text-muted">Showing 1-10 of 324 exercises</p>
          <div className="flex items-center gap-1">
            <button className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover">‹</button>
            <button className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-background">1</button>
            <button className="rounded-lg px-3 py-1.5 text-sm text-text-secondary hover:bg-surface-hover">2</button>
            <button className="rounded-lg px-3 py-1.5 text-sm text-text-secondary hover:bg-surface-hover">3</button>
            <button className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover">›</button>
          </div>
        </div>
      </div>
    </div>
  );
}
