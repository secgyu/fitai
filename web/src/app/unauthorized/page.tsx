import { ShieldX } from "lucide-react";
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-danger/20">
        <ShieldX className="h-6 w-6 text-danger" />
      </div>
      <h1 className="mt-6 text-4xl font-bold text-text-primary">접근 권한 없음</h1>
      <p className="mt-2 text-lg text-text-secondary">이 페이지에 접근할 권한이 없습니다</p>
      <p className="mt-1 text-sm text-text-muted">관리자 권한이 필요합니다. 담당자에게 문의하세요.</p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/login"
          className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-background hover:bg-accent-hover transition-colors"
        >
          로그인 하기
        </Link>
        <Link
          href="/dashboard"
          className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-text-secondary hover:bg-surface-hover transition-colors"
        >
          대시보드로 이동
        </Link>
      </div>
    </div>
  );
}
