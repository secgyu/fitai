import { Save } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-text-secondary">Manage admin preferences and app configuration.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">General</h3>
          <div className="mt-4 space-y-4">
            <div>
              <label className="text-sm font-medium text-text-secondary">App Name</label>
              <input
                type="text"
                defaultValue="FitAI"
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-text-secondary">Support Email</label>
              <input
                type="email"
                defaultValue="support@fitai.app"
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-text-secondary">App Version</label>
              <input
                type="text"
                defaultValue="1.0.0"
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">API Configuration</h3>
          <div className="mt-4 space-y-4">
            <div>
              <label className="text-sm font-medium text-text-secondary">Claude API Key</label>
              <input
                type="password"
                defaultValue="sk-ant-xxxxxxxxxxxx"
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-text-secondary">Daily API Limit</label>
              <input
                type="number"
                defaultValue="50000"
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-primary">Maintenance Mode</p>
                <p className="text-xs text-text-muted">Disable app access for all users</p>
              </div>
              <button className="relative h-6 w-11 rounded-full bg-border transition-colors">
                <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-text-muted transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-background hover:bg-accent-hover transition-colors">
          <Save className="h-4 w-4" />
          Save Changes
        </button>
      </div>
    </div>
  );
}
