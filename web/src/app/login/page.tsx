"use client";

import { Eye, EyeOff, Zap } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent">
            <Zap className="h-6 w-6 text-background" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-text-primary">FitAI Admin</h1>
          <p className="mt-1 text-sm text-text-muted">관리자 계정으로 로그인하세요</p>
        </div>

        <form className="space-y-4">
          <div>
            <label className="text-sm font-medium text-text-secondary">Email</label>
            <input
              type="email"
              placeholder="admin@fitai.app"
              className="mt-1 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-text-secondary">Password</label>
            <div className="relative mt-1">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="h-11 w-full rounded-lg border border-border bg-surface px-3 pr-10 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-text-secondary">
              <input type="checkbox" className="rounded border-border accent-accent" />
              로그인 유지
            </label>
            <a href="#" className="text-sm text-accent hover:text-accent-hover">
              비밀번호 찾기
            </a>
          </div>

          <button
            type="submit"
            className="h-11 w-full rounded-lg bg-accent text-sm font-semibold text-background hover:bg-accent-hover transition-colors"
          >
            Sign In
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-text-muted">
          관리자 권한이 필요합니다. 접근 권한이 없으시면 담당자에게 문의하세요.
        </p>
      </div>
    </div>
  );
}
