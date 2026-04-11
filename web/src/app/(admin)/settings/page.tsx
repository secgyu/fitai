"use client";

import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { CheckCircle, Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";

interface AppSettings {
  appName: string;
  supportEmail: string;
  appVersion: string;
  dailyApiLimit: number;
  maintenanceMode: boolean;
}

const DEFAULTS: AppSettings = {
  appName: "FitAI",
  supportEmail: "support@fitai.app",
  appVersion: "1.0.0",
  dailyApiLimit: 50000,
  maintenanceMode: false,
};

const SETTINGS_DOC = doc(db, "config", "appSettings");

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDoc(SETTINGS_DOC);
        if (snap.exists()) {
          setSettings({ ...DEFAULTS, ...snap.data() } as AppSettings);
        }
      } catch (err) {
        console.error("Settings fetch error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await setDoc(SETTINGS_DOC, settings, { merge: true });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error("Settings save error:", err);
      alert("저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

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
                value={settings.appName}
                onChange={(e) => update("appName", e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-text-secondary">Support Email</label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => update("supportEmail", e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-text-secondary">App Version</label>
              <input
                type="text"
                value={settings.appVersion}
                onChange={(e) => update("appVersion", e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="text-lg font-semibold">API Configuration</h3>
          <div className="mt-4 space-y-4">
            <div>
              <label className="text-sm font-medium text-text-secondary">Daily API Limit</label>
              <input
                type="number"
                value={settings.dailyApiLimit}
                onChange={(e) => update("dailyApiLimit", Number(e.target.value))}
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-primary">Maintenance Mode</p>
                <p className="text-xs text-text-muted">Disable app access for all users</p>
              </div>
              <button
                type="button"
                onClick={() => update("maintenanceMode", !settings.maintenanceMode)}
                className={`relative h-6 w-11 rounded-full transition-colors ${settings.maintenanceMode ? "bg-accent" : "bg-border"}`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${settings.maintenanceMode ? "left-[22px]" : "left-0.5"}`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="flex items-center gap-1.5 text-sm text-accent">
            <CheckCircle className="h-4 w-4" /> 저장 완료
          </span>
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-background hover:bg-accent-hover disabled:opacity-50 transition-colors"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Changes
        </button>
      </div>
    </div>
  );
}
