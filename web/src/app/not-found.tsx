import { Zap } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/20">
        <Zap className="h-6 w-6 text-accent" />
      </div>
      <h1 className="mt-6 text-6xl font-bold text-text-primary">404</h1>
      <p className="mt-2 text-lg text-text-secondary">페이지를 찾을 수 없습니다</p>
      <p className="mt-1 text-sm text-text-muted">요청하신 페이지가 존재하지 않거나 이동되었을 수 있습니다.</p>
      <Link
        href="/dashboard"
        className="mt-6 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-background hover:bg-accent-hover transition-colors"
      >
        대시보드로 돌아가기
      </Link>
    </div>
  );
}
