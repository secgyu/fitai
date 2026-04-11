"use client";

import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import type { Report, ReportReason, ReportStatus, ReportTargetType } from "@/lib/types";
import { collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { AlertTriangle, CheckCircle, Eye, Search, XCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const PAGE_SIZE = 10;

const STATUS_CONFIG: Record<ReportStatus, { label: string; color: string }> = {
  pending: { label: "대기중", color: "bg-yellow-500/15 text-yellow-400" },
  reviewed: { label: "검토중", color: "bg-blue-500/15 text-blue-400" },
  resolved: { label: "처리완료", color: "bg-green-500/15 text-green-400" },
  dismissed: { label: "기각", color: "bg-zinc-500/15 text-zinc-400" },
};

const REASON_LABELS: Record<ReportReason, string> = {
  spam: "스팸",
  harassment: "괴롭힘",
  inappropriate: "부적절한 콘텐츠",
  other: "기타",
};

const TARGET_TYPE_LABELS: Record<ReportTargetType, string> = {
  user: "유저",
  post: "게시글",
  comment: "댓글",
};

export default function ReportsPage() {
  const { profile } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ReportStatus>("all");
  const [reasonFilter, setReasonFilter] = useState<"all" | ReportReason>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | ReportTargetType>("all");
  const [page, setPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  useEffect(() => {
    const q = query(collection(db, "reports"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setReports(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Report));
      setLoading(false);
    });
    return unsub;
  }, []);

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      const matchesSearch =
        !searchQuery ||
        r.reporterName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.targetPreview?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      const matchesReason = reasonFilter === "all" || r.reason === reasonFilter;
      const matchesType = typeFilter === "all" || r.targetType === typeFilter;

      return matchesSearch && matchesStatus && matchesReason && matchesType;
    });
  }, [reports, searchQuery, statusFilter, reasonFilter, typeFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const pendingCount = reports.filter((r) => r.status === "pending").length;

  const formatDate = (ts: unknown) => {
    if (!ts || typeof ts !== "object") return "—";
    const date = (ts as { toDate: () => Date }).toDate();
    return date.toLocaleDateString("ko-KR", { month: "short", day: "numeric", year: "numeric" });
  };

  const updateStatus = async (reportId: string, newStatus: ReportStatus) => {
    try {
      await updateDoc(doc(db, "reports", reportId), {
        status: newStatus,
        resolvedBy: profile?.displayName ?? "Admin",
        resolvedAt: serverTimestamp(),
      });
      if (selectedReport?.id === reportId) {
        setSelectedReport(null);
      }
    } catch (err) {
      console.error("Update report error:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="mt-1 text-text-secondary">
            {reports.length} total reports.
            {pendingCount > 0 && <span className="ml-1 text-yellow-400">{pendingCount} pending.</span>}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search by reporter, target, or description..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-lg border border-border bg-surface pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as "all" | ReportStatus);
            setPage(1);
          }}
          className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none"
        >
          <option value="all">All Status</option>
          <option value="pending">대기중</option>
          <option value="reviewed">검토중</option>
          <option value="resolved">처리완료</option>
          <option value="dismissed">기각</option>
        </select>
        <select
          value={reasonFilter}
          onChange={(e) => {
            setReasonFilter(e.target.value as "all" | ReportReason);
            setPage(1);
          }}
          className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none"
        >
          <option value="all">All Reasons</option>
          <option value="spam">스팸</option>
          <option value="harassment">괴롭힘</option>
          <option value="inappropriate">부적절한 콘텐츠</option>
          <option value="other">기타</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value as "all" | ReportTargetType);
            setPage(1);
          }}
          className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none"
        >
          <option value="all">All Types</option>
          <option value="user">유저</option>
          <option value="post">게시글</option>
          <option value="comment">댓글</option>
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          {loading ? (
            <div className="space-y-0">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 animate-pulse border-b border-border bg-surface-hover/30" />
              ))}
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Reporter</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Reason</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-text-muted">
                      {searchQuery || statusFilter !== "all" || reasonFilter !== "all" || typeFilter !== "all"
                        ? "검색 결과가 없습니다"
                        : "등록된 신고가 없습니다"}
                    </td>
                  </tr>
                ) : (
                  paged.map((report) => {
                    const statusCfg = STATUS_CONFIG[report.status];
                    const isSelected = selectedReport?.id === report.id;
                    return (
                      <tr
                        key={report.id}
                        onClick={() => setSelectedReport(report)}
                        className={`cursor-pointer border-b border-border/50 text-text-secondary transition-colors ${
                          isSelected ? "bg-accent/5" : "hover:bg-surface-hover/50"
                        }`}
                      >
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusCfg.color}`}
                          >
                            {statusCfg.label}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-text-primary">{report.reporterName ?? "—"}</td>
                        <td className="px-4 py-4">{TARGET_TYPE_LABELS[report.targetType]}</td>
                        <td className="px-4 py-4">{REASON_LABELS[report.reason]}</td>
                        <td className="px-4 py-4">{formatDate(report.createdAt)}</td>
                        <td className="px-4 py-4">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedReport(report);
                            }}
                            className="rounded-lg p-1.5 text-text-muted hover:bg-surface-hover hover:text-text-primary transition-colors"
                            title="상세보기"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
          {!loading && filtered.length > PAGE_SIZE && (
            <div className="flex items-center justify-between border-t border-border px-4 py-3">
              <p className="text-sm text-text-muted">
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}{" "}
                reports
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover disabled:opacity-30"
                >
                  ‹
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium ${p === page ? "bg-accent text-background" : "text-text-secondary hover:bg-surface-hover"}`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover disabled:opacity-30"
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </div>

        {selectedReport && (
          <div className="rounded-xl border border-border bg-surface p-5 space-y-5 h-fit lg:sticky lg:top-20">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-text-primary">신고 상세</h3>
              <button
                onClick={() => setSelectedReport(null)}
                className="rounded-lg p-1 text-text-muted hover:bg-surface-hover hover:text-text-primary transition-colors"
              >
                <XCircle className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-text-muted">상태</span>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_CONFIG[selectedReport.status].color}`}
                >
                  {STATUS_CONFIG[selectedReport.status].label}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">신고자</span>
                <span className="text-text-primary">{selectedReport.reporterName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">대상 유형</span>
                <span className="text-text-primary">{TARGET_TYPE_LABELS[selectedReport.targetType]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">사유</span>
                <span className="text-text-primary">{REASON_LABELS[selectedReport.reason]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">신고일</span>
                <span className="text-text-primary">{formatDate(selectedReport.createdAt)}</span>
              </div>
              {selectedReport.resolvedBy && (
                <div className="flex justify-between">
                  <span className="text-text-muted">처리자</span>
                  <span className="text-text-primary">{selectedReport.resolvedBy}</span>
                </div>
              )}
            </div>

            {selectedReport.targetPreview && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-text-muted uppercase tracking-wider">대상 미리보기</p>
                <div className="rounded-lg bg-surface-hover p-3 text-sm text-text-secondary">
                  {selectedReport.targetPreview}
                </div>
              </div>
            )}

            {selectedReport.description && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-text-muted uppercase tracking-wider">신고 내용</p>
                <div className="rounded-lg bg-surface-hover p-3 text-sm text-text-secondary">
                  {selectedReport.description}
                </div>
              </div>
            )}

            {selectedReport.targetType === "user" && (
              <Link
                href={`/users/${selectedReport.targetId}`}
                className="block text-center text-sm text-accent hover:text-accent-hover transition-colors"
              >
                유저 상세 보기 →
              </Link>
            )}

            {selectedReport.status === "pending" && (
              <div className="grid grid-cols-3 gap-2 pt-2">
                <button
                  onClick={() => updateStatus(selectedReport.id, "reviewed")}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-blue-500/15 px-3 py-2 text-xs font-medium text-blue-400 hover:bg-blue-500/25 transition-colors"
                >
                  <Eye className="h-3.5 w-3.5" />
                  검토
                </button>
                <button
                  onClick={() => updateStatus(selectedReport.id, "resolved")}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-green-500/15 px-3 py-2 text-xs font-medium text-green-400 hover:bg-green-500/25 transition-colors"
                >
                  <CheckCircle className="h-3.5 w-3.5" />
                  처리
                </button>
                <button
                  onClick={() => updateStatus(selectedReport.id, "dismissed")}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-zinc-500/15 px-3 py-2 text-xs font-medium text-zinc-400 hover:bg-zinc-500/25 transition-colors"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  기각
                </button>
              </div>
            )}

            {selectedReport.status === "reviewed" && (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => updateStatus(selectedReport.id, "resolved")}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-green-500/15 px-3 py-2 text-xs font-medium text-green-400 hover:bg-green-500/25 transition-colors"
                >
                  <CheckCircle className="h-3.5 w-3.5" />
                  처리완료
                </button>
                <button
                  onClick={() => updateStatus(selectedReport.id, "dismissed")}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-zinc-500/15 px-3 py-2 text-xs font-medium text-zinc-400 hover:bg-zinc-500/25 transition-colors"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  기각
                </button>
              </div>
            )}

            {(selectedReport.status === "resolved" || selectedReport.status === "dismissed") && (
              <div className="flex items-center gap-2 rounded-lg bg-surface-hover p-3 text-sm text-text-muted">
                <AlertTriangle className="h-4 w-4 shrink-0" />이 신고는 이미 처리되었습니다.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
