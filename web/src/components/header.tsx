"use client";

import { useAuth } from "@/lib/auth-context";
import { Bell } from "lucide-react";
import { usePathname } from "next/navigation";

const pageTitles: Record<string, { title: string; subtitle?: string }> = {
  "/dashboard": { title: "Dashboard Overview" },
  "/users": { title: "Users", subtitle: "Management Console" },
  "/exercises": { title: "Exercise Database", subtitle: "Admin / Database" },
  "/posts": { title: "Posts", subtitle: "Content Management" },
  "/reports": { title: "Reports", subtitle: "User Reports" },
  "/analytics": { title: "Analytics" },
  "/settings": { title: "Settings" },
};

export default function Header() {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();
  const basePath = "/" + (pathname.split("/")[1] || "dashboard");
  const pageInfo = pageTitles[basePath] ?? { title: "FitAI Admin" };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/80 px-6 backdrop-blur-md">
      <div>
        {pageInfo.subtitle && <p className="text-xs uppercase tracking-wider text-text-muted">{pageInfo.subtitle}</p>}
        <h2 className="text-lg font-semibold text-text-primary">{pageInfo.title}</h2>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative rounded-lg p-2 text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent" />
        </button>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium text-text-primary">{profile?.displayName ?? "Admin"}</p>
            <p className="text-xs text-text-muted">Super Admin</p>
          </div>
          <button
            onClick={signOut}
            title="로그아웃"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-hover text-sm font-medium text-text-secondary hover:bg-border transition-colors"
          >
            {profile?.displayName?.charAt(0) ?? "A"}
          </button>
        </div>
      </div>
    </header>
  );
}
